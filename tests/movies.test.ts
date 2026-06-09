import request from 'supertest';
import app from '../src/app';
import { tmdbService } from '../src/integrations/tmdb/tmdb.service';

// Mock tmdbService
jest.mock('../src/integrations/tmdb/tmdb.service', () => ({
  tmdbService: {
    getPopularMovies: jest.fn(),
    getMovieDetails: jest.fn(),
    getMovieSimilar: jest.fn(),
    getMovieRecommendations: jest.fn(),
    searchMovies: jest.fn(),
  },
}));

describe('Movies API endpoints', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /api/v1/movies/popular', () => {
    it('should return a list of popular movies', async () => {
      const mockMovies = [
        {
          id: 550,
          title: 'Fight Club',
          overview: 'An insomniac office worker...',
          posterPath: '/path.jpg',
          backdropPath: '/back.jpg',
          releaseDate: '1999-10-15',
          voteAverage: 8.4,
          voteCount: 20000,
          mediaType: 'MOVIE',
        },
      ];

      (tmdbService.getPopularMovies as jest.Mock).mockResolvedValue({
        results: mockMovies,
        page: 1,
        totalPages: 10,
        totalResults: 100,
      });

      const res = await request(app).get('/api/v1/movies/popular?page=1');
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].title).toBe('Fight Club');
      expect(tmdbService.getPopularMovies).toHaveBeenCalledWith(1);
    });
  });

  describe('GET /api/v1/movies/:id', () => {
    it('should return movie details', async () => {
      const mockMovie = {
        id: 550,
        title: 'Fight Club',
        overview: 'An insomniac office worker...',
        posterPath: '/path.jpg',
        backdropPath: '/back.jpg',
        releaseDate: '1999-10-15',
        voteAverage: 8.4,
        voteCount: 20000,
        mediaType: 'MOVIE',
      };

      (tmdbService.getMovieDetails as jest.Mock).mockResolvedValue(mockMovie);

      const res = await request(app).get('/api/v1/movies/550');
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.id).toBe(550);
      expect(tmdbService.getMovieDetails).toHaveBeenCalledWith(550);
    });
  });

  describe('GET /api/v1/movies/:id/recommendations', () => {
    it('returns movie recommendations', async () => {
      (tmdbService.getMovieRecommendations as jest.Mock).mockResolvedValue({
        results: [
          {
            id: 1083381,
            title: 'Mock Recommendation',
            overview: 'An example recommendation.',
            posterUrl: null,
            backdropUrl: null,
            releaseDate: '2024-01-01',
            rating: 7.5,
            voteCount: 100,
            runtime: null,
            genres: [],
            tagline: null,
          },
        ],
        page: 1,
        totalPages: 3,
        totalResults: 12,
      });

      const res = await request(app).get('/api/v1/movies/1083381/recommendations?page=1');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data[0].title).toBe('Mock Recommendation');
      expect(res.body.meta).toEqual({
        page: 1,
        totalPages: 3,
        totalResults: 12,
      });
      expect(tmdbService.getMovieRecommendations).toHaveBeenCalledWith(1083381, 1, { requestId: expect.any(String) });
    });
  });

  describe('GET /api/v1/movies/:id/similar', () => {
    it('returns similar movies', async () => {
      (tmdbService.getMovieSimilar as jest.Mock).mockResolvedValue({
        results: [
          {
            id: 1083381,
            title: 'Mock Similar',
            overview: 'An example similar movie.',
            posterUrl: null,
            backdropUrl: null,
            releaseDate: '2024-01-01',
            rating: 7.1,
            voteCount: 50,
            runtime: null,
            genres: [],
            tagline: null,
          },
        ],
        page: 1,
        totalPages: 2,
        totalResults: 8,
      });

      const res = await request(app).get('/api/v1/movies/1083381/similar?page=1');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data[0].title).toBe('Mock Similar');
      expect(res.body.meta).toEqual({
        page: 1,
        totalPages: 2,
        totalResults: 8,
      });
      expect(tmdbService.getMovieSimilar).toHaveBeenCalledWith(1083381, 1, { requestId: expect.any(String) });
    });
  });
});
