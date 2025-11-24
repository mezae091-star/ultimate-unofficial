import React from 'react';

export const Hero: React.FC = () => {
  return (
    <div className="relative pt-36 pb-16 sm:pt-48 sm:pb-24 overflow-hidden">
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center z-10">
        <div className="inline-block mb-4 px-4 py-1.5 rounded-full border border-slate-200 bg-white/50 backdrop-blur-sm shadow-sm">
            <span className="text-xs font-semibold text-transparent bg-clip-text bg-brand-gradient uppercase tracking-widest">
                Aggregating Reality Daily
            </span>
        </div>
        <h1 className="text-5xl sm:text-7xl font-display font-black text-slate-900 tracking-tight mb-8">
          THE INTERNET <br />
          <span className="text-transparent bg-clip-text bg-brand-gradient">
            DISTILLED
          </span>
        </h1>
        <p className="mt-4 text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
          Don't doomscroll. We use advanced AI to aggregate, summarize, and verify the most viral stories from across the web.
        </p>
      </div>
      
      {/* Background Decorative Elements - Updated for Light Mode */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full overflow-hidden -z-10 pointer-events-none">
          <div className="absolute top-20 left-1/4 w-72 h-72 bg-brand-cyan/20 rounded-full blur-[80px] animate-float"></div>
          <div className="absolute top-40 right-1/4 w-96 h-96 bg-brand-rose/10 rounded-full blur-[90px] animate-float" style={{animationDelay: '1s'}}></div>
          <div className="absolute bottom-0 left-1/2 w-80 h-80 bg-brand-violet/20 rounded-full blur-[80px] animate-float" style={{animationDelay: '2s'}}></div>
      </div>
    </div>
  );
};