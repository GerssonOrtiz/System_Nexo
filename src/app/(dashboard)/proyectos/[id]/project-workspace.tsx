'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import {
  ArrowLeft,
  Pin,
  Trash2,
  Plus,
  Search,
  Clock,
  Lightbulb,
  TrendingUp,
  StickyNote,
  BookMarked,
  CheckCircle2,
  Settings2,
  X,
  MessageSquare,
  Send,
  Maximize2,
} from 'lucide-react';
import {
  createProjectEntry,
  togglePinProjectEntry,
  deleteProjectEntry,
  updateProject,
  deleteProject,
  createEntryNote,
  deleteEntryNote,
} from '@/actions/projects';
import { formatDate } from '@/lib/utils';
import type {
  Project,
  ProjectEntry,
  ProjectEntryKind,
  ProjectEntryNote,
  ProjectStatus,
} from '@/lib/supabase/types';

interface ProjectWorkspaceProps {
  project: Project;
  initialEntries: ProjectEntry[];
  initialNotes: ProjectEntryNote[];
}

const KIND_META: Record<
  ProjectEntryKind,
  { label: string; className: string; icon: typeof Lightbulb }
> = {
  IDEA: {
    label: 'Idea',
    className: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    icon: Lightbulb,
  },
  PROGRESO: {
    label: 'Progreso',
    className: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    icon: TrendingUp,
  },
  APUNTE: {
    label: 'Apunte',
    className: 'bg-sky-500/10 text-sky-400 border-sky-500/20',
    icon: StickyNote,
  },
  BITACORA: {
    label: 'Bitácora',
    className: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
    icon: BookMarked,
  },
  DECISION: {
    label: 'Decisión',
    className: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
    icon: CheckCircle2,
  },
};

const STATUS_META: Record<ProjectStatus, { label: string; className: string }> = {
  ACTIVO: {
    label: 'Activo',
    className: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  },
  EN_PAUSA: {
    label: 'En Pausa',
    className: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  },
  COMPLETADO: {
    label: 'Completado',
    className: 'bg-sky-500/10 text-sky-400 border-sky-500/20',
  },
  ARCHIVADO: {
    label: 'Archivado',
    className: 'bg-slate-500/10 text-slate-400 border-slate-500/20',
  },
};

