-- Enable RLS on all tables by default (good practice, though we do it explicitly below)
-- alter default privileges in schema public grant all on tables to postgres, anon, authenticated, service_role;

-- 1. Projects Table
create table if not exists public.projects (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  user_id uuid references auth.users not null,
  name text not null,
  domain text not null,
  api_key uuid default gen_random_uuid() not null
);

alter table public.projects enable row level security;

-- 2. Feedbacks Table
create table if not exists public.feedbacks (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  project_id uuid references public.projects(id) on delete cascade,
  type text not null check (type in ('feedback', 'bug', 'idea')),
  message text not null,
  screenshot_url text,
  url text,
  user_agent text,
  external_user_id varchar(36),
  additional_info jsonb,
  status text DEFAULT 'new' CHECK (status IN ('new', 'processed', 'archived'))
);

alter table public.feedbacks enable row level security;

-- 3. Project Members Table
CREATE TABLE IF NOT EXISTS project_members (
  project_id uuid REFERENCES projects(id) ON DELETE CASCADE,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  role text DEFAULT 'viewer' CHECK (role IN ('viewer', 'editor', 'admin')),
  created_at timestamptz DEFAULT now(),
  PRIMARY KEY (project_id, user_id)
);

ALTER TABLE project_members ENABLE ROW LEVEL SECURITY;

-- 4. Comments Table
CREATE TABLE IF NOT EXISTS comments (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  feedback_id uuid REFERENCES feedbacks(id) ON DELETE CASCADE,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  content text NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE comments ENABLE ROW LEVEL SECURITY;

-- 5. Notifications Table
CREATE TABLE IF NOT EXISTS notifications (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  type text NOT NULL CHECK (type IN ('comment', 'mention', 'feedback', 'invite')),
  resource_id uuid NOT NULL, -- ID of the related resource (feedback_id, project_id, etc.)
  content text,
  is_read boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- 6. Storage Setup
insert into storage.buckets (id, name, public)
values ('feedback-screenshots', 'feedback-screenshots', true)
on conflict (id) do nothing;

-- 7. Helper Functions

-- Helper function to check if user is a member of a project
CREATE OR REPLACE FUNCTION is_project_member(project_uuid uuid)
RETURNS boolean AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM project_members
    WHERE project_id = project_uuid
    AND user_id = auth.uid()
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Helper function to check if user is owner of a project
CREATE OR REPLACE FUNCTION is_project_owner(project_uuid uuid)
RETURNS boolean AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM projects
    WHERE id = project_uuid
    AND user_id = auth.uid()
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


-- 8. RLS Policies

-- PROJECTS POLICIES
create policy "Users can view their own projects"
on public.projects for select
to authenticated
using (auth.uid() = user_id);

create policy "Members can view projects"
  ON projects
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM project_members
      WHERE project_id = projects.id
      AND user_id = auth.uid()
    )
  );

create policy "Users can insert their own projects"
on public.projects for insert
to authenticated
with check (auth.uid() = user_id);

create policy "Users can update their own projects"
on public.projects for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Users can delete their own projects"
on public.projects for delete
to authenticated
using (auth.uid() = user_id);


-- FEEDBACKS POLICIES
create policy "Allow public insert"
on public.feedbacks
for insert
to anon
with check (true);

-- Allow users to view feedbacks for projects they own
create policy "Users can view feedbacks for their projects"
on public.feedbacks
for select
to authenticated
using (
  exists (
    select 1 from public.projects
    where projects.id = feedbacks.project_id
    and projects.user_id = auth.uid()
  )
);

CREATE POLICY "Members can view feedbacks"
  ON feedbacks
  FOR SELECT
  TO authenticated
  USING (
    is_project_member(project_id) OR is_project_owner(project_id)
  );

CREATE POLICY "Editors/Admins can update feedbacks"
  ON feedbacks
  FOR UPDATE
  TO authenticated
  USING (
    is_project_owner(project_id) OR
    EXISTS (
      SELECT 1 FROM project_members
      WHERE project_id = feedbacks.project_id
      AND user_id = auth.uid()
      AND role IN ('editor', 'admin')
    )
  );


-- PROJECT MEMBERS POLICIES
-- Owners can manage members
CREATE POLICY "Owners can manage members"
  ON project_members
  FOR ALL
  TO authenticated
  USING (is_project_owner(project_id))
  WITH CHECK (is_project_owner(project_id));

-- Members can view other members
CREATE POLICY "Members can view other members"
  ON project_members
  FOR SELECT
  TO authenticated
  USING (is_project_member(project_id));


-- COMMENTS POLICIES
-- Members and Owners can view comments
CREATE POLICY "Project members can view comments"
  ON comments
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM feedbacks
      WHERE id = comments.feedback_id
      AND (is_project_owner(project_id) OR is_project_member(project_id))
    )
  );

-- Members and Owners can create comments
CREATE POLICY "Project members can create comments"
  ON comments
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM feedbacks
      WHERE id = comments.feedback_id
      AND (is_project_owner(project_id) OR is_project_member(project_id))
    )
  );


-- NOTIFICATIONS POLICIES
-- Users can view and update their own notifications
CREATE POLICY "Users can view own notifications"
  ON notifications
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can update own notifications"
  ON notifications
  FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid());


-- STORAGE POLICIES
-- Allow public uploads to storage
create policy "Allow public uploads"
on storage.objects
for insert
to anon
with check (bucket_id = 'feedback-screenshots');

-- Allow public read (so we can display them in dashboard)
create policy "Allow public read"
on storage.objects
for select
to anon
using (bucket_id = 'feedback-screenshots');
