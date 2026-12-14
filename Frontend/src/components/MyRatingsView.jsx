import React, { useState, useEffect, useCallback } from 'react';
import { Star, Film, Trash2, Sparkles, RefreshCw, LogIn, Award, TrendingUp, Clock } from 'lucide-react';
import { ratingsAPI } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { StarRating } from './StarRating';
import { getMovieVisuals } from '../utils/movieImages';
import { sanitizeValue } from '../utils/neo4jParser';
import moviesCatalog from '../data/moviesCatalog.json';

// Pick 8 starter suggestions from the catalog (popular, well-known films)
const STARTER_KEYS = [
  'tt0111161', 'tt0068646', 'tt0468569', 'tt0071562',
  'tt0050083', 'tt0108052', 'tt0167260', 'tt1375666'
];

const getStarters = (catalog) => {
  const picks = catalog.filter(m =>
    STARTER_KEYS.some(k => m.movie_key === k || (m.movie_key || '').includes(k))
  );
  if (picks.length < 4) {
    return catalog
      .filter(m => m.imdb_rating && Number(m.imdb_rating) >= 8.5)
      .slice(0, 8);
  }
  return picks.slice(0, 8);
};

const starterSuggestions = getStarters(moviesCatalog);

// Build a lookup map from catalog for quick title resolution
const catalogMap = {};
moviesCatalog.forEach(m => {
  if (m.movie_key) catalogMap[m.movie_key] = m;
});

const resolveTitle = (movieKey, allMovies = []) => {
  if (catalogMap[movieKey]) return catalogMap[movieKey].title;
  const found = allMovies.find(m => (m.movie_key || m.movieKey) === movieKey);
  return found?.title || movieKey;
};

const resolveMovieInfo = (movieKey, allMovies = []) => {
  const fromCatalog = catalogMap[movieKey];
  if (fromCatalog) return fromCatalog;
  return allMovies.find(m => (m.movie_key || m.movieKey) === movieKey) || null;
};

