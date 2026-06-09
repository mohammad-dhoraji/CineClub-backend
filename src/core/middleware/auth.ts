import { Request, Response, NextFunction } from 'express';
import { supabase } from '../supabase';
import { logger } from '../logger';
import { summarizeAuthorizationHeader } from '../logger/diagnostics';

export async function auth(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      logger.warn({
        event: 'auth.reject.missing_or_malformed_header',
        requestId: req.id,
        method: req.method,
        url: req.originalUrl || req.url,
        authorization: summarizeAuthorizationHeader(authHeader),
      });

      res.status(401).json({
        success: false,
        error: {
          code: 'UNAUTHORIZED',
          message: 'Authorization header is missing or malformed',
        },
      });
      return;
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      logger.warn({
        event: 'auth.reject.missing_token',
        requestId: req.id,
        method: req.method,
        url: req.originalUrl || req.url,
        authorization: summarizeAuthorizationHeader(authHeader),
      });

      res.status(401).json({
        success: false,
        error: {
          code: 'UNAUTHORIZED',
          message: 'Token is missing',
        },
      });
      return;
    }

    // Call Supabase API to verify token and fetch user
    const { data: { user }, error } = await supabase.auth.getUser(token);

    if (error || !user) {
      logger.warn({
        event: 'auth.reject.invalid_token',
        requestId: req.id,
        method: req.method,
        url: req.originalUrl || req.url,
        authorization: summarizeAuthorizationHeader(authHeader),
        error: error?.message || 'Invalid or expired token',
      });

      res.status(401).json({
        success: false,
        error: {
          code: 'UNAUTHORIZED',
          message: error?.message || 'Invalid or expired token',
        },
      });
      return;
    }

    // Inject user ID into request context
    req.userId = user.id;
    logger.debug({
      event: 'auth.accepted',
      requestId: req.id,
      method: req.method,
      url: req.originalUrl || req.url,
      userId: user.id,
    });
    next();
  } catch (err) {
    next(err);
  }
}

export default auth;
