import { prisma } from '../../db';
import { Watchlist, WatchlistItem, MediaType } from '@prisma/client';

export class WatchlistsRepository {
  public async create(data: {
    userId: string;
    name: string;
    description?: string | null;
    isDefault?: boolean;
  }): Promise<Watchlist> {
    if (data.isDefault) {
      // Mark other user watchlists as not default
      await prisma.watchlist.updateMany({
        where: { userId: data.userId, isDefault: true },
        data: { isDefault: false },
      });
    }

    return prisma.watchlist.create({
      data,
    });
  }

  public async update(id: string, userId: string, data: Partial<Omit<Watchlist, 'id' | 'userId' | 'createdAt' | 'updatedAt'>>): Promise<Watchlist> {
    if (data.isDefault) {
      await prisma.watchlist.updateMany({
        where: { userId, isDefault: true },
        data: { isDefault: false },
      });
    }

    return prisma.watchlist.update({
      where: { id },
      data,
    });
  }

  public async delete(id: string): Promise<void> {
    await prisma.watchlist.delete({
      where: { id },
    });
  }

  public async findById(id: string) {
    return prisma.watchlist.findUnique({
      where: { id },
      include: {
        items: {
          orderBy: { sortOrder: 'asc' },
        },
      },
    });
  }

  public async findUserWatchlists(userId: string): Promise<Watchlist[]> {
    return prisma.watchlist.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: {
        _count: {
          select: { items: true },
        },
      },
    });
  }

  // === Watchlist Items ===

  public async addItem(watchlistId: string, tmdbId: number, mediaType: MediaType, sortOrder = 0): Promise<WatchlistItem> {
    return prisma.watchlistItem.upsert({
      where: {
        watchlistId_tmdbId_mediaType: {
          watchlistId,
          tmdbId,
          mediaType,
        },
      },
      update: {
        sortOrder,
      },
      create: {
        watchlistId,
        tmdbId,
        mediaType,
        sortOrder,
      },
    });
  }

  public async removeItem(watchlistId: string, itemId: string): Promise<void> {
    await prisma.watchlistItem.deleteMany({
      where: {
        id: itemId,
        watchlistId,
      },
    });
  }

  public async reorderItems(watchlistId: string, items: Array<{ id: string; sortOrder: number }>): Promise<void> {
    const transactions = items.map((item) =>
      prisma.watchlistItem.updateMany({
        where: { id: item.id, watchlistId },
        data: { sortOrder: item.sortOrder },
      })
    );
    await prisma.$transaction(transactions);
  }

  /**
   * Auto-seeding default watchlist if none exists.
   */
  public async ensureDefaultWatchlistExists(userId: string): Promise<Watchlist> {
    const defaultWatchlist = await prisma.watchlist.findFirst({
      where: { userId, isDefault: true },
    });

    if (defaultWatchlist) return defaultWatchlist;

    // Create a new default one
    return prisma.watchlist.create({
      data: {
        userId,
        name: 'Watchlist',
        description: 'My default watchlist',
        isDefault: true,
      },
    });
  }
}

export const watchlistsRepository = new WatchlistsRepository();
export default watchlistsRepository;
