import { requireAuth } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { BookOpen } from 'lucide-react';
import { NewKbArticleModal } from './new-article-modal';
import { KbArticlesGrid } from './kb-articles-grid';

export default async function KbPage() {
  const profile = await requireAuth();
  const supabase = await createClient();

  // Columnas explícitas, RLS filtra si no es admin
  const { data: articles } = await supabase
    .from('kb_articles')
    .select('id, slug, title, body_md, tags, resource_url, is_published, view_count, created_at')
    .order('created_at', { ascending: false });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
            <BookOpen className="h-6 w-6 text-neon-blue" />
            Documentación
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Manuales, procedimientos técnicos y guías de solución de incidencias
          </p>
        </div>

        {profile.role === 'ADMIN_TI' && <NewKbArticleModal />}
      </div>

      <KbArticlesGrid
        articles={articles ?? []}
        isAdmin={profile.role === 'ADMIN_TI'}
      />
    </div>
  );
}
