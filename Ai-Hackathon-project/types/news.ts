export type NewsTopic = 
  | 'world'
  | 'technology'
  | 'business'
  | 'science'
  | 'culture'
  | 'health'
  | 'environment'
  | 'opinion';

export interface Article {
  id: string;
  title: string;
  description: string;
  url: string;
  source: {
    name: string;
    domain?: string;
  };
  category: NewsTopic;
  publishedAt: string;
  imageUrl?: string;
  author?: string;
  readTimeMinutes: number;
  relevanceScore?: number;
  rankingReason?: string;
  matchedKeywords?: string[];
  likesCount?: number;
}

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  password?: string;
  paperTitle: string;
  createdAt: string;
  isVerified?: boolean;
  otpCode?: string;
  otpExpiresAt?: string;
}

export interface SuggestedInterest {
  id: string;
  topic: string;
  confidence: number; // 0 to 100
  reason: string;
  category: NewsTopic | string;
  sourceKeyword?: string;
  suggestedAt: string;
  accepted?: boolean;
  dismissed?: boolean;
}

export interface DbInteraction {
  id: string;
  userId: string;
  articleId: string;
  articleTitle: string;
  category: NewsTopic | string;
  action: 'upvote' | 'downvote' | 'skip' | 'save' | 'read';
  timestamp: string;
  readDurationSeconds?: number;
}

export interface LearningSignal {
  id: string;
  type: 'upvote' | 'downvote' | 'skip' | 'read' | 'save' | 'calibrate';
  articleId?: string;
  articleTitle: string;
  topic?: NewsTopic | string;
  timestamp: string;
  impactDescription: string;
}

export interface UserPreferences {
  readerName: string;
  newspaperTitle: string;
  selectedTopics: NewsTopic[];
  customInterests: string[];
  suggestedInterests?: SuggestedInterest[];
  readingPace: 'quick' | 'standard' | 'deep'; // quick: 5min, standard: 15min, deep: 30min
  onboarded: boolean;
  theme?: 'vintage' | 'modern' | 'sepia' | 'dark';
}

export interface UserFeedback {
  likedArticleIds: string[];
  dislikedArticleIds: string[];
  skippedArticleIds: string[];
  savedArticleIds: string[];
  topicAffinities: Record<string, number>; // -5 to +5
  keywordAffinities: Record<string, number>; // -5 to +5
}

export interface SavedEdition {
  id: string;
  dateStr: string;
  savedAt: string;
  title: string;
  leadHeadline: string;
  articlesCount: number;
  articles: Article[];
  // Capture the reader settings used when the issue was saved for historical context.
  preferencesSnapshot: UserPreferences;
  takeaways?: string[];
  editionNumber?: string;
}

export const DEMO_USER: UserAccount = {
  id: 'demo-reader',
  name: 'Arthur Vance',
  email: 'reader@daymark.internal',
  password: 'demo-reader-2026',
  paperTitle: 'DAYMARK',
  createdAt: '2026-10-17T06:00:00.000Z',
};

// Aliased for internal backwards compatibility
export const DEMO_JUDGE_USER: UserAccount = DEMO_USER;

export interface TopicMeta {
  id: NewsTopic;
  label: string;
  description: string;
  iconName: string;
}

export const AVAILABLE_TOPICS: TopicMeta[] = [
  { id: 'technology', label: 'Technology & AI', description: 'Computing, artificial intelligence, startups & software', iconName: 'Cpu' },
  { id: 'world', label: 'World Affairs', description: 'Global geopolitics, international relations & diplomatic affairs', iconName: 'Globe' },
  { id: 'business', label: 'Markets & Economy', description: 'Finance, macroeconomics, industry analysis & enterprise', iconName: 'TrendingUp' },
  { id: 'science', label: 'Science & Discovery', description: 'Space exploration, physics, biotechnology & fundamental research', iconName: 'Atom' },
  { id: 'culture', label: 'Arts & Culture', description: 'Literature, cinema, architecture, music & essays', iconName: 'BookOpen' },
  { id: 'health', label: 'Health & Medicine', description: 'Public health, medical research, wellness & longevity', iconName: 'HeartPulse' },
  { id: 'environment', label: 'Climate & Earth', description: 'Renewable energy, ecology, planetary sciences & sustainability', iconName: 'Leaf' },
  { id: 'opinion', label: 'Commentary & Ideas', description: 'In-depth perspectives, essays & editorial analysis', iconName: 'PenTool' },
];

export const DEFAULT_PREFERENCES: UserPreferences = {
  readerName: 'Reader',
  newspaperTitle: 'DAYMARK',
  selectedTopics: ['technology', 'world', 'business', 'science'],
  customInterests: ['Artificial Intelligence', 'Space Exploration', 'Clean Energy'],
  readingPace: 'standard',
  onboarded: false,
  theme: 'modern',
};
