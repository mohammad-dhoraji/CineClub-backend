import { Request, Response } from 'express';
import { watchedService } from './watched.service';
import { sendResponse } from '../../core/utils/response';
import { asyncHandler } from '../../core/utils/asyncHandler';
import { MediaType } from '@prisma/client';
import { createOffsetPaginationMeta, getOffsetPagination } from '../../core/utils/pagination';

export const markWatched = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.userId!;
  const { tmdbId, mediaType, watchCount } = req.body;
  const data = await watchedService.markWatched(userId, tmdbId, mediaType, watchCount);
  return sendResponse({
    res,
    statusCode: 200,
    message: 'Media marked as watched successfully',
    data,
  });
});

export const listWatched = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.userId!;
  const { page = 1, limit = 20 } = req.query as { page?: number; limit?: number };

  const data = await watchedService.listWatched(userId, getOffsetPagination({ page, limit }));
  return sendResponse({
    res,
    statusCode: 200,
    message: 'Watched history retrieved successfully',
    data: data.items,
    meta: createOffsetPaginationMeta({ page, limit, total: data.total }),
  });
});

export const deleteWatched = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const userId = req.userId!;
  await watchedService.deleteWatched(id, userId);
  return sendResponse({
    res,
    statusCode: 200,
    message: 'Watched history record deleted successfully',
  });
});

export const checkWatched = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.userId!;
  const tmdbId = parseInt(req.params.tmdbId, 10);
  const mediaType = (req.query.mediaType as MediaType) || MediaType.MOVIE;

  const data = await watchedService.checkWatched(userId, tmdbId, mediaType);
  return sendResponse({
    res,
    statusCode: 200,
    message: 'Watched status checked successfully',
    data,
  });
});
