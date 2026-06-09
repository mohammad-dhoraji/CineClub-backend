import { prisma } from '../../db';
import { DiaryEntry, MediaType } from '@prisma/client';

export class DiaryRepository {
  public async create(data: {
    userId: string;
    tmdbId: number;
    mediaType: MediaType;
    watchedAt: Date;
    rating?: number | null;
    notes?: string | null;
    isRewatch?: boolean;
  }): Promise<DiaryEntry> {
    return prisma.diaryEntry.create({
      data,
    });
  }

  public async update(id: string, data: Partial<Pick<DiaryEntry, 'watchedAt' | 'rating' | 'notes' | 'isRewatch'>>): Promise<DiaryEntry> {
    return prisma.diaryEntry.update({
      where: { id },
      data,
    });
  }

  public async delete(id: string): Promise<void> {
    await prisma.diaryEntry.delete({
      where: { id },
    });
  }

  public async findById(id: string): Promise<DiaryEntry | null> {
    return prisma.diaryEntry.findUnique({
      where: { id },
    });
  }

  public async findUserDiary(
    userId: string,
    filters: {
      year?: number;
      month?: number;
      skip: number;
      limit: number;
    }
  ) {
    const where: any = { userId };

    if (filters.year) {
      const startOfYear = new Date(filters.year, 0, 1);
      const endOfYear = new Date(filters.year, 11, 31, 23, 59, 59, 999);
      
      if (filters.month) {
        const startOfMonth = new Date(filters.year, filters.month - 1, 1);
        const endOfMonth = new Date(filters.year, filters.month, 0, 23, 59, 59, 999);
        where.watchedAt = {
          gte: startOfMonth,
          lte: endOfMonth,
        };
      } else {
        where.watchedAt = {
          gte: startOfYear,
          lte: endOfYear,
        };
      }
    }

    const [items, total] = await Promise.all([
      prisma.diaryEntry.findMany({
        where,
        skip: filters.skip,
        take: filters.limit,
        orderBy: { watchedAt: 'desc' },
      }),
      prisma.diaryEntry.count({ where }),
    ]);

    return { items, total };
  }

  public async getStats(userId: string) {
    const totalWatched = await prisma.diaryEntry.count({ where: { userId } });
    const rewatchCount = await prisma.diaryEntry.count({ where: { userId, isRewatch: true } });
    
    // Group by month of the current year
    const currentYear = new Date().getFullYear();
    const startOfYear = new Date(currentYear, 0, 1);
    
    const entriesThisYear = await prisma.diaryEntry.findMany({
      where: {
        userId,
        watchedAt: { gte: startOfYear },
      },
      select: { watchedAt: true },
    });

    const monthCounts = Array(12).fill(0);
    entriesThisYear.forEach((entry) => {
      const month = new Date(entry.watchedAt).getMonth();
      monthCounts[month]++;
    });

    return {
      totalWatched,
      rewatchCount,
      thisYearCount: entriesThisYear.length,
      monthlyBreakdown: monthCounts,
    };
  }
}

export const diaryRepository = new DiaryRepository();
export default diaryRepository;
