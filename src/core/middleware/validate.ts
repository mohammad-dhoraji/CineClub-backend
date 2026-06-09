import { Request, Response, NextFunction } from 'express';
import { AnyZodObject } from 'zod';
import { logger } from '../logger';
import { summarizeError } from '../logger/diagnostics';

export const validate = (schema: AnyZodObject) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const originalBody = req.body;
      const originalQuery = req.query;
      const originalParams = req.params;
      const parsed = await schema.parseAsync({
        body: req.body,
        query: req.query,
        params: req.params,
      });
      // Assign parsed values back to req to ensure type safety
      req.body = parsed.body ?? originalBody;
      req.query = parsed.query ?? originalQuery;
      req.params = parsed.params ?? originalParams;

      logger.info({
        event: 'http.request.validated',
        requestId: req.id,
        method: req.method,
        url: req.originalUrl || req.url,
        params: req.params,
        query: req.query,
      });

      next();
    } catch (error) {
      logger.warn({
        event: 'http.request.validation_failed',
        requestId: req.id,
        method: req.method,
        url: req.originalUrl || req.url,
        params: req.params,
        query: req.query,
        error: summarizeError(error),
      });
      next(error);
    }
  };
};

export default validate;
