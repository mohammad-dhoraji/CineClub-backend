import { socialRepository } from './social.repository';
import { usersRepository } from '../users/users.repository';
import { notificationsService } from '../notifications/notifications.service';
import { BadRequestError, NotFoundError } from '../../core/errors/httpErrors';
import { NotificationType } from '@prisma/client';

export class SocialService {
  public async followUser(followerId: string, followingId: string) {
    if (followerId === followingId) {
      throw new BadRequestError('You cannot follow yourself');
    }
    
    // Ensure targeted user exists
    const targetUser = await usersRepository.findById(followingId);
    if (!targetUser) throw new NotFoundError('Target user not found');

    const follow = await socialRepository.follow(followerId, followingId);

    // Trigger Notification
    await notificationsService.createNotification(followingId, followerId, NotificationType.FOLLOW, followerId);

    return follow;
  }

  public async unfollowUser(followerId: string, followingId: string) {
    await socialRepository.unfollow(followerId, followingId);
  }

  public async getFollowers(userId: string) {
    return socialRepository.getFollowers(userId);
  }

  public async getFollowing(userId: string) {
    return socialRepository.getFollowing(userId);
  }

  public async checkFollowStatus(followerId: string, followingId: string) {
    const following = await socialRepository.checkFollow(followerId, followingId);
    return { following };
  }

  public async getFeed(userId: string, skip: number, limit: number) {
    
    // Get list of followed user IDs
    const following = await socialRepository.getFollowing(userId);
    const followingIds = following.map((f) => f.followingId);

    if (followingIds.length === 0) {
      return { items: [], total: 0 };
    }

    return socialRepository.getFeed(followingIds, skip, limit);
  }
}

export const socialService = new SocialService();
export default socialService;
