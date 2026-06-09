import { Request, Response, NextFunction } from 'express';
import { AppError } from '../errors/AppError';
import { sendErrorResponse } from '../utils/response';
import { logger } from '../logger';
import { z } from 'zod';
import { summarizeError } from '../logger/diagnostics';

export const errorHandler = (
  err: any,
  req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  next: NextFunction
): void => {
  let statusCode = 500;
  let message = 'Internal Server Error';
  let details: any = null;

  // Log the raw error
  logger.error({
    event: 'http.request.error',
    requestId: req.id,
    method: req.method,
    route: req.path,
    url: req.originalUrl || req.url,
    error: summarizeError(err),
  });

  if (err instanceof AppError) {
    statusCode = err.statusCode;
    message = err.message;
    details = err.details;
  } else if (err instanceof z.ZodError) {
    statusCode = 400;
    message = 'Validation Error';
    details = err.errors.map((e) => ({
      field: e.path.join('.'),
      message: e.message,
    }));
  } else if (err.code && err.code.startsWith('P')) {
    // Prisma errors
    statusCode = 400;
    switch (err.code) {
      case 'P2002': // Unique constraint violation
        message = 'Resource already exists';
        details = { target: err.meta?.target };
        break;
      case 'P2025': // Record not found
        statusCode = 404;
        message = 'Resource not found';
        break;
      default:
        message = 'Database error occurred';
        details = { prismaCode: err.code };
    }
  } else {
    // Non-operational server errors (or external errors)
    message = err.message || message;
  }

  sendErrorResponse({
    res,
    statusCode,
    message,
    error: details,
    stack: err.stack,
  });
};

export default errorHandler;
