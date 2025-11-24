import React from 'react';
import { GroundingSource } from '../types';

interface FooterProps {
    sources: GroundingSource[];
}

export const Footer: React.FC<FooterProps> = ({ sources }) => {
  return (
    <footer className="bg-slate-100 border-t border-slate-200 mt-20 pb-10 pt-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {sources.length > 0 && (
            <div className="mb-10 p-6 bg-white rounded-xl border border-slate-200 shadow-sm">
                <h3 className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-4">Verified Sources for Today's Feed</h3>
                <div className="flex flex-wrap gap-3">
                    {sources.map((source, idx) => (
                        <a 
                            key={idx} 
                            href={source.uri} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-xs text-blue-600 hover:text-blue-500 hover:underline bg-slate-50 border border-slate-200 px-2 py-1 rounded"
                        >
                            {source.title}
                        </a>
                    ))}
                </div>
            </div>
        )}

        <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="mb-4 md:mb-0">
                <span className="font-display font-bold text-xl text-slate-900">ULTIMATE<span className="text-slate-400">UNOFFICIAL</span></span>
                <p className="text-slate-500 text-sm mt-1">© {new Date().getFullYear()} Ultimate Unofficial. All rights reserved.</p>
            </div>
            <div className="flex gap-6">
                <a href="#" className="text-slate-500 hover:text-slate-900 transition-colors">Privacy</a>
                <a href="#" className="text-slate-500 hover:text-slate-900 transition-colors">Terms</a>
                <a href="#" className="text-slate-500 hover:text-slate-900 transition-colors">Contact</a>
            </div>
        </div>
      </div>
    </footer>
  );
};