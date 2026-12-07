import { requireAuth } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { Ticket, AlertCircle } from 'lucide-react';
import { TicketsBoard, type TicketListItem } from './tickets-board';
import type { TicketCommentItem } from '@/actions/tickets';

export default async function TicketsPage() {
  const [profile, supabase] = await Promise.all([requireAuth(), createClient()]);

  const { data: tickets, error } = await supabase
    .from('tickets')
    .select('id, title, description, status, priority, created_at, requester_id')
    .is('deleted_at', null)
    .order('created_at', { ascending: false })
    .limit(100);

  const ticketList = tickets ?? [];
  const ticketIds = ticketList.map((t) => t.id);

  // Precargar comentarios en paralelo para apertura instantánea del modal
  let commentsQuery = supabase
    .from('ticket_comments')
    .select('id, ticket_id, body, is_internal, created_at, author_id')
    .in('ticket_id', ticketIds.length > 0 ? ticketIds : ['00000000-0000-0000-0000-000000000000'])
    .order('created_at', { ascending: true });

  if (profile.role !== 'ADMIN_TI') {
    commentsQuery = commentsQuery.eq('is_internal', false);
  }

  const { data: allComments } = ticketIds.length > 0 ? await commentsQuery : { data: [] };
  const commentList = allComments ?? [];

  const profileIds = Array.from(
    new Set([
      ...ticketList.map((t) => t.requester_id),
      ...commentList.map((c) => c.author_id),
    ].filter(Boolean))
  );

  let profileMap: Record<string, string> = {};
  if (profileIds.length > 0) {
    const { data: profiles } = await supabase
      .from('profiles')
      .select('id, full_name')
      .in('id', profileIds);
    profileMap = Object.fromEntries(
      (profiles ?? []).map((p) => [p.id, p.full_name])
    );
  }

  const commentsByTicket: Record<string, TicketCommentItem[]> = {};
  for (const c of commentList) {
    const list = commentsByTicket[c.ticket_id] ?? [];
    list.push({
      id: c.id,
      body: c.body,
      is_internal: c.is_internal,
      created_at: c.created_at,
      author_name: profileMap[c.author_id] ?? 'Usuario',
    });
    commentsByTicket[c.ticket_id] = list;
  }

  // Código estandarizado secuencial (TK-001, TK-002...) del más antiguo al más reciente
  const total = ticketList.length;
  const enrichedTickets: TicketListItem[] = ticketList.map((t, index) => ({
    id: t.id,
    code: `TK-${String(total - index).padStart(3, '0')}`,
    title: t.title,
    description: t.description,
    status: t.status,
    priority: t.priority,
    created_at: t.created_at,
    requester_name: profileMap[t.requester_id] ?? 'Usuario',
    comments: commentsByTicket[t.id] ?? [],
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
          <Ticket className="h-6 w-6 text-neon-blue" />
          Mesa de Ayuda
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          {profile.role === 'ADMIN_TI'
            ? 'Todos los requerimientos e incidencias registradas en TI'
            : 'Tus tickets de soporte e incidencias técnicas'}
        </p>
      </div>

      {error ? (
        <div className="glass-card rounded-2xl p-6 text-center text-sm text-red-400 flex items-center justify-center gap-2">
          <AlertCircle className="h-4 w-4" />
          <span>Error al conectar con la base de datos de tickets: {error.message}</span>
        </div>
      ) : (
        <TicketsBoard
          tickets={enrichedTickets}
          isAdmin={profile.role === 'ADMIN_TI'}
          currentUserName={profile.full_name}
        />
      )}
    </div>
  );
}
