import { usersRepository } from './users.repository';
import { NotFoundError } from '../../core/errors/httpErrors';
import { MediaType } from '@prisma/client';
import type { OffsetPaginationSlice } from '../../core/utils/pagination';

export class UsersService {
  public async getProfile(userId: string) {
    const user = await usersRepository.findById(userId);
    if (!user) {
      throw new NotFoundError('User profile not found');
    }
    return user;
  }

  public async updateProfile(userId: string, data: any) {
    return usersRepository.updateProfile(userId, data);
  }

  public async getWatchedLibrary(userId: string, pagination: OffsetPaginationSlice) {
    return usersRepository.getWatchedLibrary(userId, pagination);
  }

  public async getStats(userId: string) {
    return usersRepository.getStats(userId);
  }

  public async getFavorites(userId: string) {
    return usersRepository.getFavorites(userId);
  }

  public async addFavorite(userId: string, tmdbId: number, mediaType: MediaType) {
    return usersRepository.addFavorite(userId, tmdbId, mediaType);
  }

  public async removeFavorite(userId: string, tmdbId: number, mediaType: MediaType) {
    return usersRepository.removeFavorite(userId, tmdbId, mediaType);
  }

  public async getTopPicks(userId: string) {
    return usersRepository.getTopPicks(userId);
  }

  public async replaceTopPicks(userId: string, picks: Array<{ tmdbId: number; mediaType: MediaType }>) {
    return usersRepository.replaceTopPicks(userId, picks);
  }
}

export const usersService = new UsersService();
export default usersService;
