import { Request, Response } from 'express';
import { moviesService } from './movies.service';
import { sendResponse } from '../../core/utils/response';
import { asyncHandler } from '../../core/utils/asyncHandler';
import { logger } from '../../core/logger';

export const getTrending = asyncHandler(async (req: Request, res: Response) => {
  const { timeWindow, page } = req.query as any;
  const data = await moviesService.getTrending(timeWindow, page);
  return sendResponse({
    res,
    statusCode: 200,
    message: 'Trending movies retrieved successfully',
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
  const data = await moviesService.getPopular(page);
  return sendResponse({
    res,
    statusCode: 200,
    message: 'Popular movies retrieved successfully',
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
  const data = await moviesService.getTopRated(page);
  return sendResponse({
    res,
    statusCode: 200,
    message: 'Top rated movies retrieved successfully',
    data: data.results,
    meta: {
      page: data.page,
      totalPages: data.totalPages,
      totalResults: data.totalResults,
    },
  });
});

export const getUpcoming = asyncHandler(async (req: Request, res: Response) => {
  const page = req.query.page ? parseInt(req.query.page as string, 10) : 1;
  const data = await moviesService.getUpcoming(page);
  return sendResponse({
    res,
    statusCode: 200,
    message: 'Upcoming movies retrieved successfully',
    data: data.results,
    meta: {
      page: data.page,
      totalPages: data.totalPages,
      totalResults: data.totalResults,
    },
  });
});

export const getNowPlaying = asyncHandler(async (req: Request, res: Response) => {
  const page = req.query.page ? parseInt(req.query.page as string, 10) : 1;
  const data = await moviesService.getNowPlaying(page);
  return sendResponse({
    res,
    statusCode: 200,
    message: 'Now playing movies retrieved successfully',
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
  const data = await moviesService.getDetails(id);
  return sendResponse({
    res,
    statusCode: 200,
    message: 'Movie details retrieved successfully',
    data,
  });
});

export const getCredits = asyncHandler(async (req: Request, res: Response) => {
  const id = parseInt(req.params.id, 10);
  const data = await moviesService.getCredits(id);
  return sendResponse({
    res,
    statusCode: 200,
    message: 'Movie credits retrieved successfully',
    data,
  });
});

export const getSimilar = asyncHandler(async (req: Request, res: Response) => {
  const id = parseInt(req.params.id, 10);
  logger.info({
    event: 'movies.controller.getSimilar',
    requestId: req.id,
    movieId: id,
    rawParams: req.params,
    rawQuery: req.query,
  });
  const page = req.query.page ? parseInt(req.query.page as string, 10) : 1;
  const data = await moviesService.getSimilar(id, page, { requestId: req.id });
  return sendResponse({
    res,
    statusCode: 200,
    message: 'Similar movies retrieved successfully',
    data: data.results,
    meta: {
      page: data.page,
      totalPages: data.totalPages,
      totalResults: data.totalResults,
    },
  });
});

export const getRecommendations = asyncHandler(async (req: Request, res: Response) => {
  const id = parseInt(req.params.id, 10);
  logger.info({
    event: 'movies.controller.getRecommendations',
    requestId: req.id,
    movieId: id,
    rawParams: req.params,
    rawQuery: req.query,
  });
  const page = req.query.page ? parseInt(req.query.page as string, 10) : 1;
  const data = await moviesService.getRecommendations(id, page, { requestId: req.id });
  return sendResponse({
    res,
    statusCode: 200,
    message: 'Recommended movies retrieved successfully',
    data: data.results,
    meta: {
      page: data.page,
      totalPages: data.totalPages,
      totalResults: data.totalResults,
    },
  });
});

export const getVideos = asyncHandler(async (req: Request, res: Response) => {
  const id = parseInt(req.params.id, 10);
  const data = await moviesService.getVideos(id);
  return sendResponse({
    res,
    statusCode: 200,
    message: 'Movie videos retrieved successfully',
    data,
  });
});

export const search = asyncHandler(async (req: Request, res: Response) => {
  const { query, page } = req.query as any;
  const data = await moviesService.search(query, parseInt(page, 10));
  return sendResponse({
    res,
    statusCode: 200,
    message: 'Movie search results retrieved successfully',
    data: data.results,
    meta: {
      page: data.page,
      totalPages: data.totalPages,
      totalResults: data.totalResults,
    },
  });
});

export const getGenres = asyncHandler(async (req: Request, res: Response) => {
  const data = await moviesService.getGenres();
  return sendResponse({
    res,
    statusCode: 200,
    message: 'Movie genres retrieved successfully',
    data,
  });
});
