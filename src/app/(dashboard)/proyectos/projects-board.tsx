'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import {
  FolderKanban,
  Plus,
  Search,
  Clock,
  ArrowRight,
  FileText,
  X,
} from 'lucide-react';
import { createProject } from '@/actions/projects';
import { formatDate } from '@/lib/utils';
import type { Project, ProjectStatus } from '@/lib/supabase/types';

interface ProjectsBoardProps {
  initialProjects: Project[];
  entryCounts: Record<string, number>;
}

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

const COLOR_DOT: Record<string, string> = {
  sky: 'bg-sky-400',
  indigo: 'bg-indigo-400',
  emerald: 'bg-emerald-400',
  amber: 'bg-amber-400',
  rose: 'bg-rose-400',
  cyan: 'bg-cyan-400',
};

const COLORS = ['sky', 'indigo', 'emerald', 'amber', 'rose', 'cyan'] as const;

export function ProjectsBoard({ initialProjects, entryCounts }: ProjectsBoardProps) {
  const router = useRouter();
  const [statusFilter, setStatusFilter] = useState<'TODOS' | ProjectStatus>('TODOS');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<ProjectStatus>('ACTIVO');
  const [progress, setProgress] = useState(0);
  const [color, setColor] = useState<(typeof COLORS)[number]>('sky');
  const [tagsInput, setTagsInput] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return initialProjects.filter((p) => {
      if (statusFilter !== 'TODOS' && p.status !== statusFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        (p.description ?? '').toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [initialProjects, statusFilter, search]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    const tags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const res = await createProject({
      name,
      description,
      status,
      progress,
      color,
      tags,
    });
    setSubmitting(false);

    if (!res.success) {
      toast.error(res.error);
      return;
    }

    toast.success('Proyecto creado');
    setModalOpen(false);
    setName('');
    setDescription('');
    setStatus('ACTIVO');
    setProgress(0);
    setTagsInput('');
    router.refresh();
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
            <FolderKanban className="h-6 w-6 text-neon-blue" />
            Proyectos
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Ideas, progreso, apuntes y bitácora agrupados por proyecto
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-neon-blue/10 hover:bg-neon-blue/20 border border-neon-blue/30 text-neon-blue font-medium text-sm transition-all shadow-lg shadow-neon-blue/5 self-start"
        >
          <Plus className="h-4 w-4" />
          <span>Nuevo Proyecto</span>
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(['TODOS', 'ACTIVO', 'EN_PAUSA', 'COMPLETADO', 'ARCHIVADO'] as const).map((key) => {
            const active = statusFilter === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setStatusFilter(key)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-all ${
                  active
                    ? 'bg-neon-blue/15 text-neon-blue border-neon-blue/30'
                    : 'bg-bg-elevated/60 text-slate-400 border-white/5 hover:text-white'
                }`}
              >
                {key === 'TODOS' ? 'Todos' : STATUS_META[key].label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="h-4 w-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar proyecto o tag..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-bg-elevated border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-neon-blue/50"
          />
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.length === 0 && (
          <div className="col-span-full glass-card rounded-2xl p-12 text-center">
            <FolderKanban className="h-8 w-8 text-slate-500 mx-auto mb-3" />
            <h3 className="text-base font-semibold text-slate-200">
              No hay proyectos que coincidan
            </h3>
            <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
              Crea un nuevo proyecto para organizar tus ideas, avances, apuntes y bitácora.
            </p>
          </div>
        )}

        {filtered.map((p) => {
          const meta = STATUS_META[p.status];
          const count = entryCounts[p.id] ?? 0;
          const dot = COLOR_DOT[p.color] ?? 'bg-sky-400';

          return (
            <Link
              key={p.id}
              href={`/proyectos/${p.id}`}
              className="group glass-card rounded-2xl hover:border-neon-blue/30 p-6 flex flex-col justify-between transition-all shadow-md"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className={`h-2.5 w-2.5 rounded-full shrink-0 ${dot}`} />
                    <span className="text-xs text-slate-400 flex items-center gap-1">
                      <FileText className="h-3.5 w-3.5" />
                      {count} {count === 1 ? 'entrada' : 'entradas'}
                    </span>
                  </div>
                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border shrink-0 ${meta.className}`}
                  >
                    {meta.label}
                  </span>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-white group-hover:text-neon-blue transition-colors truncate">
                    {p.name}
                  </h3>
                  {p.description && (
                    <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                      {p.description}
                    </p>
                  )}
                </div>

                {/* Progress bar */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-500">Progreso</span>
                    <span className="text-slate-200 font-semibold">{p.progress}%</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-white/5 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${dot}`}
                      style={{ width: `${Math.min(100, Math.max(0, p.progress))}%` }}
                    />
                  </div>
                </div>

                {p.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {p.tags.slice(0, 4).map((tag) => (
                      <span
                        key={tag}
                        className="text-[10px] px-2 py-0.5 rounded-md bg-white/5 text-slate-300 border border-white/10"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-5 pt-4 border-t border-white/5 flex items-center justify-between text-xs text-slate-500">
                <div className="flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5" />
                  <span>{formatDate(p.updated_at)}</span>
                </div>
                <span className="text-neon-blue flex items-center gap-1 font-semibold group-hover:translate-x-1 transition-transform">
                  Abrir <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Create Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="glass-card rounded-2xl w-full max-w-lg p-6 border border-white/10 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">Nuevo Proyecto</h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-slate-400 hover:text-white"
                aria-label="Cerrar modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Nombre *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ej. Rediseño red interna Lab"
                  className="w-full px-3 py-2 rounded-xl bg-bg-elevated border border-white/10 text-sm text-white focus:outline-none focus:border-neon-blue/50"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Descripción
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Objetivo general del proyecto..."
                  className="w-full px-3 py-2 rounded-xl bg-bg-elevated border border-white/10 text-sm text-white focus:outline-none focus:border-neon-blue/50 resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Estado
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as ProjectStatus)}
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
                    Progreso ({progress}%)
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={progress}
                    onChange={(e) => setProgress(Number(e.target.value))}
                    className="w-full accent-sky-400 mt-2"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Color identificador
                </label>
                <div className="flex gap-2">
                  {COLORS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setColor(c)}
                      className={`h-7 w-7 rounded-full ${COLOR_DOT[c]} transition-transform ${
                        color === c ? 'ring-2 ring-white scale-110' : 'opacity-60 hover:opacity-100'
                      }`}
                      aria-label={`Color ${c}`}
                    />
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Etiquetas (separadas por coma)
                </label>
                <input
                  type="text"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  placeholder="infra, hardware, automatizacion"
                  className="w-full px-3 py-2 rounded-xl bg-bg-elevated border border-white/10 text-sm text-white focus:outline-none focus:border-neon-blue/50"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-sm text-slate-300 hover:bg-white/5"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-xl bg-neon-blue/20 hover:bg-neon-blue/30 border border-neon-blue/40 text-neon-blue text-sm font-medium disabled:opacity-50"
                >
                  {submitting ? 'Guardando...' : 'Crear Proyecto'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
