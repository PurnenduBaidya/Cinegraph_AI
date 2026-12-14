import React, { useEffect, useRef } from 'react';
import { Search, Sparkles, Network, Film, Compass, Flame } from 'lucide-react';
import { animateHeroEntrance, animateFloatingOrbs } from '../utils/animations';

export const Hero = ({ searchQuery, setSearchQuery, selectedFilter, setSelectedFilter, onExploreClick }) => {
  const badgeRef = useRef(null);
  const headingRef = useRef(null);
  const subtitleRef = useRef(null);
  const searchRef = useRef(null);
  const statsRef = useRef(null);
  const orb1Ref = useRef(null);
  const orb2Ref = useRef(null);
  const orb3Ref = useRef(null);

  useEffect(() => {
    animateHeroEntrance({
      badge: badgeRef.current,
      heading: headingRef.current,
      subtitle: subtitleRef.current,
      search: searchRef.current,
      stats: statsRef.current,
    });

    animateFloatingOrbs([orb1Ref.current, orb2Ref.current, orb3Ref.current]);
  }, []);

  const filters = [
    { id: 'all', label: 'All Titles' },
    { id: 'top-rated', label: '★ Highest Rated (8.5+)' },
    { id: 'Sci-Fi', label: 'Sci-Fi' },
    { id: 'Action', label: 'Action' },
    { id: 'Drama', label: 'Drama' },
    { id: 'Crime', label: 'Crime' },
    { id: 'classics', label: 'Classics (< 2000)' },
    { id: 'modern', label: 'Modern (2010+)' },
  ];

  const popularSearches = ['Inception', 'The Dark Knight', 'Interstellar', 'The Godfather', 'Pulp Fiction', 'The Matrix'];

  return (
    <section className="relative overflow-hidden pt-12 pb-20 md:pt-20 md:pb-28">
      {/* Ambient background glowing orbs */}
      <div
        ref={orb1Ref}
        className="absolute top-10 left-1/4 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl pointer-events-none -z-10"
      />
      <div
        ref={orb2Ref}
        className="absolute top-28 right-1/4 w-[32rem] h-[32rem] bg-indigo-600/15 rounded-full blur-3xl pointer-events-none -z-10"
      />
      <div
        ref={orb3Ref}
        className="absolute -top-10 right-1/3 w-80 h-80 bg-cyan-500/15 rounded-full blur-3xl pointer-events-none -z-10"
      />

      {/* Grid Pattern overlay */}
      <div 
        className="absolute inset-0 opacity-[0.03] pointer-events-none -z-10"
        style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, white 1px, transparent 0)`,
          backgroundSize: '36px 36px',
        }}
      />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center flex flex-col items-center">
        {/* Top badge */}
        <div
          ref={badgeRef}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-purple-500/10 border border-purple-500/30 text-purple-300 text-xs font-semibold mb-6 shadow-glow-sm"
        >
          <Network className="w-3.5 h-3.5 text-cyan-400" />
          <span>Graph Neural Filtering & CineGraph Neo4j Recommender</span>
          <span className="flex h-1.5 w-1.5 rounded-full bg-cyan-400 animate-ping" />
        </div>

        {/* Heading */}
        <h1
          ref={headingRef}
          className="text-4xl sm:text-6xl lg:text-7xl font-display font-extrabold tracking-tight text-white max-w-4xl leading-[1.1] mb-6"
        >
          Discover Movies Connected Through{' '}
          <span className="text-gradient-neon">Knowledge Graphs</span>
        </h1>

        {/* Subtitle */}
        <p
          ref={subtitleRef}
          className="text-lg sm:text-xl text-slate-400 max-w-2xl leading-relaxed mb-10 font-light"
        >
          Explore 24,000+ cinematic titles with multi-hop Neo4j graph relationships, hybrid collaborative filtering, and an AI film assistant.
        </p>

        {/* Search input container */}
        <div ref={searchRef} className="w-full max-w-2xl mb-8">
          <div className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-500 rounded-2xl blur-md opacity-40 group-hover:opacity-75 transition duration-500" />
            <div className="relative flex items-center bg-[#0d0f18] rounded-2xl border border-white/15 px-4 py-3 shadow-2xl">
              <Search className="w-5 h-5 text-purple-400 mr-3 shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search movies by title, year, or genre (e.g. Inception, 2014, Nolan, Godfather)..."
                className="w-full bg-transparent text-white placeholder-slate-500 text-sm sm:text-base focus:outline-none"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="text-xs text-slate-400 hover:text-white px-2 py-1 bg-white/5 rounded-lg ml-2 transition-colors"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* Quick search suggestion pills */}
          {!searchQuery && (
            <div className="flex flex-wrap items-center justify-center gap-1.5 mt-3 text-xs text-slate-500">
              <span className="text-[11px] text-slate-400">Popular:</span>
              {popularSearches.map((title) => (
                <button
                  key={title}
                  onClick={() => {
                    setSearchQuery(title);
                    if (onExploreClick) onExploreClick();
                  }}
                  className="px-2.5 py-1 rounded-lg bg-white/[0.03] hover:bg-white/[0.08] text-slate-400 hover:text-purple-300 transition-colors border border-white/5"
                >
                  {title}
                </button>
              ))}
            </div>
          )}

          {/* Quick filter tags */}
          <div className="flex flex-wrap items-center justify-center gap-2 mt-4">
            {filters.map((f) => (
              <button
                key={f.id}
                onClick={() => setSelectedFilter(f.id)}
                className={`text-xs px-3 py-1.5 rounded-xl border transition-all ${
                  selectedFilter === f.id
                    ? 'bg-purple-600/30 text-purple-200 border-purple-500/50 shadow-sm'
                    : 'bg-white/5 text-slate-400 border-white/10 hover:border-white/20 hover:text-slate-200'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Stats highlight cards */}
        <div
          ref={statsRef}
          className="grid grid-cols-2 md:grid-cols-3 gap-4 w-full max-w-3xl pt-6 border-t border-white/5"
        >
          <div className="glass-card p-4 rounded-2xl text-left border border-white/5 hover:border-purple-500/30 transition-all">
            <div className="flex items-center gap-2 text-purple-400 text-xs font-semibold mb-1">
              <Network className="w-4 h-4" />
              <span>Graph Database</span>
            </div>
            <p className="text-xl font-bold text-white">Neo4j Graph</p>
            <p className="text-xs text-slate-400">24,000+ titles with actors, directors & genres</p>
          </div>

          <div className="glass-card p-4 rounded-2xl text-left border border-white/5 hover:border-cyan-500/30 transition-all">
            <div className="flex items-center gap-2 text-cyan-400 text-xs font-semibold mb-1">
              <Sparkles className="w-4 h-4" />
              <span>AI Recommender</span>
            </div>
            <p className="text-xl font-bold text-white">Hybrid Engine</p>
            <p className="text-xs text-slate-400">Content + Friend Collaborative Filtering</p>
          </div>

          <div className="glass-card p-4 rounded-2xl text-left border border-white/5 hover:border-amber-500/30 transition-all col-span-2 md:col-span-1">
            <div className="flex items-center gap-2 text-amber-400 text-xs font-semibold mb-1">
              <Film className="w-4 h-4" />
              <span>Instant Feedback</span>
            </div>
            <p className="text-xl font-bold text-white">Half-Star Ratings</p>
            <p className="text-xs text-slate-400">0.5 to 5.0 graph personalization</p>
          </div>
        </div>

      </div>
    </section>
  );
};
