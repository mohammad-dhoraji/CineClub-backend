import { Router } from 'express';
import * as controller from './reviews.controller';
import { validate } from '../../core/middleware/validate';
import { auth } from '../../core/middleware/auth';
import {
  createReviewSchema,
  updateReviewSchema,
  getReviewByIdSchema,
  listReviewsSchema,
  addCommentSchema,
  deleteCommentSchema,
  reportReviewSchema,
} from './reviews.schemas';

const router = Router();

// Read endpoints
router.get('/', validate(listReviewsSchema), controller.listReviews);
router.get('/:id', validate(getReviewByIdSchema), controller.getReview);
router.get('/:id/comments', validate(getReviewByIdSchema), controller.getComments);

// Mutating endpoints (secured with auth)
router.post('/', auth, validate(createReviewSchema), controller.createReview);
router.patch('/:id', auth, validate(updateReviewSchema), controller.updateReview);
router.delete('/:id', auth, validate(getReviewByIdSchema), controller.deleteReview);

router.post('/:id/like', auth, validate(getReviewByIdSchema), controller.likeReview);
router.delete('/:id/like', auth, validate(getReviewByIdSchema), controller.unlikeReview);

router.post('/:id/comments', auth, validate(addCommentSchema), controller.addComment);
router.delete('/:id/comments/:commentId', auth, validate(deleteCommentSchema), controller.deleteComment);

router.post('/:id/report', auth, validate(reportReviewSchema), controller.reportReview);

export default router;
