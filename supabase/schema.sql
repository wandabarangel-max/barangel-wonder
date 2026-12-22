-- Wonder AI Supabase schema snapshot (applied to project rtmunrftfusleufjitqs).
-- Browser clients use the publishable key only. Never put a service-role key in frontend code.
create table if not exists public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 display_name text, avatar_url text,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.library_items (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
 title text not null, item_type text not null default 'resource', url text,
 collection text not null default 'My Library', creator text, notes text,
 metadata jsonb not null default '{}'::jsonb, created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table if not exists public.study_progress (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
 module_id text not null, status text not null default 'in_progress'
 check(status in ('not_started','in_progress','completed')),
 progress jsonb not null default '{}'::jsonb, updated_at timestamptz not null default now(),
 unique(user_id,module_id)
);
create table if not exists public.conversations (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
 title text not null default 'Wonder conversation', mode text not null default 'general',
 messages jsonb not null default '[]'::jsonb, updated_at timestamptz not null default now(),
 created_at timestamptz not null default now()
);
create table if not exists public.agent_memories (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
 agent_id text not null default 'wonder', topic text not null, note text not null,
 confidence numeric(4,3) not null default 0.650 check(confidence between 0 and 1),
 updated_at timestamptz not null default now(), unique(user_id,agent_id,topic)
);
create table if not exists public.barangel_projects (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
 title text not null, status text not null default 'active', description text,
 data jsonb not null default '{}'::jsonb, updated_at timestamptz not null default now(),
 created_at timestamptz not null default now()
);
create table if not exists public.contact_messages (
 id uuid primary key default gen_random_uuid(), name text not null check(length(name) between 1 and 100),
 email text check(email is null or length(email)<=254), message text not null check(length(message) between 8 and 5000),
 status text not null default 'new', created_at timestamptz not null default now()
);
create table if not exists public.resource_catalog (
 id text primary key, title text not null, category text not null, url text not null,
 description text not null default '', access text not null default 'free',
 license_note text not null default 'Check the publisher terms', created_at timestamptz not null default now()
);
create table if not exists public.user_workspace_data (
 user_id uuid not null references auth.users(id) on delete cascade,
 data_key text not null check(length(data_key) between 1 and 120),
 data_value jsonb not null default '{}'::jsonb, updated_at timestamptz not null default now(),
 primary key(user_id,data_key)
);
alter table public.profiles enable row level security;
alter table public.library_items enable row level security;
alter table public.study_progress enable row level security;
alter table public.conversations enable row level security;
alter table public.agent_memories enable row level security;
alter table public.barangel_projects enable row level security;
alter table public.contact_messages enable row level security;
alter table public.resource_catalog enable row level security;
alter table public.user_workspace_data enable row level security;
-- Profile ownership
create policy profiles_owner_select on public.profiles for select to authenticated using(id=(select auth.uid()));
create policy profiles_owner_insert on public.profiles for insert to authenticated with check(id=(select auth.uid()));
create policy profiles_owner_update on public.profiles for update to authenticated using(id=(select auth.uid())) with check(id=(select auth.uid()));
-- User-owned data tables
create policy library_items_owner_select on public.library_items for select to authenticated using(user_id=(select auth.uid()));
create policy library_owner_insert on public.library_items for insert to authenticated with check(user_id=(select auth.uid()));
create policy library_owner_update on public.library_items for update to authenticated using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()));
create policy library_owner_delete on public.library_items for delete to authenticated using(user_id=(select auth.uid()));
create policy study_progress_owner_select on public.study_progress for select to authenticated using(user_id=(select auth.uid()));
create policy study_owner_insert on public.study_progress for insert to authenticated with check(user_id=(select auth.uid()));
create policy study_owner_update on public.study_progress for update to authenticated using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()));
create policy study_owner_delete on public.study_progress for delete to authenticated using(user_id=(select auth.uid()));
create policy conversations_owner_select on public.conversations for select to authenticated using(user_id=(select auth.uid()));
create policy conversations_owner_insert on public.conversations for insert to authenticated with check(user_id=(select auth.uid()));
create policy conversations_owner_update on public.conversations for update to authenticated using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()));
create policy conversations_owner_delete on public.conversations for delete to authenticated using(user_id=(select auth.uid()));
create policy agent_memories_owner_select on public.agent_memories for select to authenticated using(user_id=(select auth.uid()));
create policy memories_owner_insert on public.agent_memories for insert to authenticated with check(user_id=(select auth.uid()));
create policy memories_owner_update on public.agent_memories for update to authenticated using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()));
create policy memories_owner_delete on public.agent_memories for delete to authenticated using(user_id=(select auth.uid()));
create policy barangel_projects_owner_select on public.barangel_projects for select to authenticated using(user_id=(select auth.uid()));
create policy projects_owner_insert on public.barangel_projects for insert to authenticated with check(user_id=(select auth.uid()));
create policy projects_owner_update on public.barangel_projects for update to authenticated using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()));
create policy projects_owner_delete on public.barangel_projects for delete to authenticated using(user_id=(select auth.uid()));
-- Public catalogue is read-only; public contact form is insert-only.
create policy resource_catalog_public_read on public.resource_catalog for select to anon,authenticated using(true);
create policy contact_public_insert on public.contact_messages for insert to anon,authenticated with check(status='new');
-- Generic cross-device sync storage is private to the authenticated owner.
create policy workspace_owner_select on public.user_workspace_data for select to authenticated using(user_id=(select auth.uid()));
create policy workspace_owner_insert on public.user_workspace_data for insert to authenticated with check(user_id=(select auth.uid()));
create policy workspace_owner_update on public.user_workspace_data for update to authenticated using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()));
create policy workspace_owner_delete on public.user_workspace_data for delete to authenticated using(user_id=(select auth.uid()));
grant select,insert,update on public.profiles to authenticated;
grant select,insert,update,delete on public.library_items,public.study_progress,public.conversations,public.agent_memories,public.barangel_projects,public.user_workspace_data to authenticated;
grant insert on public.contact_messages to anon,authenticated;
grant select on public.resource_catalog to anon,authenticated;
revoke all on public.contact_messages from anon,authenticated;
grant insert on public.contact_messages to anon,authenticated;
revoke all on public.user_workspace_data from anon;
-- Private Storage: files are stored under <(select auth.uid())>/<relative-path>.
create policy "Wonder users can read their own files" on storage.objects for select to authenticated
 using(bucket_id='wonder-files' and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy "Wonder users can upload their own files" on storage.objects for insert to authenticated
 with check(bucket_id='wonder-files' and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy "Wonder users can update their own files" on storage.objects for update to authenticated
 using(bucket_id='wonder-files' and (storage.foldername(name))[1]=(select auth.uid())::text)
 with check(bucket_id='wonder-files' and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy "Wonder users can delete their own files" on storage.objects for delete to authenticated
 using(bucket_id='wonder-files' and (storage.foldername(name))[1]=(select auth.uid())::text);
insert into public.resource_catalog(id,title,category,url,description,access,license_note) values
('mit-ocw','MIT OpenCourseWare','Engineering','https://ocw.mit.edu/','University course materials across engineering and science.','free','Course materials are open for learning; check individual reuse licences.'),
('nptel','NPTEL','Engineering','https://nptel.ac.in/','Engineering and technology courses from Indian institutes.','free','Check individual course and content terms.'),
('freecad','FreeCAD','CAD','https://www.freecad.org/','Open-source parametric 3D CAD and engineering design.','free','Open-source project; see project licence.'),
('blender','Blender','3D','https://www.blender.org/','Open-source 3D creation suite.','free','GPL software; assets may have separate licences.'),
('kicad','KiCad','Electronics','https://www.kicad.org/','Open-source electronic design automation.','free','Open-source project; see project licence.'),
('python','Python','Programming','https://www.python.org/','Python programming language and documentation.','free','PSF licence for Python software.'),
('arxiv','arXiv','Research','https://arxiv.org/','Open research preprints across science and technology.','free','Individual papers have their own terms.'),
('internet-archive','Internet Archive','Archives','https://archive.org/','Digital archive of books, media and web collections.','mixed','Access and reuse depend on item rights and lending status.'),
('bible-project','BibleProject','Bible','https://bibleproject.com/','Bible books, themes and educational resources.','free','Check reuse terms for media and teaching resources.'),
('youversion','YouVersion Bible','Bible','https://www.bible.com/','Bible reading and study platform.','free','Bible translation rights vary by version.')
on conflict(id) do update set title=excluded.title,category=excluded.category,url=excluded.url,description=excluded.description,access=excluded.access,license_note=excluded.license_note;

-- Owner lookup indexes for the largest user-owned tables.
create index if not exists barangel_projects_user_id_idx on public.barangel_projects(user_id);
create index if not exists conversations_user_id_idx on public.conversations(user_id);
create index if not exists library_items_user_id_idx on public.library_items(user_id);
