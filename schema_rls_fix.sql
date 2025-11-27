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
