import { z } from 'zod';

export const projectStatusEnum = z.enum([
  'ACTIVO',
  'EN_PAUSA',
  'COMPLETADO',
  'ARCHIVADO',
]);

export const projectEntryKindEnum = z.enum([
  'IDEA',
  'PROGRESO',
  'APUNTE',
  'BITACORA',
  'DECISION',
]);

export const projectColorEnum = z.enum([
  'sky',
  'indigo',
  'emerald',
  'amber',
  'rose',
  'cyan',
]);

export const createProjectSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'El nombre debe tener al menos 2 caracteres')
    .max(120, 'El nombre no puede exceder 120 caracteres'),
  description: z
    .string()
    .trim()
    .max(1000, 'La descripción no puede exceder 1000 caracteres')
    .optional()
    .or(z.literal('')),
  status: projectStatusEnum.default('ACTIVO'),
  progress: z.number().int().min(0).max(100).default(0),
  color: projectColorEnum.default('sky'),
  tags: z
    .array(z.string().trim().min(1).max(40))
    .max(15, 'No se permiten más de 15 etiquetas')
    .default([]),
});

export const updateProjectSchema = z.object({
  projectId: z.string().uuid('ID de proyecto inválido'),
  name: z
    .string()
    .trim()
    .min(2, 'El nombre debe tener al menos 2 caracteres')
    .max(120, 'El nombre no puede exceder 120 caracteres'),
  description: z
    .string()
    .trim()
    .max(1000, 'La descripción no puede exceder 1000 caracteres')
    .optional()
    .or(z.literal('')),
  status: projectStatusEnum,
  progress: z.number().int().min(0).max(100),
  color: projectColorEnum,
  tags: z.array(z.string().trim().min(1).max(40)).max(15).default([]),
});

export const createProjectEntrySchema = z.object({
  projectId: z.string().uuid('ID de proyecto inválido'),
  kind: projectEntryKindEnum.default('APUNTE'),
  title: z
    .string()
    .trim()
    .max(200, 'El título no puede exceder 200 caracteres')
    .optional()
    .or(z.literal('')),
  content: z
    .string()
    .trim()
    .min(1, 'El contenido es obligatorio')
    .max(50000, 'El contenido no puede exceder 50000 caracteres'),
  isPinned: z.boolean().default(false),
});

export const updateProjectEntrySchema = z.object({
  entryId: z.string().uuid('ID de entrada inválido'),
  projectId: z.string().uuid('ID de proyecto inválido'),
  kind: projectEntryKindEnum,
  title: z
    .string()
    .trim()
    .max(200, 'El título no puede exceder 200 caracteres')
    .optional()
    .or(z.literal('')),
  content: z
    .string()
    .trim()
    .min(1, 'El contenido es obligatorio')
    .max(50000, 'El contenido no puede exceder 50000 caracteres'),
  isPinned: z.boolean(),
});

export const togglePinEntrySchema = z.object({
  entryId: z.string().uuid('ID de entrada inválido'),
  projectId: z.string().uuid('ID de proyecto inválido'),
  isPinned: z.boolean(),
});

export const deleteProjectSchema = z.object({
  projectId: z.string().uuid('ID de proyecto inválido'),
});

export const deleteProjectEntrySchema = z.object({
  entryId: z.string().uuid('ID de entrada inválido'),
  projectId: z.string().uuid('ID de proyecto inválido'),
});

export const createEntryNoteSchema = z.object({
  entryId: z.string().uuid('ID de entrada inválido'),
  projectId: z.string().uuid('ID de proyecto inválido'),
  content: z
    .string()
    .trim()
    .min(1, 'La observación no puede estar vacía')
    .max(5000, 'La observación no puede exceder 5000 caracteres'),
});

export const deleteEntryNoteSchema = z.object({
  noteId: z.string().uuid('ID de observación inválido'),
  projectId: z.string().uuid('ID de proyecto inválido'),
});
