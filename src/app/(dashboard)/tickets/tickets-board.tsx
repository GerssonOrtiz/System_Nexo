'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Clock, Search, Ticket, Plus } from 'lucide-react';
import { formatDate } from '@/lib/utils';
import type { TicketPriority, TicketStatus } from '@/lib/supabase/types';

export interface TicketListItem {
  id: string;
  title: string;
  status: TicketStatus;
  priority: TicketPriority;
  created_at: string;
}

const statusBadges: Record<TicketStatus, { label: string; className: string }> = {
  ABIERTO: { label: 'Abierto', className: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' },
  EN_PROGRESO: { label: 'En Progreso', className: 'bg-neon-blue/10 text-neon-blue border-neon-blue/20' },
  EN_ESPERA: { label: 'En Espera', className: 'bg-amber-500/10 text-amber-400 border-amber-500/20' },
  RESUELTO: { label: 'Resuelto', className: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20' },
  CERRADO: { label: 'Cerrado', className: 'bg-slate-500/10 text-slate-400 border-slate-500/20' },
};

const priorityBadges: Record<TicketPriority, { label: string; className: string }> = {
  BAJA: { label: 'Baja', className: 'text-slate-400' },
  MEDIA: { label: 'Media', className: 'text-neon-blue' },
  ALTA: { label: 'Alta', className: 'text-amber-400 font-semibold' },
  CRITICA: { label: 'Crítica', className: 'text-red-400 font-bold' },
};

const statusTabs: { value: 'ALL' | TicketStatus; label: string }[] = [
  { value: 'ALL', label: 'Todos' },
  { value: 'ABIERTO', label: 'Abiertos' },
  { value: 'EN_PROGRESO', label: 'En Progreso' },
  { value: 'EN_ESPERA', label: 'En Espera' },
  { value: 'RESUELTO', label: 'Resueltos' },
  { value: 'CERRADO', label: 'Cerrados' },
];

export function TicketsBoard({ tickets }: { tickets: TicketListItem[] }) {
  const [statusFilter, setStatusFilter] = useState<'ALL' | TicketStatus>('ALL');
  const [priorityFilter, setPriorityFilter] = useState<'ALL' | TicketPriority>('ALL');
  const [query, setQuery] = useState('');

  const counts = useMemo(() => {
    const map: Record<string, number> = { ALL: tickets.length };
    for (const t of tickets) {
      map[t.status] = (map[t.status] ?? 0) + 1;
    }
    return map;
  }, [tickets]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tickets.filter((t) => {
      if (statusFilter !== 'ALL' && t.status !== statusFilter) return false;
      if (priorityFilter !== 'ALL' && t.priority !== priorityFilter) return false;
      if (q && !t.title.toLowerCase().includes(q) && !t.id.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [tickets, statusFilter, priorityFilter, query]);

  if (tickets.length === 0) {
    return (
      <div className="glass-card rounded-2xl p-12 text-center">
        <div className="h-12 w-12 rounded-2xl bg-bg-elevated border border-white/10 flex items-center justify-center mx-auto text-slate-400 mb-3">
          <Ticket className="h-6 w-6" />
        </div>
        <h3 className="text-base font-semibold text-slate-200">No hay tickets registrados</h3>
        <p className="text-sm text-slate-400 mt-1 max-w-sm mx-auto">
          Crea tu primer ticket de soporte para que el equipo de soporte técnico lo atienda.
        </p>
        <div className="mt-5">
          <Link
            href="/tickets/nuevo"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl glass-card text-slate-200 text-xs font-medium border border-white/10 hover:border-neon-blue/30 transition-all"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Crear Ticket Ahora</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Status Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {statusTabs.map((tab) => {
          const active = statusFilter === tab.value;
          const count = counts[tab.value] ?? 0;
          return (
            <button
              key={tab.value}
              type="button"
              onClick={() => setStatusFilter(tab.value)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer flex items-center gap-1.5 ${
                active
                  ? 'bg-neon-blue/15 text-neon-blue border-neon-blue/30'
                  : 'bg-white/5 text-slate-400 border-white/10 hover:text-slate-200 hover:bg-white/10'
              }`}
            >
              <span>{tab.label}</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-black/30 text-slate-300">
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Search & Priority Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por título o ID..."
            className="w-full pl-10 pr-4 py-2 bg-bg-elevated border border-white/10 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-neon-blue"
          />
        </div>
        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value as 'ALL' | TicketPriority)}
          className="px-3.5 py-2 bg-bg-elevated border border-white/10 rounded-xl text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-neon-blue"
        >
          <option value="ALL">Todas las prioridades</option>
          <option value="CRITICA">Crítica</option>
          <option value="ALTA">Alta</option>
          <option value="MEDIA">Media</option>
          <option value="BAJA">Baja</option>
        </select>
      </div>

      {/* Filtered List */}
      <div className="glass-card rounded-2xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-400">
            No se encontraron tickets con los filtros actuales.
          </div>
        ) : (
          <div className="divide-y divide-white/5">
            {filtered.map((ticket) => {
              const status = statusBadges[ticket.status] || {
                label: ticket.status,
                className: 'bg-slate-800 text-slate-300',
              };
              const priority = priorityBadges[ticket.priority] || {
                label: ticket.priority,
                className: 'text-slate-300',
              };

              return (
                <Link
                  key={ticket.id}
                  href={`/tickets/${ticket.id}`}
                  className="p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 hover:bg-neon-blue/5 transition-colors block"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="text-[11px] font-mono text-slate-500">
                        #{ticket.id.slice(0, 8)}
                      </span>
                      <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full border ${status.className}`}>
                        {status.label}
                      </span>
                      <span className="text-xs text-slate-500">&bull;</span>
                      <span className={`text-xs ${priority.className}`}>
                        Prioridad {priority.label}
                      </span>
                    </div>
                    <h3 className="text-base font-semibold text-slate-100 hover:text-neon-blue transition-colors truncate">
                      {ticket.title}
                    </h3>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-400 shrink-0">
                    <Clock className="h-3.5 w-3.5 text-slate-500" />
                    <span>{formatDate(ticket.created_at)}</span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
