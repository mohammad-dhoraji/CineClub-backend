import { prisma } from '../../db';
import { Notification, NotificationType } from '@prisma/client';

export class NotificationsRepository {
  public async create(data: {
    recipientId: string;
    senderId: string;
    type: NotificationType;
    title: string;
    body: string;
    entityId?: string | null;
  }): Promise<Notification | null> {
    // Avoid sending notification to self
    if (data.recipientId === data.senderId) {
      return null;
    }

    return prisma.notification.create({
      data,
    });
  }

  public async findUserNotifications(recipientId: string, skip: number, limit: number) {
    const [items, total] = await Promise.all([
      prisma.notification.findMany({
        where: { recipientId },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.notification.count({ where: { recipientId } }),
    ]);

    return { items, total };
  }

  public async markAsRead(id: string, recipientId: string): Promise<Notification> {
    return prisma.notification.update({
      where: { id },
      data: { isRead: true },
    });
  }

  public async markAllAsRead(recipientId: string): Promise<void> {
    await prisma.notification.updateMany({
      where: { recipientId, isRead: false },
      data: { isRead: true },
    });
  }

  public async getUnreadCount(recipientId: string): Promise<number> {
    return prisma.notification.count({
      where: { recipientId, isRead: false },
    });
  }
}

export const notificationsRepository = new NotificationsRepository();
export default notificationsRepository;
