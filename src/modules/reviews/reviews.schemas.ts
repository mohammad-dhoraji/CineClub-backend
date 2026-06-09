import { z } from 'zod';
import { MediaType, ReportType } from '@prisma/client';

export const createReviewSchema = z.object({
  body: z.object({
    tmdbId: z.number().int().positive(),
    mediaType: z.nativeEnum(MediaType).default(MediaType.MOVIE),
    rating: z.number().min(0.5).max(5.0).step(0.5),
    content: z.string().min(5).max(10000),
    isSpoiler: z.boolean().default(false),
  }),
});

export const updateReviewSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z.object({
    rating: z.number().min(0.5).max(5.0).step(0.5).optional(),
    content: z.string().min(5).max(10000).optional(),
    isSpoiler: z.boolean().optional(),
  }),
});

export const getReviewByIdSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
});

export const listReviewsSchema = z.object({
  query: z.object({
    tmdbId: z.coerce.number().int().positive().optional(),
    mediaType: z.nativeEnum(MediaType).optional(),
    userId: z.string().uuid().optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
  }),
});

export const addCommentSchema = z.object({
  params: z.object({
    id: z.string().uuid(), // Review ID
  }),
  body: z.object({
    content: z.string().min(1).max(2000),
  }),
});

export const deleteCommentSchema = z.object({
  params: z.object({
    id: z.string().uuid(), // Review ID
    commentId: z.string().uuid(),
  }),
});

export const reportReviewSchema = z.object({
  params: z.object({
    id: z.string().uuid(), // Review ID
  }),
  body: z.object({
    reason: z.string().min(5).max(1000),
  }),
});
