import { z } from 'zod';
import { MediaType } from '@prisma/client';

export const createWatchlistSchema = z.object({
  body: z.object({
    name: z.string().min(1).max(100),
    description: z.string().max(500).optional().nullable(),
    isDefault: z.boolean().default(false),
  }),
});

export const updateWatchlistSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z.object({
    name: z.string().min(1).max(100).optional(),
    description: z.string().max(500).optional().nullable(),
    isDefault: z.boolean().optional(),
  }),
});

export const getWatchlistByIdSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
});

export const addWatchlistItemSchema = z.object({
  params: z.object({
    id: z.string().uuid(), // Watchlist ID
  }),
  body: z.object({
    tmdbId: z.coerce.number().int().positive(),
    mediaType: z.nativeEnum(MediaType).default(MediaType.MOVIE),
    sortOrder: z.coerce.number().int().default(0),
  }),
});


export const removeWatchlistItemSchema = z.object({
  params: z.object({
    id: z.string().uuid(), // Watchlist ID
    itemId: z.string().uuid(),
  }),
});

export const reorderWatchlistSchema = z.object({
  params: z.object({
    id: z.string().uuid(), // Watchlist ID
  }),
  body: z.object({
    items: z.array(
      z.object({
        id: z.string().uuid(),
        sortOrder: z.coerce.number().int(),
      })
    ),
  }),
});

