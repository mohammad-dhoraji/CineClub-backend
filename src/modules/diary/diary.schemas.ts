import { z } from 'zod';
import { MediaType } from '@prisma/client';

export const createDiaryEntrySchema = z.object({
  body: z.object({
    tmdbId: z.number().int().positive(),
    mediaType: z.nativeEnum(MediaType).default(MediaType.MOVIE),
    watchedAt: z.string().datetime().or(z.string().date()).default(() => new Date().toISOString()),
    rating: z.number().min(0.5).max(5.0).step(0.5).optional().nullable(),
    notes: z.string().max(5000).optional().nullable(),
    isRewatch: z.boolean().default(false),
  }),
});

export const updateDiaryEntrySchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z.object({
    watchedAt: z.string().datetime().or(z.string().date()).optional(),
    rating: z.number().min(0.5).max(5.0).step(0.5).optional().nullable(),
    notes: z.string().max(5000).optional().nullable(),
    isRewatch: z.boolean().optional(),
  }),
});

export const getDiaryByIdSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
});

export const listDiarySchema = z.object({
  query: z.object({
    year: z.coerce.number().int().min(1900).max(2100).optional(),
    month: z.coerce.number().int().min(1).max(12).optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
  }),
});