export const MyRatingsView = ({ onSelectMovie, onOpenAuth, myRatingsMap = {}, onRatingUpdated, allMovies = [] }) => {
  const { isAuthenticated, user } = useAuth();
  const { showToast } = useToast();

  // Build initial ratings list from myRatingsMap prop
  const buildLocalList = useCallback((ratingsMap) => {
    return Object.entries(ratingsMap).map(([k, v]) => {
      const info = resolveMovieInfo(k, allMovies);
      return {
        movieKey: k,
        title: info?.title || k,
        year: info?.year || '',
        imdb_rating: info?.imdb_rating || null,
        genres: info?.genres || '',
        userRating: typeof v === 'number' ? v : sanitizeValue(v) ?? 0,
      };
    }).filter(r => r.userRating > 0);
  }, [allMovies]);

  const [ratings, setRatings] = useState(() => buildLocalList(myRatingsMap));
  const [loading, setLoading] = useState(false);
  const [updatingKey, setUpdatingKey] = useState(null);
  const [lastFetched, setLastFetched] = useState(null);

  // Re-sync when myRatingsMap changes (parent updated via quick rate)
  useEffect(() => {
    setRatings(prev => {
      const serverKeys = new Set(prev.map(r => r.movieKey));
      const localOnly = Object.entries(myRatingsMap)
        .filter(([k, v]) => !serverKeys.has(k) && v > 0)
        .map(([k, v]) => {
          const info = resolveMovieInfo(k, allMovies);
          return {
            movieKey: k,
            title: info?.title || k,
            year: info?.year || '',
            imdb_rating: info?.imdb_rating || null,
            genres: info?.genres || '',
            userRating: typeof v === 'number' ? v : sanitizeValue(v) ?? 0,
          };
        });
      if (localOnly.length === 0) return prev;
      return [...localOnly, ...prev];
    });
  }, [myRatingsMap]);

  // Fetch from backend when authenticated
  const fetchRatings = useCallback(async () => {
    if (!isAuthenticated) {
      setRatings(buildLocalList(myRatingsMap));
      return;
    }

    setLoading(true);
    try {
      const res = await ratingsAPI.getMyRatings();
      const rawList = Array.isArray(res?.ratings) ? res.ratings : [];

      const serverRatings = rawList
        .map(r => {
          const movieKey = r.movieKey || r.movie_key || '';
          if (!movieKey) return null;
          const userRating = sanitizeValue(r.userRating ?? r.rating) ?? 0;
          if (userRating <= 0) return null;
          const info = resolveMovieInfo(movieKey, allMovies);
          return {
            movieKey,
            title: r.title || info?.title || movieKey,
            year: r.year ? String(sanitizeValue(r.year) ?? r.year) : (info?.year || ''),
            imdb_rating: r.imdbRating ? sanitizeValue(r.imdbRating) : (info?.imdb_rating || null),
            genres: info?.genres || '',
            userRating,
            ratedAt: r.ratedAt || r.updatedAt || null,
          };
        })
        .filter(Boolean);

      // Merge: server takes priority, add local-only items on top
      const serverKeys = new Set(serverRatings.map(r => r.movieKey));
      const localExtras = Object.entries(myRatingsMap)
        .filter(([k, v]) => !serverKeys.has(k) && Number(v) > 0)
        .map(([k, v]) => {
          const info = resolveMovieInfo(k, allMovies);
          return {
            movieKey: k,
            title: info?.title || k,
            year: info?.year || '',
            imdb_rating: info?.imdb_rating || null,
            genres: info?.genres || '',
            userRating: Number(v),
          };
        });

      setRatings([...serverRatings, ...localExtras]);
      setLastFetched(new Date());
    } catch (err) {
      console.warn('Ratings fetch error:', err.message);
      // Graceful fallback to local
      setRatings(buildLocalList(myRatingsMap));
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, myRatingsMap, allMovies, buildLocalList]);

  useEffect(() => {
    fetchRatings();
  }, [isAuthenticated]);

  const handleUpdateRating = async (movieKey, newRate) => {
    setUpdatingKey(movieKey);
    const info = resolveMovieInfo(movieKey, allMovies);
    const movieTitle = info?.title || movieKey;

    // Optimistic UI update
    setRatings(prev => {
      const idx = prev.findIndex(r => r.movieKey === movieKey);
      const updated = {
        movieKey,
        title: movieTitle,
        year: info?.year || '',
        imdb_rating: info?.imdb_rating || null,
        genres: info?.genres || '',
        userRating: newRate,
      };
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = updated;
        return next;
      }
      return [updated, ...prev];
    });

    if (onRatingUpdated) onRatingUpdated(movieKey, newRate);
    showToast(`Rated "${movieTitle}" ${newRate}★`, 'success');

    if (isAuthenticated) {
      try {
        await ratingsAPI.saveRating(movieKey, newRate);
      } catch (err) {
        console.warn('Rating sync failed:', err.message);
      }
    }
    setUpdatingKey(null);
  };

  const handleRemoveRating = async (movieKey) => {
    const info = resolveMovieInfo(movieKey, allMovies);
    const movieTitle = info?.title || movieKey;

    // Optimistic remove
    setRatings(prev => prev.filter(r => r.movieKey !== movieKey));
    if (onRatingUpdated) onRatingUpdated(movieKey, null);
    showToast(`Removed rating for "${movieTitle}"`, 'info');

    if (isAuthenticated) {
      try {
        await ratingsAPI.removeRating(movieKey);
      } catch (err) {
        console.warn('Remove rating failed:', err.message);
      }
    }
  };

  // Stats
  const avgRating = ratings.length
    ? (ratings.reduce((s, r) => s + r.userRating, 0) / ratings.length).toFixed(1)
    : '—';
  const topGenres = (() => {
    const counts = {};
    ratings.forEach(r => {
      (r.genres || '').split(',').forEach(g => {
        const gt = g.trim();
        if (gt) counts[gt] = (counts[gt] || 0) + 1;
      });
    });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([g]) => g);
  })();

  // Suggestions: not-yet-rated starters
  const ratedKeys = new Set(ratings.map(r => r.movieKey));
  const suggestions = starterSuggestions.filter(m => !ratedKeys.has(m.movie_key)).slice(0, 4);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-white flex items-center gap-3">
            <Star className="w-7 h-7 text-amber-400 fill-amber-400" />
            My Ratings
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            {isAuthenticated
              ? `Signed in as ${user?.username || 'User'} · ${ratings.length} movie${ratings.length !== 1 ? 's' : ''} rated`
              : `${ratings.length} movie${ratings.length !== 1 ? 's' : ''} rated locally`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {!isAuthenticated && (
            <button
              onClick={() => onOpenAuth && onOpenAuth('login')}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-purple-600 text-white text-xs font-semibold shadow-glow-cyan cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              <span>Sign In to Sync</span>
            </button>
          )}
          <button
            onClick={fetchRatings}
            disabled={loading}
            className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-400 hover:text-white transition-colors cursor-pointer"
            title="Refresh ratings"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Stats strip (only when rated something) */}
      {ratings.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
          <div className="glass-panel rounded-2xl p-4 border border-white/10 text-center">
            <p className="text-2xl font-bold text-amber-400">{ratings.length}</p>
            <p className="text-xs text-slate-400 mt-0.5">Movies Rated</p>
          </div>
          <div className="glass-panel rounded-2xl p-4 border border-white/10 text-center">
            <p className="text-2xl font-bold text-cyan-400">{avgRating}</p>
            <p className="text-xs text-slate-400 mt-0.5">Avg Rating</p>
          </div>
          <div className="glass-panel rounded-2xl p-4 border border-white/10 text-center col-span-2">
            <div className="flex flex-wrap gap-1 justify-center">
              {topGenres.length > 0
                ? topGenres.map(g => (
                    <span key={g} className="px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 text-[11px] border border-purple-500/30">
                      {g}
                    </span>
                  ))
                : <span className="text-slate-500 text-xs">No genres yet</span>}
            </div>
            <p className="text-xs text-slate-400 mt-1">Top Genres</p>
          </div>
        </div>
      )}

      {/* Loading indicator */}
      {loading && (
        <div className="flex items-center justify-center gap-2 py-6 text-slate-400 text-sm">
          <RefreshCw className="w-4 h-4 animate-spin" />
          <span>Loading your ratings...</span>
        </div>
      )}

      {/* Ratings grid */}
      {!loading && ratings.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-10">
          {ratings.map(item => {
            const { gradient } = getMovieVisuals(item.movieKey);
            return (
              <div
                key={item.movieKey}
                className="glass-panel rounded-2xl border border-white/10 hover:border-white/20 transition-all overflow-hidden group"
              >
                {/* Poster bar */}
                <div className={`h-1.5 w-full bg-gradient-to-r ${gradient}`} />

                <div className="p-4">
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm font-bold text-white truncate leading-tight">
                        {item.title}
                      </h3>
                      <div className="flex items-center gap-2 mt-0.5">
                        {item.year && (
                          <span className="text-xs text-slate-400">{item.year}</span>
                        )}
                        {item.imdb_rating && (
                          <span className="text-xs text-amber-400">★ {Number(item.imdb_rating).toFixed(1)}</span>
                        )}
                      </div>
                      {item.genres && (
                        <p className="text-[10px] text-slate-500 mt-0.5 truncate">
                          {item.genres.split(',').slice(0, 2).join(', ')}
                        </p>
                      )}
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-xl font-bold text-amber-400">{Number(item.userRating).toFixed(1)}</span>
                      <p className="text-[10px] text-slate-500">/ 5</p>
                    </div>
                  </div>

                  {/* Star rating */}
                  <div className="mb-3">
                    <StarRating
                      value={Number(item.userRating)}
                      onChange={(rate) => handleUpdateRating(item.movieKey, rate)}
                      readonly={updatingKey === item.movieKey}
                      size="sm"
                    />
                  </div>

                  {/* Action buttons */}
                  <div className="flex items-center gap-2 pt-2 border-t border-white/5">
                    <button
                      onClick={() => onSelectMovie && onSelectMovie({
                        movie_key: item.movieKey,
                        title: item.title,
                        year: item.year,
                      })}
                      className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 text-xs font-medium transition-colors cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Similar</span>
                    </button>
                    <button
                      onClick={() => handleRemoveRating(item.movieKey)}
                      disabled={updatingKey === item.movieKey}
                      className="p-1.5 rounded-lg bg-rose-500/5 hover:bg-rose-500/15 text-slate-500 hover:text-rose-400 transition-colors cursor-pointer"
                      title="Remove rating"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Empty state */}
      {!loading && ratings.length === 0 && (
        <div className="py-12 px-6 rounded-3xl glass-panel border border-dashed border-white/15 text-center max-w-2xl mx-auto mb-10">
          <Film className="w-14 h-14 text-slate-600 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-white mb-2">No Ratings Yet</h3>
          <p className="text-sm text-slate-400 max-w-sm mx-auto mb-6 leading-relaxed">
            Rate movies to build your personal recommendation graph. Click any star below to get started!
          </p>
          {!isAuthenticated && (
            <button
              onClick={() => onOpenAuth && onOpenAuth('login')}
              className="mb-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-purple-600 text-white text-sm font-semibold shadow-glow-cyan cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              Sign In to Sync Your Ratings
            </button>
          )}
        </div>
      )}

      {/* Rate more suggestions */}
      {suggestions.length > 0 && (
        <div className="mt-2">
          <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-cyan-400" />
            {ratings.length === 0 ? 'Start Here — Rate These Popular Films:' : 'Rate More to Improve Your Graph:'}
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
            {suggestions.map(m => {
              const key = m.movie_key || m.movieKey;
              const currentRating = Number(myRatingsMap[key] || 0);
              return (
                <div
                  key={key}
                  className="p-3.5 rounded-xl glass-panel border border-white/5 hover:border-amber-400/30 flex flex-col justify-between gap-2 transition-colors"
                >
                  <div>
                    <p className="text-xs font-semibold text-white truncate">{m.title}</p>
                    <p className="text-[10px] text-slate-400">
                      {m.year}{m.imdb_rating ? ` · ★ ${Number(m.imdb_rating).toFixed(1)}` : ''}
                    </p>
                  </div>
                  <StarRating
                    value={currentRating}
                    onChange={(rate) => handleUpdateRating(key, rate)}
                    size="sm"
                  />
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
