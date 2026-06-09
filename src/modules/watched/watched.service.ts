import { prisma } from '../../db';
import { NotFoundError, ForbiddenError } from '../../core/errors/httpErrors';
import { MediaType, WatchedHistory } from '@prisma/client';
import type { OffsetPaginationSlice } from '../../core/utils/pagination';

export class WatchedService {
  public async markWatched(userId: string, tmdbId: number, mediaType: MediaType, watchCount = 1): Promise<WatchedHistory> {
    return prisma.watchedHistory.upsert({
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
        watchCount: Math.max(1, watchCount),
      },
    });
  }

  public async listWatched(userId: string, pagination: OffsetPaginationSlice) {
    const [items, total] = await Promise.all([
      prisma.watchedHistory.findMany({
        where: { userId },
        skip: pagination.skip,
        take: pagination.take,
        orderBy: [{ updatedAt: 'desc' }, { id: 'desc' }],
      }),
      prisma.watchedHistory.count({ where: { userId } }),
    ]);

    return { items, total };
  }

  public async deleteWatched(id: string, userId: string): Promise<void> {
    const record = await prisma.watchedHistory.findUnique({
      where: { id },
    });

    if (!record) throw new NotFoundError('Watched history record not found');
    if (record.userId !== userId) {
      throw new ForbiddenError('You do not have permission to delete this record');
    }

    await prisma.watchedHistory.delete({
      where: { id },
    });
  }

  public async checkWatched(userId: string, tmdbId: number, mediaType: MediaType) {
    const record = await prisma.watchedHistory.findUnique({
      where: {
        userId_tmdbId_mediaType: {
          userId,
          tmdbId,
          mediaType,
        },
      },
    });

    return {
      watched: !!record,
      watchedId: record?.id ?? null,
      watchCount: record ? record.watchCount : 0,
    };
  }
}

export const watchedService = new WatchedService();
export default watchedService;
