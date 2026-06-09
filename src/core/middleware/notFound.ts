import { Request, Response, NextFunction } from 'express';
import { NotFoundError } from '../errors/httpErrors';

export const notFound = (req: Request, res: Response, next: NextFunction): void => {
  next(new NotFoundError(`Method ${req.method} on path ${req.originalUrl} not found`));
};

export default notFound;
