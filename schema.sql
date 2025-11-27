-- Create feedbacks table
create table public.feedbacks (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  project_id uuid,
  type text not null check (type in ('feedback', 'bug', 'idea')),
  message text not null,
  screenshot_url text,
  url text,
  user_agent text,
  external_user_id varchar(36),
  additional_info jsonb
);

-- Enable RLS
alter table public.feedbacks enable row level security;

-- Allow public insert
create policy "Allow public insert"
on public.feedbacks
for insert
to anon
with check (true);

-- Create Storage Bucket
insert into storage.buckets (id, name, public)
values ('feedback-screenshots', 'feedback-screenshots', true)
on conflict (id) do nothing;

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
