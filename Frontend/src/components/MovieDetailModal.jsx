import React, { useState, useEffect, useRef } from 'react';
import { X, Star, Calendar, Clock, Sparkles, Users, Award, Film, Trash2, ArrowRight, UserCheck, Clapperboard } from 'lucide-react';
import { movieAPI, ratingsAPI } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getMovieVisuals } from '../utils/movieImages';
import { StarRating } from './StarRating';
import { animateModalIn, animateModalOut } from '../utils/animations';
import { sanitizeMovieItem, sanitizeRecommendationItem, resolveMovieKey } from '../utils/neo4jParser';
import moviesCatalog from '../data/moviesCatalog.json';

// Helper to generate catalog fallback recommendations if graph has no connections
const getFallbackRecommendations = (targetMovie, catalog, limit = 6) => {
  if (!targetMovie || !catalog || catalog.length === 0) return [];
  const targetKey = targetMovie.movie_key || targetMovie.movieKey;
  const targetGenres = (targetMovie.genres || '')
    .toLowerCase()
    .split(',')
    .map((g) => g.trim())
    .filter(Boolean);

  const scored = [];
  for (const item of catalog) {
    const itemKey = item.movie_key || item.movieKey;
    if (itemKey === targetKey) continue;

    const itemGenres = (item.genres || '')
      .toLowerCase()
      .split(',')
      .map((g) => g.trim())
      .filter(Boolean);

    // Count overlapping genres
    let overlap = 0;
    for (const g of targetGenres) {
      if (itemGenres.includes(g)) overlap++;
    }

    if (overlap > 0) {
      const jaccard = overlap / (targetGenres.length + itemGenres.length - overlap);
      const ratingBoost = (item.imdb_rating || 6.0) / 10;
      const score = Math.min(98, Math.round((jaccard * 0.7 + ratingBoost * 0.3) * 100));
      scored.push({
        ...item,
        movie_key: itemKey,
        similarity_percentage: score,
        genre_overlap: overlap,
        actor_overlap: 0,
        director_overlap: 0,
      });
    }
  }

  scored.sort((a, b) => b.similarity_percentage - a.similarity_percentage);
  return scored.slice(0, limit);
};

