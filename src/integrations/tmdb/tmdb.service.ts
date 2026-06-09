import { tmdbClient } from "./tmdb.client";
import { tmdbNormalizer } from "./tmdb.normalizer";
import { cache } from "../../core/cache";
import { CONSTANTS } from "../../config/constants";
import { logger } from "../../core/logger";
import {
  NormalizedMovie,
  NormalizedTv,
  NormalizedCredits,
  NormalizedVideo,
  PaginatedResult,
  TmdbGenre,
  TmdbMovieDetailsResponse,
  TmdbMovieSummaryResponse,
  TmdbTvDetailsResponse,
  TmdbTvSummaryResponse,
  TmdbCreditsResponse,
  TmdbVideosResponse,
  TmdbPaginatedResponse,
} from "./tmdb.types";

const { TTL, PREFIX } = CONSTANTS.CACHE;

type RequestTraceContext = {
  requestId?: string;
};

const normalizePaginatedResponse = <TSource, TNormalized>(
  data: TmdbPaginatedResponse<TSource>,
  normalize: (item: TSource) => TNormalized,
): PaginatedResult<TNormalized> => ({
  page: data.page,
  results: data.results.map((item) => normalize(item)),
  totalPages: data.total_pages,
  totalResults: data.total_results,
});

export class TmdbService {
  // === Movies ===

  public async getTrendingMovies(
    timeWindow = "day",
    page = 1,
  ): Promise<PaginatedResult<NormalizedMovie>> {
    const cacheKey = `${PREFIX.TMDB}movies:trending:${timeWindow}:${page}`;
    const cached = await cache.get<PaginatedResult<NormalizedMovie>>(cacheKey);
    if (cached) return cached;

    const { data } = await tmdbClient.get<
      TmdbPaginatedResponse<TmdbMovieSummaryResponse>
    >(`/trending/movie/${timeWindow}`, { params: { page } });

    const result = normalizePaginatedResponse(
      data,
      tmdbNormalizer.normalizeMovieSummary,
    );

    await cache.set(cacheKey, result, TTL.TRENDING);
    return result;
  }

  public async getPopularMovies(
    page = 1,
  ): Promise<PaginatedResult<NormalizedMovie>> {
    const cacheKey = `${PREFIX.TMDB}movies:popular:${page}`;
    const cached = await cache.get<PaginatedResult<NormalizedMovie>>(cacheKey);
    if (cached) return cached;

    const { data } = await tmdbClient.get<
      TmdbPaginatedResponse<TmdbMovieSummaryResponse>
    >("/movie/popular", { params: { page } });

    const result = normalizePaginatedResponse(
      data,
      tmdbNormalizer.normalizeMovieSummary,
    );

    await cache.set(cacheKey, result, TTL.POPULAR);
    return result;
  }

  public async getTopRatedMovies(
    page = 1,
  ): Promise<PaginatedResult<NormalizedMovie>> {
    const cacheKey = `${PREFIX.TMDB}movies:top-rated:${page}`;
    const cached = await cache.get<PaginatedResult<NormalizedMovie>>(cacheKey);
    if (cached) return cached;

    const { data } = await tmdbClient.get<
      TmdbPaginatedResponse<TmdbMovieSummaryResponse>
    >("/movie/top_rated", { params: { page } });

    const result = normalizePaginatedResponse(
      data,
      tmdbNormalizer.normalizeMovieSummary,
    );

    await cache.set(cacheKey, result, TTL.POPULAR);
    return result;
  }

  public async getUpcomingMovies(
    page = 1,
  ): Promise<PaginatedResult<NormalizedMovie>> {
    const cacheKey = `${PREFIX.TMDB}movies:upcoming:${page}`;
    const cached = await cache.get<PaginatedResult<NormalizedMovie>>(cacheKey);
    if (cached) return cached;

    const { data } = await tmdbClient.get<
      TmdbPaginatedResponse<TmdbMovieSummaryResponse>
    >("/movie/upcoming", { params: { page } });

    const result = normalizePaginatedResponse(
      data,
      tmdbNormalizer.normalizeMovieSummary,
    );

    await cache.set(cacheKey, result, TTL.POPULAR);
    return result;
  }

  public async getNowPlayingMovies(
    page = 1,
  ): Promise<PaginatedResult<NormalizedMovie>> {
    const cacheKey = `${PREFIX.TMDB}movies:now-playing:${page}`;
    const cached = await cache.get<PaginatedResult<NormalizedMovie>>(cacheKey);
    if (cached) return cached;

    const { data } = await tmdbClient.get<
      TmdbPaginatedResponse<TmdbMovieSummaryResponse>
    >("/movie/now_playing", { params: { page } });

    const result = normalizePaginatedResponse(
      data,
      tmdbNormalizer.normalizeMovieSummary,
    );

    await cache.set(cacheKey, result, TTL.POPULAR);
    return result;
  }

