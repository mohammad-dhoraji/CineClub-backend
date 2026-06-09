import { Router } from 'express';
import * as controller from './users.controller';
import { validate } from '../../core/middleware/validate';
import { auth } from '../../core/middleware/auth';
import {
  getUserByIdSchema,
  getUserWatchedSchema,
  updateProfileSchema,
  addFavoriteSchema,
  removeFavoriteSchema,
  replaceTopPicksSchema,
} from './users.schemas';

const router = Router();

// Secure endpoints (using auth)
router.get('/me', auth, controller.getMe);
router.patch('/me', auth, validate(updateProfileSchema), controller.updateMe);
router.get('/me/favorites', auth, controller.getMyFavorites);
router.post('/favorites', auth, validate(addFavoriteSchema), controller.addFavorite);
router.delete('/favorites/:tmdbId', auth, validate(removeFavoriteSchema), controller.removeFavorite);
router.get('/me/top-picks', auth, controller.getMyTopPicks);
router.patch('/me/top-picks', auth, validate(replaceTopPicksSchema), controller.replaceMyTopPicks);


// Public/Read-Only endpoints
router.get('/:id/stats', validate(getUserByIdSchema), controller.getUserStats);
router.get('/:id/favorites', validate(getUserByIdSchema), controller.getUserFavorites);
router.get('/:id/top-picks', validate(getUserByIdSchema), controller.getUserTopPicks);
router.get('/:id/watched', validate(getUserWatchedSchema), controller.getUserWatched);
router.get('/:id', validate(getUserByIdSchema), controller.getUserById);

export default router;
