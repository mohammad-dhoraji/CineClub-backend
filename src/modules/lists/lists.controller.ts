import { Request, Response } from 'express';
import { listsService } from './lists.service';
import { sendResponse } from '../../core/utils/response';
import { asyncHandler } from '../../core/utils/asyncHandler';

export const createList = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.userId!;
  const list = await listsService.createList(userId, req.body);
  return sendResponse({
    res,
    statusCode: 201,
    message: 'List created successfully',
    data: list,
  });
});

export const getList = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const userId = req.headers['x-user-id'] as string | undefined; // Optional requester user ID for privacy checks
  const list = await listsService.getList(id, userId);
  return sendResponse({
    res,
    statusCode: 200,
    message: 'List retrieved successfully',
    data: list,
  });
});

export const updateList = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const userId = req.userId!;
  const list = await listsService.updateList(id, userId, req.body);
  return sendResponse({
    res,
    statusCode: 200,
    message: 'List updated successfully',
    data: list,
  });
});

export const deleteList = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const userId = req.userId!;
  await listsService.deleteList(id, userId);
  return sendResponse({
    res,
    statusCode: 200,
    message: 'List deleted successfully',
  });
});

export const listUserLists = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.userId!;
  const lists = await listsService.listUserLists(userId);
  return sendResponse({
    res,
    statusCode: 200,
    message: 'Lists retrieved successfully',
    data: lists,
  });
});

// === Items ===

export const addListItem = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const userId = req.userId!;
  const { tmdbId, mediaType, sortOrder, notes } = req.body;
  const item = await listsService.addItem(id, userId, tmdbId, mediaType, sortOrder, notes);
  return sendResponse({
    res,
    statusCode: 201,
    message: 'Item added to list successfully',
    data: item,
  });
});

export const removeListItem = asyncHandler(async (req: Request, res: Response) => {
  const { id, itemId } = req.params;
  const userId = req.userId!;
  await listsService.removeItem(id, userId, itemId);
  return sendResponse({
    res,
    statusCode: 200,
    message: 'Item removed from list successfully',
  });
});

export const reorderList = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const userId = req.userId!;
  const { items } = req.body;
  await listsService.reorderItems(id, userId, items);
  return sendResponse({
    res,
    statusCode: 200,
    message: 'List reordered successfully',
  });
});
