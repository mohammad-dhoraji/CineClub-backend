import { Request, Response, NextFunction } from 'express';
import { logger } from '../logger';
import { pickSafeHeaders } from '../logger/diagnostics';

export const requestLogger = (req: Request, res: Response, next: NextFunction): void => {
  const startTime = process.hrtime();
  
  logger.info({
    event: 'http.request.start',
    requestId: req.id,
    method: req.method,
    route: req.path,
    url: req.originalUrl || req.url,
    ip: req.ip,
    params: req.params,
    query: req.query,
    headers: pickSafeHeaders(req.headers),
  });

  res.on('finish', () => {
    const diff = process.hrtime(startTime);
    const durationMs = (diff[0] * 1e3 + diff[1] * 1e-6).toFixed(2);

    logger.info({
      event: 'http.request.complete',
      requestId: req.id,
      method: req.method,
      route: req.path,
      url: req.originalUrl || req.url,
      statusCode: res.statusCode,
      durationMs,
    });
  });

  next();
};

export default requestLogger;
