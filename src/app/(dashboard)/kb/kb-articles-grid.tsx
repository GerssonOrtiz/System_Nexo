'use client';

import { useEffect, useState } from 'react';
import { BookOpen, Clock, ExternalLink, Eye, X } from 'lucide-react';
import { formatDate } from '@/lib/utils';
import { incrementArticleViews } from '@/actions/kb';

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
}

export function KbArticlesGrid({ articles }: KbArticlesGridProps) {
  const [selected, setSelected] = useState<KbArticleItem | null>(null);

  useEffect(() => {
    if (!selected) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setSelected(null);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selected]);

  function handleOpen(art: KbArticleItem) {
    setSelected(art);
    void incrementArticleViews(art.id);
  }

  if (articles.length === 0) {
    return (
      <div className="col-span-full glass-card rounded-2xl p-12 text-center">
        <BookOpen className="h-8 w-8 text-slate-500 mx-auto mb-3" />
        <h3 className="text-base font-semibold text-slate-200">No hay artículos publicados</h3>
        <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
          Los artículos de solución técnica creados por el equipo aparecerán aquí.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {articles.map((art) => (
          <button
            key={art.id}
            type="button"
            onClick={() => handleOpen(art)}
            className="group glass-card rounded-2xl hover:border-neon-blue/30 p-6 flex flex-col justify-between transition-all shadow-md text-left cursor-pointer w-full"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1">
                  {art.tags.slice(0, 3).map((tag) => (
                    <span
                      key={tag}
                      className="text-[10px] font-semibold text-neon-blue bg-neon-blue/10 px-2 py-0.5 rounded-md border border-neon-blue/20"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>

                {!art.is_published && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                    Borrador
                  </span>
                )}
              </div>

              <h3 className="text-base font-bold text-white group-hover:text-neon-blue transition-colors line-clamp-2">
                {art.title}
              </h3>

              {art.resource_url && (
                <div className="inline-flex items-center gap-1.5 text-[11px] text-neon-blue/80">
                  <ExternalLink className="h-3 w-3 shrink-0" />
                  <span className="truncate max-w-[220px]">{art.resource_url}</span>
                </div>
              )}
            </div>

            <div className="mt-6 pt-4 border-t border-white/5 flex items-center justify-between text-xs text-slate-500">
              <div className="flex items-center gap-1.5">
                <Eye className="h-3.5 w-3.5" />
                <span>{art.view_count} vistas</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5" />
                <span>{formatDate(art.created_at)}</span>
              </div>
            </div>
          </button>
        ))}
      </div>

      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          onClick={() => setSelected(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="kb-article-modal-title"
        >
          <div
            className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-700/80 bg-slate-900/95 backdrop-blur-xl p-6 sm:p-8 shadow-2xl shadow-black/60"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-5 mb-5 border-b border-slate-800">
              <div className="space-y-3 min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  {selected.tags.map((tag) => (
                    <span
                      key={tag}
                      className="text-[11px] font-semibold text-neon-blue bg-neon-blue/10 px-2.5 py-0.5 rounded-md border border-neon-blue/20"
                    >
                      #{tag}
                    </span>
                  ))}
                  {!selected.is_published && (
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                      Borrador
                    </span>
                  )}
                </div>

                <h2
                  id="kb-article-modal-title"
                  className="text-xl sm:text-2xl font-bold text-white leading-snug"
                >
                  {selected.title}
                </h2>

                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
                  <div className="flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5" />
                    <span>{formatDate(selected.created_at)}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Eye className="h-3.5 w-3.5" />
                    <span>{selected.view_count} vistas</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Cerrar artículo"
                className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors shrink-0"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {selected.resource_url && (
              <div className="mb-6">
                <a
                  href={selected.resource_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-neon-blue/10 hover:bg-neon-blue/20 border border-neon-blue/30 text-neon-blue text-sm font-medium transition-all max-w-full"
                >
                  <ExternalLink className="h-4 w-4 shrink-0" />
                  <span className="truncate">{selected.resource_url}</span>
                </a>
              </div>
            )}

            <div className="prose prose-invert max-w-none">
              <div className="whitespace-pre-wrap text-sm sm:text-base text-slate-200 leading-relaxed font-sans bg-slate-950/50 border border-slate-800/80 rounded-xl p-5">
                {selected.body_md}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
