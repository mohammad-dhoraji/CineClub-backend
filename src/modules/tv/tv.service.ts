import { tmdbService } from '../../integrations/tmdb/tmdb.service';
import {
  NormalizedTv,
  NormalizedCredits,
  PaginatedResult,
} from '../../integrations/tmdb/tmdb.types';

export class TvService {
  public async getTrending(timeWindow: string, page: number): Promise<PaginatedResult<NormalizedTv>> {
    return tmdbService.getTrendingTv(timeWindow, page);
  }

  public async getPopular(page: number): Promise<PaginatedResult<NormalizedTv>> {
    return tmdbService.getPopularTv(page);
  }

  public async getTopRated(page: number): Promise<PaginatedResult<NormalizedTv>> {
    return tmdbService.getTopRatedTv(page);
  }

  public async getDetails(id: number): Promise<NormalizedTv> {
    return tmdbService.getTvDetails(id);
  }

  public async getCredits(id: number): Promise<NormalizedCredits> {
    return tmdbService.getTvCredits(id);
  }

  public async getSimilar(id: number, page: number): Promise<PaginatedResult<NormalizedTv>> {
    return tmdbService.getTvSimilar(id, page);
  }

  public async search(query: string, page: number): Promise<PaginatedResult<NormalizedTv>> {
    return tmdbService.searchTv(query, page);
  }
}

export const tvService = new TvService();
export default tvService;
