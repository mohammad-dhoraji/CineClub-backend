import { Router } from 'express';
import * as controller from './notifications.controller';
import { validate } from '../../core/middleware/validate';
import { auth } from '../../core/middleware/auth';
import { listNotificationsSchema, markReadSchema } from './notifications.schemas';

const router = Router();

// Apply auth to all notification routes
router.use(auth);

router.get('/', validate(listNotificationsSchema), controller.listNotifications);
router.get('/unread-count', controller.getUnreadCount);
router.post('/mark-all-read', controller.markAllAsRead);
router.patch('/:id/read', validate(markReadSchema), controller.markAsRead);

export default router;
