-- Add missing policies for projects table

-- Allow users to update their own projects
create policy "Users can update their own projects"
on public.projects for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

-- Allow users to delete their own projects
create policy "Users can delete their own projects"
on public.projects for delete
to authenticated
using (auth.uid() = user_id);
