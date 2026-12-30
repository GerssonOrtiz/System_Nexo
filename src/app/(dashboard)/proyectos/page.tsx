import { requireRole } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { ProjectsBoard } from './projects-board';

export default async function ProyectosPage() {
  await requireRole(['ADMIN_TI']);
  const supabase = await createClient();

  const [{ data: projects }, { data: entries }] = await Promise.all([
    supabase
      .from('projects')
      .select('*')
      .is('deleted_at', null)
      .order('updated_at', { ascending: false }),
    supabase
      .from('project_entries')
      .select('project_id, kind')
      .is('deleted_at', null),
  ]);

  const countByProject: Record<string, number> = {};
  for (const entry of entries ?? []) {
    countByProject[entry.project_id] = (countByProject[entry.project_id] ?? 0) + 1;
  }

  return (
    <ProjectsBoard
      initialProjects={projects ?? []}
      entryCounts={countByProject}
    />
  );
}
