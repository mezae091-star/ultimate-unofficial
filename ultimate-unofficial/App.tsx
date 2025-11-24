import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { ArticleCard } from './components/ArticleCard';
import { Footer } from './components/Footer';
import { fetchTrendingContent } from './services/geminiService';
import { Article, Category, GroundingSource } from './types';

function App() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [sources, setSources] = useState<GroundingSource[]>([]);
  const [loading, setLoading] = useState<boolean>(true); // Initial load
  const [loadingMore, setLoadingMore] = useState<boolean>(false); // Pagination load
  const [selectedCategory, setSelectedCategory] = useState<string>(Category.ALL);
  const observerTarget = useRef(null);
  
  // Track if we are currently fetching to prevent duplicate calls
  const isFetchingRef = useRef(false);

  // --- SEO: Update Document Title ---
  useEffect(() => {
    document.title = selectedCategory === Category.ALL
      ? 'Ultimate Unofficial - Viral Trends, News & Breaking Stories'
      : `${selectedCategory} Trends & News - Ultimate Unofficial`;
  }, [selectedCategory]);

  // --- SEO: Inject JSON-LD Structured Data ---
  useEffect(() => {
    const structuredData = {
      "@context": "https://schema.org",
      "@type": "ItemList",
      "name": `Trending ${selectedCategory} Content`,
      "description": `Top aggregated viral stories and news for ${selectedCategory} from Ultimate Unofficial.`,
      "itemListElement": articles.map((article, index) => ({
        "@type": "ListItem",
        "position": index + 1,
        "item": {
          "@type": "NewsArticle",
          "headline": article.title,
          "description": article.summary,
          "image": [article.imageUrl],
          "datePublished": new Date().toISOString().split('T')[0],
          "author": {
            "@type": "Organization",
            "name": article.sourceName || "Ultimate Unofficial"
          },
          "url": article.sourceUrl || window.location.href
        }
      }))
    };

    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.text = JSON.stringify(structuredData);
    document.head.appendChild(script);

    return () => {
      document.head.removeChild(script);
    };
  }, [articles, selectedCategory]);

  // Load content function
  const loadContent = useCallback(async (category: string, isInitial: boolean = true) => {
    if (isFetchingRef.current) return;
    isFetchingRef.current = true;

    if (isInitial) {
        setLoading(true);
        setArticles([]); // Reset feed on category change
    } else {
        setLoadingMore(true);
    }

    // If "All", we might ask for general trending, or mix.
    const queryCategory = category === Category.ALL ? 'General Viral Trends, News, and Pop Culture' : category;
    
    // Pass existing titles to avoid duplicates in the next batch
    const currentTitles = isInitial ? [] : articles.map(a => a.title);

    try {
        const newSources = await fetchTrendingContent(
            queryCategory, 
            currentTitles, 
            (newArticle) => {
                // This callback runs every time an article is parsed from the stream
                setArticles(prev => {
                    // Simple dedup check based on ID just in case
                    if (prev.some(p => p.id === newArticle.id)) return prev;
                    return [...prev, newArticle];
                });
                // Turn off main loading spinner as soon as we have data
                if (isInitial) setLoading(false);
            }
        );
        
        // Merge sources
        setSources(prev => {
            const combined = [...prev, ...newSources];
            return Array.from(new Map(combined.map(item => [item.uri, item])).values());
        });

    } catch (e) {
        console.error("Failed to load content", e);
    } finally {
        setLoading(false);
        setLoadingMore(false);
        isFetchingRef.current = false;
    }
  }, [articles]);

  // Initial load
  useEffect(() => {
    loadContent(Category.ALL, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCategoryChange = (category: string) => {
    if (category === selectedCategory) return;
    setSelectedCategory(category);
    // We must reset fetching state logic because `loadContent` checks it
    isFetchingRef.current = false; 
    loadContent(category, true);
  };

  // Infinite Scroll Observer
  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => {
        if (entries[0].isIntersecting && !loading && !loadingMore && articles.length > 0) {
          loadContent(selectedCategory, false);
        }
      },
      { threshold: 0.1, rootMargin: '200px' } // Load sooner (200px before bottom)
    );

    if (observerTarget.current) {
      observer.observe(observerTarget.current);
    }

    return () => {
      if (observerTarget.current) {
        observer.unobserve(observerTarget.current);
      }
    };
  }, [loading, loadingMore, articles.length, selectedCategory, loadContent]);

  return (
    <div className="min-h-screen bg-brand-dark text-slate-900 font-sans selection:bg-brand-rose selection:text-white">
      <Header />
      
      <main>
        <Hero />
        
        {/* Controls Section - Updated to ensure no scrolling and fits in box */}
        <div className="max-w-2xl mx-auto px-4 mb-8 sticky top-20 z-40">
            <div className="bg-white/90 backdrop-blur-xl p-3 rounded-2xl border border-slate-200 shadow-xl shadow-slate-200/50">
                <div className="flex w-full justify-center items-center flex-wrap gap-2">
                    {Object.values(Category).map((cat) => (
                        <button
                            key={cat}
                            onClick={() => handleCategoryChange(cat)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all duration-300 ${
                                selectedCategory === cat
                                    ? 'bg-slate-900 text-white shadow-md transform scale-105'
                                    : 'bg-transparent text-slate-500 hover:bg-slate-100 hover:text-slate-900'
                            }`}
                        >
                            {cat}
                        </button>
                    ))}
                </div>
            </div>
        </div>

        {/* Content Feed */}
        <div className="max-w-2xl mx-auto px-4 min-h-[400px]">
            {/* Articles List */}
            <div className="flex flex-col">
                {articles.map((article) => (
                    <ArticleCard key={article.id} article={article} />
                ))}
            </div>

            {/* Skeleton Loading State (Shows initially or when strictly loading) */}
            {loading && articles.length === 0 && (
                <div className="space-y-8">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="bg-white rounded-xl h-[500px] animate-pulse-fast border border-slate-200 shadow-sm overflow-hidden">
                             <div className="h-16 border-b border-slate-100" />
                             <div className="h-64 bg-slate-100" />
                             <div className="p-6 space-y-4">
                                <div className="h-6 bg-slate-200 rounded w-3/4" />
                                <div className="h-4 bg-slate-100 rounded w-full" />
                                <div className="h-4 bg-slate-100 rounded w-2/3" />
                             </div>
                        </div>
                    ))}
                </div>
            )}
            
            {/* Sentinel for Infinite Scroll / Load More Indicator */}
            <div ref={observerTarget} className="py-10 text-center">
                {loadingMore && (
                        <div className="flex items-center justify-center gap-2 text-slate-400">
                        <svg className="w-5 h-5 animate-spin text-brand-violet" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        <span className="text-sm font-medium">Curating more viral stories...</span>
                        </div>
                )}
                {/* Add spacing if not loading but we have articles */}
                {!loadingMore && articles.length > 0 && <div className="h-20" />}
            </div>

            {/* Empty State - Only if truly empty and done loading */}
            {!loading && !loadingMore && articles.length === 0 && (
                <div className="text-center py-20 bg-white/50 rounded-3xl border border-slate-200">
                    <div className="inline-flex p-4 rounded-full bg-slate-100 mb-6 border border-slate-200">
                        <svg className="w-10 h-10 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                        </svg>
                    </div>
                    <h3 className="text-2xl font-display font-bold text-slate-900 mb-2">No Content Found</h3>
                    <p className="text-slate-500">The digital silence is deafening. Try hitting refresh.</p>
                </div>
            )}
        </div>
      </main>

      <Footer sources={sources} />
    </div>
  );
}

export default App;