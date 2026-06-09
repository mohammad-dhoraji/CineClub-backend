jest.mock('../src/integrations/tmdb/tmdb.client', () => ({
  tmdbClient: {
    get: jest.fn(),
  },
}));

jest.mock('../src/core/cache', () => ({
  cache: {
    get: jest.fn(),
    set: jest.fn(),
  },
}));

import { cache } from '../src/core/cache';
import { tmdbClient } from '../src/integrations/tmdb/tmdb.client';
import { tmdbService } from '../src/integrations/tmdb/tmdb.service';

describe('TmdbService list endpoint normalization', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (cache.get as jest.Mock).mockResolvedValue(null);
    (cache.set as jest.Mock).mockResolvedValue(undefined);
  });

  it('normalizes TV similar results from TMDB summary payloads', async () => {
    (tmdbClient.get as jest.Mock).mockResolvedValue({
      data: {
        page: 1,
        results: [
          {
            id: 61808,
            name: 'Whichever Way the Ball Bounces',
            original_name: 'Whichever Way the Ball Bounces',
            overview: 'A TV summary payload.',
            poster_path: '/poster.jpg',
            backdrop_path: null,
            first_air_date: '2014-09-15',
            vote_average: 10,
            vote_count: 2,
            genre_ids: [35, 18],
            origin_country: ['HR'],
            original_language: 'hr',
            popularity: 3.0386,
          },
        ],
        total_pages: 2605,
        total_results: 52081,
      },
    });

    const result = await tmdbService.getTvSimilar(123, 1);

    expect(tmdbClient.get).toHaveBeenCalledWith('/tv/123/similar', { params: { page: 1 } });
    expect(result).toEqual({
      page: 1,
      results: [
        {
          id: 61808,
          title: 'Whichever Way the Ball Bounces',
          overview: 'A TV summary payload.',
          posterUrl: 'https://image.tmdb.org/t/p/w500/poster.jpg',
          backdropUrl: null,
          firstAirDate: '2014-09-15',
          rating: 10,
          voteCount: 2,
          genres: [],
          numberOfSeasons: 0,
          numberOfEpisodes: 0,
        },
      ],
      totalPages: 2605,
      totalResults: 52081,
    });
  });

  it('normalizes movie list results from TMDB summary payloads', async () => {
    (tmdbClient.get as jest.Mock).mockResolvedValue({
      data: {
        page: 1,
        results: [
          {
            id: 550,
            title: 'Fight Club',
            original_title: 'Fight Club',
            overview: 'A movie summary payload.',
            poster_path: '/movie-poster.jpg',
            backdrop_path: '/movie-backdrop.jpg',
            release_date: '1999-10-15',
            vote_average: 8.4,
            vote_count: 20000,
            genre_ids: [18],
            adult: false,
            original_language: 'en',
            popularity: 61.3,
            video: false,
          },
        ],
        total_pages: 10,
        total_results: 100,
      },
    });

    const result = await tmdbService.getMovieSimilar(550, 1);

    expect(tmdbClient.get).toHaveBeenCalledWith('/movie/550/similar', { params: { page: 1 } });
    expect(result).toEqual({
      page: 1,
      results: [
        {
          id: 550,
          title: 'Fight Club',
          overview: 'A movie summary payload.',
          posterUrl: 'https://image.tmdb.org/t/p/w500/movie-poster.jpg',
          backdropUrl: 'https://image.tmdb.org/t/p/original/movie-backdrop.jpg',
          releaseDate: '1999-10-15',
          rating: 8.4,
          voteCount: 20000,
          runtime: null,
          genres: [],
          tagline: null,
        },
      ],
      totalPages: 10,
      totalResults: 100,
    });
  });

  it('normalizes movie credits with medium profile images and null fallbacks', async () => {
    (tmdbClient.get as jest.Mock).mockResolvedValue({
      data: {
        cast: [
          {
            id: 287,
            name: 'Brad Pitt',
            character: 'Tyler Durden',
            profile_path: '/brad-pitt.jpg',
            order: 0,
          },
          {
            id: 819,
            name: 'Edward Norton',
            character: 'The Narrator',
            profile_path: null,
            order: 1,
          },
        ],
        crew: [
          {
            id: 7467,
            name: 'David Fincher',
            job: 'Director',
            department: 'Directing',
            profile_path: '/david-fincher.jpg',
          },
        ],
      },
    });

    const result = await tmdbService.getMovieCredits(550);

    expect(tmdbClient.get).toHaveBeenCalledWith('/movie/550/credits');
    expect(result).toEqual({
      cast: [
        {
          id: 287,
          name: 'Brad Pitt',
          character: 'Tyler Durden',
          profileUrl: 'https://image.tmdb.org/t/p/w342/brad-pitt.jpg',
        },
        {
          id: 819,
          name: 'Edward Norton',
          character: 'The Narrator',
          profileUrl: null,
        },
      ],
      crew: [
        {
          id: 7467,
          name: 'David Fincher',
          job: 'Director',
          profileUrl: 'https://image.tmdb.org/t/p/w342/david-fincher.jpg',
        },
      ],
    });
  });
});
