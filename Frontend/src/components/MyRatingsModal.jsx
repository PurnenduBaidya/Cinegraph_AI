import React, { useState, useEffect, useRef } from 'react';
import { Star, X, Film, Trash2, Calendar, Sparkles, RefreshCw } from 'lucide-react';
import { ratingsAPI } from '../api/client';
import { useToast } from '../context/ToastContext';
import { StarRating } from './StarRating';
import { animateModalIn, animateModalOut } from '../utils/animations';

export const MyRatingsModal = ({ isOpen, onClose, onSelectMovie }) => {
  const { showToast } = useToast();
  const [ratings, setRatings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingKey, setUpdatingKey] = useState(null);

  const overlayRef = useRef(null);
  const modalRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      animateModalIn(overlayRef.current, modalRef.current);
      fetchRatings();
    }
  }, [isOpen]);

  const handleClose = () => {
    animateModalOut(overlayRef.current, modalRef.current, onClose);
  };

  const fetchRatings = async () => {
    setLoading(true);
    try {
      const res = await ratingsAPI.getMyRatings();
      if (res?.success) {
        setRatings(res.ratings || []);
      }
    } catch (err) {
      console.error('Fetch my ratings error:', err);
      showToast('Unable to load your movie ratings', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateRating = async (movieKey, newRate) => {
    setUpdatingKey(movieKey);
    try {
      await ratingsAPI.updateRating(movieKey, newRate);
      showToast(`Updated to ${newRate}★`, 'success');
      setRatings((prev) =>
        prev.map((r) => (r.movieKey === movieKey ? { ...r, userRating: newRate } : r))
      );
    } catch (err) {
      showToast('Failed to update rating', 'error');
    } finally {
      setUpdatingKey(null);
    }
  };

  const handleRemoveRating = async (movieKey) => {
    setUpdatingKey(movieKey);
    try {
      await ratingsAPI.removeRating(movieKey);
      showToast('Rating removed', 'info');
      setRatings((prev) => prev.filter((r) => r.movieKey !== movieKey));
    } catch (err) {
      showToast('Failed to remove rating', 'error');
    } finally {
      setUpdatingKey(null);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      ref={overlayRef}
      onClick={handleClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
    >
      <div
        ref={modalRef}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-2xl max-h-[85vh] flex flex-col glass-panel rounded-3xl border border-white/15 shadow-2xl bg-[#0c0e17] text-slate-100 overflow-hidden"
      >
        {/* Header */}
        <div className="p-6 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center">
              <Star className="w-5 h-5 text-amber-400 fill-amber-400" />
            </div>
            <div>
              <h3 className="font-display font-bold text-white text-lg">My Rated Movies</h3>
              <p className="text-xs text-slate-400">Total rated titles: {ratings.length}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={fetchRatings}
              className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-white/5 transition-colors"
              title="Refresh"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button
              onClick={handleClose}
              className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-white/5 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content list */}
        <div className="p-6 flex-1 overflow-y-auto space-y-3">
          {loading ? (
            <div className="py-16 text-center">
              <div className="w-8 h-8 border-4 border-amber-500/20 border-t-amber-400 rounded-full animate-spin mx-auto mb-3" />
              <p className="text-xs text-slate-400">Fetching rated nodes from Neo4j...</p>
            </div>
          ) : ratings.length > 0 ? (
            ratings.map((item) => (
              <div
                key={item.movieKey}
                className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-amber-400/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all"
              >
                <div
                  onClick={() => {
                    handleClose();
                    if (onSelectMovie) onSelectMovie({ movie_key: item.movieKey, title: item.title, year: item.year });
                  }}
                  className="cursor-pointer group flex-1"
                >
                  <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
                    {item.year && (
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {item.year}
                      </span>
                    )}
                    {item.imdbRating && (
                      <span className="text-amber-400 font-semibold">
                        IMDb: {item.imdbRating}
                      </span>
                    )}
                  </div>
                  <h4 className="text-sm font-semibold text-white group-hover:text-amber-300 transition-colors">
                    {item.title || item.movieKey}
                  </h4>
                </div>

                <div className="flex items-center gap-3">
                  <StarRating
                    value={item.userRating || 0}
                    onChange={(newRate) => handleUpdateRating(item.movieKey, newRate)}
                    readonly={updatingKey === item.movieKey}
                    size="md"
                  />
                  <button
                    onClick={() => handleRemoveRating(item.movieKey)}
                    disabled={updatingKey === item.movieKey}
                    className="p-2 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-xl transition-colors"
                    title="Remove rating"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="py-16 text-center rounded-2xl bg-white/[0.02] border border-dashed border-white/10">
              <Film className="w-8 h-8 text-slate-600 mx-auto mb-2" />
              <p className="text-sm font-medium text-slate-300 mb-1">No movies rated yet</p>
              <p className="text-xs text-slate-500 max-w-xs mx-auto">
                Explore titles from the home page and rate them to begin personalizing your AI recommendations!
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
