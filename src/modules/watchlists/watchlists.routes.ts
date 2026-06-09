import { Router } from 'express';
import * as controller from './watchlists.controller';
import { validate } from '../../core/middleware/validate';
import { auth } from '../../core/middleware/auth';
import {
  createWatchlistSchema,
  updateWatchlistSchema,
  getWatchlistByIdSchema,
  addWatchlistItemSchema,
  removeWatchlistItemSchema,
  reorderWatchlistSchema,
} from './watchlists.schemas';

const router = Router();

// Apply auth to all watchlist endpoints
router.use(auth);

router.post('/', validate(createWatchlistSchema), controller.createWatchlist);
router.get('/', controller.listWatchlists);
router.get('/:id', validate(getWatchlistByIdSchema), controller.getWatchlist);
router.patch('/:id', validate(updateWatchlistSchema), controller.updateWatchlist);
router.delete('/:id', validate(getWatchlistByIdSchema), controller.deleteWatchlist);

router.post('/:id/items', validate(addWatchlistItemSchema), controller.addWatchlistItem);
router.delete('/:id/items/:itemId', validate(removeWatchlistItemSchema), controller.removeWatchlistItem);
router.patch('/:id/items/reorder', validate(reorderWatchlistSchema), controller.reorderWatchlist);

export default router;
