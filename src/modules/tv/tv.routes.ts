import { Router } from 'express';
import * as controller from './tv.controller';
import { validate } from '../../core/middleware/validate';
import {
  getTrendingSchema,
  getPaginatedSchema,
  getTvByIdSchema,
  searchTvSchema,
} from './tv.schemas';

const router = Router();

router.get('/trending', validate(getTrendingSchema), controller.getTrending);
router.get('/popular', validate(getPaginatedSchema), controller.getPopular);
router.get('/top-rated', validate(getPaginatedSchema), controller.getTopRated);
router.get('/search', validate(searchTvSchema), controller.search);

router.get('/:id', validate(getTvByIdSchema), controller.getDetails);
router.get('/:id/cast', validate(getTvByIdSchema), controller.getCredits);
router.get('/:id/similar', validate(getTvByIdSchema), controller.getSimilar);

export default router;