export const MovieDetailModal = ({
  movieKey: initialMovieKey,
  onClose,
  onSelectMovie,
  onRatingUpdated,
  initialRating = null,
}) => {
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const [currentKey, setCurrentKey] = useState(initialMovieKey);
  const actualKey = resolveMovieKey(currentKey);

  // Look up initial details from catalog so modal renders instantly
  const initialLocal = moviesCatalog.find(
    (m) => m.movie_key === actualKey || m.tconst === actualKey || m.movie_key === currentKey
  );

  const [movie, setMovie] = useState(() => (initialLocal ? sanitizeMovieItem(initialLocal) : null));
  const [recommendations, setRecommendations] = useState([]);
  const [userRating, setUserRating] = useState(initialRating);
  const [loading, setLoading] = useState(!initialLocal);
  const [loadingRecs, setLoadingRecs] = useState(true);
  const [submittingRating, setSubmittingRating] = useState(false);

  const overlayRef = useRef(null);
  const modalRef = useRef(null);

  useEffect(() => {
    animateModalIn(overlayRef.current, modalRef.current);

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') handleClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleClose = () => {
    animateModalOut(overlayRef.current, modalRef.current, onClose);
  };

  // Switch to another movie within the modal (when clicking a recommendation)
  const handleNavigateMovie = (newRec) => {
    const nextKey = newRec?.movie_key || newRec?.movieKey || newRec?.tconst;
    if (nextKey) {
      setCurrentKey(nextKey);
      if (onSelectMovie) onSelectMovie(newRec);
    }
  };

  useEffect(() => {
    if (!currentKey) return;

    let isMounted = true;
    const resolved = resolveMovieKey(currentKey);

    // Check catalog first for instant response
    const local = moviesCatalog.find(
      (m) => m.movie_key === resolved || m.tconst === resolved || m.movie_key === currentKey
    );
    if (local && isMounted) {
      setMovie(sanitizeMovieItem(local));
      setLoading(false);
    } else {
      setLoading(true);
    }

    setLoadingRecs(true);

    const fetchData = async () => {
      // 1. Fetch detailed movie info from backend
      try {
        const detailRes = await movieAPI.getMovieById(resolved);
        const rawMovie = detailRes?.movie || detailRes;
        if (isMounted && rawMovie) {
          setMovie((prev) => sanitizeMovieItem({ ...prev, ...rawMovie }));
        }
      } catch (err) {
        // If backend fails, local is already populated
        console.warn('Could not fetch extra movie metadata from backend:', err?.message);
      } finally {
        if (isMounted) setLoading(false);
      }

      // 2. Fetch Content Graph Recommendations
      try {
        const recRes = await movieAPI.getContentRecommendations(resolved, 12);
        const rawList =
          recRes?.movie?.recommendations ||
          recRes?.recommendations ||
          (Array.isArray(recRes?.movie) ? recRes.movie : []) ||
          (Array.isArray(recRes) ? recRes : []);

        if (isMounted) {
          if (Array.isArray(rawList) && rawList.length > 0) {
            const cleanRecs = rawList.map(sanitizeRecommendationItem).filter(Boolean);
            setRecommendations(cleanRecs);
          } else {
            // Fallback to intelligent catalog genre matching
            const fallbacks = getFallbackRecommendations(local || movie, moviesCatalog, 6);
            setRecommendations(fallbacks);
          }
        }
      } catch (err) {
        console.warn('Backend recommendation error, using graph fallback:', err?.message);
        if (isMounted) {
          const fallbacks = getFallbackRecommendations(local || movie, moviesCatalog, 6);
          setRecommendations(fallbacks);
        }
      } finally {
        if (isMounted) setLoadingRecs(false);
      }
    };

    fetchData();
    return () => {
      isMounted = false;
    };
  }, [currentKey]);

  const handleRate = async (newRate) => {
    setUserRating(newRate);
    if (onRatingUpdated) onRatingUpdated(actualKey, newRate);

    if (!isAuthenticated) {
      showToast(`Rated ${newRate}★ (sign in to sync with Neo4j)`, 'info');
      return;
    }

    setSubmittingRating(true);
    try {
      await ratingsAPI.saveRating(actualKey, newRate);
      showToast(`Rated ${newRate}★ successfully!`, 'success');
    } catch (err) {
      const msg = err.response?.data?.message || 'Saved locally';
      showToast(msg, 'info');
    } finally {
      setSubmittingRating(false);
    }
  };

  const handleRemoveRating = async () => {
    if (!userRating) return;
    setSubmittingRating(true);
    try {
      await ratingsAPI.removeRating(actualKey);
      setUserRating(null);
      showToast('Rating removed', 'info');
      if (onRatingUpdated) onRatingUpdated(actualKey, null);
    } catch (err) {
      showToast('Failed to remove rating', 'error');
    } finally {
      setSubmittingRating(false);
    }
  };

  const visuals = getMovieVisuals(movie || { movie_key: actualKey });
  const movieTitle = movie?.title || initialLocal?.title || 'Movie Details';
  const movieYear = movie?.year || initialLocal?.year || '';
  const movieRuntime = movie?.runtime || initialLocal?.runtime || null;
  const movieRating = movie?.imdb_rating || initialLocal?.imdb_rating || null;
  const movieVotes = movie?.imdb_votes || initialLocal?.imdb_votes || null;
  const movieGenres = movie?.genres || initialLocal?.genres || '';

  return (
    <div
      ref={overlayRef}
      onClick={handleClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-md overflow-y-auto"
    >
      <div
        ref={modalRef}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-4xl max-h-[92vh] overflow-y-auto glass-panel rounded-3xl border border-white/15 shadow-2xl bg-[#0b0d14] text-slate-100 my-auto"
      >
        {/* Close Button */}
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 z-20 p-2.5 rounded-full bg-black/60 text-white/70 hover:text-white hover:bg-black/90 border border-white/15 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {loading ? (
          <div className="p-16 flex flex-col items-center justify-center gap-4">
            <div className="w-10 h-10 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-sm text-slate-400">Querying CineGraph database...</p>
          </div>
        ) : (
          <div>
            {/* Hero Backdrop Banner */}
            <div className="relative h-64 sm:h-80 w-full overflow-hidden">
              <img
                src={visuals.posterUrl}
                alt={movieTitle}
                className="w-full h-full object-cover object-center"
              />
              <div className={`absolute inset-0 bg-gradient-to-t ${visuals.gradient} opacity-80`} />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0b0d14] via-[#0b0d14]/70 to-transparent" />

              {/* Title & Core Badges */}
              <div className="absolute bottom-6 left-6 right-6">
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  {movieGenres &&
                    movieGenres.split(',').map((g) => (
                      <span
                        key={g.trim()}
                        className="px-2.5 py-0.5 rounded-full bg-black/50 backdrop-blur-md border border-white/20 text-xs font-medium text-cyan-300"
                      >
                        {g.trim()}
                      </span>
                    ))}
                </div>

                <h1 className="text-2xl sm:text-4xl font-display font-extrabold text-white leading-tight drop-shadow-md">
                  {movieTitle}
                </h1>

                <div className="flex flex-wrap items-center gap-4 mt-3 text-xs sm:text-sm text-slate-300">
                  {movieYear && (
                    <span className="flex items-center gap-1.5 font-medium">
                      <Calendar className="w-4 h-4 text-slate-400" />
                      {movieYear}
                    </span>
                  )}
                  {movieRuntime && (
                    <span className="flex items-center gap-1.5 font-medium">
                      <Clock className="w-4 h-4 text-slate-400" />
                      {movieRuntime} min
                    </span>
                  )}
                  {movieRating && (
                    <span className="flex items-center gap-1.5 font-bold text-amber-400 bg-amber-400/10 px-2.5 py-0.5 rounded-lg border border-amber-400/20">
                      <Star className="w-4 h-4 fill-amber-400" />
                      {Number(movieRating).toFixed(1)} / 10
                      {movieVotes ? (
                        <span className="text-slate-400 font-normal text-[11px]">
                          ({Number(movieVotes).toLocaleString()} votes)
                        </span>
                      ) : null}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-6 sm:p-8 space-y-8">
              {/* Rating Section */}
              <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h4 className="text-sm font-semibold text-white flex items-center gap-2">
                    <Star className="w-4 h-4 text-purple-400" />
                    <span>Your Rating</span>
                  </h4>
                  <p className="text-xs text-slate-400 mt-1">
                    {isAuthenticated
                      ? 'Rate in half-star increments (0.5 to 5.0) to personalize your AI graph'
                      : 'Sign in to sync your score with Neo4j and train your personalized AI graph'}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <StarRating
                    value={userRating || 0}
                    onChange={handleRate}
                    readonly={submittingRating}
                    size="lg"
                  />
                  {userRating && (
                    <button
                      onClick={handleRemoveRating}
                      disabled={submittingRating}
                      className="p-2 text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 rounded-xl transition-colors cursor-pointer"
                      title="Remove Rating"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Content Graph Recommendations Section */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-display font-bold text-white flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-cyan-400" />
                      <span>Content Graph Recommendations</span>
                    </h3>
                    <p className="text-xs text-slate-400">
                      Topological graph and semantic neighbors connected to "{movieTitle}"
                    </p>
                  </div>
                  {recommendations.length > 0 && (
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/20">
                      {recommendations.length} Recommendations Found
                    </span>
                  )}
                </div>

                {loadingRecs ? (
                  <div className="p-8 flex items-center justify-center gap-3 text-slate-400 text-xs">
                    <div className="w-5 h-5 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
                    <span>Analyzing graph embeddings & shared connections...</span>
                  </div>
                ) : recommendations && recommendations.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                    {recommendations.map((rec, i) => {
                      const recKey = rec?.movie_key || rec?.movieKey || rec?.tconst || rec?.title;
                      const recTitle = rec?.title || recKey;
                      const recRating = rec?.imdb_rating || rec?.imdbRating;
                      const recYear = rec?.year;

                      // Format similarity percentage nicely
                      let simPercentage = null;
                      if (rec.similarity_percentage !== null && rec.similarity_percentage !== undefined) {
                        const raw = Number(rec.similarity_percentage);
                        simPercentage = raw > 1 ? raw.toFixed(1) : (raw * 100).toFixed(0);
                      }

                      const hasGenreOverlap = rec.genre_overlap > 0;
                      const hasActorOverlap = rec.actor_overlap > 0;
                      const hasDirectorOverlap = rec.director_overlap > 0;

                      return (
                        <div
                          key={i}
                          onClick={() => handleNavigateMovie(rec)}
                          className="group p-3.5 rounded-2xl bg-white/[0.03] border border-white/10 hover:border-cyan-500/50 hover:bg-white/[0.06] transition-all cursor-pointer flex flex-col justify-between shadow-sm hover:shadow-glow-cyan"
                        >
                          <div>
                            {/* Header: Year + Rating + Similarity badge */}
                            <div className="flex items-center justify-between text-xs text-slate-400 mb-2 gap-1">
                              <span className="font-medium text-slate-400">{recYear || 'Film'}</span>
                              <div className="flex items-center gap-1.5">
                                {recRating && (
                                  <span className="flex items-center gap-0.5 text-amber-400 font-bold text-xs">
                                    ★ {Number(recRating).toFixed(1)}
                                  </span>
                                )}
                                {simPercentage && (
                                  <span className="px-2 py-0.5 rounded-md bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 text-[10px] font-bold">
                                    {simPercentage}% Match
                                  </span>
                                )}
                              </div>
                            </div>

                            {/* Title */}
                            <h4 className="font-bold text-sm text-white group-hover:text-cyan-300 transition-colors line-clamp-2 leading-tight">
                              {recTitle}
                            </h4>
                          </div>

                          {/* Graph Overlap Metadata Chips */}
                          <div className="mt-3 pt-2.5 border-t border-white/5 flex flex-wrap items-center gap-1.5 text-[10px]">
                            {hasGenreOverlap && (
                              <span className="px-2 py-0.5 rounded-md bg-purple-500/15 text-purple-300 border border-purple-500/20">
                                {rec.genre_overlap} {rec.genre_overlap === 1 ? 'genre' : 'genres'}
                              </span>
                            )}
                            {hasActorOverlap && (
                              <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-300 border border-emerald-500/20 flex items-center gap-1">
                                <Users className="w-2.5 h-2.5" />
                                {rec.actor_overlap} {rec.actor_overlap === 1 ? 'actor' : 'actors'}
                              </span>
                            )}
                            {hasDirectorOverlap && (
                              <span className="px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-300 border border-amber-500/20 flex items-center gap-1">
                                <Clapperboard className="w-2.5 h-2.5" />
                                Director match
                              </span>
                            )}
                            <span className="ml-auto text-cyan-400 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-0.5 text-[11px] font-semibold">
                              <span>View</span>
                              <ArrowRight className="w-3 h-3" />
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="p-8 rounded-2xl bg-white/[0.02] border border-dashed border-white/10 text-center">
                    <Film className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                    <p className="text-xs text-slate-400">
                      No direct graph recommendations found for this title yet.
                    </p>
                  </div>
                )}
              </div>

            </div>
          </div>
        )}
      </div>
    </div>
  );
};
