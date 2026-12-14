import React from 'react';
import { Star, Clock, Calendar, Sparkles, ChevronRight } from 'lucide-react';
import { getMovieVisuals } from '../utils/movieImages';
import { StarRating } from './StarRating';
import { sanitizeValue } from '../utils/neo4jParser';

export const MovieCard = ({ movie, onSelect, onQuickRate, userRating }) => {
  const visuals = getMovieVisuals(movie);

  const title = String(movie?.title || movie?.movie_key || 'Untitled Film');
  const rawYear = sanitizeValue(movie?.year, '');
  const year = rawYear ? String(rawYear) : 'N/A';
  const rawRuntime = sanitizeValue(movie?.runtime, null);
  const runtime = rawRuntime ? `${rawRuntime} min` : null;
  const rawImdb = sanitizeValue(movie?.imdb_rating || movie?.imdbRating, null);
  const imdbRating = rawImdb !== null ? Number(rawImdb) : null;

  return (
    <div
      onClick={() => onSelect(movie)}
      className="movie-card group relative flex flex-col justify-between rounded-2xl overflow-hidden glass-card border border-white/10 hover:border-purple-500/50 hover:shadow-glow-sm transition-all duration-300 cursor-pointer h-[380px]"
    >
      {/* Background Poster Image with overlay */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <img
          src={visuals.posterUrl}
          alt={title}
          loading="lazy"
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 opacity-30 group-hover:opacity-40"
        />
        <div className={`absolute inset-0 bg-gradient-to-t ${visuals.gradient} opacity-90`} />
        <div className="absolute inset-0 bg-gradient-to-t from-[#07080c] via-[#07080c]/60 to-transparent" />
      </div>

      {/* Card Header Badges */}
      <div className="relative z-10 p-4 flex items-center justify-between gap-2">
        {imdbRating ? (
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-black/60 backdrop-blur-md border border-amber-400/30 text-amber-400 text-xs font-bold shadow-lg">
            <Star className="w-3.5 h-3.5 fill-amber-400 stroke-amber-400" />
            <span>{typeof imdbRating === 'number' ? imdbRating.toFixed(1) : imdbRating}</span>
          </div>
        ) : (
          <div className="px-2.5 py-1 rounded-xl bg-black/50 backdrop-blur-md border border-white/10 text-slate-400 text-xs font-medium">
            IMDb -
          </div>
        )}

        {userRating ? (
          <div className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-purple-900/80 backdrop-blur-md border border-purple-400/50 text-purple-200 text-xs font-semibold shadow-md">
            <Star className="w-3.5 h-3.5 fill-purple-400 stroke-purple-400" />
            <span>You: {Number(userRating).toFixed(1)}</span>
          </div>
        ) : null}
      </div>

      {/* Card Content & Footer */}
      <div className="relative z-10 p-4 flex flex-col justify-end">
        {/* Meta badges */}
        <div className="flex items-center gap-3 text-slate-400 text-xs mb-2">
          {year && (
            <span className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-slate-500" />
              {year}
            </span>
          )}
          {runtime && (
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-slate-500" />
              {runtime}
            </span>
          )}
        </div>

        {/* Title */}
        <h3 className="font-display font-bold text-base sm:text-lg text-white group-hover:text-purple-300 transition-colors line-clamp-2 leading-tight mb-3">
          {title}
        </h3>

        {/* Quick Rate & Action bar */}
        <div className="pt-2.5 border-t border-white/10 flex items-center justify-between gap-1">
          {onQuickRate ? (
            <div onClick={(e) => e.stopPropagation()} className="flex items-center">
              <StarRating
                value={Number(userRating) || 0}
                onChange={(newRate) => onQuickRate(movie.movie_key || movie.movieKey, newRate)}
                size="sm"
              />
            </div>
          ) : (
            <span className="text-xs text-purple-400 font-medium group-hover:translate-x-0.5 transition-transform flex items-center gap-1">
              <span>Explore Graph</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </span>
          )}

          <button
            onClick={(e) => {
              e.stopPropagation();
              onSelect(movie);
            }}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-purple-600/30 text-slate-300 hover:text-white transition-colors"
            title="Recommendations & Details"
          >
            <Sparkles className="w-4 h-4 text-cyan-400" />
          </button>
        </div>
      </div>
    </div>
  );
};
