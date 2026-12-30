'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { getCurrentProfile } from '@/lib/auth';
import {
  createKbArticleSchema,
  updateKbArticleSchema,
  deleteKbArticleSchema,
} from '@/lib/validators/kb';
import type { ActionResult } from '@/lib/types';

export async function createKbArticle(
  input: unknown
): Promise<ActionResult<{ slug: string }>> {
  const me = await getCurrentProfile();
  if (me?.role !== 'ADMIN_TI') {
    return { success: false, error: 'No autorizado' };
  }

  const parsed = createKbArticleSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? 'Datos inválidos',
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.from('kb_articles').insert({
    title: parsed.data.title,
    slug: parsed.data.slug,
    body_md: parsed.data.bodyMd,
    tags: parsed.data.tags,
    resource_url: parsed.data.resourceUrl || null,
    is_published: parsed.data.isPublished,
    author_id: me.id,
  });

  if (error) {
    return {
      success: false,
      error: error.message.includes('unique')
        ? 'El slug ya está en uso'
        : 'Error al crear el artículo',
    };
  }

  revalidatePath('/kb');
  return { success: true, data: { slug: parsed.data.slug } };
}

export async function updateKbArticle(
  input: unknown
): Promise<ActionResult<null>> {
  const me = await getCurrentProfile();
  if (me?.role !== 'ADMIN_TI') {
    return { success: false, error: 'No autorizado' };
  }

  const parsed = updateKbArticleSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: 'Datos inválidos' };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('kb_articles')
    .update({
      title: parsed.data.title,
      body_md: parsed.data.bodyMd,
      tags: parsed.data.tags,
      resource_url: parsed.data.resourceUrl || null,
      is_published: parsed.data.isPublished,
      updated_at: new Date().toISOString(),
    })
    .eq('id', parsed.data.articleId)
    .select('slug')
    .single();

  if (error) {
    return { success: false, error: 'Error al actualizar el artículo' };
  }

  revalidatePath('/kb');
  if (data?.slug) {
    revalidatePath(`/kb/${data.slug}`);
  }
  return { success: true, data: null };
}

export async function deleteKbArticle(
  input: unknown
): Promise<ActionResult<null>> {
  const me = await getCurrentProfile();
  if (me?.role !== 'ADMIN_TI') {
    return { success: false, error: 'No autorizado' };
  }

  const parsed = deleteKbArticleSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: 'ID de artículo inválido' };
  }

  const { error } = await supabaseAdmin
    .from('kb_articles')
    .delete()
    .eq('id', parsed.data.articleId);

  if (error) {
    return { success: false, error: 'Error al eliminar el artículo' };
  }

  revalidatePath('/kb');
  return { success: true, data: null };
}

const uuidSchema = z.string().uuid();

export async function incrementArticleViews(articleId: string): Promise<void> {
  const me = await getCurrentProfile();
  if (!me) return;

  const parsed = uuidSchema.safeParse(articleId);
  if (!parsed.success) return;

  const supabase = await createClient();
  await supabase.rpc('increment_view_count', { p_article_id: parsed.data });
}
