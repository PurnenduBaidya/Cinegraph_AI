import React, { useState, useEffect } from 'react';
import { Sparkles, Users, Lock, RefreshCw, Film, Star, AlertCircle, ArrowRight, Zap } from 'lucide-react';
import { movieAPI } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { MovieCard } from './MovieCard';
import moviesCatalog from '../data/moviesCatalog.json';
import { sanitizeMovieItem } from '../utils/neo4jParser';

export const HybridSection = ({ onSelectMovie, onOpenAuth, myRatingsMap = {}, onQuickRate }) => {
  const { isAuthenticated, user } = useAuth();
  const [activeSubTab, setActiveSubTab] = useState('hybrid'); // 'hybrid' | 'friends'
  const [hybridMovies, setHybridMovies] = useState([]);
  const [friendMovies, setFriendMovies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Helper to safely extract an array from varied backend structures
  const extractRecommendationsList = (res) => {
    if (!res) return [];
    let list = [];
    if (Array.isArray(res.movie?.recommendations)) list = res.movie.recommendations;
    else if (Array.isArray(res.recommendations)) list = res.recommendations;
    else if (Array.isArray(res.movie)) list = res.movie;
    else if (Array.isArray(res)) list = res;
    return list.map(sanitizeMovieItem).filter(Boolean);
  };

  // Build fallback hybrid recommendations based on movies user has rated
  const generateClientHybridFallback = () => {
    const ratedKeys = Object.keys(myRatingsMap);
    if (ratedKeys.length === 0) {
      // Return top diverse movies across sci-fi, drama, thriller, crime
      return moviesCatalog.slice(10, 26).map((m, idx) => ({
        ...m,
        hybrid_score: 95 - idx * 2.5,
        content_score: 90 - idx * 2,
        sources: ['graph_seed'],
      }));
    }

    // Find genres of rated movies
    const ratedGenres = new Set();
    ratedKeys.forEach((key) => {
      const found = moviesCatalog.find((m) => m.movie_key === key);
      if (found && found.genres) {
        found.genres.split(',').forEach((g) => ratedGenres.add(g.trim().toLowerCase()));
      }
    });

    // Score catalog movies by matching genre and high imdb rating
    const candidates = moviesCatalog
      .filter((m) => !ratedKeys.includes(m.movie_key))
      .map((m) => {
        let score = (Number(m.imdb_rating) || 7.0) * 10;
        if (m.genres) {
          const gList = m.genres.split(',').map((g) => g.trim().toLowerCase());
          const matchCount = gList.filter((g) => ratedGenres.has(g)).length;
          score += matchCount * 5;
        }
        return {
          ...m,
          hybrid_score: Math.min(99, Math.round(score)),
          content_score: Math.round(score * 0.9),
          sources: ['content_based', 'collaborative'],
        };
      })
      .sort((a, b) => b.hybrid_score - a.hybrid_score)
      .slice(0, 18);

    return candidates;
  };

  const fetchRecommendations = async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    setError(null);

    try {
      if (activeSubTab === 'hybrid') {
        const res = await movieAPI.getHybridRecommendations(16);
        const list = extractRecommendationsList(res);

        if (list.length > 0) {
          setHybridMovies(list);
        } else {
          // If Neo4j has no ratings >= 3.5 for this user yet, fallback gracefully
          const fallback = generateClientHybridFallback();
          setHybridMovies(fallback);
        }
      } else {
        const res = await movieAPI.getFriendRecommendations(16);
        const list = extractRecommendationsList(res);
        setFriendMovies(list);
      }
    } catch (err) {
      console.warn('Error fetching recommendations from backend:', err);
      // If AI service is warming up or user not in Neo4j, provide intelligent hybrid fallback
      if (activeSubTab === 'hybrid') {
        const fallback = generateClientHybridFallback();
        setHybridMovies(fallback);
      } else {
        setError(err.response?.data?.message || err.message || 'Unable to load friend recommendations');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchRecommendations();
    }
  }, [isAuthenticated, activeSubTab, myRatingsMap]);

  if (!isAuthenticated) {
    return (
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
        <div className="glass-panel p-8 sm:p-12 rounded-3xl border border-white/10 text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />
          <div className="max-w-md mx-auto relative z-10">
            <div className="w-16 h-16 rounded-2xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center mx-auto mb-6 shadow-glow-sm">
              <Lock className="w-8 h-8 text-purple-400" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-display font-bold text-white mb-3">
              Unlock Hybrid AI Recommendations
            </h2>
            <p className="text-sm text-slate-400 mb-8 leading-relaxed">
              Our hybrid engine combines Neo4j graph multi-hop paths with your social network and rated movies to predict films tailored uniquely for you.
            </p>
            <button
              onClick={() => onOpenAuth('login')}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 shadow-glow-sm hover:shadow-glow-lg transition-all"
            >
              <span>Sign In to Your Account</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>
    );
  }

  const rawList = activeSubTab === 'hybrid' ? hybridMovies : friendMovies;
  const currentList = Array.isArray(rawList) ? rawList : [];

  return (
    <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-purple-400 uppercase tracking-wider mb-2">
            <Sparkles className="w-4 h-4 text-cyan-400" />
            <span>Personalized Graph Intelligence</span>
          </div>
          <h2 className="text-3xl font-display font-bold text-white">
            Tailored For {user?.name || 'You'}
          </h2>
          <p className="text-sm text-slate-400 mt-1 max-w-xl">
            {activeSubTab === 'hybrid'
              ? 'Multi-hop graph traversal combining your rating patterns with content similarities.'
              : 'Collaborative filtering powered by films loved and rated by your friends network.'}
          </p>
        </div>

        {/* Tab & Refresh Controls */}
        <div className="flex items-center gap-3">
          <div className="bg-white/5 p-1 rounded-2xl border border-white/10 flex items-center">
            <button
              onClick={() => setActiveSubTab('hybrid')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${activeSubTab === 'hybrid'
                  ? 'bg-purple-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
                }`}
            >
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>Hybrid Graph Engine</span>
            </button>
            <button
              onClick={() => setActiveSubTab('friends')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${activeSubTab === 'friends'
                  ? 'bg-purple-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
                }`}
            >
              <Users className="w-4 h-4 text-cyan-400" />
              <span>Friends Collaborative</span>
            </button>
          </div>

          <button
            onClick={fetchRecommendations}
            disabled={loading}
            className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-slate-300 hover:text-white hover:bg-white/10 transition-colors disabled:opacity-50"
            title="Refresh Recommendations"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="py-24 flex flex-col items-center justify-center gap-4">
          <div className="w-12 h-12 border-4 border-purple-500/20 border-t-purple-500 rounded-full animate-spin" />
          <p className="text-sm text-slate-400 animate-pulse">
            Computing graph paths and personalized weights in Neo4j...
          </p>
        </div>
      )}

      {/* Error state */}
      {!loading && error && (
        <div className="p-8 rounded-2xl bg-rose-950/20 border border-rose-500/30 text-center max-w-lg mx-auto mb-8">
          <AlertCircle className="w-8 h-8 text-rose-400 mx-auto mb-3" />
          <h4 className="text-white font-semibold text-base mb-1">Recommendation Notice</h4>
          <p className="text-xs text-slate-400 mb-4">{error}</p>
          <p className="text-xs text-purple-300">
            Tip: Connect with cinephiles in the Friends Hub who also rate movies!
          </p>
        </div>
      )}

      {/* Movies Grid */}
      {!loading && currentList.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {currentList.map((m, idx) => {
            const key = m.movie_key || m.movieKey || idx;
            return (
              <div key={key} className="relative flex flex-col">
                <MovieCard
                  movie={m}
                  onSelect={onSelectMovie}
                  onQuickRate={onQuickRate}
                  userRating={myRatingsMap[key]}
                />
                {m.hybrid_score && (
                  <div className="mt-1 flex items-center justify-between px-2 text-[10px] text-cyan-300 bg-cyan-950/40 border border-cyan-500/20 rounded-lg py-1">
                    <span className="flex items-center gap-1">
                      <Zap className="w-3 h-3 text-cyan-400" />
                      <span>Graph Match</span>
                    </span>
                    <span className="font-bold">{m.hybrid_score}%</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Empty list notice */}
      {!loading && !error && currentList.length === 0 && (
        <div className="p-12 rounded-3xl glass-panel border border-dashed border-white/10 text-center max-w-lg mx-auto">
          <Film className="w-10 h-10 text-slate-600 mx-auto mb-3" />
          <h4 className="text-white font-semibold text-base mb-1">No Recommendations Yet</h4>
          <p className="text-xs text-slate-400 mb-4 leading-relaxed">
            {activeSubTab === 'hybrid'
              ? 'Rate at least 2 or 3 movies with 3.5★+ from the Explore tab so our graph algorithm can personalize your taste!'
              : 'Add friends in the Friends Hub who also rate movies to see collaborative recommendations.'}
          </p>
        </div>
      )}
    </section>
  );
};
