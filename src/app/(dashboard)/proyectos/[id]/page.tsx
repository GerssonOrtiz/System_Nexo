import { notFound } from 'next/navigation';
import { requireRole } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { ProjectWorkspace } from './project-workspace';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function ProjectDetailPage({ params }: PageProps) {
  await requireRole(['ADMIN_TI']);
  const { id } = await params;
  const supabase = await createClient();

  const [{ data: project }, { data: entries }] = await Promise.all([
    supabase
      .from('projects')
      .select('*')
      .eq('id', id)
      .is('deleted_at', null)
      .single(),
    supabase
      .from('project_entries')
      .select('*')
      .eq('project_id', id)
      .is('deleted_at', null)
      .order('is_pinned', { ascending: false })
      .order('created_at', { ascending: false }),
  ]);

  if (!project) {
    notFound();
  }

  const entryIds = (entries ?? []).map((e) => e.id);
  const { data: notes } =
    entryIds.length > 0
      ? await supabase
          .from('project_entry_notes')
          .select('*')
          .in('entry_id', entryIds)
          .is('deleted_at', null)
          .order('created_at', { ascending: true })
      : { data: [] };

  return (
    <ProjectWorkspace
      project={project}
      initialEntries={entries ?? []}
      initialNotes={notes ?? []}
    />
  );
}
