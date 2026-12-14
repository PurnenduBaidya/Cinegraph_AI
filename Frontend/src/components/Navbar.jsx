import React, { useState } from 'react';
import { Film, Sparkles, Users, Star, Bot, LogIn, LogOut, User as UserIcon, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Navbar = ({
  activeTab,
  setActiveTab,
  onOpenAuth,
  onOpenFriends,
  onToggleChat,
  isChatOpen,
}) => {
  const { user, isAuthenticated, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const switchTab = (tab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 w-full glass-panel border-b border-white/10 bg-[#07080c]/85">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        
        {/* Brand / Logo */}
        <div 
          onClick={() => switchTab('explore')}
          className="flex items-center gap-3 cursor-pointer group"
        >
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-purple-600 via-indigo-600 to-cyan-500 p-[2px] shadow-glow-sm group-hover:shadow-glow-lg transition-all duration-300">
            <div className="w-full h-full bg-[#0d0f18] rounded-[10px] flex items-center justify-center">
              <Film className="w-5 h-5 text-purple-400 group-hover:text-cyan-300 transition-colors" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display font-extrabold text-xl tracking-tight text-white group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-purple-400 group-hover:to-cyan-400 transition-all">
                CineGraph
              </span>
              <span className="text-[10px] uppercase font-bold tracking-widest px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/30">
                AI
              </span>
            </div>
            <p className="text-[11px] text-slate-400 tracking-wider">Graph Recommendation System</p>
          </div>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-1 bg-white/[0.03] p-1.5 rounded-2xl border border-white/5">
          <button
            onClick={() => switchTab('explore')}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              activeTab === 'explore'
                ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/30'
                : 'text-slate-300 hover:text-white hover:bg-white/5'
            }`}
          >
            Explore Movies
          </button>

          <button
            onClick={() => switchTab('hybrid')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              activeTab === 'hybrid'
                ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg shadow-purple-600/30'
                : 'text-slate-300 hover:text-white hover:bg-white/5'
            }`}
          >
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>Hybrid AI</span>
          </button>

          <button
            onClick={() => switchTab('ratings')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              activeTab === 'ratings'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-lg'
                : 'text-slate-300 hover:text-white hover:bg-white/5'
            }`}
          >
            <Star className="w-4 h-4 text-amber-400" />
            <span>My Ratings</span>
          </button>

          <button
            onClick={() => {
              if (!isAuthenticated) {
                onOpenAuth('login');
              } else {
                onOpenFriends();
              }
            }}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium text-slate-300 hover:text-white hover:bg-white/5 transition-all"
          >
            <Users className="w-4 h-4 text-cyan-400" />
            <span>Friends</span>
          </button>
        </nav>

        {/* Action Controls */}
        <div className="hidden md:flex items-center gap-3">
          {/* AI Chat Drawer Button */}
          <button
            onClick={onToggleChat}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold transition-all border ${
              isChatOpen
                ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40 shadow-glow-cyan'
                : 'bg-white/5 text-slate-200 border-white/10 hover:border-cyan-500/40 hover:text-cyan-300'
            }`}
          >
            <Bot className="w-4 h-4 text-cyan-400 animate-pulse" />
            <span>CineBot AI</span>
          </button>

          {/* User profile / Login */}
          {isAuthenticated ? (
            <div className="relative">
              <button
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 hover:border-purple-500/40 transition-all"
              >
                <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center text-xs font-bold text-white uppercase">
                  {user.name ? user.name.slice(0, 2) : 'U'}
                </div>
                <span className="text-sm font-medium text-slate-200 max-w-[120px] truncate">
                  {user.name || 'User'}
                </span>
              </button>

              {userDropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 glass-dropdown rounded-2xl p-2 shadow-2xl z-50">
                  <div className="px-3 py-2 border-b border-white/10">
                    <p className="text-xs text-slate-400">Signed in as</p>
                    <p className="text-sm font-semibold text-white truncate">{user.name}</p>
                    <p className="text-xs text-slate-400 truncate">{user.email}</p>
                  </div>
                  <div className="py-1">
                    <button
                      onClick={() => {
                        setUserDropdownOpen(false);
                        setActiveTab('ratings');
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-slate-300 hover:text-white hover:bg-white/5 rounded-xl transition-colors"
                    >
                      <Star className="w-4 h-4 text-amber-400" />
                      <span>My Movie Ratings</span>
                    </button>
                    <button
                      onClick={() => {
                        setUserDropdownOpen(false);
                        onOpenFriends();
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-slate-300 hover:text-white hover:bg-white/5 rounded-xl transition-colors"
                    >
                      <Users className="w-4 h-4 text-cyan-400" />
                      <span>Friends Network</span>
                    </button>
                  </div>
                  <div className="pt-1 border-t border-white/10">
                    <button
                      onClick={() => {
                        setUserDropdownOpen(false);
                        logout();
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-rose-400 hover:bg-rose-500/10 rounded-xl transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={() => onOpenAuth('login')}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 shadow-glow-sm hover:shadow-glow-lg transition-all"
            >
              <LogIn className="w-4 h-4" />
              <span>Sign In</span>
            </button>
          )}
        </div>

        {/* Mobile menu button */}
        <div className="md:hidden flex items-center gap-2">
          <button
            onClick={onToggleChat}
            className="p-2 rounded-xl bg-white/5 text-cyan-400 border border-white/10"
          >
            <Bot className="w-5 h-5" />
          </button>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-xl bg-white/5 text-slate-300 border border-white/10"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden glass-dropdown border-b border-white/10 px-4 py-4 space-y-3">
          <button
            onClick={() => {
              switchTab('explore');
              setMobileMenuOpen(false);
            }}
            className={`w-full text-left px-4 py-2.5 rounded-xl text-sm font-medium ${
              activeTab === 'explore' ? 'bg-purple-600 text-white' : 'text-slate-300'
            }`}
          >
            Explore Movies
          </button>
          <button
            onClick={() => {
              switchTab('hybrid');
              setMobileMenuOpen(false);
            }}
            className={`w-full text-left flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium ${
              activeTab === 'hybrid' ? 'bg-purple-600 text-white' : 'text-slate-300'
            }`}
          >
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>Hybrid Recommendations</span>
          </button>
          <button
            onClick={() => {
              switchTab('ratings');
              setMobileMenuOpen(false);
            }}
            className={`w-full text-left flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium ${
              activeTab === 'ratings' ? 'bg-amber-500/20 text-amber-300' : 'text-slate-300'
            }`}
          >
            <Star className="w-4 h-4 text-amber-400" />
            <span>My Ratings</span>
          </button>
          <button
            onClick={() => {
              setMobileMenuOpen(false);
              if (!isAuthenticated) onOpenAuth('login');
              else onOpenFriends();
            }}
            className="w-full text-left flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-slate-300"
          >
            <Users className="w-4 h-4 text-cyan-400" />
            <span>Friends</span>
          </button>
          <div className="pt-2 border-t border-white/10">
            {isAuthenticated ? (
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  logout();
                }}
                className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-rose-400 rounded-xl"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out ({user.name})</span>
              </button>
            ) : (
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAuth('login');
                }}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold bg-purple-600 text-white rounded-xl"
              >
                <LogIn className="w-4 h-4" />
                <span>Sign In / Register</span>
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
