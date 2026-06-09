import { Request, Response } from 'express';
import { reviewsService } from './reviews.service';
import { sendResponse } from '../../core/utils/response';
import { asyncHandler } from '../../core/utils/asyncHandler';

export const createReview = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.userId!;
  const review = await reviewsService.createReview(userId, req.body);
  return sendResponse({
    res,
    statusCode: 201,
    message: 'Review created successfully',
    data: review,
  });
});

export const getReview = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const review = await reviewsService.getReview(id);
  return sendResponse({
    res,
    statusCode: 200,
    message: 'Review retrieved successfully',
    data: review,
  });
});

export const updateReview = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const userId = req.userId!;
  const review = await reviewsService.updateReview(id, userId, req.body);
  return sendResponse({
    res,
    statusCode: 200,
    message: 'Review updated successfully',
    data: review,
  });
});

export const deleteReview = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const userId = req.userId!;
  await reviewsService.deleteReview(id, userId);
  return sendResponse({
    res,
    statusCode: 200,
    message: 'Review deleted successfully',
  });
});

export const listReviews = asyncHandler(async (req: Request, res: Response) => {
  const { tmdbId, mediaType, userId, page, limit } = req.query as any;
  const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);
  const data = await reviewsService.listReviews({
    tmdbId: tmdbId ? parseInt(tmdbId, 10) : undefined,
    mediaType,
    userId,
    skip,
    limit: parseInt(limit, 10),
  });

  return sendResponse({
    res,
    statusCode: 200,
    message: 'Reviews retrieved successfully',
    data: data.items,
    meta: {
      page: parseInt(page, 10),
      limit: parseInt(limit, 10),
      total: data.total,
      totalPages: Math.ceil(data.total / parseInt(limit, 10)),
    },
  });
});

// === Likes ===

export const likeReview = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const userId = req.userId!;
  const like = await reviewsService.likeReview(id, userId);
  return sendResponse({
    res,
    statusCode: 201,
    message: 'Review liked successfully',
    data: like,
  });
});

export const unlikeReview = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const userId = req.userId!;
  await reviewsService.unlikeReview(id, userId);
  return sendResponse({
    res,
    statusCode: 200,
    message: 'Review unliked successfully',
  });
});

// === Comments ===

export const getComments = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const comments = await reviewsService.getComments(id);
  return sendResponse({
    res,
    statusCode: 200,
    message: 'Comments retrieved successfully',
    data: comments,
  });
});

export const addComment = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const userId = req.userId!;
  const comment = await reviewsService.addComment(id, userId, req.body.content);
  return sendResponse({
    res,
    statusCode: 201,
    message: 'Comment added successfully',
    data: comment,
  });
});

export const deleteComment = asyncHandler(async (req: Request, res: Response) => {
  const { id, commentId } = req.params;
  const userId = req.userId!;
  await reviewsService.deleteComment(id, commentId, userId);
  return sendResponse({
    res,
    statusCode: 200,
    message: 'Comment deleted successfully',
  });
});

// === Reports ===

export const reportReview = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const userId = req.userId!;
  const report = await reviewsService.reportReview(id, userId, req.body.reason);
  return sendResponse({
    res,
    statusCode: 201,
    message: 'Review reported successfully',
    data: report,
  });
});
