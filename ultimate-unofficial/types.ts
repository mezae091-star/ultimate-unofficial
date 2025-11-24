export interface Article {
  id: string;
  title: string;
  summary: string;
  category: string;
  tags: string[];
  imageUrl: string;
  timestamp: string;
  videoId?: string; // Optional YouTube Video ID
  sourceName?: string;
  sourceUrl?: string;
}

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface FetchResponse {
  articles: Article[];
  sources: GroundingSource[];
}

export enum Category {
  ALL = 'All',
  TECH = 'Tech',
  MEMES = 'Memes',
  NEWS = 'News',
  SPORTS = 'Sports',
  ENTERTAINMENT = 'Entertainment',
  SCIENCE = 'Science',
  FINANCE = 'Finance'
}