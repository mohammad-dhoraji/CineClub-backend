import { Request, Response } from 'express';
import { socialService } from './social.service';
import { sendResponse } from '../../core/utils/response';
import { asyncHandler } from '../../core/utils/asyncHandler';

export const followUser = asyncHandler(async (req: Request, res: Response) => {
  const followerId = req.userId!;
  const { userId: followingId } = req.params;
  const follow = await socialService.followUser(followerId, followingId);
  return sendResponse({
    res,
    statusCode: 201,
    message: 'User followed successfully',
    data: follow,
  });
});

export const unfollowUser = asyncHandler(async (req: Request, res: Response) => {
  const followerId = req.userId!;
  const { userId: followingId } = req.params;
  await socialService.unfollowUser(followerId, followingId);
  return sendResponse({
    res,
    statusCode: 200,
    message: 'User unfollowed successfully',
  });
});

export const getFollowers = asyncHandler(async (req: Request, res: Response) => {
  const { userId } = req.params;
  const followers = await socialService.getFollowers(userId);
  return sendResponse({
    res,
    statusCode: 200,
    message: 'Followers retrieved successfully',
    data: followers,
  });
});

export const getFollowing = asyncHandler(async (req: Request, res: Response) => {
  const { userId } = req.params;
  const following = await socialService.getFollowing(userId);
  return sendResponse({
    res,
    statusCode: 200,
    message: 'Following retrieved successfully',
    data: following,
  });
});

export const checkFollowStatus = asyncHandler(async (req: Request, res: Response) => {
  const followerId = req.userId!;
  const { userId: followingId } = req.params;
  const status = await socialService.checkFollowStatus(followerId, followingId);
  return sendResponse({
    res,
    statusCode: 200,
    message: 'Follow status checked successfully',
    data: status,
  });
});

export const getFeed = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.userId!;
  const page = req.query.page ? parseInt(req.query.page as string, 10) : 1;
  const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 20;
  const skip = (page - 1) * limit;

  const data = await socialService.getFeed(userId, skip, limit);
  return sendResponse({
    res,
    statusCode: 200,
    message: 'Feed retrieved successfully',
    data: data.items,
    meta: {
      page,
      limit,
      total: data.total,
      totalPages: Math.ceil(data.total / limit),
    },
  });
});
