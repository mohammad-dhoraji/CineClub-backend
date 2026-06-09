import { prisma } from '../../db';
import { MediaType, Review, ReviewComment, ReviewLike, Report, ReportType } from '@prisma/client';

export class ReviewsRepository {
  public async create(data: {
    userId: string;
    tmdbId: number;
    mediaType: MediaType;
    rating: number;
    content: string;
    isSpoiler: boolean;
  }): Promise<Review> {
    return prisma.review.create({
      data,
    });
  }

  public async findById(id: string): Promise<Review | null> {
    return prisma.review.findFirst({
      where: { id, deletedAt: null },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            avatarUrl: true,
          },
        },
      },
    });
  }

  public async update(id: string, data: Partial<Pick<Review, 'rating' | 'content' | 'isSpoiler'>>): Promise<Review> {
    return prisma.review.update({
      where: { id },
      data,
    });
  }

  public async softDelete(id: string): Promise<void> {
    await prisma.review.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  public async findMany(filters: {
    tmdbId?: number;
    mediaType?: MediaType;
    userId?: string;
    skip: number;
    limit: number;
  }) {
    const where: any = { deletedAt: null };
    if (filters.tmdbId !== undefined) where.tmdbId = filters.tmdbId;
    if (filters.mediaType !== undefined) where.mediaType = filters.mediaType;
    if (filters.userId !== undefined) where.userId = filters.userId;

    const [items, total] = await Promise.all([
      prisma.review.findMany({
        where,
        skip: filters.skip,
        take: filters.limit,
        orderBy: { createdAt: 'desc' },
        include: {
          user: {
            select: {
              id: true,
              username: true,
              avatarUrl: true,
            },
          },
          _count: {
            select: {
              comments: { where: { deletedAt: null } },
              likes: true,
            },
          },
        },
      }),
      prisma.review.count({ where }),
    ]);

    return { items, total };
  }

  // === Likes ===

  public async like(reviewId: string, userId: string): Promise<ReviewLike> {
    return prisma.reviewLike.upsert({
      where: {
        reviewId_userId: { reviewId, userId },
      },
      update: {},
      create: { reviewId, userId },
    });
  }

  public async unlike(reviewId: string, userId: string): Promise<void> {
    await prisma.reviewLike.deleteMany({
      where: { reviewId, userId },
    });
  }

  public async checkLiked(reviewId: string, userId: string): Promise<boolean> {
    const like = await prisma.reviewLike.findUnique({
      where: {
        reviewId_userId: { reviewId, userId },
      },
    });
    return !!like;
  }

  // === Comments ===

  public async addComment(reviewId: string, userId: string, content: string): Promise<ReviewComment> {
    return prisma.reviewComment.create({
      data: {
        reviewId,
        userId,
        content,
      },
      include: {
          user: {
            select: {
              id: true,
              username: true,
              avatarUrl: true,
            },
          },
      },
    });
  }

  public async getComments(reviewId: string): Promise<ReviewComment[]> {
    return prisma.reviewComment.findMany({
      where: { reviewId, deletedAt: null },
      orderBy: { createdAt: 'asc' },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            avatarUrl: true,
          },
        },
      },
    });
  }

  public async findCommentById(id: string): Promise<ReviewComment | null> {
    return prisma.reviewComment.findFirst({
      where: { id, deletedAt: null },
    });
  }

  public async softDeleteComment(id: string): Promise<void> {
    await prisma.reviewComment.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  // === Reports ===

  public async createReport(reporterId: string, targetId: string, targetType: ReportType, reason: string): Promise<Report> {
    return prisma.report.create({
      data: {
        reporterId,
        targetId,
        targetType,
        reason,
      },
    });
  }
}

export const reviewsRepository = new ReviewsRepository();
export default reviewsRepository;