  public async getMovieDetails(id: number): Promise<NormalizedMovie> {
    const cacheKey = `${PREFIX.TMDB}movie:${id}`;
    const cached = await cache.get<NormalizedMovie>(cacheKey);
    if (cached) return cached;

    const { data } = await tmdbClient.get<TmdbMovieDetailsResponse>(
      `/movie/${id}`,
    );
    const normalized = tmdbNormalizer.normalizeMovie(data);

    await cache.set(cacheKey, normalized, TTL.MOVIE_DETAILS);
    return normalized;
  }

  public async getMovieCredits(id: number): Promise<NormalizedCredits> {
    const cacheKey = `${PREFIX.TMDB}movie:${id}:credits`;
    const cached = await cache.get<NormalizedCredits>(cacheKey);
    if (cached) return cached;

    const { data } = await tmdbClient.get<TmdbCreditsResponse>(
      `/movie/${id}/credits`,
    );
    const normalized = {
      cast: data.cast.slice(0, 15).map(tmdbNormalizer.normalizeCast),
      crew: data.crew.slice(0, 10).map(tmdbNormalizer.normalizeCrew),
    };

    await cache.set(cacheKey, normalized, TTL.CREDITS);
    return normalized;
  }

  public async getMovieSimilar(
    id: number,
    page = 1,
    context?: RequestTraceContext,
  ): Promise<PaginatedResult<NormalizedMovie>> {
    const cacheKey = `${PREFIX.TMDB}movie:${id}:similar:${page}`;
    logger.info({
      event: 'tmdb.service.getMovieSimilar',
      requestId: context?.requestId ?? null,
      movieId: id,
      page,
      cacheKey,
    });
    const cached = await cache.get<PaginatedResult<NormalizedMovie>>(cacheKey);
    if (cached) return cached;

    const { data } = await tmdbClient.get<
      TmdbPaginatedResponse<TmdbMovieSummaryResponse>
    >(`/movie/${id}/similar`, { params: { page } });

    const result = normalizePaginatedResponse(
      data,
      tmdbNormalizer.normalizeMovieSummary,
    );

    await cache.set(cacheKey, result, TTL.RECOMMENDATIONS);
    return result;
  }

  public async getMovieRecommendations(
    id: number,
    page = 1,
    context?: RequestTraceContext,
  ): Promise<PaginatedResult<NormalizedMovie>> {
    const cacheKey = `${PREFIX.TMDB}movie:${id}:recommendations:${page}`;
    logger.info({
      event: 'tmdb.service.getMovieRecommendations',
      requestId: context?.requestId ?? null,
      movieId: id,
      page,
      cacheKey,
    });
    const cached = await cache.get<PaginatedResult<NormalizedMovie>>(cacheKey);
    if (cached) return cached;

    const { data } = await tmdbClient.get<
      TmdbPaginatedResponse<TmdbMovieSummaryResponse>
    >(`/movie/${id}/recommendations`, { params: { page } });

    const result = normalizePaginatedResponse(
      data,
      tmdbNormalizer.normalizeMovieSummary,
    );

    await cache.set(cacheKey, result, TTL.RECOMMENDATIONS);
    return result;
  }

  public async getMovieVideos(id: number): Promise<NormalizedVideo[]> {
    const cacheKey = `${PREFIX.TMDB}movie:${id}:videos`;
    const cached = await cache.get<NormalizedVideo[]>(cacheKey);
    if (cached) return cached;

    const { data } = await tmdbClient.get<TmdbVideosResponse>(
      `/movie/${id}/videos`,
    );
    const normalized = data.results
      .filter((v) => v.official && v.type.toLowerCase() === "trailer")
      .map(tmdbNormalizer.normalizeVideo);

    await cache.set(cacheKey, normalized, TTL.MOVIE_DETAILS);
    return normalized;
  }

  public async searchMovies(
    query: string,
    page = 1,
  ): Promise<PaginatedResult<NormalizedMovie>> {
    const cacheKey = `${PREFIX.TMDB}search:movie:${query}:${page}`;
    const cached = await cache.get<PaginatedResult<NormalizedMovie>>(cacheKey);
    if (cached) return cached;

    const { data } = await tmdbClient.get<
      TmdbPaginatedResponse<TmdbMovieSummaryResponse>
    >("/search/movie", { params: { query, page } });

    const result = normalizePaginatedResponse(
      data,
      tmdbNormalizer.normalizeMovieSummary,
    );

    await cache.set(cacheKey, result, TTL.SEARCH);
    return result;
  }

  // === TV Shows ===

  public async getTrendingTv(
    timeWindow = "day",
    page = 1,
  ): Promise<PaginatedResult<NormalizedTv>> {
    const cacheKey = `${PREFIX.TMDB}tv:trending:${timeWindow}:${page}`;
    const cached = await cache.get<PaginatedResult<NormalizedTv>>(cacheKey);
    if (cached) return cached;

    const { data } = await tmdbClient.get<
      TmdbPaginatedResponse<TmdbTvSummaryResponse>
    >(`/trending/tv/${timeWindow}`, { params: { page } });

    const result = normalizePaginatedResponse(
      data,
      tmdbNormalizer.normalizeTvSummary,
    );

    await cache.set(cacheKey, result, TTL.TRENDING);
    return result;
  }

