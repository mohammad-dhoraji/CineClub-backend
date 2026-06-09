import { Router } from 'express';
import * as controller from './movies.controller';
import { validate } from '../../core/middleware/validate';
import {
  getTrendingSchema,
  getPaginatedSchema,
  getMovieByIdSchema,
  searchMoviesSchema,
} from './movies.schemas';

const router = Router();

router.get('/trending', validate(getTrendingSchema), controller.getTrending);
router.get('/popular', validate(getPaginatedSchema), controller.getPopular);
router.get('/top-rated', validate(getPaginatedSchema), controller.getTopRated);
router.get('/upcoming', validate(getPaginatedSchema), controller.getUpcoming);
router.get('/now-playing', validate(getPaginatedSchema), controller.getNowPlaying);
router.get('/search', validate(searchMoviesSchema), controller.search);
router.get('/genres', controller.getGenres);

router.get('/:id', validate(getMovieByIdSchema), controller.getDetails);
router.get('/:id/cast', validate(getMovieByIdSchema), controller.getCredits);
router.get('/:id/similar', validate(getMovieByIdSchema), controller.getSimilar);
router.get('/:id/recommendations', validate(getMovieByIdSchema), controller.getRecommendations);
router.get('/:id/videos', validate(getMovieByIdSchema), controller.getVideos);

export default router;
