import { z } from 'zod';
import { MediaType } from '@prisma/client';

export const markWatchedSchema = z.object({
  body: z.object({
    tmdbId: z.coerce.number().int().positive(),
    mediaType: z.nativeEnum(MediaType).default(MediaType.MOVIE),
    watchCount: z.coerce.number().int().min(1).default(1),
  }),
});

export const getWatchedHistorySchema = z.object({
  query: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(60).default(20),
  }),
});

export const deleteWatchedSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
});

export const checkWatchedSchema = z.object({
  params: z.object({
    tmdbId: z.coerce.number().int().positive(),
  }),
  query: z.object({
    mediaType: z.nativeEnum(MediaType).default(MediaType.MOVIE),
  }),
});
