import { Request, Response } from 'express';
import { diaryService } from './diary.service';
import { sendResponse } from '../../core/utils/response';
import { asyncHandler } from '../../core/utils/asyncHandler';

export const createEntry = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.userId!;
  const entry = await diaryService.createEntry(userId, req.body);
  return sendResponse({
    res,
    statusCode: 201,
    message: 'Diary entry logged successfully',
    data: entry,
  });
});

export const getEntry = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const userId = req.userId!;
  const entry = await diaryService.getEntry(id, userId);
  return sendResponse({
    res,
    statusCode: 200,
    message: 'Diary entry retrieved successfully',
    data: entry,
  });
});

export const updateEntry = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const userId = req.userId!;
  const entry = await diaryService.updateEntry(id, userId, req.body);
  return sendResponse({
    res,
    statusCode: 200,
    message: 'Diary entry updated successfully',
    data: entry,
  });
});

export const deleteEntry = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const userId = req.userId!;
  await diaryService.deleteEntry(id, userId);
  return sendResponse({
    res,
    statusCode: 200,
    message: 'Diary entry deleted successfully',
  });
});

export const listDiary = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.userId!;
  const { year, month, page, limit } = req.query as any;
  const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);
  
  const data = await diaryService.listDiary(userId, {
    year: year ? parseInt(year, 10) : undefined,
    month: month ? parseInt(month, 10) : undefined,
    skip,
    limit: parseInt(limit, 10),
  });

  return sendResponse({
    res,
    statusCode: 200,
    message: 'Diary entries retrieved successfully',
    data: data.items,
    meta: {
      page: parseInt(page, 10),
      limit: parseInt(limit, 10),
      total: data.total,
      totalPages: Math.ceil(data.total / parseInt(limit, 10)),
    },
  });
});

export const getStats = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.userId!;
  const stats = await diaryService.getStats(userId);
  return sendResponse({
    res,
    statusCode: 200,
    message: 'Diary stats retrieved successfully',
    data: stats,
  });
});
