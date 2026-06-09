import axios from 'axios';
import axiosRetry from 'axios-retry';
import { env } from '../../config/env';
import { logger } from '../../core/logger';
import { buildRedactedUrl, summarizeError, summarizePayload } from '../../core/logger/diagnostics';

export const tmdbClient = axios.create({
  baseURL: env.TMDB_BASE_URL,
  timeout: 5000, // 5s timeout
});

// Configure auto-retries for TMDB
axiosRetry(tmdbClient, {
  retries: 3,
  retryDelay: (retryCount) => {
    logger.warn(`Retrying TMDB request... Attempt ${retryCount}`);
    return axiosRetry.exponentialDelay(retryCount);
  },
  retryCondition: (error) => {
    return (
      axiosRetry.isNetworkOrIdempotentRequestError(error) ||
      (error.response?.status ? error.response.status >= 500 : false) ||
      error.response?.status === 429
    );
  },
});

// Interceptor to inject API Key
tmdbClient.interceptors.request.use((config) => {
  const apiKey = env.TMDB_API_KEY;

  if (apiKey.length > 50) {
    // If it's a long Bearer Token (v4 key)
    config.headers.Authorization = `Bearer ${apiKey}`;
  } else {
    // Standard v3 API Key, pass as query param
    config.params = {
      ...config.params,
      api_key: apiKey,
    };
  }

  logger.info({
    event: 'tmdb.request',
    method: config.method?.toUpperCase() ?? 'GET',
    url: buildRedactedUrl(
      config.baseURL ?? env.TMDB_BASE_URL,
      config.url,
      config.params as Record<string, unknown> | undefined,
    ),
    timeoutMs: config.timeout ?? null,
  });

  return config;
});

// Interceptor for logging TMDB errors
tmdbClient.interceptors.response.use(
  (response) => {
    logger.info({
      event: 'tmdb.response',
      method: response.config.method?.toUpperCase() ?? 'GET',
      url: buildRedactedUrl(
        response.config.baseURL ?? env.TMDB_BASE_URL,
        response.config.url,
        response.config.params as Record<string, unknown> | undefined,
      ),
      status: response.status,
      payload: summarizePayload(response.data),
    });

    return response;
  },
  (error) => {
    logger.error({
      event: 'tmdb.response_failed',
      url: buildRedactedUrl(
        error.config?.baseURL ?? env.TMDB_BASE_URL,
        error.config?.url,
        error.config?.params as Record<string, unknown> | undefined,
      ),
      status: error.response?.status,
      error: summarizeError(error),
    });
    return Promise.reject(error);
  }
);

export default tmdbClient;
