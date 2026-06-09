import { Router } from 'express';
import * as controller from './watched.controller';
import { validate } from '../../core/middleware/validate';
import { auth } from '../../core/middleware/auth';
import {
  markWatchedSchema,
  getWatchedHistorySchema,
  deleteWatchedSchema,
  checkWatchedSchema,
} from './watched.schemas';

const router = Router();

// Apply auth to all watched routes
router.use(auth);

router.post('/', validate(markWatchedSchema), controller.markWatched);
router.get('/', validate(getWatchedHistorySchema), controller.listWatched);
router.delete('/:id', validate(deleteWatchedSchema), controller.deleteWatched);
router.get('/check/:tmdbId', validate(checkWatchedSchema), controller.checkWatched);

export default router;
