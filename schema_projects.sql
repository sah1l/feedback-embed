-- Create projects table
create table public.projects (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  user_id uuid references auth.users not null,
  name text not null,
  domain text not null,
  api_key uuid default gen_random_uuid() not null
);

-- Enable RLS
alter table public.projects enable row level security;

-- Policies
create policy "Users can view their own projects"
on public.projects for select
to authenticated
using (auth.uid() = user_id);

create policy "Users can insert their own projects"
on public.projects for insert
to authenticated
with check (auth.uid() = user_id);

-- Update feedbacks to link to projects (optional for now, but good practice)
-- alter table public.feedbacks add constraint fk_project foreign key (project_id) references public.projects(id);
