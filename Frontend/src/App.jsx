import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { MovieCard } from './components/MovieCard';
import { MovieDetailModal } from './components/MovieDetailModal';
import { HybridSection } from './components/HybridSection';
import { MyRatingsView } from './components/MyRatingsView';
import { AIAssistantDrawer } from './components/AIAssistantDrawer';
import { FriendsHub } from './components/FriendsHub';
import { AuthModal } from './components/AuthModal';
import { Footer } from './components/Footer';
import { movieAPI, ratingsAPI } from './api/client';
import { useAuth } from './context/AuthContext';
import { useToast } from './context/ToastContext';
import { animateCardsEntrance } from './utils/animations';
import { Film, Sparkles, RefreshCw, Bot, Search, ArrowRight } from 'lucide-react';
import moviesCatalog from './data/moviesCatalog.json';
import { sanitizeMovieItem } from './utils/neo4jParser';

export function App() {
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();

  // Tab: 'explore' | 'hybrid' | 'ratings'
  const [activeTab, setActiveTab] = useState('explore');
  const [movies, setMovies] = useState(moviesCatalog);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [visibleCount, setVisibleCount] = useState(36);

  // Modals & Drawers
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [isFriendsOpen, setIsFriendsOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);

  // User rated movies map: { [movieKey]: rating }
  const [myRatingsMap, setMyRatingsMap] = useState(() => {
    try {
      const saved = localStorage.getItem('cinegraph_ratings_cache');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const moviesGridRef = useRef(null);

  // Synchronize local rating changes
  useEffect(() => {
    try {
      localStorage.setItem('cinegraph_ratings_cache', JSON.stringify(myRatingsMap));
    } catch {}
  }, [myRatingsMap]);

  // Fetch initial random movies from Neo4j backend and merge with catalog
  const fetchMovies = async () => {
    setLoading(true);
    try {
      const data = await movieAPI.getMovies(30);
      let apiList = [];
      if (Array.isArray(data?.movies?.movies)) {
        apiList = data.movies.movies;
      } else if (Array.isArray(data?.movies)) {
        apiList = data.movies;
      } else if (Array.isArray(data)) {
        apiList = data;
      }

      if (apiList.length > 0) {
        const cleanApiList = apiList.map(sanitizeMovieItem).filter(Boolean);
        // Merge with catalog prioritizing newly fetched items
        setMovies((prev) => {
          const map = new Map();
          cleanApiList.forEach((m) => {
            const key = m.movie_key || m.movieKey;
            if (key) map.set(key, m);
          });
          prev.forEach((m) => {
            const key = m.movie_key || m.movieKey;
            if (key && !map.has(key)) map.set(key, m);
          });
          return Array.from(map.values());
        });
      }
    } catch (err) {
      console.warn('Backend movies endpoint info:', err.message);
    } finally {
      setLoading(false);
    }
  };

  // Fetch user ratings if authenticated
  const fetchUserRatings = async () => {
    if (!isAuthenticated) return;
    try {
      const res = await ratingsAPI.getMyRatings();
      if (res?.success && res.ratings) {
        const map = { ...myRatingsMap };
        res.ratings.forEach((r) => {
          map[r.movieKey] = r.userRating;
        });
        setMyRatingsMap(map);
      }
    } catch (err) {
      console.warn('Could not load user ratings:', err.message);
    }
  };

  useEffect(() => {
    fetchMovies();
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      fetchUserRatings();
    }
  }, [isAuthenticated]);

  // Trigger GSAP entrance animation on filter/search change
  useEffect(() => {
    if (activeTab === 'explore' && moviesGridRef.current) {
      animateCardsEntrance(moviesGridRef.current);
    }
  }, [selectedFilter, searchQuery, activeTab, visibleCount]);

  // Filter movies based on search query and selected filter
  const filteredMovies = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return movies.filter((m) => {
      const title = (m?.title || m?.movie_key || '').toLowerCase();
      const year = m?.year ? String(m.year) : '';
      const genres = (m?.genres || '').toLowerCase();

      // Search match
      if (query) {
        const matchesTitle = title.includes(query);
        const matchesYear = year.includes(query);
        const matchesGenre = genres.includes(query);
        if (!matchesTitle && !matchesYear && !matchesGenre) return false;
      }

      // Filter tags
      if (selectedFilter === 'top-rated') {
        const rate = m?.imdb_rating || m?.imdbRating || 0;
        return Number(rate) >= 8.5;
      }
      if (selectedFilter === 'classics') {
        const yr = parseInt(m?.year, 10);
        return yr && yr < 2000;
      }
      if (selectedFilter === 'modern') {
        const yr = parseInt(m?.year, 10);
        return yr && yr >= 2010;
      }
      // Genre filter check
      if (['Sci-Fi', 'Action', 'Drama', 'Crime'].includes(selectedFilter)) {
        return genres.includes(selectedFilter.toLowerCase());
      }

      return true;
    });
  }, [movies, searchQuery, selectedFilter]);

  const displayedMovies = filteredMovies.slice(0, visibleCount);

  const handleRatingUpdated = (movieKey, newRate) => {
    setMyRatingsMap((prev) => {
      if (newRate === null) {
        const next = { ...prev };
        delete next[movieKey];
        return next;
      }
      return { ...prev, [movieKey]: newRate };
    });
  };

  const handleQuickRate = async (movieKey, rate) => {
    handleRatingUpdated(movieKey, rate);
    const found = movies.find((m) => (m.movie_key || m.movieKey) === movieKey);
    const title = found?.title || movieKey;
    showToast(`Rated "${title}" ${rate}★`, 'success');

    if (isAuthenticated) {
      try {
        await ratingsAPI.saveRating(movieKey, rate);
      } catch (err) {
        console.warn('Backend rating sync warning:', err.message);
      }
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#07080c] text-slate-100 selection:bg-purple-600 selection:text-white">
      {/* Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenAuth={(mode) => {
          setAuthMode(mode);
          setIsAuthOpen(true);
        }}
        onOpenFriends={() => setIsFriendsOpen(true)}
        onToggleChat={() => setIsChatOpen(!isChatOpen)}
        isChatOpen={isChatOpen}
      />

      {/* Main Content Area */}
      <main className="flex-1">
        {activeTab === 'explore' && (
          <div>
            {/* Hero Section */}
            <Hero
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              selectedFilter={selectedFilter}
              setSelectedFilter={setSelectedFilter}
              onExploreClick={() => {
                const el = document.getElementById('explore-catalog');
                el?.scrollIntoView({ behavior: 'smooth' });
              }}
            />

            {/* Movies Catalog Grid Section */}
            <section id="explore-catalog" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-display font-extrabold text-white flex items-center gap-2.5">
                    <Film className="w-6 h-6 text-purple-400" />
                    <span>
                      {searchQuery
                        ? `Search Results for "${searchQuery}"`
                        : 'Graph Film Universe'}
                    </span>
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-400 mt-1">
                    Showing {displayedMovies.length} of {filteredMovies.length} matching films in catalog
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={fetchMovies}
                    disabled={loading}
                    className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs sm:text-sm text-slate-300 hover:text-white transition-all disabled:opacity-50"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                    <span>Shuffle Neo4j</span>
                  </button>
                </div>
              </div>

              {/* Movies Grid */}
              {displayedMovies.length > 0 ? (
                <>
                  <div
                    ref={moviesGridRef}
                    className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4"
                  >
                    {displayedMovies.map((movie, index) => {
                      const key = movie.movie_key || movie.movieKey || index;
                      return (
                        <MovieCard
                          key={key}
                          movie={movie}
                          onSelect={(m) => setSelectedMovie(m)}
                          onQuickRate={handleQuickRate}
                          userRating={myRatingsMap[key]}
                        />
                      );
                    })}
                  </div>

                  {/* Load More Button */}
                  {visibleCount < filteredMovies.length && (
                    <div className="mt-12 text-center">
                      <button
                        onClick={() => setVisibleCount((prev) => prev + 36)}
                        className="px-6 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-sm font-semibold text-white transition-all hover:border-purple-500/40 shadow-sm"
                      >
                        Load More Movies ({filteredMovies.length - visibleCount} remaining)
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <div className="py-16 text-center glass-panel rounded-3xl border border-dashed border-white/15 max-w-lg mx-auto p-8">
                  <Search className="w-10 h-10 text-purple-400 mx-auto mb-3" />
                  <h3 className="text-lg font-bold text-white mb-1">
                    No Direct Matches For "{searchQuery}"
                  </h3>
                  <p className="text-xs text-slate-400 mb-6 leading-relaxed">
                    We didn't find that title in the immediate popular index. You can search across all 24,000+ graph nodes directly with our AI assistant!
                  </p>
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                    <button
                      onClick={() => setIsChatOpen(true)}
                      className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-purple-600 text-white text-xs font-semibold shadow-glow-cyan"
                    >
                      <Bot className="w-4 h-4" />
                      <span>Search with CineBot AI</span>
                    </button>
                    <button
                      onClick={() => {
                        setSearchQuery('');
                        setSelectedFilter('all');
                      }}
                      className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-semibold border border-white/10"
                    >
                      Reset Filters
                    </button>
                  </div>
                </div>
              )}
            </section>
          </div>
        )}

        {activeTab === 'hybrid' && (
          <HybridSection
            onSelectMovie={(m) => setSelectedMovie(m)}
            onOpenAuth={(mode) => {
              setAuthMode(mode);
              setIsAuthOpen(true);
            }}
            myRatingsMap={myRatingsMap}
            onQuickRate={handleQuickRate}
          />
        )}

        {activeTab === 'ratings' && (
          <MyRatingsView
            onSelectMovie={(m) => setSelectedMovie(m)}
            onOpenAuth={(mode) => {
              setAuthMode(mode);
              setIsAuthOpen(true);
            }}
            myRatingsMap={myRatingsMap}
            onRatingUpdated={handleRatingUpdated}
            allMovies={movies}
          />
        )}
      </main>

      {/* Footer */}
      <Footer />

      {/* Modals & Drawers */}
      {selectedMovie && (
        <MovieDetailModal
          movieKey={selectedMovie.movie_key || selectedMovie.movieKey}
          initialRating={myRatingsMap[selectedMovie.movie_key || selectedMovie.movieKey]}
          onClose={() => setSelectedMovie(null)}
          onSelectMovie={(m) => setSelectedMovie(m)}
          onRatingUpdated={handleRatingUpdated}
        />
      )}

      <AuthModal
        isOpen={isAuthOpen}
        initialMode={authMode}
        onClose={() => setIsAuthOpen(false)}
      />

      <FriendsHub
        isOpen={isFriendsOpen}
        onClose={() => setIsFriendsOpen(false)}
      />

      <AIAssistantDrawer
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
        onSelectMovie={(m) => setSelectedMovie(m)}
      />
    </div>
  );
}

export default App;
