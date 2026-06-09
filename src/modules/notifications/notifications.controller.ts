import { Request, Response } from 'express';
import { notificationsService } from './notifications.service';
import { sendResponse } from '../../core/utils/response';
import { asyncHandler } from '../../core/utils/asyncHandler';

export const listNotifications = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.userId!;
  const page = req.query.page ? parseInt(req.query.page as string, 10) : 1;
  const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 20;
  const skip = (page - 1) * limit;

  const data = await notificationsService.listNotifications(userId, skip, limit);
  return sendResponse({
    res,
    statusCode: 200,
    message: 'Notifications retrieved successfully',
    data: data.items,
    meta: {
      page,
      limit,
      total: data.total,
      totalPages: Math.ceil(data.total / limit),
    },
  });
});

export const markAsRead = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const userId = req.userId!;
  const notification = await notificationsService.markAsRead(id, userId);
  return sendResponse({
    res,
    statusCode: 200,
    message: 'Notification marked as read successfully',
    data: notification,
  });
});

export const markAllAsRead = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.userId!;
  await notificationsService.markAllAsRead(userId);
  return sendResponse({
    res,
    statusCode: 200,
    message: 'All notifications marked as read successfully',
  });
});

export const getUnreadCount = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.userId!;
  const data = await notificationsService.getUnreadCount(userId);
  return sendResponse({
    res,
    statusCode: 200,
    message: 'Unread notifications count retrieved successfully',
    data,
  });
});
