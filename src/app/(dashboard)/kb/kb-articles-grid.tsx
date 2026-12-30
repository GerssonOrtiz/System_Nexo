'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  BookOpen,
  Clock,
  ExternalLink,
  Eye,
  Loader2,
  Pencil,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { formatDate } from '@/lib/utils';
import {
  deleteKbArticle,
  incrementArticleViews,
  updateKbArticle,
} from '@/actions/kb';

export interface KbArticleItem {
  id: string;
  slug: string;
  title: string;
  body_md: string;
  tags: string[];
  resource_url: string | null;
  is_published: boolean;
  view_count: number;
  created_at: string;
}

interface KbArticlesGridProps {
  articles: KbArticleItem[];
  isAdmin: boolean;
}

export function KbArticlesGrid({ articles, isAdmin }: KbArticlesGridProps) {
  const router = useRouter();
  const [selected, setSelected] = useState<KbArticleItem | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const [editTitle, setEditTitle] = useState('');
  const [editTags, setEditTags] = useState('');
  const [editUrl, setEditUrl] = useState('');
  const [editBody, setEditBody] = useState('');
  const [editPublished, setEditPublished] = useState(true);

  useEffect(() => {
    if (!selected) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && !saving && !deleting) {
        handleClose();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  function handleOpen(art: KbArticleItem) {
    setSelected(art);
    setIsEditing(false);
    setConfirmDelete(false);
    void incrementArticleViews(art.id);
  }

  function handleClose() {
    if (saving || deleting) return;
    setSelected(null);
    setIsEditing(false);
    setConfirmDelete(false);
  }

  function startEdit() {
    if (!selected) return;
    setEditTitle(selected.title);
    setEditTags(selected.tags.join(', '));
    setEditUrl(selected.resource_url ?? '');
    setEditBody(selected.body_md);
    setEditPublished(selected.is_published);
    setConfirmDelete(false);
    setIsEditing(true);
  }

  async function handleSaveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);

    const tags = editTags
      .split(',')
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean);

    const res = await updateKbArticle({
      articleId: selected.id,
      title: editTitle,
      bodyMd: editBody,
      tags,
      resourceUrl: editUrl,
      isPublished: editPublished,
    });

    setSaving(false);

    if (res.success) {
      toast.success('Artículo actualizado');
      setSelected({
        ...selected,
        title: editTitle.trim(),
        body_md: editBody.trim(),
        tags,
        resource_url: editUrl.trim() || null,
        is_published: editPublished,
      });
      setIsEditing(false);
      router.refresh();
    } else {
      toast.error(res.error);
    }
  }

  async function handleDelete() {
    if (!selected) return;
    setDeleting(true);

    const res = await deleteKbArticle({ articleId: selected.id });
    setDeleting(false);

    if (res.success) {
      toast.success('Artículo eliminado');
      setSelected(null);
      setIsEditing(false);
      setConfirmDelete(false);
      router.refresh();
    } else {
      toast.error(res.error);
    }
  }

  if (articles.length === 0) {
    return (
      <div className="glass-card rounded-2xl p-10 text-center">
        <BookOpen className="h-7 w-7 text-slate-500 mx-auto mb-2.5" />
        <h3 className="text-sm font-semibold text-slate-200">
          No hay artículos en Documentación
        </h3>
        <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
          Los manuales y guías técnicas creados por el equipo aparecerán aquí.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
        {articles.map((art) => (
          <button
            key={art.id}
            type="button"
            onClick={() => handleOpen(art)}
            className="group glass-card rounded-xl hover:border-neon-blue/35 p-4 flex flex-col justify-between transition-all shadow-md text-left cursor-pointer w-full min-h-[132px]"
          >
            <div className="space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div className="flex flex-wrap gap-1 min-w-0">
                  {art.tags.slice(0, 2).map((tag) => (
                    <span
                      key={tag}
                      className="text-[10px] font-semibold text-neon-blue bg-neon-blue/10 px-1.5 py-0.5 rounded border border-neon-blue/20"
                    >
                      #{tag}
                    </span>
                  ))}
                  {art.tags.length > 2 && (
                    <span className="text-[10px] text-slate-500 px-1 py-0.5">
                      +{art.tags.length - 2}
                    </span>
                  )}
                </div>

                {!art.is_published && (
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 shrink-0">
                    Borrador
                  </span>
                )}
              </div>

              <h3 className="text-sm font-bold text-white group-hover:text-neon-blue transition-colors line-clamp-2 leading-snug">
                {art.title}
              </h3>

              {art.resource_url && (
                <div className="inline-flex items-center gap-1 text-[11px] text-neon-blue/80 max-w-full">
                  <ExternalLink className="h-3 w-3 shrink-0" />
                  <span className="truncate">{art.resource_url}</span>
                </div>
              )}
            </div>

            <div className="mt-3 pt-2.5 border-t border-white/5 flex items-center justify-between text-[11px] text-slate-500">
              <div className="flex items-center gap-1">
                <Eye className="h-3 w-3" />
                <span>{art.view_count}</span>
              </div>
              <div className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                <span>{formatDate(art.created_at)}</span>
              </div>
            </div>
          </button>
        ))}
      </div>

      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          onClick={handleClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="kb-article-modal-title"
        >
          <div
            className="w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-2xl border border-slate-700/80 bg-slate-900/95 backdrop-blur-xl p-5 sm:p-6 shadow-2xl shadow-black/60"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 pb-4 mb-4 border-b border-slate-800">
              <div className="space-y-2 min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  {selected.tags.map((tag) => (
                    <span
                      key={tag}
                      className="text-[10px] font-semibold text-neon-blue bg-neon-blue/10 px-2 py-0.5 rounded border border-neon-blue/20"
                    >
                      #{tag}
                    </span>
                  ))}
                  {!selected.is_published && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                      Borrador
                    </span>
                  )}
                </div>

                <h2
                  id="kb-article-modal-title"
                  className="text-lg sm:text-xl font-bold text-white leading-snug"
                >
                  {isEditing ? 'Editar artículo' : selected.title}
                </h2>

                {!isEditing && (
                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400">
                    <div className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      <span>{formatDate(selected.created_at)}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Eye className="h-3.5 w-3.5" />
                      <span>{selected.view_count} vistas</span>
                    </div>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={handleClose}
                disabled={saving || deleting}
                aria-label="Cerrar artículo"
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors shrink-0 disabled:opacity-50"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {isEditing ? (
              <form onSubmit={handleSaveEdit} className="space-y-3.5">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 uppercase tracking-wider mb-1">
                    Título
                  </label>
                  <input
                    type="text"
                    required
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-950/70 border border-slate-700/80 rounded-xl text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-neon-blue/60"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 uppercase tracking-wider mb-1">
                      Etiquetas (coma)
                    </label>
                    <input
                      type="text"
                      value={editTags}
                      onChange={(e) => setEditTags(e.target.value)}
                      className="w-full px-3.5 py-2 bg-slate-950/70 border border-slate-700/80 rounded-xl text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-neon-blue/60"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 uppercase tracking-wider mb-1">
                      URL (opcional)
                    </label>
                    <input
                      type="url"
                      placeholder="https://..."
                      value={editUrl}
                      onChange={(e) => setEditUrl(e.target.value)}
                      className="w-full px-3.5 py-2 bg-slate-950/70 border border-slate-700/80 rounded-xl text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-neon-blue/60"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 uppercase tracking-wider mb-1">
                    Contenido (Markdown)
                  </label>
                  <textarea
                    required
                    rows={7}
                    value={editBody}
                    onChange={(e) => setEditBody(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-950/70 border border-slate-700/80 rounded-xl text-slate-100 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-neon-blue/60 resize-y leading-relaxed"
                  />
                </div>

                <label className="flex items-center gap-2 text-xs text-slate-300 font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editPublished}
                    onChange={(e) => setEditPublished(e.target.checked)}
                    className="rounded border-slate-700 bg-slate-950 text-neon-blue focus:ring-neon-blue/60"
                  />
                  <span>Publicado (visible para solicitantes)</span>
                </label>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    disabled={saving}
                    className="px-3.5 py-2 rounded-xl border border-slate-700 text-slate-300 hover:text-white hover:bg-white/5 text-xs font-medium transition-colors disabled:opacity-50"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-neon-blue/15 hover:bg-neon-blue/25 border border-neon-blue/40 text-neon-blue text-xs font-medium transition-all disabled:opacity-50"
                  >
                    {saving ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        <span>Guardando...</span>
                      </>
                    ) : (
                      <>
                        <Save className="h-3.5 w-3.5" />
                        <span>Guardar cambios</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            ) : (
              <>
                {selected.resource_url && (
                  <div className="mb-4">
                    <a
                      href={selected.resource_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-neon-blue/10 hover:bg-neon-blue/20 border border-neon-blue/30 text-neon-blue text-xs sm:text-sm font-medium transition-all max-w-full"
                    >
                      <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{selected.resource_url}</span>
                    </a>
                  </div>
                )}

                <div className="whitespace-pre-wrap text-sm text-slate-200 leading-relaxed font-sans bg-slate-950/50 border border-slate-800/80 rounded-xl p-4">
                  {selected.body_md}
                </div>

                {isAdmin && (
                  <div className="mt-4 pt-3 border-t border-slate-800 flex flex-wrap items-center justify-end gap-2">
                    {confirmDelete ? (
                      <>
                        <span className="text-xs text-rose-300 mr-1">
                          ¿Eliminar este artículo?
                        </span>
                        <button
                          type="button"
                          onClick={() => setConfirmDelete(false)}
                          disabled={deleting}
                          className="px-3 py-1.5 rounded-lg border border-slate-700 text-slate-300 hover:bg-white/5 text-xs font-medium disabled:opacity-50"
                        >
                          Cancelar
                        </button>
                        <button
                          type="button"
                          onClick={handleDelete}
                          disabled={deleting}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 text-rose-300 text-xs font-medium disabled:opacity-50"
                        >
                          {deleting ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="h-3.5 w-3.5" />
                          )}
                          <span>Confirmar</span>
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={startEdit}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-neon-blue/10 hover:bg-neon-blue/20 border border-neon-blue/30 text-neon-blue text-xs font-medium transition-colors"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          <span>Editar</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDelete(true)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-300 text-xs font-medium transition-colors"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Eliminar</span>
                        </button>
                      </>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
