-- Migración 00005: Permitir soft-delete (UPDATE deleted_at) en projects, project_entries y project_entry_notes
-- Causa: una política FOR ALL con "deleted_at is null" en USING bloquea el UPDATE que asigna deleted_at.

-- 1. public.projects
drop policy if exists projects_admin on public.projects;
create policy projects_admin_select on public.projects for select
  using (deleted_at is null and public.current_role_nexo() = 'ADMIN_TI');
create policy projects_admin_insert on public.projects for insert
  with check (public.current_role_nexo() = 'ADMIN_TI');
create policy projects_admin_update on public.projects for update
  using (public.current_role_nexo() = 'ADMIN_TI')
  with check (public.current_role_nexo() = 'ADMIN_TI');
create policy projects_admin_delete on public.projects for delete
  using (public.current_role_nexo() = 'ADMIN_TI');

-- 2. public.project_entries
drop policy if exists project_entries_admin on public.project_entries;
create policy project_entries_admin_select on public.project_entries for select
  using (deleted_at is null and public.current_role_nexo() = 'ADMIN_TI');
create policy project_entries_admin_insert on public.project_entries for insert
  with check (public.current_role_nexo() = 'ADMIN_TI');
create policy project_entries_admin_update on public.project_entries for update
  using (public.current_role_nexo() = 'ADMIN_TI')
  with check (public.current_role_nexo() = 'ADMIN_TI');
create policy project_entries_admin_delete on public.project_entries for delete
  using (public.current_role_nexo() = 'ADMIN_TI');

-- 3. public.project_entry_notes
drop policy if exists project_entry_notes_admin on public.project_entry_notes;
create policy project_entry_notes_admin_select on public.project_entry_notes for select
  using (deleted_at is null and public.current_role_nexo() = 'ADMIN_TI');
create policy project_entry_notes_admin_insert on public.project_entry_notes for insert
  with check (public.current_role_nexo() = 'ADMIN_TI');
create policy project_entry_notes_admin_update on public.project_entry_notes for update
  using (public.current_role_nexo() = 'ADMIN_TI')
  with check (public.current_role_nexo() = 'ADMIN_TI');
create policy project_entry_notes_admin_delete on public.project_entry_notes for delete
  using (public.current_role_nexo() = 'ADMIN_TI');
