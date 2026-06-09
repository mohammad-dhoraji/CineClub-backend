import rateLimit from 'express-rate-limit';
import RedisStore from 'rate-limit-redis';
import { redis } from '../redis';
import { env } from '../../config/env';
import { TooManyRequestsError } from '../errors/httpErrors';

// Configure Redis store or memory store fallback
const store = env.NODE_ENV === 'test'
  ? undefined
  : new RedisStore({
      // @ts-expect-error - ioredis compatibility is fine
      sendCommand: (...args: string[]) => redis.call(args[0], ...args.slice(1)),
      prefix: 'rl:',
    });

export const rateLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: env.RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders: false,
  store,
  handler: (req, res, next) => {
    next(new TooManyRequestsError('Too many requests, please try again later.'));
  },
});

export default rateLimiter;
