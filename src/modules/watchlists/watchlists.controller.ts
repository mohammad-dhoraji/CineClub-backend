import { Request, Response } from 'express';
import { watchlistsService } from './watchlists.service';
import { sendResponse } from '../../core/utils/response';
import { asyncHandler } from '../../core/utils/asyncHandler';

export const createWatchlist = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.userId!;
  const watchlist = await watchlistsService.createWatchlist(userId, req.body);
  return sendResponse({
    res,
    statusCode: 201,
    message: 'Watchlist created successfully',
    data: watchlist,
  });
});

export const getWatchlist = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const userId = req.userId!;
  const watchlist = await watchlistsService.getWatchlist(id, userId);
  return sendResponse({
    res,
    statusCode: 200,
    message: 'Watchlist retrieved successfully',
    data: watchlist,
  });
});

export const updateWatchlist = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const userId = req.userId!;
  const watchlist = await watchlistsService.updateWatchlist(id, userId, req.body);
  return sendResponse({
    res,
    statusCode: 200,
    message: 'Watchlist updated successfully',
    data: watchlist,
  });
});

export const deleteWatchlist = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const userId = req.userId!;
  await watchlistsService.deleteWatchlist(id, userId);
  return sendResponse({
    res,
    statusCode: 200,
    message: 'Watchlist deleted successfully',
  });
});

export const listWatchlists = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.userId!;
  const watchlists = await watchlistsService.listUserWatchlists(userId);
  return sendResponse({
    res,
    statusCode: 200,
    message: 'Watchlists retrieved successfully',
    data: watchlists,
  });
});

// === Items ===

export const addWatchlistItem = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const userId = req.userId!;
  const { tmdbId, mediaType, sortOrder } = req.body;
  const item = await watchlistsService.addItem(id, userId, tmdbId, mediaType, sortOrder);
  return sendResponse({
    res,
    statusCode: 201,
    message: 'Item added to watchlist successfully',
    data: item,
  });
});

export const removeWatchlistItem = asyncHandler(async (req: Request, res: Response) => {
  const { id, itemId } = req.params;
  const userId = req.userId!;
  await watchlistsService.removeItem(id, userId, itemId);
  return sendResponse({
    res,
    statusCode: 200,
    message: 'Item removed from watchlist successfully',
  });
});

export const reorderWatchlist = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const userId = req.userId!;
  const { items } = req.body;
  await watchlistsService.reorderItems(id, userId, items);
  return sendResponse({
    res,
    statusCode: 200,
    message: 'Watchlist reordered successfully',
  });
});
