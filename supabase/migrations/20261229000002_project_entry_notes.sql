-- Migración 00004: Observaciones en entradas de proyecto (exclusivo ADMIN_TI)

create table if not exists public.project_entry_notes (
  id uuid primary key default gen_random_uuid(),
  entry_id uuid not null references public.project_entries(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete restrict,
  content text not null check (char_length(trim(content)) between 1 and 5000),
  created_at timestamptz not null default now(),
  deleted_at timestamptz
);

create index if not exists idx_project_entry_notes_entry
  on public.project_entry_notes (entry_id, created_at asc)
  where deleted_at is null;

alter table public.project_entry_notes enable row level security;

drop policy if exists project_entry_notes_admin on public.project_entry_notes;
create policy project_entry_notes_admin on public.project_entry_notes for all
  using (deleted_at is null and public.current_role_nexo() = 'ADMIN_TI')
  with check (public.current_role_nexo() = 'ADMIN_TI');

drop trigger if exists trg_audit_project_entry_notes on public.project_entry_notes;
create trigger trg_audit_project_entry_notes
  after insert or update or delete on public.project_entry_notes
  for each row execute function public.audit_row();