  public async getPopularTv(page = 1): Promise<PaginatedResult<NormalizedTv>> {
    const cacheKey = `${PREFIX.TMDB}tv:popular:${page}`;
    const cached = await cache.get<PaginatedResult<NormalizedTv>>(cacheKey);
    if (cached) return cached;

    const { data } = await tmdbClient.get<
      TmdbPaginatedResponse<TmdbTvSummaryResponse>
    >("/tv/popular", { params: { page } });

    const result = normalizePaginatedResponse(
      data,
      tmdbNormalizer.normalizeTvSummary,
    );

    await cache.set(cacheKey, result, TTL.POPULAR);
    return result;
  }

  public async getTopRatedTv(page = 1): Promise<PaginatedResult<NormalizedTv>> {
    const cacheKey = `${PREFIX.TMDB}tv:top-rated:${page}`;
    const cached = await cache.get<PaginatedResult<NormalizedTv>>(cacheKey);
    if (cached) return cached;

    const { data } = await tmdbClient.get<
      TmdbPaginatedResponse<TmdbTvSummaryResponse>
    >("/tv/top_rated", { params: { page } });

    const result = normalizePaginatedResponse(
      data,
      tmdbNormalizer.normalizeTvSummary,
    );

    await cache.set(cacheKey, result, TTL.POPULAR);
    return result;
  }

  public async getTvDetails(id: number): Promise<NormalizedTv> {
    const cacheKey = `${PREFIX.TMDB}tv:${id}`;
    const cached = await cache.get<NormalizedTv>(cacheKey);
    if (cached) return cached;

    const { data } = await tmdbClient.get<TmdbTvDetailsResponse>(`/tv/${id}`);
    const normalized = tmdbNormalizer.normalizeTv(data);

    await cache.set(cacheKey, normalized, TTL.TV_DETAILS);
    return normalized;
  }

  public async getTvCredits(id: number): Promise<NormalizedCredits> {
    const cacheKey = `${PREFIX.TMDB}tv:${id}:credits`;
    const cached = await cache.get<NormalizedCredits>(cacheKey);
    if (cached) return cached;

    const { data } = await tmdbClient.get<TmdbCreditsResponse>(
      `/tv/${id}/credits`,
    );
    const normalized = {
      cast: data.cast.slice(0, 15).map(tmdbNormalizer.normalizeCast),
      crew: data.crew.slice(0, 10).map(tmdbNormalizer.normalizeCrew),
    };

    await cache.set(cacheKey, normalized, TTL.CREDITS);
    return normalized;
  }

  public async getTvSimilar(
    id: number,
    page = 1,
  ): Promise<PaginatedResult<NormalizedTv>> {
    const cacheKey = `${PREFIX.TMDB}tv:${id}:similar:${page}`;
    const cached = await cache.get<PaginatedResult<NormalizedTv>>(cacheKey);
    if (cached) return cached;

    const response = await tmdbClient.get<
      TmdbPaginatedResponse<TmdbTvSummaryResponse>
    >(`/tv/${id}/similar`, { params: { page } });

    const result = normalizePaginatedResponse(
      response.data,
      tmdbNormalizer.normalizeTvSummary,
    );

    await cache.set(cacheKey, result, TTL.RECOMMENDATIONS);
    return result;
  }
  public async searchTv(
    query: string,
    page = 1,
  ): Promise<PaginatedResult<NormalizedTv>> {
    const cacheKey = `${PREFIX.TMDB}search:tv:${query}:${page}`;
    const cached = await cache.get<PaginatedResult<NormalizedTv>>(cacheKey);
    if (cached) return cached;

    const { data } = await tmdbClient.get<
      TmdbPaginatedResponse<TmdbTvSummaryResponse>
    >("/search/tv", { params: { query, page } });

    const result = normalizePaginatedResponse(
      data,
      tmdbNormalizer.normalizeTvSummary,
    );

    await cache.set(cacheKey, result, TTL.SEARCH);
    return result;
  }

  // === Genres ===

  public async getMovieGenres(): Promise<TmdbGenre[]> {
    const cacheKey = `${PREFIX.TMDB}genres:movie`;
    const cached = await cache.get<TmdbGenre[]>(cacheKey);
    if (cached) return cached;

    const { data } = await tmdbClient.get<{ genres: TmdbGenre[] }>(
      "/genre/movie/list",
    );

    await cache.set(cacheKey, data.genres, TTL.MOVIE_DETAILS);
    return data.genres;
  }
}

export const tmdbService = new TmdbService();
export default tmdbService;
