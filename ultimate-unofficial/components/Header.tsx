import React from 'react';

export const Header: React.FC = () => {
  return (
    <header className="fixed top-0 w-full z-50 bg-white/90 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        <div className="flex items-center gap-3 cursor-pointer group" onClick={() => window.scrollTo({top:0, behavior: 'smooth'})}>
            {/* Custom SVG Logo mirroring the user provided image */}
            <div className="relative w-10 h-10 transition-transform duration-300 group-hover:scale-110">
                <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <defs>
                        <linearGradient id="logo_gradient" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
                            <stop offset="0%" stopColor="#22d3ee" /> {/* Cyan */}
                            <stop offset="50%" stopColor="#818cf8" /> {/* Violet */}
                            <stop offset="100%" stopColor="#fb7185" /> {/* Rose */}
                        </linearGradient>
                    </defs>
                    <path 
                        d="M25 15V60C25 73.8071 36.1929 85 50 85C63.8071 85 75 73.8071 75 60V15H95V60C95 84.8528 74.8528 105 50 105C25.1472 105 5 84.8528 5 60V15H25Z" 
                        fill="url(#logo_gradient)"
                        transform="translate(0, -10)"
                    />
                </svg>
                {/* Glow effect */}
                <div className="absolute inset-0 bg-brand-violet opacity-0 group-hover:opacity-40 blur-lg rounded-full transition-opacity duration-300 -z-10"></div>
            </div>
            
            <div className="flex flex-col justify-center leading-none">
                <h1 className="font-display font-black text-xl tracking-tighter text-slate-900">
                    ULTIMATE
                </h1>
                <span className="font-display font-bold text-sm tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-brand-cyan via-brand-violet to-brand-rose">
                    UNOFFICIAL
                </span>
            </div>
        </div>
        
        <nav className="hidden md:flex gap-8">
            {['Home', 'Trending', 'Sports', 'About'].map((item) => (
                <a key={item} href="#" className="text-slate-600 hover:text-slate-900 font-medium text-sm transition-all hover:scale-105 relative group">
                    {item}
                    <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-brand-gradient transition-all group-hover:w-full"></span>
                </a>
            ))}
        </nav>

        <button className="md:hidden text-slate-900 hover:text-brand-violet transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
        </button>
      </div>
    </header>
  );
};