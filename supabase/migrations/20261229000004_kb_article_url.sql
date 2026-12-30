-- Migración: Añadir columna opcional resource_url a public.kb_articles
alter table public.kb_articles
  add column if not exists resource_url text;
