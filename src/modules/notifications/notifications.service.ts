import { prisma } from '../../db';
import { notificationsRepository } from './notifications.repository';
import { NotFoundError, ForbiddenError } from '../../core/errors/httpErrors';
import { NotificationType } from '@prisma/client';

// Human-readable notification templates
const NOTIFICATION_TEMPLATES: Record<NotificationType, { title: string; body: string }> = {
  FOLLOW: { title: 'New Follower', body: 'Someone started following you.' },
  LIKE_REVIEW: { title: 'Review Liked', body: 'Someone liked your review.' },
  COMMENT_REVIEW: { title: 'New Comment', body: 'Someone commented on your review.' },
  SYSTEM: { title: 'System Notification', body: 'You have a new notification.' },
};

export class NotificationsService {
  public async createNotification(
    recipientId: string,
    senderId: string,
    type: NotificationType,
    entityId?: string | null,
  ) {
    const template = NOTIFICATION_TEMPLATES[type];
    return notificationsRepository.create({
      recipientId,
      senderId,
      type,
      title: template.title,
      body: template.body,
      entityId,
    });
  }

  public async listNotifications(recipientId: string, skip: number, limit: number) {
    return notificationsRepository.findUserNotifications(recipientId, skip, limit);
  }

  public async markAsRead(id: string, recipientId: string) {
    const notification = await prisma.notification.findUnique({ where: { id } });
    if (!notification) throw new NotFoundError('Notification not found');
    if (notification.recipientId !== recipientId) {
      throw new ForbiddenError('You do not have permission to modify this notification');
    }
    return notificationsRepository.markAsRead(id, recipientId);
  }

  public async markAllAsRead(recipientId: string) {
    await notificationsRepository.markAllAsRead(recipientId);
  }

  public async getUnreadCount(recipientId: string) {
    const count = await notificationsRepository.getUnreadCount(recipientId);
    return { unreadCount: count };
  }
}

export const notificationsService = new NotificationsService();
export default notificationsService;
