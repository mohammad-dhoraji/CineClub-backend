import { Response } from 'express';

export interface ApiResponseOptions<T = any> {
  res: Response;
  statusCode?: number;
  message?: string;
  data?: T;
  meta?: any;
}

export interface ApiErrorResponseOptions {
  res: Response;
  statusCode: number;
  message: string;
  error?: any;
  stack?: string;
}

export const sendResponse = <T>({
  res,
  statusCode = 200,
  message,
  data = null as any,
  meta,
}: ApiResponseOptions<T>): Response => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
    meta,
    error: null,
  });
};

export const sendErrorResponse = ({
  res,
  statusCode,
  message,
  error = null,
  stack,
}: ApiErrorResponseOptions): Response => {
  return res.status(statusCode).json({
    success: false,
    data: null,
    meta: null,
    error: {
      message,
      code: statusCode,
      details: error,
      ...(process.env.NODE_ENV === 'development' ? { stack } : {}),
    },
  });
};
