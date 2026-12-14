/**
 * Utility to safely normalize Neo4j driver serialized values and resolve movie keys.
 * Neo4j Integer values serialize to JSON as { low: number, high: number }.
 * Rendering { low, high } directly in React throws fatal runtime errors.
 */
import keyMapping from '../data/keyMapping.json';

export const resolveMovieKey = (key) => {
  if (!key) return '';
  const strKey = String(key).trim();
  // If it's a legacy india: key, check keyMapping
  if (keyMapping && keyMapping[strKey]) {
    return keyMapping[strKey];
  }
  return strKey;
};

export const sanitizeValue = (val, fallback = '') => {
  if (val === null || val === undefined) return fallback;
  if (typeof val === 'object' && val !== null && 'low' in val) {
    return val.low;
  }
  return val;
};

export const sanitizeRatingItem = (item) => {
  if (!item) return null;
  const rawYear = sanitizeValue(item.year, '');
  const rawImdb = sanitizeValue(item.imdbRating || item.imdb_rating, null);
  const rawUserRating = sanitizeValue(item.userRating || item.user_rating || item.rate, 0);
  const rawKey = item.movieKey || item.movie_key || '';

  return {
    movieKey: resolveMovieKey(rawKey),
    title: String(item.title || item.movieTitle || rawKey || 'Untitled Film'),
    year: rawYear ? String(rawYear) : '',
    imdbRating: rawImdb !== null ? Number(rawImdb) : null,
    userRating: Number(rawUserRating) || 0,
    ratedAt: item.ratedAt || item.createdAt || '',
  };
};

export const sanitizeMovieItem = (movie) => {
  if (!movie) return null;
  const rawYear = sanitizeValue(movie.year, '');
  const rawRuntime = sanitizeValue(movie.runtime, null);
  const rawImdbRating = sanitizeValue(movie.imdb_rating || movie.imdbRating, null);
  const rawVotes = sanitizeValue(movie.imdb_votes || movie.imdbVotes, null);
  const rawKey = movie.movie_key || movie.movieKey || movie.tconst || '';

  return {
    ...movie,
    movie_key: resolveMovieKey(rawKey),
    title: String(movie.title || movie.movie_title || rawKey || 'Untitled Film'),
    year: rawYear ? String(rawYear) : '',
    runtime: rawRuntime !== null ? Number(rawRuntime) : null,
    imdb_rating: rawImdbRating !== null ? Number(rawImdbRating) : null,
    imdb_votes: rawVotes !== null ? Number(rawVotes) : null,
  };
};

export const sanitizeRecommendationItem = (rec) => {
  if (!rec) return null;
  const rawYear = sanitizeValue(rec.year, '');
  const rawImdb = sanitizeValue(rec.imdb_rating || rec.imdbRating, null);
  const rawSimScore = sanitizeValue(
    rec.similarity_percentage ?? rec.similarity_score ?? rec.score,
    null
  );
  const rawKey = rec.movie_key || rec.movieKey || rec.tconst || '';

  return {
    ...rec,
    movie_key: resolveMovieKey(rawKey),
    title: String(rec.title || rec.movie_title || rawKey || 'Untitled Film'),
    year: rawYear ? String(rawYear) : '',
    imdb_rating: rawImdb !== null ? Number(rawImdb) : null,
    similarity_percentage: rawSimScore !== null ? Number(rawSimScore) : null,
    genre_overlap: Number(sanitizeValue(rec.genre_overlap, 0)) || 0,
    actor_overlap: Number(sanitizeValue(rec.actor_overlap, 0)) || 0,
    director_overlap: Number(sanitizeValue(rec.director_overlap, 0)) || 0,
    genre_similarity_percentage: Number(sanitizeValue(rec.genre_similarity_percentage, 0)) || 0,
    actor_similarity_percentage: Number(sanitizeValue(rec.actor_similarity_percentage, 0)) || 0,
  };
};
