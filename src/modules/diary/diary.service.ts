import { diaryRepository } from './diary.repository';
import { prisma } from '../../db';
import { NotFoundError, ForbiddenError } from '../../core/errors/httpErrors';

export class DiaryService {
  public async createEntry(userId: string, data: any) {
    const watchedDate = new Date(data.watchedAt);

    return prisma.$transaction(async (tx) => {
      // 1. Create diary entry
      const entry = await tx.diaryEntry.create({
        data: {
          userId,
          tmdbId: data.tmdbId,
          mediaType: data.mediaType,
          watchedAt: watchedDate,
          rating: data.rating,
          notes: data.notes,
          isRewatch: data.isRewatch,
        },
      });

      // 2. Sync to watched history
      await tx.watchedHistory.upsert({
        where: {
          userId_tmdbId_mediaType: {
            userId,
            tmdbId: data.tmdbId,
            mediaType: data.mediaType,
          },
        },
        update: {
          watchCount: { increment: 1 },
        },
        create: {
          userId,
          tmdbId: data.tmdbId,
          mediaType: data.mediaType,
          watchCount: 1,
        },
      });

      return entry;
    });
  }

  public async getEntry(id: string, userId: string) {
    const entry = await diaryRepository.findById(id);
    if (!entry) throw new NotFoundError('Diary entry not found');
    if (entry.userId !== userId) {
      throw new ForbiddenError('You do not have permission to view this entry');
    }
    return entry;
  }

  public async updateEntry(id: string, userId: string, data: any) {
    const entry = await this.getEntry(id, userId);
    const updateData: any = {};
    if (data.watchedAt) updateData.watchedAt = new Date(data.watchedAt);
    if (data.rating !== undefined) updateData.rating = data.rating;
    if (data.notes !== undefined) updateData.notes = data.notes;
    if (data.isRewatch !== undefined) updateData.isRewatch = data.isRewatch;

    return diaryRepository.update(entry.id, updateData);
  }

  public async deleteEntry(id: string, userId: string) {
    const entry = await this.getEntry(id, userId);

    return prisma.$transaction(async (tx) => {
      await tx.diaryEntry.delete({ where: { id } });

      // Decr or remove from watched history
      const history = await tx.watchedHistory.findUnique({
        where: {
          userId_tmdbId_mediaType: {
            userId,
            tmdbId: entry.tmdbId,
            mediaType: entry.mediaType,
          },
        },
      });

      if (history) {
        if (history.watchCount <= 1) {
          await tx.watchedHistory.delete({
            where: { id: history.id },
          });
        } else {
          await tx.watchedHistory.update({
            where: { id: history.id },
            data: { watchCount: { decrement: 1 } },
          });
        }
      }
    });
  }

  public async listDiary(userId: string, filters: any) {
    return diaryRepository.findUserDiary(userId, filters);
  }

  public async getStats(userId: string) {
    return diaryRepository.getStats(userId);
  }
}

export const diaryService = new DiaryService();
export default diaryService;
