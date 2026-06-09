import { redis } from '../redis';
import { logger } from '../logger';
import { summarizeError } from '../logger/diagnostics';

export const cache = {
  /**
   * Get an item from the cache
   */
  async get<T>(key: string): Promise<T | null> {
    try {
      const data = await redis.get(key);
      logger.info({
        event: 'cache.get',
        key,
        redisStatus: redis.status,
        hit: Boolean(data),
      });
      if (!data) return null;
      return JSON.parse(data) as T;
    } catch (error) {
      logger.error({
        event: 'cache.get_failed',
        key,
        redisStatus: redis.status,
        error: summarizeError(error),
      });
      return null;
    }
  },

  /**
   * Set an item in the cache
   */
  async set(key: string, value: any, ttlSeconds?: number): Promise<void> {
    try {
      const serialized = JSON.stringify(value);
      if (ttlSeconds) {
        await redis.set(key, serialized, 'EX', ttlSeconds);
      } else {
        await redis.set(key, serialized);
      }
      logger.info({
        event: 'cache.set',
        key,
        redisStatus: redis.status,
        ttlSeconds: ttlSeconds ?? null,
      });
    } catch (error) {
      logger.error({
        event: 'cache.set_failed',
        key,
        redisStatus: redis.status,
        error: summarizeError(error),
      });
    }
  },

  /**
   * Delete an item from the cache
   */
  async del(key: string): Promise<void> {
    try {
      await redis.del(key);
      logger.info({
        event: 'cache.del',
        key,
        redisStatus: redis.status,
      });
    } catch (error) {
      logger.error({
        event: 'cache.del_failed',
        key,
        redisStatus: redis.status,
        error: summarizeError(error),
      });
    }
  },

  /**
   * Delete all keys matching a prefix
   */
  async delByPrefix(prefix: string): Promise<void> {
    try {
      let cursor = '0';
      do {
        const [nextCursor, keys] = await redis.scan(cursor, 'MATCH', `${prefix}*`, 'COUNT', 100);
        cursor = nextCursor;
        if (keys.length > 0) {
          await redis.del(...keys);
        }
      } while (cursor !== '0');
    } catch (error) {
      logger.error({
        event: 'cache.del_by_prefix_failed',
        prefix,
        redisStatus: redis.status,
        error: summarizeError(error),
      });
    }
  },
};

export default cache;