export function ProjectWorkspace({
  project,
  initialEntries,
  initialNotes,
}: ProjectWorkspaceProps) {
  const router = useRouter();
  const [kindFilter, setKindFilter] = useState<'TODAS' | ProjectEntryKind>('TODAS');
  const [search, setSearch] = useState('');
  const [activeEntryId, setActiveEntryId] = useState<string | null>(null);
  const [noteText, setNoteText] = useState('');
  const [savingNote, setSavingNote] = useState(false);

  const notesByEntry = useMemo(() => {
    const map: Record<string, ProjectEntryNote[]> = {};
    for (const n of initialNotes) {
      if (!map[n.entry_id]) map[n.entry_id] = [];
      map[n.entry_id]!.push(n);
    }
    return map;
  }, [initialNotes]);

  const activeEntry = useMemo(
    () => initialEntries.find((e) => e.id === activeEntryId) ?? null,
    [initialEntries, activeEntryId]
  );

  // Quick-add state
  const [kind, setKind] = useState<ProjectEntryKind>('APUNTE');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isPinned, setIsPinned] = useState(false);
  const [saving, setSaving] = useState(false);

  // Edit project modal state
  const [editOpen, setEditOpen] = useState(false);
  const [pName, setPName] = useState(project.name);
  const [pDesc, setPDesc] = useState(project.description ?? '');
  const [pStatus, setPStatus] = useState<ProjectStatus>(project.status);
  const [pProgress, setPProgress] = useState(project.progress);
  const [pTags, setPTags] = useState(project.tags.join(', '));
  const [updatingProject, setUpdatingProject] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return initialEntries.filter((e) => {
      if (kindFilter !== 'TODAS' && e.kind !== kindFilter) return false;
      if (!q) return true;
      return (
        (e.title ?? '').toLowerCase().includes(q) ||
        e.content.toLowerCase().includes(q)
      );
    });
  }, [initialEntries, kindFilter, search]);

  const pinnedEntries = filtered.filter((e) => e.is_pinned);
  const timelineEntries = filtered.filter((e) => !e.is_pinned);

  async function handleAddEntry(e: React.FormEvent) {
    e.preventDefault();
    if (!content.trim()) return;
    setSaving(true);
    const res = await createProjectEntry({
      projectId: project.id,
      kind,
      title,
      content,
      isPinned,
    });
    setSaving(false);

    if (!res.success) {
      toast.error(res.error);
      return;
    }

    toast.success('Entrada registrada');
    setTitle('');
    setContent('');
    setIsPinned(false);
    router.refresh();
  }

  async function handleTogglePin(entry: ProjectEntry) {
    const res = await togglePinProjectEntry({
      entryId: entry.id,
      projectId: project.id,
      isPinned: !entry.is_pinned,
    });
    if (!res.success) {
      toast.error(res.error);
      return;
    }
    router.refresh();
  }

  async function handleDeleteEntry(entryId: string) {
    const res = await deleteProjectEntry({
      entryId,
      projectId: project.id,
    });
    if (!res.success) {
      toast.error(res.error);
      return;
    }
    if (activeEntryId === entryId) setActiveEntryId(null);
    toast.success('Entrada eliminada');
    router.refresh();
  }

  async function handleAddNote(e: React.FormEvent) {
    e.preventDefault();
    if (!activeEntryId || !noteText.trim()) return;
    setSavingNote(true);
    const res = await createEntryNote({
      entryId: activeEntryId,
      projectId: project.id,
      content: noteText,
    });
    setSavingNote(false);
    if (!res.success) {
      toast.error(res.error);
      return;
    }
    setNoteText('');
    toast.success('Observación agregada');
    router.refresh();
  }

  async function handleDeleteNote(noteId: string) {
    const res = await deleteEntryNote({
      noteId,
      projectId: project.id,
    });
    if (!res.success) {
      toast.error(res.error);
      return;
    }
    toast.success('Observación eliminada');
    router.refresh();
  }

  async function handleUpdateProject(e: React.FormEvent) {
    e.preventDefault();
    setUpdatingProject(true);
    const res = await updateProject({
      projectId: project.id,
      name: pName,
      description: pDesc,
      status: pStatus,
      progress: pProgress,
      color: project.color,
      tags: pTags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
    });
    setUpdatingProject(false);
    if (!res.success) {
      toast.error(res.error);
      return;
    }
    toast.success('Proyecto actualizado');
    setEditOpen(false);
    router.refresh();
  }

  async function handleDeleteProject() {
    if (!confirm('¿Eliminar este proyecto? (Borrado lógico)')) return;
    const res = await deleteProject({ projectId: project.id });
    if (!res.success) {
      toast.error(res.error);
      return;
    }
    toast.success('Proyecto eliminado');
    router.push('/proyectos');
  }

  const statusMeta = STATUS_META[project.status];

  function renderEntryCard(entry: ProjectEntry) {
    const meta = KIND_META[entry.kind];
    const Icon = meta.icon;
    const notesCount = notesByEntry[entry.id]?.length ?? 0;

    return (
      <div
        key={entry.id}
        onClick={() => setActiveEntryId(entry.id)}
        className={`group cursor-pointer glass-card rounded-xl p-3.5 flex flex-col justify-between gap-2.5 border transition-all hover:border-neon-blue/40 ${
          entry.is_pinned ? 'border-amber-500/30 bg-amber-500/[0.03]' : 'border-white/5'
        }`}
      >
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <span
                className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full border shrink-0 ${meta.className}`}
              >
                <Icon className="h-2.5 w-2.5" />
                {meta.label}
              </span>
              {entry.is_pinned && (
                <Pin className="h-3 w-3 text-amber-400 shrink-0" />
              )}
            </div>

            <div className="flex items-center gap-0.5 shrink-0" onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                onClick={() => handleTogglePin(entry)}
                title={entry.is_pinned ? 'Desfijar' : 'Fijar nota'}
                className={`p-1 rounded-md transition-colors ${
                  entry.is_pinned
                    ? 'text-amber-400 hover:bg-amber-500/10'
                    : 'text-slate-500 hover:text-white hover:bg-white/5'
                }`}
              >
                <Pin className="h-3 w-3" />
              </button>
              <button
                type="button"
                onClick={() => handleDeleteEntry(entry.id)}
                title="Eliminar entrada"
                className="p-1 rounded-md text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-colors"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          </div>

          {entry.title && (
            <h4 className="text-xs font-bold text-white truncate">{entry.title}</h4>
          )}

          <p className="text-xs text-slate-300/90 whitespace-pre-wrap line-clamp-3 leading-relaxed">
            {entry.content}
          </p>
        </div>

        <div className="pt-2 border-t border-white/5 flex items-center justify-between text-[10px] text-slate-500">
          <div className="flex items-center gap-2.5">
            <span className="flex items-center gap-1">
              <Clock className="h-2.5 w-2.5" />
              {formatDate(entry.created_at)}
            </span>
            <span className="flex items-center gap-1 text-slate-400">
              <MessageSquare className="h-2.5 w-2.5" />
              {notesCount}
            </span>
          </div>
          <span className="text-neon-blue/80 group-hover:text-neon-blue flex items-center gap-1 font-medium">
            <Maximize2 className="h-2.5 w-2.5" />
            Abrir
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Back link + Header */}
      <div className="space-y-4">
        <Link
          href="/proyectos"
          className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Volver a Proyectos
        </Link>

        <div className="glass-card rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2 min-w-0">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-2xl font-bold text-white">{project.name}</h1>
              <span
                className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${statusMeta.className}`}
              >
                {statusMeta.label}
              </span>
            </div>
            {project.description && (
              <p className="text-sm text-slate-400">{project.description}</p>
            )}
            <div className="flex items-center gap-4 pt-1 flex-wrap">
              <div className="flex items-center gap-2">
                <div className="h-1.5 w-32 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-neon-blue"
                    style={{ width: `${Math.min(100, Math.max(0, project.progress))}%` }}
                  />
                </div>
                <span className="text-xs font-semibold text-slate-200">
                  {project.progress}%
                </span>
              </div>
              {project.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {project.tags.map((t) => (
                    <span
                      key={t}
                      className="text-[10px] px-2 py-0.5 rounded-md bg-white/5 text-slate-300 border border-white/10"
                    >
                      #{t}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setEditOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-slate-200"
            >
              <Settings2 className="h-3.5 w-3.5" />
              Editar
            </button>
            <button
              type="button"
              onClick={handleDeleteProject}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-xs font-medium text-red-400"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Eliminar
            </button>
          </div>
        </div>
      </div>

      {/* Quick-add entry form */}
      <form
        onSubmit={handleAddEntry}
        className="glass-card rounded-2xl p-5 space-y-3 border border-white/10"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {(Object.keys(KIND_META) as ProjectEntryKind[]).map((k) => {
              const meta = KIND_META[k];
              const Icon = meta.icon;
              const active = kind === k;
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => setKind(k)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border transition-all ${
                    active
                      ? meta.className
                      : 'bg-bg-elevated/60 text-slate-400 border-white/5 hover:text-white'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {meta.label}
                </button>
              );
            })}
          </div>

          <label className="inline-flex items-center gap-1.5 text-xs text-slate-400 cursor-pointer">
            <input
              type="checkbox"
              checked={isPinned}
              onChange={(e) => setIsPinned(e.target.checked)}
              className="rounded border-white/20 bg-bg-elevated accent-amber-400"
            />
            Fijar arriba
          </label>
        </div>

        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Título (opcional)"
          className="w-full px-3 py-2 rounded-xl bg-bg-elevated border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-neon-blue/50"
        />

        <textarea
          rows={3}
          required
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Escribe tu idea, avance, apunte o entrada de bitácora (soporta texto/Markdown)..."
          className="w-full px-3 py-2 rounded-xl bg-bg-elevated border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-neon-blue/50 resize-y"
        />

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-neon-blue/15 hover:bg-neon-blue/25 border border-neon-blue/30 text-neon-blue text-sm font-medium disabled:opacity-50"
          >
            <Plus className="h-4 w-4" />
            {saving ? 'Guardando...' : 'Agregar entrada'}
          </button>
        </div>
      </form>

      {/* Filter bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {(['TODAS', 'IDEA', 'PROGRESO', 'APUNTE', 'BITACORA', 'DECISION'] as const).map(
            (k) => {
              const active = kindFilter === k;
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => setKindFilter(k)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-all ${
                    active
                      ? 'bg-neon-blue/15 text-neon-blue border-neon-blue/30'
                      : 'bg-bg-elevated/60 text-slate-400 border-white/5 hover:text-white'
                  }`}
                >
                  {k === 'TODAS' ? 'Todas' : KIND_META[k].label}
                </button>
              );
            }
          )}
        </div>

        <div className="relative w-full md:w-64">
          <Search className="h-4 w-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar en entradas..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-bg-elevated border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-neon-blue/50"
          />
        </div>
      </div>

      {/* Pinned section */}
      {pinnedEntries.length > 0 && (
        <div className="space-y-2.5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
            <Pin className="h-3.5 w-3.5" />
            Notas fijadas ({pinnedEntries.length})
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {pinnedEntries.map(renderEntryCard)}
          </div>
        </div>
      )}

      {/* Timeline section */}
      <div className="space-y-2.5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Bitácora y apuntes ({timelineEntries.length})
        </h3>
        {timelineEntries.length === 0 && pinnedEntries.length === 0 ? (
          <div className="glass-card rounded-2xl p-10 text-center text-sm text-slate-400">
            Aún no hay entradas registradas en este proyecto.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {timelineEntries.map(renderEntryCard)}
          </div>
        )}
      </div>

      {/* Floating Entry Detail & Observations Modal */}
      {activeEntry && (() => {
        const meta = KIND_META[activeEntry.kind];
        const Icon = meta.icon;
        const entryNotes = notesByEntry[activeEntry.id] ?? [];
        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
            onClick={() => setActiveEntryId(null)}
          >
            <div
              className="glass-card rounded-2xl w-full max-w-2xl max-h-[85vh] flex flex-col border border-white/10 overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal header */}
              <div className="p-5 border-b border-white/10 flex items-start justify-between gap-3 shrink-0">
                <div className="space-y-1.5 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${meta.className}`}
                    >
                      <Icon className="h-3 w-3" />
                      {meta.label}
                    </span>
                    <span className="text-[11px] text-slate-500 flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {formatDate(activeEntry.created_at)}
                    </span>
                  </div>
                  {activeEntry.title && (
                    <h2 className="text-lg font-bold text-white">{activeEntry.title}</h2>
                  )}
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleTogglePin(activeEntry)}
                    title={activeEntry.is_pinned ? 'Desfijar' : 'Fijar nota'}
                    className={`p-1.5 rounded-lg transition-colors ${
                      activeEntry.is_pinned
                        ? 'text-amber-400 hover:bg-amber-500/10'
                        : 'text-slate-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <Pin className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteEntry(activeEntry.id)}
                    title="Eliminar entrada"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveEntryId(null)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5"
                    aria-label="Cerrar detalle"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>

              {/* Modal body */}
              <div className="p-5 overflow-y-auto space-y-5 flex-1">
                <div className="text-sm text-slate-200 whitespace-pre-wrap leading-relaxed">
                  {activeEntry.content}
                </div>

                {/* Observations */}
                <div className="pt-4 border-t border-white/10 space-y-3">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <MessageSquare className="h-3.5 w-3.5 text-neon-blue" />
                    Observaciones ({entryNotes.length})
                  </h3>

                  {entryNotes.length === 0 ? (
                    <p className="text-xs text-slate-500">
                      Aún no hay observaciones en esta entrada.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {entryNotes.map((n) => (
                        <div
                          key={n.id}
                          className="rounded-xl bg-bg-elevated/80 border border-white/5 p-3 flex items-start justify-between gap-2"
                        >
                          <div className="space-y-1 min-w-0">
                            <p className="text-xs text-slate-200 whitespace-pre-wrap leading-relaxed">
                              {n.content}
                            </p>
                            <span className="text-[10px] text-slate-500 flex items-center gap-1">
                              <Clock className="h-2.5 w-2.5" />
                              {formatDate(n.created_at)}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDeleteNote(n.id)}
                            title="Eliminar observación"
                            className="p-1 rounded-md text-slate-500 hover:text-red-400 hover:bg-red-500/10 shrink-0"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Add observation form */}
              <form
                onSubmit={handleAddNote}
                className="p-4 border-t border-white/10 bg-bg-elevated/40 flex gap-2 shrink-0"
              >
                <input
                  type="text"
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  placeholder="Agregar una observación rápida..."
                  className="flex-1 px-3 py-2 rounded-xl bg-bg-elevated border border-white/10 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-neon-blue/50"
                />
                <button
                  type="submit"
                  disabled={savingNote || !noteText.trim()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-neon-blue/15 hover:bg-neon-blue/25 border border-neon-blue/30 text-neon-blue text-xs font-medium disabled:opacity-50"
                >
                  <Send className="h-3.5 w-3.5" />
                  {savingNote ? '...' : 'Agregar'}
                </button>
              </form>
            </div>
          </div>
        );
      })()}

      {/* Edit project modal */}
      {editOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="glass-card rounded-2xl w-full max-w-lg p-6 border border-white/10 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">Editar Proyecto</h2>
              <button
                type="button"
                onClick={() => setEditOpen(false)}
                className="text-slate-400 hover:text-white"
                aria-label="Cerrar modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateProject} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Nombre *
                </label>
                <input
                  type="text"
                  required
                  value={pName}
                  onChange={(e) => setPName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-bg-elevated border border-white/10 text-sm text-white focus:outline-none focus:border-neon-blue/50"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Descripción
                </label>
                <textarea
                  rows={3}
                  value={pDesc}
                  onChange={(e) => setPDesc(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-bg-elevated border border-white/10 text-sm text-white focus:outline-none focus:border-neon-blue/50 resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Estado
                  </label>
                  <select
                    value={pStatus}
                    onChange={(e) => setPStatus(e.target.value as ProjectStatus)}
                    className="w-full px-3 py-2 rounded-xl bg-bg-elevated border border-white/10 text-sm text-white focus:outline-none focus:border-neon-blue/50"
                  >
                    {Object.entries(STATUS_META).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Progreso ({pProgress}%)
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={pProgress}
                    onChange={(e) => setPProgress(Number(e.target.value))}
                    className="w-full accent-sky-400 mt-2"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Etiquetas (separadas por coma)
                </label>
                <input
                  type="text"
                  value={pTags}
                  onChange={(e) => setPTags(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-bg-elevated border border-white/10 text-sm text-white focus:outline-none focus:border-neon-blue/50"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditOpen(false)}
                  className="px-4 py-2 rounded-xl text-sm text-slate-300 hover:bg-white/5"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={updatingProject}
                  className="px-4 py-2 rounded-xl bg-neon-blue/20 hover:bg-neon-blue/30 border border-neon-blue/40 text-neon-blue text-sm font-medium disabled:opacity-50"
                >
                  {updatingProject ? 'Guardando...' : 'Guardar cambios'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
