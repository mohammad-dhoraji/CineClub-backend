import { z } from 'zod';
import { MediaType } from '@prisma/client';

export const createListSchema = z.object({
  body: z.object({
    name: z.string().min(1).max(100),
    description: z.string().max(2000).optional().nullable(),
    isRanked: z.boolean().default(false),
    isPrivate: z.boolean().default(false),
  }),
});

export const updateListSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z.object({
    name: z.string().min(1).max(100).optional(),
    description: z.string().max(2000).optional().nullable(),
    isRanked: z.boolean().optional(),
    isPrivate: z.boolean().optional(),
  }),
});

export const getListByIdSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
});

export const addListItemSchema = z.object({
  params: z.object({
    id: z.string().uuid(), // List ID
  }),
  body: z.object({
    tmdbId: z.number().int().positive(),
    mediaType: z.nativeEnum(MediaType).default(MediaType.MOVIE),
    sortOrder: z.number().int().default(0),
    notes: z.string().max(1000).optional().nullable(),
  }),
});

export const removeListItemSchema = z.object({
  params: z.object({
    id: z.string().uuid(), // List ID
    itemId: z.string().uuid(),
  }),
});

export const reorderListSchema = z.object({
  params: z.object({
    id: z.string().uuid(), // List ID
  }),
  body: z.object({
    items: z.array(
      z.object({
        id: z.string().uuid(),
        sortOrder: z.number().int(),
      })
    ),
  }),
});
