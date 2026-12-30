-- Migración 00003: Módulo Proyectos (Ideas, Progreso, Apuntes, Bitácora) - Exclusivo ADMIN_TI

-- 1. Tipos ENUM
do $$ begin
  create type public.project_status as enum ('ACTIVO', 'EN_PAUSA', 'COMPLETADO', 'ARCHIVADO');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.project_entry_kind as enum ('IDEA', 'PROGRESO', 'APUNTE', 'BITACORA', 'DECISION');
exception when duplicate_object then null;
end $$;

-- 2. Tabla de Proyectos
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 2 and 120),
  description text,
  status public.project_status not null default 'ACTIVO',
  progress int not null default 0 check (progress between 0 and 100),
  color text not null default 'sky',
  tags text[] not null default '{}',
  owner_id uuid not null references public.profiles(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create index if not exists idx_projects_active_updated
  on public.projects (updated_at desc)
  where deleted_at is null;

-- 3. Tabla de Entradas por Proyecto
create table if not exists public.project_entries (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete restrict,
  kind public.project_entry_kind not null default 'APUNTE',
  title text,
  content text not null check (char_length(trim(content)) between 1 and 50000),
  is_pinned boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create index if not exists idx_project_entries_project_created
  on public.project_entries (project_id, is_pinned desc, created_at desc)
  where deleted_at is null;

-- 4. Row Level Security (100% exclusivo ADMIN_TI)
alter table public.projects enable row level security;
alter table public.project_entries enable row level security;

drop policy if exists projects_admin on public.projects;
create policy projects_admin on public.projects for all
  using (deleted_at is null and public.current_role_nexo() = 'ADMIN_TI')
  with check (public.current_role_nexo() = 'ADMIN_TI');

drop policy if exists project_entries_admin on public.project_entries;
create policy project_entries_admin on public.project_entries for all
  using (deleted_at is null and public.current_role_nexo() = 'ADMIN_TI')
  with check (public.current_role_nexo() = 'ADMIN_TI');

-- 5. Auditoría append-only
drop trigger if exists trg_audit_projects on public.projects;
create trigger trg_audit_projects
  after insert or update or delete on public.projects
  for each row execute function public.audit_row();

drop trigger if exists trg_audit_project_entries on public.project_entries;
create trigger trg_audit_project_entries
  after insert or update or delete on public.project_entries
  for each row execute function public.audit_row();
