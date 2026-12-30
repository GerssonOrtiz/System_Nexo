import { z } from 'zod';

const kbArticleBaseFields = {
  title: z
    .string()
    .trim()
    .min(3, 'El título debe tener al menos 3 caracteres')
    .max(200, 'El título no puede exceder 200 caracteres'),
  bodyMd: z
    .string()
    .trim()
    .min(10, 'El contenido debe tener al menos 10 caracteres')
    .max(50000, 'El contenido no puede exceder 50000 caracteres'),
  tags: z
    .array(z.string().trim().min(1).max(50))
    .max(20, 'No se permiten más de 20 etiquetas')
    .default([]),
  resourceUrl: z
    .string()
    .trim()
    .max(1000, 'La URL no puede exceder 1000 caracteres')
    .refine(
      (val) => val === '' || /^https?:\/\/.+/i.test(val),
      'La URL debe iniciar con http:// o https://'
    )
    .optional()
    .default(''),
};

export const createKbArticleSchema = z.object({
  ...kbArticleBaseFields,
  slug: z
    .string()
    .trim()
    .min(3, 'El slug debe tener al menos 3 caracteres')
    .max(150, 'El slug no puede exceder 150 caracteres')
    .regex(/^[a-z0-9-]+$/, 'El slug solo puede contener letras minúsculas, números y guiones'),
  isPublished: z.boolean().default(false),
});

export const updateKbArticleSchema = z.object({
  articleId: z.string().uuid(),
  ...kbArticleBaseFields,
  isPublished: z.boolean(),
});

export const deleteKbArticleSchema = z.object({
  articleId: z.string().uuid('ID de artículo inválido'),
});

export type CreateKbArticleInput = z.infer<typeof createKbArticleSchema>;
export type UpdateKbArticleInput = z.infer<typeof updateKbArticleSchema>;
export type DeleteKbArticleInput = z.infer<typeof deleteKbArticleSchema>;
