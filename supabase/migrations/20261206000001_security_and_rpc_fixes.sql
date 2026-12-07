-- Migración 00002: Correcciones de seguridad RLS y funciones RPC

-- ============================================================================
-- 1. CORRECCIÓN DE FUNCIONES RPC
-- ============================================================================

-- Avanzar pipeline de taller (corrige CASE WHEN null y bloquea tarjetas ENTREGADA)
create or replace function public.advance_board_step(p_board_id uuid, p_note text default null)
returns public.board_status language plpgsql security definer set search_path = public, pg_temp
as $$
declare
  v_current public.repair_step;
  v_status  public.board_status;
  v_next    public.repair_step;
begin
  if public.current_role_nexo() is distinct from 'ADMIN_TI' then
    raise exception 'No autorizado';
  end if;

  select current_step, status into v_current, v_status
  from public.boards
  where id = p_board_id and deleted_at is null
  for update;

  if not found then
    raise exception 'Tarjeta no encontrada';
  end if;

  if v_status = 'ENTREGADA' then
    raise exception 'La tarjeta ya fue entregada';
  end if;

  if v_current = 'ENTREGA' then
    update public.board_steps set completed_at = now()
      where board_id = p_board_id and step = 'ENTREGA';
    update public.boards set status = 'ENTREGADA', current_step = null where id = p_board_id
      returning status into v_status;
    insert into public.board_logs (board_id, author_id, kind, body)
      values (p_board_id, auth.uid(), 'CAMBIO_ESTADO', coalesce(p_note, 'Entregada'));
    return v_status;
  end if;

  if v_current is null then
    v_next := 'DIAGNOSTICO'::public.repair_step;
  elsif v_current = 'DIAGNOSTICO' then
    v_next := 'REPARACION'::public.repair_step;
  elsif v_current = 'REPARACION' then
    v_next := 'PRUEBAS'::public.repair_step;
  elsif v_current = 'PRUEBAS' then
    v_next := 'ENTREGA'::public.repair_step;
  else
    raise exception 'Estado de paso inválido: %', v_current;
  end if;

  if v_current is not null then
    update public.board_steps set completed_at = now()
      where board_id = p_board_id and step = v_current;
  end if;

  insert into public.board_steps (board_id, step) values (p_board_id, v_next);

  v_status := case v_next
    when 'ENTREGA' then 'REPARADA'::public.board_status
    else 'EN_REPARACION'::public.board_status
  end;

  update public.boards
    set current_step = v_next, status = v_status
    where id = p_board_id;

  insert into public.board_logs (board_id, author_id, kind, body)
    values (p_board_id, auth.uid(), 'CAMBIO_ESTADO', coalesce(p_note, 'Avance a ' || v_next));

  return v_status;
end;
$$;

-- Incremento atómico de vistas de KB (requiere usuario autenticado y activo)
create or replace function public.increment_view_count(p_article_id uuid)
returns void language plpgsql security definer set search_path = public, pg_temp
as $$
begin
  if public.current_role_nexo() is null then
    raise exception 'No autorizado';
  end if;

  update public.kb_articles set view_count = view_count + 1
  where id = p_article_id and is_published = true;
end;
$$;

-- ============================================================================
-- 2. CORRECCIÓN DE POLÍTICAS RLS
-- ============================================================================

-- KB: restringir lectura de artículos publicados a usuarios autenticados activos
drop policy if exists kb_select on public.kb_articles;
create policy kb_select on public.kb_articles for select using (
  (is_published = true and public.current_role_nexo() is not null)
  or public.current_role_nexo() = 'ADMIN_TI'
);

-- Tickets: excluir registros con borrado lógico en lectura
drop policy if exists tickets_select on public.tickets;
create policy tickets_select on public.tickets for select using (
  deleted_at is null
  and (requester_id = auth.uid() or public.current_role_nexo() = 'ADMIN_TI')
);

-- Taller: excluir registros con borrado lógico en lectura/uso, permitiendo soft-delete en with check
drop policy if exists boards_admin on public.boards;
create policy boards_admin on public.boards for all
  using (deleted_at is null and public.current_role_nexo() = 'ADMIN_TI')
  with check (public.current_role_nexo() = 'ADMIN_TI');
