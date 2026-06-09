import { z } from 'zod';
import { MediaType } from '@prisma/client';

export const getUserByIdSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
});

export const getUserWatchedSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  query: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(60).default(24),
  }),
});

export const updateProfileSchema = z.object({
  body: z.object({
    avatarUrl: z.string().url().optional().nullable(),
    bio: z.string().max(500).optional().nullable(),
    favGenres: z.array(z.string()).optional(),
    isPrivate: z.boolean().optional(),
    notifyPrefs: z.record(z.any()).optional().nullable(),
  }),
});

export const addFavoriteSchema = z.object({
  body: z.object({
    tmdbId: z.number().int().positive(),
    mediaType: z.nativeEnum(MediaType).default(MediaType.MOVIE),
  }),
});

export const removeFavoriteSchema = z.object({
  params: z.object({
    tmdbId: z.coerce.number().int().positive(),
  }),
  query: z.object({
    mediaType: z.nativeEnum(MediaType).default(MediaType.MOVIE),
  }),
});

export const replaceTopPicksSchema = z.object({
  body: z.object({
    picks: z
      .array(
        z.object({
          tmdbId: z.number().int().positive(),
          mediaType: z.nativeEnum(MediaType).default(MediaType.MOVIE),
        })
      )
      .max(5)
      .superRefine((picks, ctx) => {
        const seen = new Set<string>();

        picks.forEach((pick, index) => {
          const key = `${pick.mediaType}:${pick.tmdbId}`;

          if (seen.has(key)) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: 'Top picks cannot contain duplicate titles',
              path: [index, 'tmdbId'],
            });
            return;
          }

          seen.add(key);
        });
      }),
  }),
});
