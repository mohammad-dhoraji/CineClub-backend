import { prisma } from '../../db';
import { Follow } from '@prisma/client';

export class SocialRepository {
  public async follow(followerId: string, followingId: string): Promise<Follow> {
    return prisma.follow.upsert({
      where: {
        followerId_followingId: { followerId, followingId },
      },
      update: {},
      create: { followerId, followingId },
    });
  }

  public async unfollow(followerId: string, followingId: string): Promise<void> {
    await prisma.follow.deleteMany({
      where: { followerId, followingId },
    });
  }

  public async checkFollow(followerId: string, followingId: string): Promise<boolean> {
    const follow = await prisma.follow.findUnique({
      where: {
        followerId_followingId: { followerId, followingId },
      },
    });
    return !!follow;
  }

  public async getFollowers(userId: string) {
    return prisma.follow.findMany({
      where: { followingId: userId },
      include: {
        follower: {
          select: {
            id: true,
            username: true,
            avatarUrl: true,
            bio: true,
          },
        },
      },
    });
  }

  public async getFollowing(userId: string) {
    return prisma.follow.findMany({
      where: { followerId: userId },
      include: {
        following: {
          select: {
            id: true,
            username: true,
            avatarUrl: true,
            bio: true,
          },
        },
      },
    });
  }

  public async getFeed(followingIds: string[], skip: number, limit: number) {
    // Aggregated feed: reviews & diary entries from following users
    const [reviews, diaryEntries] = await Promise.all([
      prisma.review.findMany({
        where: {
          userId: { in: followingIds },
          deletedAt: null,
        },
        orderBy: { createdAt: 'desc' },
        take: limit,
        include: {
          user: {
            select: {
              id: true,
              username: true,
              avatarUrl: true,
            },
          },
        },
      }),
      prisma.diaryEntry.findMany({
        where: {
          userId: { in: followingIds },
        },
        orderBy: { watchedAt: 'desc' },
        take: limit,
        include: {
          user: {
            select: {
              id: true,
              username: true,
              avatarUrl: true,
            },
          },
        },
      }),
    ]);

    // Format feed items and sort chronologically
    const feedItems = [
      ...reviews.map((r) => ({
        type: 'REVIEW',
        id: r.id,
        userId: r.userId,
        user: r.user,
        tmdbId: r.tmdbId,
        mediaType: r.mediaType,
        rating: r.rating,
        content: r.content,
        timestamp: r.createdAt,
      })),
      ...diaryEntries.map((d) => ({
        type: 'DIARY_ENTRY',
        id: d.id,
        userId: d.userId,
        user: d.user,
        tmdbId: d.tmdbId,
        mediaType: d.mediaType,
        rating: d.rating,
        notes: d.notes,
        timestamp: d.watchedAt,
      })),
    ].sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());

    const paginatedItems = feedItems.slice(skip, skip + limit);

    return {
      items: paginatedItems,
      total: feedItems.length,
    };
  }
}

export const socialRepository = new SocialRepository();
export default socialRepository;
