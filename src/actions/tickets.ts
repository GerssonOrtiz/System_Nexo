'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { getCurrentProfile } from '@/lib/auth';
import {
  addCommentSchema,
  assignTicketSchema,
  createTicketSchema,
  deleteTicketSchema,
  updateTicketStatusSchema,
} from '@/lib/validators/tickets';
import type { ActionResult } from '@/lib/types';

export async function createTicket(
  input: unknown
): Promise<ActionResult<{ id: string }>> {
  const me = await getCurrentProfile();
  if (!me) return { success: false, error: 'No autenticado' };

  const parsed = createTicketSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? 'Datos de ticket inválidos',
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('tickets')
    .insert({
      requester_id: me.id,
      title: parsed.data.title,
      description: parsed.data.description,
      priority: parsed.data.priority,
      status: 'ABIERTO',
    })
    .select('id')
    .single();

  if (error || !data) {
    return { success: false, error: 'Error al registrar el ticket' };
  }

  revalidatePath('/tickets');
  return { success: true, data: { id: data.id } };
}

export async function updateTicketStatus(
  input: unknown
): Promise<ActionResult<null>> {
  const me = await getCurrentProfile();
  if (me?.role !== 'ADMIN_TI') {
    return { success: false, error: 'Solo administradores de TI pueden modificar el estado de tickets' };
  }

  const parsed = updateTicketStatusSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: 'Datos inválidos' };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from('tickets')
    .update({
      status: parsed.data.status,
      updated_at: new Date().toISOString(),
    })
    .eq('id', parsed.data.ticketId);

  if (error) {
    return { success: false, error: 'No se pudo actualizar el estado' };
  }

  revalidatePath('/tickets');
  revalidatePath(`/tickets/${parsed.data.ticketId}`);
  return { success: true, data: null };
}

export async function assignTicket(
  input: unknown
): Promise<ActionResult<null>> {
  const me = await getCurrentProfile();
  if (me?.role !== 'ADMIN_TI') {
    return { success: false, error: 'Solo administradores de TI pueden asignar tickets' };
  }

  const parsed = assignTicketSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: 'Datos inválidos' };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from('tickets')
    .update({
      assignee_id: parsed.data.assigneeId,
      updated_at: new Date().toISOString(),
    })
    .eq('id', parsed.data.ticketId);

  if (error) {
    return { success: false, error: 'No se pudo asignar el ticket' };
  }

  revalidatePath('/tickets');
  revalidatePath(`/tickets/${parsed.data.ticketId}`);
  return { success: true, data: null };
}

export async function addComment(
  input: unknown
): Promise<ActionResult<null>> {
  const me = await getCurrentProfile();
  if (!me) return { success: false, error: 'No autenticado' };

  const parsed = addCommentSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? 'Comentario inválido',
    };
  }

  // Solicitantes no pueden crear comentarios internos
  if (parsed.data.isInternal && me.role !== 'ADMIN_TI') {
    return { success: false, error: 'Solo administradores pueden crear notas internas' };
  }

  const supabase = await createClient();
  const { error } = await supabase.from('ticket_comments').insert({
    ticket_id: parsed.data.ticketId,
    author_id: me.id,
    body: parsed.data.body,
    is_internal: parsed.data.isInternal,
  });

  if (error) {
    return { success: false, error: 'Error al enviar el comentario' };
  }

  revalidatePath(`/tickets/${parsed.data.ticketId}`);
  return { success: true, data: null };
}

export async function deleteTicket(
  input: unknown
): Promise<ActionResult<null>> {
  const me = await getCurrentProfile();
  if (!me) {
    return { success: false, error: 'No autenticado' };
  }

  const parsed = deleteTicketSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: 'Datos inválidos' };
  }

  const { data, error } = await supabaseAdmin
    .from('tickets')
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', parsed.data.ticketId)
    .is('deleted_at', null)
    .select('id')
    .maybeSingle();

  if (error || !data) {
    return { success: false, error: 'No se pudo eliminar el ticket' };
  }

  revalidatePath('/tickets');
  revalidatePath(`/tickets/${parsed.data.ticketId}`);
  return { success: true, data: null };
}

export interface TicketCommentItem {
  id: string;
  body: string;
  is_internal: boolean;
  created_at: string;
  author_name: string;
}

export async function getTicketComments(
  ticketId: string
): Promise<ActionResult<TicketCommentItem[]>> {
  const me = await getCurrentProfile();
  if (!me) {
    return { success: false, error: 'No autenticado' };
  }

  const parsed = deleteTicketSchema.safeParse({ ticketId });
  if (!parsed.success) {
    return { success: false, error: 'ID de ticket inválido' };
  }

  const supabase = await createClient();
  let query = supabase
    .from('ticket_comments')
    .select('id, body, is_internal, created_at, author_id')
    .eq('ticket_id', parsed.data.ticketId)
    .order('created_at', { ascending: true });

  if (me.role !== 'ADMIN_TI') {
    query = query.eq('is_internal', false);
  }

  const { data: comments, error } = await query;
  if (error) {
    return { success: false, error: 'Error al cargar comentarios' };
  }

  const authorIds = Array.from(
    new Set((comments ?? []).map((c) => c.author_id).filter(Boolean))
  );

  let authorMap: Record<string, string> = {};
  if (authorIds.length > 0) {
    const { data: profiles } = await supabase
      .from('profiles')
      .select('id, full_name')
      .in('id', authorIds);
    authorMap = Object.fromEntries(
      (profiles ?? []).map((p) => [p.id, p.full_name])
    );
  }

  const result: TicketCommentItem[] = (comments ?? []).map((c) => ({
    id: c.id,
    body: c.body,
    is_internal: c.is_internal,
    created_at: c.created_at,
    author_name: authorMap[c.author_id] ?? 'Usuario',
  }));

  return { success: true, data: result };
}
