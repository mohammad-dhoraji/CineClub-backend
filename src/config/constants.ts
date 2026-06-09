export const CONSTANTS = {
  PAGINATION: {
    DEFAULT_PAGE: 1,
    DEFAULT_LIMIT: 20,
    MAX_LIMIT: 100,
  },
  CACHE: {
    TTL: {
      TRENDING: 600, // 10 minutes
      POPULAR: 1800, // 30 minutes
      MOVIE_DETAILS: 3600, // 1 hour
      TV_DETAILS: 3600, // 1 hour
      SEARCH: 300, // 5 minutes
      CREDITS: 3600, // 1 hour
      RECOMMENDATIONS: 1800, // 30 minutes
    },
    PREFIX: {
      TMDB: 'tmdb:',
      USER: 'user:',
      RATE_LIMIT: 'rl:',
    },
  },
};
