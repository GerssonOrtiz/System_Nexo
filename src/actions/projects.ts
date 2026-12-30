'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { getCurrentProfile } from '@/lib/auth';
import {
  createProjectSchema,
  updateProjectSchema,
  deleteProjectSchema,
  createProjectEntrySchema,
  updateProjectEntrySchema,
  togglePinEntrySchema,
  deleteProjectEntrySchema,
  createEntryNoteSchema,
  deleteEntryNoteSchema,
} from '@/lib/validators/projects';
import type { ActionResult } from '@/lib/types';

export async function createProject(
  input: unknown
): Promise<ActionResult<{ id: string }>> {
  const me = await getCurrentProfile();
  if (me?.role !== 'ADMIN_TI') {
    return { success: false, error: 'No autorizado' };
  }

  const parsed = createProjectSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? 'Datos inválidos',
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('projects')
    .insert({
      name: parsed.data.name,
      description: parsed.data.description || null,
      status: parsed.data.status,
      progress: parsed.data.progress,
      color: parsed.data.color,
      tags: parsed.data.tags,
      owner_id: me.id,
    })
    .select('id')
    .single();

  if (error || !data) {
    return { success: false, error: 'Error al crear el proyecto' };
  }

  revalidatePath('/proyectos');
  return { success: true, data: { id: data.id } };
}

export async function updateProject(
  input: unknown
): Promise<ActionResult<null>> {
  const me = await getCurrentProfile();
  if (me?.role !== 'ADMIN_TI') {
    return { success: false, error: 'No autorizado' };
  }

  const parsed = updateProjectSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? 'Datos inválidos',
    };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from('projects')
    .update({
      name: parsed.data.name,
      description: parsed.data.description || null,
      status: parsed.data.status,
      progress: parsed.data.progress,
      color: parsed.data.color,
      tags: parsed.data.tags,
      updated_at: new Date().toISOString(),
    })
    .eq('id', parsed.data.projectId);

  if (error) {
    return { success: false, error: 'Error al actualizar el proyecto' };
  }

  revalidatePath('/proyectos');
  revalidatePath(`/proyectos/${parsed.data.projectId}`);
  return { success: true, data: null };
}

export async function deleteProject(
  input: unknown
): Promise<ActionResult<null>> {
  const me = await getCurrentProfile();
  if (me?.role !== 'ADMIN_TI') {
    return { success: false, error: 'No autorizado' };
  }

  const parsed = deleteProjectSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: 'ID de proyecto inválido' };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from('projects')
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', parsed.data.projectId);

  if (error) {
    return { success: false, error: 'Error al eliminar el proyecto' };
  }

  revalidatePath('/proyectos');
  return { success: true, data: null };
}

export async function createProjectEntry(
  input: unknown
): Promise<ActionResult<{ id: string }>> {
  const me = await getCurrentProfile();
  if (me?.role !== 'ADMIN_TI') {
    return { success: false, error: 'No autorizado' };
  }

  const parsed = createProjectEntrySchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? 'Datos inválidos',
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('project_entries')
    .insert({
      project_id: parsed.data.projectId,
      author_id: me.id,
      kind: parsed.data.kind,
      title: parsed.data.title || null,
      content: parsed.data.content,
      is_pinned: parsed.data.isPinned,
    })
    .select('id')
    .single();

  if (error || !data) {
    return { success: false, error: 'Error al registrar la entrada' };
  }

  await supabase
    .from('projects')
    .update({ updated_at: new Date().toISOString() })
    .eq('id', parsed.data.projectId);

  revalidatePath('/proyectos');
  revalidatePath(`/proyectos/${parsed.data.projectId}`);
  return { success: true, data: { id: data.id } };
}

export async function updateProjectEntry(
  input: unknown
): Promise<ActionResult<null>> {
  const me = await getCurrentProfile();
  if (me?.role !== 'ADMIN_TI') {
    return { success: false, error: 'No autorizado' };
  }

  const parsed = updateProjectEntrySchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? 'Datos inválidos',
    };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from('project_entries')
    .update({
      kind: parsed.data.kind,
      title: parsed.data.title || null,
      content: parsed.data.content,
      is_pinned: parsed.data.isPinned,
      updated_at: new Date().toISOString(),
    })
    .eq('id', parsed.data.entryId)
    .eq('project_id', parsed.data.projectId);

  if (error) {
    return { success: false, error: 'Error al actualizar la entrada' };
  }

  await supabase
    .from('projects')
    .update({ updated_at: new Date().toISOString() })
    .eq('id', parsed.data.projectId);

  revalidatePath(`/proyectos/${parsed.data.projectId}`);
  return { success: true, data: null };
}

export async function togglePinProjectEntry(
  input: unknown
): Promise<ActionResult<null>> {
  const me = await getCurrentProfile();
  if (me?.role !== 'ADMIN_TI') {
    return { success: false, error: 'No autorizado' };
  }

  const parsed = togglePinEntrySchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: 'Datos inválidos' };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from('project_entries')
    .update({ is_pinned: parsed.data.isPinned })
    .eq('id', parsed.data.entryId)
    .eq('project_id', parsed.data.projectId);

  if (error) {
    return { success: false, error: 'Error al fijar la entrada' };
  }

  revalidatePath(`/proyectos/${parsed.data.projectId}`);
  return { success: true, data: null };
}

export async function deleteProjectEntry(
  input: unknown
): Promise<ActionResult<null>> {
  const me = await getCurrentProfile();
  if (me?.role !== 'ADMIN_TI') {
    return { success: false, error: 'No autorizado' };
  }

  const parsed = deleteProjectEntrySchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: 'Datos inválidos' };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from('project_entries')
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', parsed.data.entryId)
    .eq('project_id', parsed.data.projectId);

  if (error) {
    return { success: false, error: 'Error al eliminar la entrada' };
  }

  revalidatePath('/proyectos');
  revalidatePath(`/proyectos/${parsed.data.projectId}`);
  return { success: true, data: null };
}

export async function createEntryNote(
  input: unknown
): Promise<ActionResult<{ id: string }>> {
  const me = await getCurrentProfile();
  if (me?.role !== 'ADMIN_TI') {
    return { success: false, error: 'No autorizado' };
  }

  const parsed = createEntryNoteSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? 'Datos inválidos',
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('project_entry_notes')
    .insert({
      entry_id: parsed.data.entryId,
      author_id: me.id,
      content: parsed.data.content,
    })
    .select('id')
    .single();

  if (error || !data) {
    return { success: false, error: 'Error al agregar la observación' };
  }

  revalidatePath(`/proyectos/${parsed.data.projectId}`);
  return { success: true, data: { id: data.id } };
}

export async function deleteEntryNote(
  input: unknown
): Promise<ActionResult<null>> {
  const me = await getCurrentProfile();
  if (me?.role !== 'ADMIN_TI') {
    return { success: false, error: 'No autorizado' };
  }

  const parsed = deleteEntryNoteSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: 'Datos inválidos' };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from('project_entry_notes')
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', parsed.data.noteId);

  if (error) {
    return { success: false, error: 'Error al eliminar la observación' };
  }

  revalidatePath(`/proyectos/${parsed.data.projectId}`);
  return { success: true, data: null };
}
