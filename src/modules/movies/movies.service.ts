import { tmdbService } from '../../integrations/tmdb/tmdb.service';
import { logger } from '../../core/logger';
import {
  NormalizedMovie,
  NormalizedCredits,
  NormalizedVideo,
  PaginatedResult,
  TmdbGenre,
} from '../../integrations/tmdb/tmdb.types';

type RequestTraceContext = {
  requestId?: string;
};

export class MoviesService {
  public async getTrending(timeWindow: string, page: number): Promise<PaginatedResult<NormalizedMovie>> {
    return tmdbService.getTrendingMovies(timeWindow, page);
  }

  public async getPopular(page: number): Promise<PaginatedResult<NormalizedMovie>> {
    return tmdbService.getPopularMovies(page);
  }

  public async getTopRated(page: number): Promise<PaginatedResult<NormalizedMovie>> {
    return tmdbService.getTopRatedMovies(page);
  }

  public async getUpcoming(page: number): Promise<PaginatedResult<NormalizedMovie>> {
    return tmdbService.getUpcomingMovies(page);
  }

  public async getNowPlaying(page: number): Promise<PaginatedResult<NormalizedMovie>> {
    return tmdbService.getNowPlayingMovies(page);
  }

  public async getDetails(id: number): Promise<NormalizedMovie> {
    return tmdbService.getMovieDetails(id);
  }

  public async getCredits(id: number): Promise<NormalizedCredits> {
    return tmdbService.getMovieCredits(id);
  }

  public async getSimilar(
    id: number,
    page: number,
    context?: RequestTraceContext,
  ): Promise<PaginatedResult<NormalizedMovie>> {
    logger.info({
      event: 'movies.service.getSimilar',
      requestId: context?.requestId ?? null,
      movieId: id,
      page,
    });
    return tmdbService.getMovieSimilar(id, page, context);
  }

  public async getRecommendations(
    id: number,
    page: number,
    context?: RequestTraceContext,
  ): Promise<PaginatedResult<NormalizedMovie>> {
    logger.info({
      event: 'movies.service.getRecommendations',
      requestId: context?.requestId ?? null,
      movieId: id,
      page,
    });
    return tmdbService.getMovieRecommendations(id, page, context);
  }

  public async getVideos(id: number): Promise<NormalizedVideo[]> {
    return tmdbService.getMovieVideos(id);
  }

  public async search(query: string, page: number): Promise<PaginatedResult<NormalizedMovie>> {
    return tmdbService.searchMovies(query, page);
  }

  public async getGenres(): Promise<TmdbGenre[]> {
    return tmdbService.getMovieGenres();
  }
}

export const moviesService = new MoviesService();
export default moviesService;
