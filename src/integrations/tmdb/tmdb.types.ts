export interface TmdbGenre {
  id: number;
  name: string;
}

export interface TmdbMovieBaseResponse {
  id: number;
  title: string;
  original_title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  vote_average: number;
  vote_count: number;
}

export interface TmdbMovieSummaryResponse extends TmdbMovieBaseResponse {
  adult: boolean;
  genre_ids: number[];
  original_language: string;
  popularity: number;
  video: boolean;
}

export interface TmdbMovieDetailsResponse extends TmdbMovieBaseResponse {
  runtime: number | null;
  genres: TmdbGenre[];
  tagline: string | null;
  budget: number;
  revenue: number;
  status: string;
}

export interface TmdbTvBaseResponse {
  id: number;
  name: string;
  original_name: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  first_air_date: string;
  vote_average: number;
  vote_count: number;
}

export interface TmdbTvSummaryResponse extends TmdbTvBaseResponse {
  genre_ids: number[];
  origin_country: string[];
  original_language: string;
  popularity: number;
}

export interface TmdbTvDetailsResponse extends TmdbTvBaseResponse {
  genres: TmdbGenre[];
  episode_run_time: number[];
  number_of_episodes: number;
  number_of_seasons: number;
  status: string;
}

export interface TmdbCastMember {
  id: number;
  name: string;
  character: string;
  profile_path: string | null;
  order: number;
}

export interface TmdbCrewMember {
  id: number;
  name: string;
  job: string;
  department: string;
  profile_path: string | null;
}

export interface TmdbCreditsResponse {
  cast: TmdbCastMember[];
  crew: TmdbCrewMember[];
}

export interface TmdbVideo {
  id: string;
  key: string;
  name: string;
  site: string;
  type: string;
  official: boolean;
}

export interface TmdbVideosResponse {
  results: TmdbVideo[];
}

export interface TmdbPaginatedResponse<T> {
  page: number;
  results: T[];
  total_pages: number;
  total_results: number;
}

export interface PaginatedResult<T> {
  page: number;
  results: T[];
  totalPages: number;
  totalResults: number;
}

// Normalized Data structures
export interface NormalizedMovie {
  id: number;
  title: string;
  overview: string;
  posterUrl: string | null;
  backdropUrl: string | null;
  releaseDate: string | null;
  rating: number;
  voteCount: number;
  runtime: number | null;
  genres: string[];
  tagline: string | null;
}

export interface NormalizedTv {
  id: number;
  title: string;
  overview: string;
  posterUrl: string | null;
  backdropUrl: string | null;
  firstAirDate: string | null;
  rating: number;
  voteCount: number;
  genres: string[];
  numberOfSeasons: number;
  numberOfEpisodes: number;
}

export interface NormalizedCast {
  id: number;
  name: string;
  character: string;
  profileUrl: string | null;
}

export interface NormalizedCrew {
  id: number;
  name: string;
  job: string;
  profileUrl: string | null;
}

export interface NormalizedCredits {
  cast: NormalizedCast[];
  crew: NormalizedCrew[];
}

export interface NormalizedVideo {
  id: string;
  key: string;
  name: string;
  type: string;
  url: string;
}
