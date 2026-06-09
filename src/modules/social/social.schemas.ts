import { z } from 'zod';

export const followUserSchema = z.object({
  params: z.object({
    userId: z.string().uuid(),
  }),
});

export const getSocialFeedSchema = z.object({
  query: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
  }),
});
