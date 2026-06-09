import Redis from 'ioredis';
import { env } from '../../config/env';
import { logger } from '../logger';

class RedisClient {
  private static instance: Redis | null = null;

  public static getInstance(): Redis {
    if (!RedisClient.instance) {
      logger.info(`Connecting to Redis at ${env.REDIS_URL}`);
      RedisClient.instance = new Redis(env.REDIS_URL, {
        maxRetriesPerRequest: 3,
        retryStrategy(times) {
          const delay = Math.min(times * 50, 2000);
          logger.warn(`Redis connection retry: attempt ${times}, delaying ${delay}ms`);
          return delay;
        },
      });

      RedisClient.instance.on('connect', () => {
        logger.info('Connected to Redis successfully');
      });

      RedisClient.instance.on('error', (err: Error) => {
        logger.error({ err }, 'Redis connection error');
      });
    }

    return RedisClient.instance;
  }
}

export const redis = RedisClient.getInstance();
export default redis;
