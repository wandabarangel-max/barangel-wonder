-- Wonder AI remote GPU worker queue and private artifact index.
-- Applied to project rtmunrftfusleufjitqs on 2026-12-30.
create table if not exists public.wonder_gpu_workers (
  id text primary key default gen_random_uuid()::text,
  owner_id uuid not null references auth.users(id) on delete cascade,
  display_name text not null default 'Wonder GPU worker',
  platform text not null default 'unknown',
  status text not null default 'offline' check (status in ('online','busy','offline')),
  capabilities jsonb not null default '{}'::jsonb,
  last_seen timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.wonder_gpu_worker_credentials (
  id uuid primary key default gen_random_uuid(),
  worker_id text not null unique references public.wonder_gpu_workers(id) on delete cascade,
  token_hash text not null unique,
  created_at timestamptz not null default now(),
  last_used_at timestamptz
);
create table if not exists public.wonder_gpu_jobs (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  job_type text not null check (job_type in ('video_generation','image_generation','llm_inference','compile','blender_render','unreal_build')),
  prompt text not null default '',
  model_id text not null default '',
  params jsonb not null default '{}'::jsonb,
  status text not null default 'queued' check (status in ('queued','running','completed','failed','cancelled')),
  assigned_worker_id text references public.wonder_gpu_workers(id) on delete set null,
  result_path text,
  result jsonb not null default '{}'::jsonb,
  error text,
  attempts integer not null default 0 check (attempts >= 0),
  lease_until timestamptz,
  created_at timestamptz not null default now(),
  started_at timestamptz,
  completed_at timestamptz,
  updated_at timestamptz not null default now()
);
create table if not exists public.wonder_gpu_artifacts (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  job_id uuid references public.wonder_gpu_jobs(id) on delete set null,
  model_id text not null default '',
  storage_path text not null,
  media_type text not null default 'application/octet-stream',
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  unique(owner_id, storage_path)
);
create index if not exists wonder_gpu_jobs_queue_idx
  on public.wonder_gpu_jobs(status, created_at) where status in ('queued','running');
create index if not exists wonder_gpu_jobs_owner_idx
  on public.wonder_gpu_jobs(owner_id, created_at desc);
create index if not exists wonder_gpu_workers_owner_idx
  on public.wonder_gpu_workers(owner_id, last_seen desc);
create index if not exists wonder_gpu_artifacts_owner_idx
  on public.wonder_gpu_artifacts(owner_id, created_at desc);

alter table public.wonder_gpu_workers enable row level security;
alter table public.wonder_gpu_worker_credentials enable row level security;
alter table public.wonder_gpu_jobs enable row level security;
alter table public.wonder_gpu_artifacts enable row level security;

drop policy if exists wonder_gpu_workers_owner_read on public.wonder_gpu_workers;
create policy wonder_gpu_workers_owner_read on public.wonder_gpu_workers
  for select to authenticated using (owner_id = (select auth.uid()));
drop policy if exists wonder_gpu_jobs_owner_read on public.wonder_gpu_jobs;
create policy wonder_gpu_jobs_owner_read on public.wonder_gpu_jobs
  for select to authenticated using (owner_id = (select auth.uid()));
drop policy if exists wonder_gpu_artifacts_owner_read on public.wonder_gpu_artifacts;
create policy wonder_gpu_artifacts_owner_read on public.wonder_gpu_artifacts
  for select to authenticated using (owner_id = (select auth.uid()));

revoke all on public.wonder_gpu_workers, public.wonder_gpu_worker_credentials,
  public.wonder_gpu_jobs, public.wonder_gpu_artifacts from anon;
revoke all on public.wonder_gpu_worker_credentials from authenticated;
grant select on public.wonder_gpu_workers, public.wonder_gpu_jobs, public.wonder_gpu_artifacts to authenticated;
grant all on public.wonder_gpu_workers, public.wonder_gpu_worker_credentials,
  public.wonder_gpu_jobs, public.wonder_gpu_artifacts to service_role;

create or replace function public.claim_wonder_gpu_job(p_worker_id text, p_owner_id uuid)
returns setof public.wonder_gpu_jobs
language sql
security definer
set search_path = public, pg_temp
as $$
  update public.wonder_gpu_jobs j
     set status = 'running',
         assigned_worker_id = p_worker_id,
         attempts = j.attempts + 1,
         started_at = coalesce(j.started_at, now()),
         lease_until = now() + interval '15 minutes',
         updated_at = now()
   where j.id = (
     select q.id
       from public.wonder_gpu_jobs q
      where q.owner_id = p_owner_id
        and q.attempts < 3
        and (q.status = 'queued' or (q.status = 'running' and q.lease_until < now()))
      order by q.created_at
      for update skip locked
      limit 1
   )
  returning j.*;
$$;
revoke all on function public.claim_wonder_gpu_job(text, uuid) from public, anon, authenticated;
grant execute on function public.claim_wonder_gpu_job(text, uuid) to service_role;
