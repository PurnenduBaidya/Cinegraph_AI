import React, { useState, useEffect, useRef } from 'react';
import { Users, UserPlus, UserMinus, Check, Search, X, Shield, Mail, UserCheck, AlertCircle } from 'lucide-react';
import { friendAPI } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { animateModalIn, animateModalOut } from '../utils/animations';

export const FriendsHub = ({ isOpen, onClose }) => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [actionLoadingId, setActionLoadingId] = useState(null);

  const overlayRef = useRef(null);
  const modalRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      animateModalIn(overlayRef.current, modalRef.current);
    }
  }, [isOpen]);

  const handleClose = () => {
    animateModalOut(overlayRef.current, modalRef.current, onClose);
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setSearching(true);
    try {
      const res = await friendAPI.searchUsers(searchQuery.trim());
      if (res?.success) {
        setSearchResults(res.users || []);
        if ((res.users || []).length === 0) {
          showToast('No users found matching query', 'info');
        }
      }
    } catch (err) {
      console.error('Search friends error:', err);
      const msg = err.response?.data?.message || 'Error searching users';
      showToast(msg, 'error');
    } finally {
      setSearching(false);
    }
  };

  const handleSendRequest = async (targetUser) => {
    const receiverId = targetUser.userId || targetUser.id;
    if (!receiverId) return;

    setActionLoadingId(receiverId);
    try {
      const res = await friendAPI.sendFriendRequest(receiverId);
      if (res?.success) {
        showToast(`Friend request sent to ${targetUser.name}!`, 'success');
      } else {
        showToast(res?.message || 'Unable to send request', 'info');
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to send friend request';
      showToast(msg, 'error');
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleAcceptRequest = async (targetUser) => {
    const requesterId = targetUser.userId || targetUser.id;
    if (!requesterId) return;

    setActionLoadingId(requesterId);
    try {
      const res = await friendAPI.acceptFriendRequest(requesterId);
      if (res?.success) {
        showToast(`Connected with ${targetUser.name}!`, 'success');
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to accept request';
      showToast(msg, 'error');
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleUnfriend = async (targetUser) => {
    const friendId = targetUser.userId || targetUser.id;
    if (!friendId) return;

    setActionLoadingId(friendId);
    try {
      const res = await friendAPI.unfriend(friendId);
      if (res?.success) {
        showToast(`Unfriended ${targetUser.name}`, 'info');
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to unfriend';
      showToast(msg, 'error');
    } finally {
      setActionLoadingId(null);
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
        className="relative w-full max-w-xl max-h-[85vh] flex flex-col glass-panel rounded-3xl border border-white/15 shadow-2xl bg-[#0c0e17] text-slate-100 overflow-hidden"
      >
        {/* Header */}
        <div className="p-6 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center">
              <Users className="w-5 h-5 text-cyan-400" />
            </div>
            <div>
              <h3 className="font-display font-bold text-white text-lg">Social Graph & Friends</h3>
              <p className="text-xs text-slate-400">Connect with cinephiles to power collaborative recommendations</p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-white/5 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 flex-1 overflow-y-auto space-y-6">
          {/* Search Box */}
          <form onSubmit={handleSearch} className="flex gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search cinephiles by username or email..."
                className="w-full pl-10 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/50"
              />
            </div>
            <button
              type="submit"
              disabled={searching || !searchQuery.trim()}
              className="px-4 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-xs sm:text-sm disabled:opacity-40 transition-all shadow-glow-cyan"
            >
              {searching ? 'Searching...' : 'Find'}
            </button>
          </form>

          {/* Search Results */}
          <div>
            <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
              Search Results ({searchResults.length})
            </h4>

            {searchResults.length > 0 ? (
              <div className="space-y-2">
                {searchResults.map((u) => {
                  const targetId = u.userId || u.id;
                  const isActing = actionLoadingId === targetId;

                  return (
                    <div
                      key={targetId}
                      className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/5 hover:border-white/10 flex items-center justify-between gap-3 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-purple-500/20 border border-purple-500/40 flex items-center justify-center text-xs font-bold text-purple-300 uppercase">
                          {u.name ? u.name.slice(0, 2) : 'U'}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-white">{u.name}</p>
                          <p className="text-xs text-slate-400 flex items-center gap-1">
                            <Mail className="w-3 h-3 text-slate-500" />
                            {u.email}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleSendRequest(u)}
                          disabled={isActing}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-600/30 hover:bg-purple-600 text-purple-200 hover:text-white border border-purple-500/40 text-xs font-medium transition-all"
                        >
                          <UserPlus className="w-3.5 h-3.5" />
                          <span>Request</span>
                        </button>

                        <button
                          onClick={() => handleAcceptRequest(u)}
                          disabled={isActing}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600/30 hover:bg-emerald-600 text-emerald-200 hover:text-white border border-emerald-500/40 text-xs font-medium transition-all"
                          title="Accept if they already sent request"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Accept</span>
                        </button>

                        <button
                          onClick={() => handleUnfriend(u)}
                          disabled={isActing}
                          className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-xl transition-colors"
                          title="Unfriend user"
                        >
                          <UserMinus className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-8 text-center rounded-2xl bg-white/[0.02] border border-dashed border-white/10">
                <Users className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                <p className="text-xs text-slate-400">
                  Search for other cinephiles to send friend requests and link your tastes in the graph!
                </p>
              </div>
            )}
          </div>

          {/* Graph Connection Info Card */}
          <div className="p-4 rounded-2xl bg-cyan-950/20 border border-cyan-500/20 text-xs text-cyan-200/90 leading-relaxed">
            <span className="font-semibold text-cyan-300">How CineGraph Social AI Works: </span>
            When you become friends with another user in the Neo4j graph, our hybrid collaborative engine
            cross-references movies they rated 4★+ against your watch history to recommend cinematic gems you'll both enjoy.
          </div>
        </div>
      </div>
    </div>
  );
};
