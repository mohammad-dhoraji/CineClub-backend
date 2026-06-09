import { Request, Response, NextFunction } from 'express';
import { CONSTANTS } from '../../config/constants';

declare global {
  namespace Express {
    interface Request {
      pagination?: {
        page: number;
        limit: number;
        skip: number;
      };
    }
  }
}

export const paginate = (req: Request, res: Response, next: NextFunction): void => {
  const page = Math.max(
    1,
    parseInt(req.query.page as string, 10) || CONSTANTS.PAGINATION.DEFAULT_PAGE
  );
  
  let limit = Math.max(
    1,
    parseInt(req.query.limit as string, 10) || CONSTANTS.PAGINATION.DEFAULT_LIMIT
  );

  if (limit > CONSTANTS.PAGINATION.MAX_LIMIT) {
    limit = CONSTANTS.PAGINATION.MAX_LIMIT;
  }

  const skip = (page - 1) * limit;

  req.pagination = {
    page,
    limit,
    skip,
  };

  next();
};

export default paginate;
