import { prisma } from '../../db';
import { MediaType, Profile, FavoriteMovie, Prisma, TopPick } from '@prisma/client';
import type { OffsetPaginationSlice } from '../../core/utils/pagination';

type UserProfileDto = {
  id: string;
  email: string;
  username: string;
  createdAt: Date;
  updatedAt: Date;
  profile: {
    avatarUrl: string | null;
    bio: string | null;
    favGenres: string[];
    isPrivate: boolean;
    notifyPrefs: unknown;
    createdAt: Date;
    updatedAt: Date;
  };
};

type WatchedLibraryItemDto = {
  id: string;
  userId: string;
  tmdbId: number;
  mediaType: MediaType;
  watchCount: number;
  createdAt: Date;
  updatedAt: Date;
  watchedAt: Date | null;
  rating: number | null;
};

function toUserProfileDto(profile: Profile): UserProfileDto {
  return {
    id: profile.id,
    email: profile.email,
    username: profile.username,
    createdAt: profile.createdAt,
    updatedAt: profile.updatedAt,
    profile: {
      avatarUrl: profile.avatarUrl,
      bio: profile.bio,
      favGenres: profile.favGenres,
      isPrivate: profile.isPrivate,
      notifyPrefs: profile.notifyPrefs,
      createdAt: profile.createdAt,
      updatedAt: profile.updatedAt,
    },
  };
}

export class UsersRepository {
  public async findById(id: string): Promise<UserProfileDto | null> {
    const profile = await prisma.profile.findUnique({
      where: { id },
    });

    return profile ? toUserProfileDto(profile) : null;
  }

  public async findProfileByUserId(userId: string): Promise<Profile | null> {
    return prisma.profile.findUnique({
      where: { id: userId },
    });
  }

  public async updateProfile(
    userId: string,
    data: Partial<Omit<Profile, 'id' | 'createdAt' | 'updatedAt'>>
  ): Promise<UserProfileDto> {
    const updateData: Prisma.ProfileUpdateInput = {
      ...(data.username !== undefined ? { username: data.username } : {}),
      ...(data.email !== undefined ? { email: data.email } : {}),
      ...(data.avatarUrl !== undefined ? { avatarUrl: data.avatarUrl } : {}),
      ...(data.bio !== undefined ? { bio: data.bio } : {}),
      ...(data.favGenres !== undefined ? { favGenres: data.favGenres } : {}),
      ...(data.isPrivate !== undefined ? { isPrivate: data.isPrivate } : {}),
      ...(data.notifyPrefs !== undefined
        ? {
            notifyPrefs:
              data.notifyPrefs === null
                ? Prisma.JsonNull
                : (data.notifyPrefs as Prisma.InputJsonValue),
          }
        : {}),
    };

    await prisma.profile.update({
      where: { id: userId },
      data: updateData,
    });

    const profile = await this.findById(userId);

    if (!profile) {
      throw new Error(`Profile ${userId} could not be reloaded after update`);
    }

    return profile;
  }

  public async getFavorites(userId: string): Promise<FavoriteMovie[]> {
    return prisma.favoriteMovie.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  public async addFavorite(userId: string, tmdbId: number, mediaType: MediaType): Promise<FavoriteMovie> {
    return prisma.favoriteMovie.upsert({
      where: {
        userId_tmdbId_mediaType: {
          userId,
          tmdbId,
          mediaType,
        },
      },
      update: {},
      create: {
        userId,
        tmdbId,
        mediaType,
      },
    });
  }

  public async removeFavorite(userId: string, tmdbId: number, mediaType: MediaType): Promise<void> {
    await prisma.favoriteMovie.deleteMany({
      where: {
        userId,
        tmdbId,
        mediaType,
      },
    });
  }

  public async getTopPicks(userId: string): Promise<TopPick[]> {
    return prisma.topPick.findMany({
      where: { userId },
      orderBy: { position: 'asc' },
    });
  }

  public async replaceTopPicks(
    userId: string,
    picks: Array<{ tmdbId: number; mediaType: MediaType }>
  ): Promise<TopPick[]> {
    return prisma.$transaction(async (tx) => {
      await tx.topPick.deleteMany({
        where: { userId },
      });

      if (picks.length > 0) {
        await tx.topPick.createMany({
          data: picks.map((pick, index) => ({
            userId,
            tmdbId: pick.tmdbId,
            mediaType: pick.mediaType,
            position: index + 1,
          })),
        });
      }

      return tx.topPick.findMany({
        where: { userId },
        orderBy: { position: 'asc' },
      });
    });
  }

  public async getWatchedLibrary(userId: string, pagination: OffsetPaginationSlice) {
    const [items, total] = await Promise.all([
      prisma.watchedHistory.findMany({
        where: { userId },
        skip: pagination.skip,
        take: pagination.take,
        orderBy: [{ updatedAt: 'desc' }, { id: 'desc' }],
      }),
      prisma.watchedHistory.count({ where: { userId } }),
    ]);

    if (items.length === 0) {
      return { items: [] as WatchedLibraryItemDto[], total };
    }

    const latestDiaryEntries = await prisma.diaryEntry.findMany({
      where: {
        userId,
        OR: items.map((item) => ({
          tmdbId: item.tmdbId,
          mediaType: item.mediaType,
        })),
      },
      orderBy: [{ watchedAt: 'desc' }, { createdAt: 'desc' }],
      select: {
        tmdbId: true,
        mediaType: true,
        watchedAt: true,
        rating: true,
      },
    });

    const diaryEntryByTitle = new Map<string, (typeof latestDiaryEntries)[number]>();

    latestDiaryEntries.forEach((entry) => {
      const key = `${entry.mediaType}:${entry.tmdbId}`;

      if (!diaryEntryByTitle.has(key)) {
        diaryEntryByTitle.set(key, entry);
      }
    });

    return {
      total,
      items: items.map((item) => {
        const latestDiaryEntry = diaryEntryByTitle.get(`${item.mediaType}:${item.tmdbId}`);

        return {
          ...item,
          watchedAt: latestDiaryEntry?.watchedAt ?? item.updatedAt,
          rating: latestDiaryEntry?.rating ?? null,
        };
      }),
    };
  }

  public async getStats(userId: string) {
    const reviewCount = await prisma.review.count({ where: { userId, deletedAt: null } });
    const watchlistCount = await prisma.watchlistItem.count({
      where: { watchlist: { userId } },
    });
    const diaryCount = await prisma.diaryEntry.count({ where: { userId } });
    const watchedCount = await prisma.watchedHistory.count({ where: { userId } });
    const followerCount = await prisma.follow.count({ where: { followingId: userId } });
    const followingCount = await prisma.follow.count({ where: { followerId: userId } });

    const reviewRatingAvg = await prisma.review.aggregate({
      where: { userId, deletedAt: null },
      _avg: { rating: true },
    });

    return {
      reviewCount,
      watchlistCount,
      diaryCount,
      watchedCount,
      followerCount,
      followingCount,
      averageRating: reviewRatingAvg._avg.rating || 0.0,
    };
  }
}

export const usersRepository = new UsersRepository();
export default usersRepository;
