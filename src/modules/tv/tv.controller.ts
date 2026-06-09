import { Request, Response } from 'express';
import { tvService } from './tv.service';
import { sendResponse } from '../../core/utils/response';
import { asyncHandler } from '../../core/utils/asyncHandler';

export const getTrending = asyncHandler(async (req: Request, res: Response) => {
  const { timeWindow, page } = req.query as any;
  const data = await tvService.getTrending(timeWindow, page);
  return sendResponse({
    res,
    statusCode: 200,
    message: 'Trending TV shows retrieved successfully',
    data: data.results,
    meta: {
      page: data.page,
      totalPages: data.totalPages,
      totalResults: data.totalResults,
    },
  });
});

export const getPopular = asyncHandler(async (req: Request, res: Response) => {
  const page = req.query.page ? parseInt(req.query.page as string, 10) : 1;
  const data = await tvService.getPopular(page);
  return sendResponse({
    res,
    statusCode: 200,
    message: 'Popular TV shows retrieved successfully',
    data: data.results,
    meta: {
      page: data.page,
      totalPages: data.totalPages,
      totalResults: data.totalResults,
    },
  });
});

export const getTopRated = asyncHandler(async (req: Request, res: Response) => {
  const page = req.query.page ? parseInt(req.query.page as string, 10) : 1;
  const data = await tvService.getTopRated(page);
  return sendResponse({
    res,
    statusCode: 200,
    message: 'Top rated TV shows retrieved successfully',
    data: data.results,
    meta: {
      page: data.page,
      totalPages: data.totalPages,
      totalResults: data.totalResults,
    },
  });
});

export const getDetails = asyncHandler(async (req: Request, res: Response) => {
  const id = parseInt(req.params.id, 10);
  const data = await tvService.getDetails(id);
  return sendResponse({
    res,
    statusCode: 200,
    message: 'TV show details retrieved successfully',
    data,
  });
});

export const getCredits = asyncHandler(async (req: Request, res: Response) => {
  const id = parseInt(req.params.id, 10);
  const data = await tvService.getCredits(id);
  return sendResponse({
    res,
    statusCode: 200,
    message: 'TV show credits retrieved successfully',
    data,
  });
});

export const getSimilar = asyncHandler(async (req: Request, res: Response) => {
  const id = parseInt(req.params.id, 10);
  const page = req.query.page ? parseInt(req.query.page as string, 10) : 1;
  const data = await tvService.getSimilar(id, page);
  return sendResponse({
    res,
    statusCode: 200,
    message: 'Similar TV shows retrieved successfully',
    data: data.results,
    meta: {
      page: data.page,
      totalPages: data.totalPages,
      totalResults: data.totalResults,
    },
  });
});

export const search = asyncHandler(async (req: Request, res: Response) => {
  const { query, page } = req.query as any;
  const data = await tvService.search(query, parseInt(page, 10));
  return sendResponse({
    res,
    statusCode: 200,
    message: 'TV show search results retrieved successfully',
    data: data.results,
    meta: {
      page: data.page,
      totalPages: data.totalPages,
      totalResults: data.totalResults,
    },
  });
});
