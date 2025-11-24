import React, { useRef, useState, useEffect } from 'react';
import { Article } from '../types';

interface ArticleCardProps {
  article: Article;
}

export const ArticleCard: React.FC<ArticleCardProps> = ({ article }) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  
  // Image handling state
  const [imgSrc, setImgSrc] = useState(article.imageUrl);
  const [isFallback, setIsFallback] = useState(false);
  const [hasFinalError, setHasFinalError] = useState(false);

  // Reset state if the article prop changes (e.g. during pagination or refresh)
  useEffect(() => {
    setImgSrc(article.imageUrl);
    setIsFallback(false);
    setHasFinalError(false);
    setIsPlaying(false); // Reset play state
  }, [article.imageUrl]);

  useEffect(() => {
    // Only set up observer if there is a video
    if (!article.videoId) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          // Play when element is 50% visible, stop when it leaves
          if (entry.isIntersecting) {
            setIsPlaying(true);
          } else {
            setIsPlaying(false);
          }
        });
      },
      { threshold: 0.5 } // Trigger slightly earlier (50% visibility)
    );

    if (cardRef.current) {
      observer.observe(cardRef.current);
    }

    return () => {
      if (cardRef.current) {
        observer.unobserve(cardRef.current);
      }
    };
  }, [article.videoId]);

  const handleImageError = () => {
    if (!isFallback) {
        // First Failure: Try a simpler, reliable abstract prompt based on Category
        // This generates a "relevant image" that is less likely to fail than a complex scene
        setIsFallback(true);
        const simplePrompt = `abstract artistic background representing ${article.category}, cinematic lighting, 4k wallpaper, minimalist, high quality`;
        setImgSrc(`https://image.pollinations.ai/prompt/${encodeURIComponent(simplePrompt)}?width=800&height=450&nologo=true&seed=${article.id}`);
    } else {
        // Second Failure: Show the styled gradient fallback
        setHasFinalError(true);
    }
  };

  const handlePlayClick = (e: React.MouseEvent) => {
      e.stopPropagation();
      e.preventDefault();
      setIsPlaying(true);
  };

  return (
    <article ref={cardRef} className="group relative bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-300 border border-slate-200 mb-8">
        {/* Header / Meta */}
        <div className="px-6 pt-6 pb-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center border border-slate-200">
                    <span className="font-bold text-xs text-brand-violet">
                        {article.category.substring(0,2).toUpperCase()}
                    </span>
                </div>
                <div className="flex flex-col">
                    <span className="text-sm font-bold text-slate-900">{article.category}</span>
                    <span className="text-xs text-slate-500">{article.timestamp}</span>
                </div>
            </div>
            
            {/* External Link Button */}
            {article.sourceUrl && (
                <a 
                    href={article.sourceUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-slate-400 hover:text-brand-cyan transition-colors"
                    title={`Read on ${article.sourceName || 'Source'}`}
                    aria-label={`Read full story on ${article.sourceName}`}
                >
                    <span className="text-xs font-semibold hidden sm:inline">{article.sourceName || 'Source'}</span>
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                </a>
            )}
        </div>

        {/* Title: Wrapped in h2 and link for SEO */}
        <div className="px-6 pb-4">
             <h2 className="text-2xl font-display font-bold text-slate-900 leading-tight group-hover:text-brand-violet transition-colors">
                {article.sourceUrl ? (
                    <a href={article.sourceUrl} target="_blank" rel="noopener noreferrer" className="hover:underline decoration-brand-violet decoration-2 underline-offset-4">
                        {article.title}
                    </a>
                ) : (
                    article.title
                )}
            </h2>
        </div>

      {/* Media Container (Image or Video) */}
      <div className="relative w-full aspect-video overflow-hidden bg-slate-100">
        
        {/* Render Video Iframe if playing, otherwise render Image/Fallback */}
        {article.videoId && isPlaying ? (
             <iframe
                src={`https://www.youtube.com/embed/${article.videoId}?autoplay=1&mute=1&controls=1&playsinline=1&modestbranding=1&rel=0`}
                title={`Video: ${article.title}`}
                className="absolute inset-0 w-full h-full z-20"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
            />
        ) : (
            <>
                {hasFinalError ? (
                    /* Final Fallback: Styled Gradient Component */
                    <div className="w-full h-full bg-brand-gradient flex flex-col items-center justify-center p-8 text-center animate-pulse-fast/50">
                        <div className="w-20 h-20 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center mb-4 shadow-inner border border-white/30">
                            <svg className="w-10 h-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                        </div>
                        <h3 className="text-white font-display font-bold text-2xl tracking-tight leading-none opacity-95 drop-shadow-sm">
                            {article.category}
                        </h3>
                        <div className="mt-3 w-12 h-1 bg-white/40 rounded-full" />
                    </div>
                ) : (
                    <img 
                        src={imgSrc}
                        alt={`${article.title} - Trending ${article.category} news`} 
                        loading="lazy"
                        decoding="async"
                        onError={handleImageError}
                        className="relative z-10 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                )}
                
                {/* Fallback overlay if image still loading (bg-slate-200) */}
                {!hasFinalError && <div className="absolute inset-0 bg-slate-200 animate-pulse -z-10" />}

                {/* Interactive Play Button Overlay */}
                {article.videoId && (
                    <button 
                        onClick={handlePlayClick}
                        aria-label="Play video"
                        className="absolute inset-0 z-20 flex items-center justify-center bg-black/20 hover:bg-black/10 transition-colors cursor-pointer group/play"
                    >
                        <div className="w-16 h-16 rounded-full bg-white/30 backdrop-blur-md flex items-center justify-center border border-white/50 shadow-lg group-hover/play:scale-110 transition-transform duration-200">
                             <svg className="w-8 h-8 text-white fill-current ml-1" viewBox="0 0 24 24">
                                <path d="M8 5v14l11-7z" />
                             </svg>
                        </div>
                    </button>
                )}
            </>
        )}
      </div>
      
      {/* Content */}
      <div className="p-6">
        <p className="text-slate-600 text-base leading-relaxed mb-4">
          {article.summary}
        </p>

        <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-100">
            <div className="flex flex-wrap gap-2">
                {article.tags.map((tag, i) => (
                    <span key={i} className="text-slate-500 text-xs hover:text-brand-violet cursor-pointer transition-colors">#{tag.replace('#', '')}</span>
                ))}
            </div>
            
            <div className="flex gap-4">
                 <button className="flex items-center gap-1.5 text-slate-500 hover:text-brand-rose transition-colors group/action" aria-label="Like this article">
                    <svg className="w-5 h-5 group-hover/action:scale-110 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                    </svg>
                    <span className="text-xs font-semibold">Like</span>
                </button>
                <button className="flex items-center gap-1.5 text-slate-500 hover:text-brand-cyan transition-colors group/action" aria-label="Share this article">
                    <svg className="w-5 h-5 group-hover/action:scale-110 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                    </svg>
                    <span className="text-xs font-semibold">Share</span>
                </button>
            </div>
        </div>
      </div>
    </article>
  );
};