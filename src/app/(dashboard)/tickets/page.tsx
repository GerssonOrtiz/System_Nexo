import { requireAuth } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import Link from 'next/link';
import { Ticket, Plus, AlertCircle } from 'lucide-react';
import { TicketsBoard, type TicketListItem } from './tickets-board';

export default async function TicketsPage() {
  const [profile, supabase] = await Promise.all([requireAuth(), createClient()]);

  const { data: tickets, error } = await supabase
    .from('tickets')
    .select('id, title, description, status, priority, created_at, requester_id')
    .is('deleted_at', null)
    .order('created_at', { ascending: false })
    .limit(100);

  const requesterIds = Array.from(
    new Set((tickets ?? []).map((t) => t.requester_id).filter(Boolean))
  );

  let requesterMap: Record<string, string> = {};
  if (requesterIds.length > 0) {
    const { data: profiles } = await supabase
      .from('profiles')
      .select('id, full_name')
      .in('id', requesterIds);
    requesterMap = Object.fromEntries(
      (profiles ?? []).map((p) => [p.id, p.full_name])
    );
  }

  const enrichedTickets: TicketListItem[] = (tickets ?? []).map((t) => ({
    id: t.id,
    title: t.title,
    description: t.description,
    status: t.status,
    priority: t.priority,
    created_at: t.created_at,
    requester_name: requesterMap[t.requester_id] ?? 'Usuario',
  }));

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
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

        <Link
          href="/tickets/nuevo"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-neon-blue/10 hover:bg-neon-blue/20 border border-neon-blue/30 text-neon-blue font-medium text-sm transition-all shadow-lg shadow-neon-blue/5 self-start"
        >
          <Plus className="h-4 w-4" />
          <span>Nuevo Ticket</span>
        </Link>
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
        />
      )}
    </div>
  );
}
