import { GoogleGenAI } from "@google/genai";
import { Article, GroundingSource, Category } from '../types';

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key is missing. Please ensure process.env.API_KEY is available.");
  }
  return new GoogleGenAI({ apiKey });
};

// Robust helper to parse a single block of text into an Article object using Regex
const parseBlockToArticle = (block: string, indexOffset: number): Article | null => {
  // Clean up markdown that might interfere
  const cleanBlock = block.replace(/\*\*/g, '').replace(/##/g, '').trim();

  const extract = (key: string): string => {
    // Regex matches KEY:: followed by content, until the next KEY:: or end of string
    const regex = new RegExp(`${key}::\\s*(.*?)(?=\\n[A-Z_]+::|$)`, 'is');
    const match = cleanBlock.match(regex);
    return match ? match[1].trim() : '';
  };

  const title = extract('TITLE');
  const summary = extract('SUMMARY');

  // Basic validation: must have title and summary
  if (!title || !summary || title.length < 5) return null;

  const category = extract('CATEGORY') || 'General';
  
  const tagsStr = extract('TAGS');
  const tags = tagsStr ? tagsStr.split(',').map(t => t.trim()).filter(t => t.length > 0) : [];
  
  const sourceName = extract('SOURCE_NAME');
  const searchQuery = extract('SEARCH_QUERY') || title;
  
  // FIX: Smart Link Routing
  // "News", "Sports", "Science", and "Finance" go to Google News tab (tbm=nws) for authority.
  // "Memes", "Tech", "Entertainment" go to General Search to find Reddit, Twitter, and viral discussions which often don't appear in "News".
  let searchSuffix = '';
  if (['News', 'Sports', 'Science', 'Finance'].includes(category)) {
      searchSuffix = '&tbm=nws';
  }
  
  // Construct a high-confidence search URL
  const sourceUrl = `https://www.google.com/search?q=${encodeURIComponent(searchQuery)}${searchSuffix}`;
  
  const videoIdRaw = extract('VIDEO_ID');
  
  // Robust YouTube ID Extraction
  let videoId: string | undefined = undefined;
  if (videoIdRaw && videoIdRaw !== 'None') {
      // 1. Check if it's already a clean ID (11 chars, alphanumeric w/ - _)
      if (/^[a-zA-Z0-9_-]{11}$/.test(videoIdRaw)) {
          videoId = videoIdRaw;
      } 
      // 2. Check for standard URL: youtube.com/watch?v=ID
      else {
          const vMatch = videoIdRaw.match(/[?&]v=([a-zA-Z0-9_-]{11})/);
          if (vMatch) {
              videoId = vMatch[1];
          }
          // 3. Check for short URL: youtu.be/ID
          else {
              const beMatch = videoIdRaw.match(/youtu\.be\/([a-zA-Z0-9_-]{11})/);
              if (beMatch) {
                  videoId = beMatch[1];
              }
          }
      }
  }
  
  const visualPrompt = extract('VISUAL_PROMPT');
  // Fallback visual prompt if missing
  const finalPrompt = visualPrompt || `news image about ${title}, high quality, trending, 4k`;

  return {
    id: `art-${Date.now()}-${indexOffset}-${Math.random().toString(36).substring(2, 9)}`,
    title,
    summary,
    category,
    tags,
    // Add seed to URL to ensure consistent caching per article load
    imageUrl: `https://image.pollinations.ai/prompt/${encodeURIComponent(finalPrompt)}?width=800&height=450&nologo=true&seed=${Math.floor(Math.random() * 1000)}`,
    timestamp: new Date().toLocaleDateString(),
    videoId,
    sourceName: sourceName === 'None' ? 'Web Search' : sourceName,
    sourceUrl
  };
};

export const fetchTrendingContent = async (
  category: string = 'General', 
  previousTitles: string[] = [],
  onArticleFound?: (article: Article) => void
): Promise<GroundingSource[]> => {
  const ai = getClient();
  
  const excludeContext = previousTitles.length > 0 
    ? `IMPORTANT: Do NOT include stories about the following topics as they are already displayed: ${previousTitles.slice(-20).join(', ')}. Find NEW or DIFFERENT trending stories.` 
    : '';

  const categoryInstruction = category === 'General' || category === Category.ALL
    ? "CRITICAL REQUIREMENT: You MUST include at least 1 story for EACH of the following categories: Sports, Tech, Memes, News, Entertainment, Science, Finance. The remaining stories can be the biggest viral hits of the day."
    : `Focus specifically on ${category} news and trends.`;

  const prompt = `
    You are the Senior Trend Analyst for "Ultimate Unofficial", a viral content aggregator.
    
    OBJECTIVE: Identify the top 9 absolutely most viral topics RIGHT NOW.
    
    SOURCE DATA PRIORITY:
    1. Google Trends (Realtime Search Trends)
    2. X (Twitter) Trending Topics (Global/US)
    3. Reddit (r/popular, r/news, r/technology, r/sports, r/science, r/finance, r/wallstreetbets)
    4. Reputable Sources:
       - FINANCE: Bloomberg, CNBC, WSJ, Financial Times, Reuters.
       - SCIENCE: NASA, Nature, Scientific American, New Scientist.
    
    CRITICAL: You must only select stories that are ACTUAL TRENDS happening TODAY.
    Do not hallucinate fake news.
    
    ${categoryInstruction}
    ${excludeContext}
    
    Output Format:
    Please provide the output strictly as a series of blocks separated by "|||".
    Inside each block, use fields separated by "::".
    
    The format for each story must be:
    TITLE::[SEO Optimized Headline: engaging, includes high-volume keywords, max 60 chars]
    SUMMARY::[SEO Meta Description style summary. 2-3 punchy sentences including keywords. Max 160 chars]
    CATEGORY::[One of: Tech, Memes, News, Entertainment, Sports, Science, Finance]
    TAGS::[Comma separated high-traffic keywords/hashtags]
    SOURCE_NAME::[Name of the primary source. For Finance use reputable sources like Bloomberg, CNBC, etc.]
    SEARCH_QUERY::[The EXACT 3-5 word keyword phrase to find this story on Google. E.g. "Kai Cenat stream riot" or "Bitcoin price surge"]
    VIDEO_ID::[IMPORTANT: Search specifically for a YouTube video related to this story. If found, paste the ID (11 chars) or the full URL. If absolutely no video exists, write "None"]
    VISUAL_PROMPT::[A detailed visual description of an image representing this story, to be used by an AI image generator. clear, high quality, news style.]

    Example:
    TITLE::iPhone 16 Hologram Leak: Apple's 3D Display Revealed
    SUMMARY::New leaks suggest Apple's iPhone 16 will feature revolutionary 3D hologram technology. Experts analyze the viral concept art sweeping social media.
    CATEGORY::Tech
    TAGS::#Apple, #iPhone16, #TechNews, #Innovation
    SOURCE_NAME::MacRumors
    SEARCH_QUERY::iPhone 16 hologram leak
    VIDEO_ID::dQw4w9WgXcQ
    VISUAL_PROMPT::close up product shot of a futuristic iphone displaying a blue hologram in a dark room, cinematic lighting, 4k
    |||
    TITLE::Fed Rates Cut Speculation Intensifies
    SUMMARY::Wall Street rallies as new inflation data suggests the Federal Reserve may cut interest rates sooner than expected.
    CATEGORY::Finance
    TAGS::#Fed, #InterestRates, #StockMarket, #Economy
    SOURCE_NAME::Bloomberg
    SEARCH_QUERY::Federal Reserve interest rate cut
    VIDEO_ID::https://www.youtube.com/watch?v=dQw4w9WgXcQ
    VISUAL_PROMPT::stock market chart going up with green candles, wall street bull background, cinematic lighting
    
    Do not add any markdown formatting (like **bold** or *italics*) in the keys or values. Just plain text.
  `;

  try {
    const result = await ai.models.generateContentStream({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    let buffer = '';
    const sources: GroundingSource[] = [];
    let articleCount = 0;

    for await (const chunk of result) {
      // 1. Handle Grounding Metadata
      const chunks = chunk.candidates?.[0]?.groundingMetadata?.groundingChunks;
      if (chunks) {
        chunks.forEach(c => {
          if (c.web) {
            sources.push({
              title: c.web.title || 'Source',
              uri: c.web.uri || '#'
            });
          }
        });
      }

      // 2. Handle Text Streaming
      try {
          const text = chunk.text;
          if (text) {
            buffer += text;
            
            // Try to split by delimiter
            const parts = buffer.split('|||');
            
            // If we have > 1 part, it means we have at least one complete block
            if (parts.length > 1) {
              // Process all complete blocks (everything except the last part)
              for (let i = 0; i < parts.length - 1; i++) {
                 const block = parts[i];
                 if (block.trim().length > 10) { 
                    const article = parseBlockToArticle(block, articleCount++);
                    if (article && onArticleFound) {
                        onArticleFound(article);
                    }
                 }
              }
              // Reset buffer to the last incomplete part
              buffer = parts[parts.length - 1];
            }
          }
      } catch (e) {
          // If chunk.text throws (e.g. due to safety block), we ignore this specific chunk and continue
          console.warn("Stream chunk skipped due to safety or access error", e);
      }
    }

    // Process any remaining buffer at the end of the stream
    if (buffer.trim().length > 10) {
        const article = parseBlockToArticle(buffer, articleCount++);
        if (article && onArticleFound) {
            onArticleFound(article);
        }
    }

    return sources;

  } catch (error) {
    console.error("Error fetching trending content:", error);
    return [];
  }
};