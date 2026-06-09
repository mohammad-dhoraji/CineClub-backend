import { z } from 'zod';

export const getTrendingSchema = z.object({
  query: z.object({
    timeWindow: z.enum(['day', 'week']).default('day'),
    page: z.coerce.number().int().min(1).default(1),
  }),
});

export const getPaginatedSchema = z.object({
  query: z.object({
    page: z.coerce.number().int().min(1).default(1),
  }),
});

export const getTvByIdSchema = z.object({
  params: z.object({
    id: z.coerce.number().int().positive(),
  }),
});

export const searchTvSchema = z.object({
  query: z.object({
    query: z.string().min(1),
    page: z.coerce.number().int().min(1).default(1),
  }),
});
