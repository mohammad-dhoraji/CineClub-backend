import { Request, Response } from 'express';
import { usersService } from './users.service';
import { sendResponse } from '../../core/utils/response';
import { asyncHandler } from '../../core/utils/asyncHandler';
import { MediaType } from '@prisma/client';
import { createOffsetPaginationMeta, getOffsetPagination } from '../../core/utils/pagination';

export const getMe = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.userId!;
  const user = await usersService.getProfile(userId);
  return sendResponse({
    res,
    statusCode: 200,
    message: 'User profile retrieved successfully',
    data: user,
  });
});

export const updateMe = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.userId!;
  const profile = await usersService.updateProfile(userId, req.body);
  return sendResponse({
    res,
    statusCode: 200,
    message: 'Profile updated successfully',
    data: profile,
  });
});

export const getUserById = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const user = await usersService.getProfile(id);
  return sendResponse({
    res,
    statusCode: 200,
    message: 'User profile retrieved successfully',
    data: user,
  });
});

export const getUserStats = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const stats = await usersService.getStats(id);
  return sendResponse({
    res,
    statusCode: 200,
    message: 'User stats retrieved successfully',
    data: stats,
  });
});

export const getUserFavorites = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const favorites = await usersService.getFavorites(id);
  return sendResponse({
    res,
    statusCode: 200,
    message: 'User favorites retrieved successfully',
    data: favorites,
  });
});

export const getMyFavorites = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.userId!;
  const favorites = await usersService.getFavorites(userId);
  return sendResponse({
    res,
    statusCode: 200,
    message: 'Current user favorites retrieved successfully',
    data: favorites,
  });
});

export const getUserWatched = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const { page = 1, limit = 24 } = req.query as { page?: number; limit?: number };
  const watched = await usersService.getWatchedLibrary(id, getOffsetPagination({ page, limit }));

  return sendResponse({
    res,
    statusCode: 200,
    message: 'User watched library retrieved successfully',
    data: watched.items,
    meta: createOffsetPaginationMeta({ page, limit, total: watched.total }),
  });
});

export const addFavorite = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.userId!;
  const { tmdbId, mediaType } = req.body;
  const favorite = await usersService.addFavorite(userId, tmdbId, mediaType);
  return sendResponse({
    res,
    statusCode: 200,
    message: 'Movie favorited successfully',
    data: favorite,
  });
});

export const removeFavorite = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.userId!;
  const tmdbId = parseInt(req.params.tmdbId, 10);
  const mediaType = (req.query.mediaType as MediaType) || MediaType.MOVIE;
  await usersService.removeFavorite(userId, tmdbId, mediaType);
  return sendResponse({
    res,
    statusCode: 200,
    message: 'Movie removed from favorites successfully',
  });
});

export const getUserTopPicks = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const topPicks = await usersService.getTopPicks(id);
  return sendResponse({
    res,
    statusCode: 200,
    message: 'User top picks retrieved successfully',
    data: topPicks,
  });
});

export const getMyTopPicks = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.userId!;
  const topPicks = await usersService.getTopPicks(userId);
  return sendResponse({
    res,
    statusCode: 200,
    message: 'Current user top picks retrieved successfully',
    data: topPicks,
  });
});

export const replaceMyTopPicks = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.userId!;
  const topPicks = await usersService.replaceTopPicks(userId, req.body.picks);
  return sendResponse({
    res,
    statusCode: 200,
    message: 'Top picks updated successfully',
    data: topPicks,
  });
});
