import { watchlistsRepository } from './watchlists.repository';
import { NotFoundError, ForbiddenError } from '../../core/errors/httpErrors';
import { MediaType } from '@prisma/client';

export class WatchlistsService {
  public async createWatchlist(userId: string, data: any) {
    return watchlistsRepository.create({
      userId,
      ...data,
    });
  }

  public async getWatchlist(id: string, userId: string) {
    const watchlist = await watchlistsRepository.findById(id);
    if (!watchlist) throw new NotFoundError('Watchlist not found');
    if (watchlist.userId !== userId) {
      throw new ForbiddenError('You do not have permission to view this watchlist');
    }
    return watchlist;
  }

  public async updateWatchlist(id: string, userId: string, data: any) {
    const watchlist = await this.getWatchlist(id, userId);
    return watchlistsRepository.update(watchlist.id, userId, data);
  }

  public async deleteWatchlist(id: string, userId: string) {
    const watchlist = await this.getWatchlist(id, userId);
    if (watchlist.isDefault) {
      throw new ForbiddenError('You cannot delete your default watchlist');
    }
    await watchlistsRepository.delete(watchlist.id);
  }

  public async listUserWatchlists(userId: string) {
    // Ensure at least default watchlist exists
    await watchlistsRepository.ensureDefaultWatchlistExists(userId);
    return watchlistsRepository.findUserWatchlists(userId);
  }

  // === Items ===

  public async addItem(watchlistId: string, userId: string, tmdbId: number, mediaType: MediaType, sortOrder = 0) {
    const watchlist = await this.getWatchlist(watchlistId, userId);
    return watchlistsRepository.addItem(watchlist.id, tmdbId, mediaType, sortOrder);
  }

  public async removeItem(watchlistId: string, userId: string, itemId: string) {
    const watchlist = await this.getWatchlist(watchlistId, userId);
    await watchlistsRepository.removeItem(watchlist.id, itemId);
  }

  public async reorderItems(watchlistId: string, userId: string, items: Array<{ id: string; sortOrder: number }>) {
    const watchlist = await this.getWatchlist(watchlistId, userId);
    await watchlistsRepository.reorderItems(watchlist.id, items);
  }
}

export const watchlistsService = new WatchlistsService();
export default watchlistsService;
