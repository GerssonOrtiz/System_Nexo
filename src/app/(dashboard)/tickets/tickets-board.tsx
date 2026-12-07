'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Clock,
  Search,
  Ticket,
  Plus,
  User,
  X,
  Trash2,
  Loader2,
  MessageSquare,
  Send,
  Lock,
} from 'lucide-react';
import { formatDate } from '@/lib/utils';
import {
  addComment,
  createTicket,
  deleteTicket,
  getTicketComments,
  updateTicketStatus,
  type TicketCommentItem,
} from '@/actions/tickets';
import { toast } from 'sonner';
import type { TicketPriority, TicketStatus } from '@/lib/supabase/types';

export interface TicketListItem {
  id: string;
  title: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
  created_at: string;
  requester_name: string;
}

const statusBadges: Record<TicketStatus, { label: string; className: string }> = {
  ABIERTO: { label: 'Abierto', className: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' },
  EN_PROGRESO: { label: 'En Progreso', className: 'bg-neon-blue/10 text-neon-blue border-neon-blue/20' },
  EN_ESPERA: { label: 'En Espera', className: 'bg-amber-500/10 text-amber-400 border-amber-500/20' },
  RESUELTO: { label: 'Resuelto', className: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20' },
  CERRADO: { label: 'Cerrado', className: 'bg-slate-500/10 text-slate-400 border-slate-500/20' },
};

const priorityBadges: Record<TicketPriority, { label: string; className: string }> = {
  BAJA: { label: 'Baja', className: 'bg-slate-500/10 text-slate-400 border-slate-500/20' },
  MEDIA: { label: 'Media', className: 'bg-neon-blue/10 text-neon-blue border-neon-blue/20' },
  ALTA: { label: 'Alta', className: 'bg-amber-500/10 text-amber-400 border-amber-500/20' },
  CRITICA: { label: 'Crítica', className: 'bg-red-500/10 text-red-400 border-red-500/20 font-semibold' },
};

const statusTabs: { value: 'ALL' | TicketStatus; label: string }[] = [
  { value: 'ALL', label: 'Todos' },
  { value: 'ABIERTO', label: 'Abiertos' },
  { value: 'EN_PROGRESO', label: 'En Progreso' },
  { value: 'EN_ESPERA', label: 'En Espera' },
  { value: 'RESUELTO', label: 'Resueltos' },
  { value: 'CERRADO', label: 'Cerrados' },
];

export function TicketsBoard({
  tickets: initialTickets,
  isAdmin,
  currentUserName,
}: {
  tickets: TicketListItem[];
  isAdmin: boolean;
  currentUserName: string;
}) {
  const router = useRouter();
  const [tickets, setTickets] = useState<TicketListItem[]>(initialTickets);
  const [statusFilter, setStatusFilter] = useState<'ALL' | TicketStatus>('ALL');
  const [priorityFilter, setPriorityFilter] = useState<'ALL' | TicketPriority>('ALL');
  const [query, setQuery] = useState('');

  // Detail modal state
  const [selected, setSelected] = useState<TicketListItem | null>(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [comments, setComments] = useState<TicketCommentItem[]>([]);
  const [loadingComments, setLoadingComments] = useState(false);
  const [commentBody, setCommentBody] = useState('');
  const [isInternal, setIsInternal] = useState(false);
  const [sendingComment, setSendingComment] = useState(false);

  // Create modal state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newPriority, setNewPriority] = useState<TicketPriority>('MEDIA');
  const [newDescription, setNewDescription] = useState('');
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (!selected) {
      setComments([]);
      return;
    }
    let cancelled = false;
    setLoadingComments(true);
    getTicketComments(selected.id).then((res) => {
      if (cancelled) return;
      setLoadingComments(false);
      if (res.success && res.data) {
        setComments(res.data);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [selected?.id]);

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
      if (
        q &&
        !t.title.toLowerCase().includes(q) &&
        !t.id.toLowerCase().includes(q) &&
        !t.requester_name.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [tickets, statusFilter, priorityFilter, query]);

  async function handleCreateTicket(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    const res = await createTicket({
      title: newTitle,
      priority: newPriority,
      description: newDescription,
    });
    setCreating(false);

    if (res.success && res.data) {
      toast.success('Ticket creado correctamente');
      const created: TicketListItem = {
        id: res.data.id,
        title: newTitle.trim(),
        description: newDescription.trim(),
        status: 'ABIERTO',
        priority: newPriority,
        created_at: new Date().toISOString(),
        requester_name: currentUserName,
      };
      setTickets((prev) => [created, ...prev]);
      setNewTitle('');
      setNewPriority('MEDIA');
      setNewDescription('');
      setShowCreateModal(false);
      router.refresh();
    } else if (!res.success) {
      toast.error(res.error);
    }
  }

  async function handleStatusChange(nextStatus: TicketStatus) {
    if (!selected || !isAdmin) return;
    setUpdatingStatus(true);
    const res = await updateTicketStatus({ ticketId: selected.id, status: nextStatus });
    setUpdatingStatus(false);

    if (res.success) {
      toast.success('Estado actualizado');
      setTickets((prev) =>
        prev.map((t) => (t.id === selected.id ? { ...t, status: nextStatus } : t))
      );
      setSelected((prev) => (prev ? { ...prev, status: nextStatus } : null));
      router.refresh();
    } else {
      toast.error(res.error);
    }
  }

  async function handleDelete() {
    if (!selected) return;
    if (!confirm('¿Estás seguro de que deseas eliminar este ticket?')) return;

    setDeleting(true);
    const res = await deleteTicket({ ticketId: selected.id });
    setDeleting(false);

    if (res.success) {
      toast.success('Ticket eliminado');
      setTickets((prev) => prev.filter((t) => t.id !== selected.id));
      setSelected(null);
      router.refresh();
    } else {
      toast.error(res.error);
    }
  }

  async function handleAddComment(e: React.FormEvent) {
    e.preventDefault();
    if (!selected || !commentBody.trim()) return;

    setSendingComment(true);
    const res = await addComment({
      ticketId: selected.id,
      body: commentBody.trim(),
      isInternal: isAdmin ? isInternal : false,
    });
    setSendingComment(false);

    if (res.success) {
      const added: TicketCommentItem = {
        id: crypto.randomUUID(),
        body: commentBody.trim(),
        is_internal: isAdmin ? isInternal : false,
        created_at: new Date().toISOString(),
        author_name: currentUserName,
      };
      setComments((prev) => [...prev, added]);
      setCommentBody('');
      setIsInternal(false);
      toast.success('Comentario agregado');
    } else {
      toast.error(res.error);
    }
  }

  return (
    <div className="space-y-4">
      {/* Top Action Bar: Status Tabs + New Ticket */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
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

        <button
          type="button"
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-neon-blue/15 hover:bg-neon-blue/25 border border-neon-blue/30 text-neon-blue font-medium text-sm transition-all shadow-lg shadow-neon-blue/5 self-start cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Nuevo Ticket</span>
        </button>
      </div>

      {/* Search & Priority Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por título, solicitante o ID..."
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

      {/* Structured Table-like List */}
      {tickets.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center">
          <div className="h-12 w-12 rounded-2xl bg-bg-elevated border border-white/10 flex items-center justify-center mx-auto text-slate-400 mb-3">
            <Ticket className="h-6 w-6" />
          </div>
          <h3 className="text-base font-semibold text-slate-200">No hay tickets registrados</h3>
          <p className="text-sm text-slate-400 mt-1 max-w-sm mx-auto">
            Crea tu primer ticket de soporte para que el equipo de soporte técnico lo atienda.
          </p>
          <div className="mt-5">
            <button
              type="button"
              onClick={() => setShowCreateModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl glass-card text-slate-200 text-xs font-medium border border-white/10 hover:border-neon-blue/30 transition-all cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Crear Ticket Ahora</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="glass-card rounded-2xl overflow-hidden">
          <div className="hidden md:grid md:grid-cols-12 gap-4 px-5 py-3 border-b border-white/10 text-[11px] font-semibold uppercase tracking-wider text-slate-400 bg-white/[0.02]">
            <div className="col-span-5">Ticket</div>
            <div className="col-span-2">Solicitante</div>
            <div className="col-span-2">Estado</div>
            <div className="col-span-1">Prioridad</div>
            <div className="col-span-2 text-right">Fecha</div>
          </div>

          {filtered.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-400">
              No se encontraron tickets con los filtros actuales.
            </div>
          ) : (
            <div className="divide-y divide-white/5">
              {filtered.map((ticket) => {
                const status = statusBadges[ticket.status] || {
                  label: ticket.status,
                  className: 'bg-slate-800 text-slate-300 border-white/10',
                };
                const priority = priorityBadges[ticket.priority] || {
                  label: ticket.priority,
                  className: 'bg-slate-800 text-slate-300 border-white/10',
                };

                return (
                  <button
                    key={ticket.id}
                    type="button"
                    onClick={() => setSelected(ticket)}
                    className="w-full text-left px-5 py-4 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-4 items-center hover:bg-neon-blue/5 transition-colors cursor-pointer"
                  >
                    <div className="md:col-span-5 min-w-0 space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-mono text-neon-blue/80">
                          #{ticket.id.slice(0, 8)}
                        </span>
                        <h3 className="text-sm font-semibold text-slate-100 truncate">
                          {ticket.title}
                        </h3>
                      </div>
                      <p className="text-xs text-slate-400 truncate">
                        {ticket.description}
                      </p>
                    </div>

                    <div className="md:col-span-2 flex items-center gap-1.5 text-xs text-slate-300 truncate">
                      <User className="h-3.5 w-3.5 text-slate-500 shrink-0" />
                      <span className="truncate">{ticket.requester_name}</span>
                    </div>

                    <div className="md:col-span-2">
                      <span className={`inline-flex text-[11px] font-medium px-2.5 py-0.5 rounded-full border ${status.className}`}>
                        {status.label}
                      </span>
                    </div>

                    <div className="md:col-span-1">
                      <span className={`inline-flex text-[11px] px-2 py-0.5 rounded-full border ${priority.className}`}>
                        {priority.label}
                      </span>
                    </div>

                    <div className="md:col-span-2 flex items-center md:justify-end gap-1.5 text-xs text-slate-400">
                      <Clock className="h-3.5 w-3.5 text-slate-500 shrink-0" />
                      <span>{formatDate(ticket.created_at)}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Floating Create Ticket Modal */}
      {showCreateModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          onClick={() => setShowCreateModal(false)}
        >
          <div
            className="glass-card w-full max-w-lg rounded-2xl p-6 sm:p-7 shadow-2xl border border-white/15 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div>
                <h2 className="text-lg font-bold text-white">Nuevo Ticket de Soporte</h2>
                <p className="text-xs text-slate-400">Completa la información del requerimiento</p>
              </div>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateTicket} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Título / Asunto
                </label>
                <input
                  type="text"
                  required
                  minLength={3}
                  maxLength={150}
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Ej. Falla de red en laboratorio 2"
                  className="w-full px-3.5 py-2.5 bg-bg-elevated border border-white/10 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-neon-blue"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Prioridad
                </label>
                <select
                  value={newPriority}
                  onChange={(e) => setNewPriority(e.target.value as TicketPriority)}
                  className="w-full px-3.5 py-2.5 bg-bg-elevated border border-white/10 rounded-xl text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-neon-blue"
                >
                  <option value="BAJA">Baja</option>
                  <option value="MEDIA">Media</option>
                  <option value="ALTA">Alta</option>
                  <option value="CRITICA">Crítica</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Descripción detallada
                </label>
                <textarea
                  required
                  minLength={5}
                  maxLength={10000}
                  rows={4}
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="Describe qué ocurre, en qué equipo o área, y cómo reproducirlo..."
                  className="w-full px-3.5 py-2.5 bg-bg-elevated border border-white/10 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-neon-blue resize-y"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-slate-300 hover:bg-white/10 transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-neon-blue/20 hover:bg-neon-blue/30 border border-neon-blue/40 text-neon-blue font-semibold text-xs disabled:opacity-50 transition-colors cursor-pointer"
                >
                  {creating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
                  <span>Crear Ticket</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Floating Ticket Detail Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          onClick={() => setSelected(null)}
        >
          <div
            className="glass-card w-full max-w-2xl rounded-2xl p-6 sm:p-7 shadow-2xl border border-white/15 space-y-5 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-white/10">
              <div className="space-y-2 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-neon-blue font-semibold bg-neon-blue/10 px-2.5 py-0.5 rounded-md border border-neon-blue/20">
                    Ticket #{selected.id.slice(0, 8)}
                  </span>
                  <span className={`text-[11px] font-medium px-2.5 py-0.5 rounded-full border ${priorityBadges[selected.priority].className}`}>
                    Prioridad {priorityBadges[selected.priority].label}
                  </span>
                </div>
                <h2 className="text-xl font-bold text-white leading-snug">
                  {selected.title}
                </h2>
                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
                  <span className="inline-flex items-center gap-1.5">
                    <User className="h-3.5 w-3.5 text-slate-500" />
                    <strong className="text-slate-200">{selected.requester_name}</strong>
                  </span>
                  <span>&bull;</span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-slate-500" />
                    {formatDate(selected.created_at)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelected(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                aria-label="Cerrar"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-2">
              <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Descripción
              </h3>
              <div className="p-4 rounded-xl bg-bg-elevated border border-white/10 text-sm text-slate-200 whitespace-pre-wrap leading-relaxed">
                {selected.description}
              </div>
            </div>

            {/* Comments Section inside Modal */}
            <div className="space-y-3 pt-2 border-t border-white/10">
              <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <MessageSquare className="h-3.5 w-3.5 text-neon-blue" />
                <span>Comentarios ({comments.length})</span>
              </h3>

              {loadingComments ? (
                <div className="flex items-center gap-2 text-xs text-slate-400 py-3">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Cargando comentarios...</span>
                </div>
              ) : comments.length === 0 ? (
                <p className="text-xs text-slate-500 py-2">No hay comentarios aún.</p>
              ) : (
                <div className="space-y-2.5 max-h-52 overflow-y-auto pr-1">
                  {comments.map((c) => (
                    <div
                      key={c.id}
                      className={`p-3 rounded-xl border text-xs space-y-1 ${
                        c.is_internal
                          ? 'bg-amber-500/5 border-amber-500/20'
                          : 'bg-bg-elevated border-white/10'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400">
                        <span className="font-semibold text-slate-200 flex items-center gap-1.5">
                          {c.author_name}
                          {c.is_internal && (
                            <span className="inline-flex items-center gap-1 text-[10px] text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded">
                              <Lock className="h-2.5 w-2.5" />
                              Interno
                            </span>
                          )}
                        </span>
                        <span>{formatDate(c.created_at)}</span>
                      </div>
                      <p className="text-slate-200 whitespace-pre-wrap leading-relaxed">
                        {c.body}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              <form onSubmit={handleAddComment} className="space-y-2 pt-1">
                <textarea
                  rows={2}
                  value={commentBody}
                  onChange={(e) => setCommentBody(e.target.value)}
                  placeholder="Escribe un comentario o actualización..."
                  className="w-full px-3.5 py-2 bg-bg-elevated border border-white/10 rounded-xl text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-neon-blue resize-none"
                />
                <div className="flex items-center justify-between gap-2">
                  {isAdmin ? (
                    <label className="inline-flex items-center gap-1.5 text-xs text-slate-400 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isInternal}
                        onChange={(e) => setIsInternal(e.target.checked)}
                        className="rounded border-white/20 bg-bg-elevated"
                      />
                      <span>Nota interna (solo TI)</span>
                    </label>
                  ) : (
                    <span />
                  )}
                  <button
                    type="submit"
                    disabled={sendingComment || !commentBody.trim()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-neon-blue/15 hover:bg-neon-blue/25 border border-neon-blue/30 text-neon-blue text-xs font-medium disabled:opacity-50 transition-colors cursor-pointer"
                  >
                    {sendingComment ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Send className="h-3.5 w-3.5" />
                    )}
                    <span>Enviar</span>
                  </button>
                </div>
              </form>
            </div>

            {/* Footer Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/10">
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400">Estado:</span>
                {isAdmin ? (
                  <select
                    value={selected.status}
                    disabled={updatingStatus}
                    onChange={(e) => handleStatusChange(e.target.value as TicketStatus)}
                    className="px-3 py-1.5 rounded-lg bg-bg-elevated border border-white/10 text-xs text-slate-100 focus:outline-none focus:ring-2 focus:ring-neon-blue"
                  >
                    <option value="ABIERTO">Abierto</option>
                    <option value="EN_PROGRESO">En Progreso</option>
                    <option value="EN_ESPERA">En Espera</option>
                    <option value="RESUELTO">Resuelto</option>
                    <option value="CERRADO">Cerrado</option>
                  </select>
                ) : (
                  <span className={`text-xs font-medium px-2.5 py-1 rounded-full border ${statusBadges[selected.status].className}`}>
                    {statusBadges[selected.status].label}
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 disabled:opacity-50 transition-colors cursor-pointer"
              >
                {deleting ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Trash2 className="h-3.5 w-3.5" />
                )}
                <span>Eliminar ticket</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
