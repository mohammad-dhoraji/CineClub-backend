import {
  TmdbMovieBaseResponse,
  TmdbMovieDetailsResponse,
  TmdbMovieSummaryResponse,
  TmdbTvBaseResponse,
  TmdbTvDetailsResponse,
  TmdbTvSummaryResponse,
  TmdbCastMember,
  TmdbCrewMember,
  TmdbVideo,
  NormalizedMovie,
  NormalizedTv,
  NormalizedCast,
  NormalizedCrew,
  NormalizedVideo,
} from './tmdb.types';

const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p';

const getImageUrl = (path: string | null, size = 'w500'): string | null => {
  if (!path) return null;
  return `${IMAGE_BASE_URL}/${size}${path}`;
};

const normalizeMovieBase = (
  movie: TmdbMovieBaseResponse
): Omit<NormalizedMovie, 'runtime' | 'genres' | 'tagline'> => ({
  id: movie.id,
  title: movie.title || movie.original_title,
  overview: movie.overview,
  posterUrl: getImageUrl(movie.poster_path),
  backdropUrl: getImageUrl(movie.backdrop_path, 'original'),
  releaseDate: movie.release_date || null,
  rating: movie.vote_average,
  voteCount: movie.vote_count,
});

const normalizeTvBase = (
  tv: TmdbTvBaseResponse
): Omit<NormalizedTv, 'genres' | 'numberOfSeasons' | 'numberOfEpisodes'> => ({
  id: tv.id,
  title: tv.name || tv.original_name,
  overview: tv.overview,
  posterUrl: getImageUrl(tv.poster_path),
  backdropUrl: getImageUrl(tv.backdrop_path, 'original'),
  firstAirDate: tv.first_air_date || null,
  rating: tv.vote_average,
  voteCount: tv.vote_count,
});

export const tmdbNormalizer = {
  normalizeMovie(movie: TmdbMovieDetailsResponse): NormalizedMovie {
    return {
      ...normalizeMovieBase(movie),
      runtime: movie.runtime,
      genres: movie.genres.map((genre) => genre.name),
      tagline: movie.tagline || null,
    };
  },

  normalizeMovieSummary(movie: TmdbMovieSummaryResponse): NormalizedMovie {
    return {
      ...normalizeMovieBase(movie),
      // TMDB list payloads provide genre IDs rather than genre objects, so names are unavailable here.
      genres: [],
      runtime: null,
      tagline: null,
    };
  },

  normalizeTv(tv: TmdbTvDetailsResponse): NormalizedTv {
    return {
      ...normalizeTvBase(tv),
      genres: tv.genres.map((genre) => genre.name),
      numberOfSeasons: tv.number_of_seasons,
      numberOfEpisodes: tv.number_of_episodes,
    };
  },

  normalizeTvSummary(tv: TmdbTvSummaryResponse): NormalizedTv {
    return {
      ...normalizeTvBase(tv),
      // TMDB list payloads provide genre IDs rather than genre objects, so names are unavailable here.
      genres: [],
      numberOfSeasons: 0,
      numberOfEpisodes: 0,
    };
  },

  normalizeCast(cast: TmdbCastMember): NormalizedCast {
    return {
      id: cast.id,
      name: cast.name,
      character: cast.character,
      profileUrl: getImageUrl(cast.profile_path, 'w342'),
    };
  },

  normalizeCrew(crew: TmdbCrewMember): NormalizedCrew {
    return {
      id: crew.id,
      name: crew.name,
      job: crew.job,
      profileUrl: getImageUrl(crew.profile_path, 'w342'),
    };
  },

  normalizeVideo(video: TmdbVideo): NormalizedVideo {
    return {
      id: video.id,
      key: video.key,
      name: video.name,
      type: video.type,
      url: video.site.toLowerCase() === 'youtube'
        ? `https://www.youtube.com/watch?v=${video.key}`
        : video.key,
    };
  },
};
