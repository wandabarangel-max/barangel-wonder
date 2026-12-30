-- Explicit service-role-only policy and foreign-key indexes for the GPU worker network.
create index if not exists wonder_gpu_artifacts_job_id_idx on public.wonder_gpu_artifacts(job_id);
create index if not exists wonder_gpu_jobs_assigned_worker_idx on public.wonder_gpu_jobs(assigned_worker_id);
drop policy if exists wonder_gpu_credentials_service_only on public.wonder_gpu_worker_credentials;
create policy wonder_gpu_credentials_service_only on public.wonder_gpu_worker_credentials
  for all to service_role using (true) with check (true);
