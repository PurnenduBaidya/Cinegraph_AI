// Curated cinematic high-resolution movie backdrop & poster helpers
// Maps movie genres or keys to rich cinematic backdrops when direct image URLs are absent

const CINEMATIC_PALETTES = [
  'from-purple-900/60 via-indigo-950/80 to-slate-950',
  'from-rose-900/60 via-slate-950/80 to-slate-950',
  'from-cyan-900/60 via-blue-950/80 to-slate-950',
  'from-amber-900/60 via-stone-950/80 to-slate-950',
  'from-emerald-900/60 via-teal-950/80 to-slate-950',
  'from-violet-900/60 via-fuchsia-950/80 to-slate-950',
  'from-blue-900/60 via-indigo-950/80 to-slate-950',
];

const CURATED_POSTERS = [
  'https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1518676599649-7c7e30d74929?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1574375927938-d5a98e8ffe85?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1594909122845-11baa439b7bf?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1478760329108-5c3ed9d495a0?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1440404653325-ab127d49abc1?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=600&q=80',
];

export const getMovieVisuals = (movie) => {
  const str = (movie?.title || movie?.movie_key || 'movie') + (movie?.year || '');
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  const index = Math.abs(hash) % CURATED_POSTERS.length;
  const paletteIndex = Math.abs(hash) % CINEMATIC_PALETTES.length;

  return {
    posterUrl: CURATED_POSTERS[index],
    gradient: CINEMATIC_PALETTES[paletteIndex],
    badgeColor: index % 3 === 0 ? 'text-amber-400 bg-amber-400/10 border-amber-400/20' : 
                index % 3 === 1 ? 'text-cyan-400 bg-cyan-400/10 border-cyan-400/20' : 
                'text-purple-400 bg-purple-400/10 border-purple-400/20',
  };
};
