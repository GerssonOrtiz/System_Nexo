'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createKbArticle } from '@/actions/kb';
import { toast } from 'sonner';
import { BookOpen, Loader2, Plus, Save, X } from 'lucide-react';

export function NewKbArticleModal() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
  const [bodyMd, setBodyMd] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [resourceUrl, setResourceUrl] = useState('');
  const [isPublished, setIsPublished] = useState(true);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && !loading) {
        setOpen(false);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, loading]);

  function resetForm() {
    setTitle('');
    setSlug('');
    setSlugManuallyEdited(false);
    setBodyMd('');
    setTagInput('');
    setResourceUrl('');
    setIsPublished(true);
  }

  function handleClose() {
    if (loading) return;
    setOpen(false);
  }

  function handleTitleChange(val: string) {
    setTitle(val);
    if (!slugManuallyEdited) {
      const autoSlug = val
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '');
      setSlug(autoSlug);
    }
  }

  function handleSlugChange(val: string) {
    setSlug(val);
    setSlugManuallyEdited(val.trim().length > 0);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    const tags = tagInput
      .split(',')
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean);

    const res = await createKbArticle({
      title,
      slug,
      bodyMd,
      tags,
      resourceUrl,
      isPublished,
    });

    setLoading(false);

    if (res.success) {
      toast.success(
        isPublished
          ? 'Artículo publicado en la Base de Conocimiento'
          : 'Borrador guardado en la Base de Conocimiento'
      );
      resetForm();
      setOpen(false);
      router.refresh();
    } else {
      toast.error(res.error);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-neon-blue/10 hover:bg-neon-blue/20 border border-neon-blue/30 text-neon-blue font-medium text-sm transition-all shadow-lg shadow-neon-blue/5 self-start cursor-pointer"
      >
        <Plus className="h-4 w-4" />
        <span>Nuevo Artículo</span>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          onClick={handleClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="new-kb-article-title"
        >
          <div
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-700/80 bg-slate-900/95 backdrop-blur-xl p-6 sm:p-8 shadow-2xl shadow-black/60"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-5 mb-5 border-b border-slate-800">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-neon-blue/15 border border-neon-blue/30 flex items-center justify-center text-neon-blue">
                  <BookOpen className="h-5 w-5" />
                </div>
                <div>
                  <h2 id="new-kb-article-title" className="text-lg font-bold text-white">
                    Nuevo Artículo Técnico
                  </h2>
                  <p className="text-xs text-slate-400">
                    Publica guías, diagramas y resoluciones frecuentes
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleClose}
                disabled={loading}
                aria-label="Cerrar formulario"
                className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors disabled:opacity-50"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Título del artículo
                </label>
                <input
                  type="text"
                  required
                  placeholder="ej. Procedimiento de calibración de fuentes conmutadas"
                  value={title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-950/70 border border-slate-700/80 rounded-xl text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-neon-blue/60"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Slug URL
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="procedimiento-calibracion-fuentes"
                    value={slug}
                    onChange={(e) => handleSlugChange(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-950/70 border border-slate-700/80 rounded-xl text-neon-blue font-mono text-xs focus:outline-none focus:ring-2 focus:ring-neon-blue/60"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Etiquetas (separadas por coma)
                  </label>
                  <input
                    type="text"
                    placeholder="hardware, calibracion, fuentes, plc"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-950/70 border border-slate-700/80 rounded-xl text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-neon-blue/60"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  URL de referencia <span className="text-slate-500 normal-case font-normal">(opcional)</span>
                </label>
                <input
                  type="url"
                  placeholder="https://ejemplo.com/manual-o-recurso"
                  value={resourceUrl}
                  onChange={(e) => setResourceUrl(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-950/70 border border-slate-700/80 rounded-xl text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-neon-blue/60"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Contenido (Markdown)
                </label>
                <textarea
                  required
                  rows={8}
                  placeholder="Escribe el artículo con formato Markdown..."
                  value={bodyMd}
                  onChange={(e) => setBodyMd(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-950/70 border border-slate-700/80 rounded-xl text-slate-100 placeholder-slate-500 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-neon-blue/60 resize-y leading-relaxed"
                />
              </div>

              <label className="flex items-center gap-2 text-xs text-slate-300 font-medium cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={isPublished}
                  onChange={(e) => setIsPublished(e.target.checked)}
                  className="rounded border-slate-700 bg-slate-950 text-neon-blue focus:ring-neon-blue/60"
                />
                <span>Publicar inmediatamente (visible para solicitantes)</span>
              </label>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={handleClose}
                  disabled={loading}
                  className="px-4 py-2.5 rounded-xl border border-slate-700 text-slate-300 hover:text-white hover:bg-white/5 text-sm font-medium transition-colors disabled:opacity-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-neon-blue/15 hover:bg-neon-blue/25 border border-neon-blue/40 text-neon-blue font-medium text-sm transition-all shadow-lg shadow-neon-blue/10 disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Guardando...</span>
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4" />
                      <span>{isPublished ? 'Publicar Artículo' : 'Guardar Borrador'}</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
