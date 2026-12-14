import React from 'react';
import { Film, Network, Sparkles, Bot, Github, Heart } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="w-full border-t border-white/10 bg-[#06070a] text-slate-400 text-xs py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-purple-600 to-cyan-500 flex items-center justify-center">
                <Film className="w-4 h-4 text-white" />
              </div>
              <span className="font-display font-bold text-base text-white">CineGraph AI</span>
            </div>
            <p className="text-slate-400 leading-relaxed text-xs">
              State-of-the-art movie recommendation system driven by Neo4j graph databases, collaborative network filtering, and LangChain GenAI.
            </p>
          </div>

          {/* Architecture */}
          <div>
            <h4 className="font-semibold text-white mb-3 uppercase tracking-wider text-[11px]">Architecture</h4>
            <ul className="space-y-2">
              <li className="flex items-center gap-1.5">
                <Network className="w-3.5 h-3.5 text-cyan-400" />
                <span>Neo4j Graph Database</span>
              </li>
              <li className="flex items-center gap-1.5">
                <Bot className="w-3.5 h-3.5 text-purple-400" />
                <span>LangChain AI Assistant</span>
              </li>
              <li className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Hybrid Recommender Engine</span>
              </li>
            </ul>
          </div>

          {/* Technologies */}
          <div>
            <h4 className="font-semibold text-white mb-3 uppercase tracking-wider text-[11px]">Frontend Stack</h4>
            <ul className="space-y-2">
              <li>React 18 & Vite</li>
              <li>Tailwind CSS & Glassmorphism</li>
              <li>GSAP (GreenSock) Animations</li>
              <li>Lucide Vector Icons</li>
            </ul>
          </div>

          {/* Social / About */}
          <div>
            <h4 className="font-semibold text-white mb-3 uppercase tracking-wider text-[11px]">Platform</h4>
            <p className="text-slate-400 leading-relaxed mb-3">
              Designed with dark cinematic aesthetic, high-performance animations, and responsive interactions.
            </p>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-slate-300">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Neo4j Engine Online</span>
            </div>
          </div>
        </div>

        <div className="pt-8 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4 text-slate-500">
          <p>© {new Date().getFullYear()} CineGraph AI Movie Recommendation System. All rights reserved.</p>
          <p className="flex items-center gap-1">
            Built with React, TailwindCSS & GSAP
          </p>
        </div>
      </div>
    </footer>
  );
};
