import { Article, UserPreferences, UserFeedback } from '@/types/news';

export interface ScoredArticle extends Article {
  relevanceScore: number;
  rankingReason: string;
  matchedKeywords: string[];
  scoreBreakdown: {
    topicScore: number;
    keywordScore: number;
    recencyScore: number;
    paceScore: number;
    feedbackScore: number;
    total: number;
  };
}

export function rankArticles(
  articles: Article[],
  preferences: UserPreferences,
  feedback: UserFeedback,
  includeSkipped: boolean = false
): ScoredArticle[] {
  const scored = articles
    .filter((art) => {
      // Skips normally remove stories before scoring. A low relevance score alone cannot bring
      // them back.
      if (!includeSkipped && feedback.skippedArticleIds.includes(art.id)) {
        return false;
      }
      return true;
    })
    .map((article) => {
      let topicScore = 0;
      let keywordScore = 0;
      let recencyScore = 0;
      let paceScore = 0;
      let feedbackScore = 0;
      const matchedKeywords: string[] = [];
      const reasons: string[] = [];

      const textToSearch = `${article.title} ${article.description}`.toLowerCase();

      // 1. Topic Score (Base 0 - 30)
      const isSelectedTopic = preferences.selectedTopics.includes(article.category);
      if (isSelectedTopic) {
        topicScore += 20;
        reasons.push(`Selected topic (${article.category})`);
      } else {
        // An unselected category still receives a base score and can rise through engagement
        // or keyword matches.
        topicScore += 5; // general discovery
      }

      // Add dynamic topic affinity from feedback
      const affinity = feedback.topicAffinities[article.category] || 0;
      const topicAffinityScore = affinity * 2.5; // -12.5 to +12.5
      topicScore += topicAffinityScore;
      // Negative affinity can affect the score silently. Only positive engagement adds a
      // visible reason.
      if (affinity > 0) {
        reasons.push(`High engagement with ${article.category}`);
      }

      // 2. Custom Interests Match (0 - 35)
      for (const interest of preferences.customInterests) {
        const cleanInterest = interest.trim().toLowerCase();
        // Empty strings match every title, so ignore whitespace-only interests before
        // searching.
        if (!cleanInterest) continue;

        // An exact phrase also contains its individual tokens. Evaluate the
        // fallback only on a miss so one interest cannot earn both awards.
        if (textToSearch.includes(cleanInterest)) {
          keywordScore += 16;
          matchedKeywords.push(interest);
        } else {
          // Token matches
          const tokens = cleanInterest.split(/\s+/).filter((t) => t.length > 3);
          // A token match counts once per interest even if several words from that interest
          // occur.
          const hasTokenMatch = tokens.some((token) => textToSearch.includes(token));
          if (hasTokenMatch) {
            keywordScore += 8;
            matchedKeywords.push(interest);
          }
        }
      }

      // Keyword affinities from feedback
      for (const [kw, aff] of Object.entries(feedback.keywordAffinities)) {
        if (textToSearch.includes(kw.toLowerCase())) {
          // Learned keywords contribute independently of the explicit interest list.
          keywordScore += aff * 3;
        }
      }

      // Apply the cap after combining explicit interests with feedback-driven keyword affinity.
      keywordScore = Math.min(Math.max(keywordScore, 0), 35);
      if (matchedKeywords.length > 0) {
        reasons.push(`Matches interest: "${matchedKeywords.slice(0, 2).join('", "')}"`);
      }

      // 3. Recency Score (0 - 20)
      const pubDate = new Date(article.publishedAt);
      // Treat future publication timestamps as age zero when a feed clock runs ahead.
      const hoursAgo = Math.max(0, (Date.now() - pubDate.getTime()) / (1000 * 60 * 60));
      // A story exactly three hours old still earns the highest freshness score. Each boundary
      // belongs to the younger band.
      if (hoursAgo <= 3) {
        recencyScore = 20;
        reasons.push('Just in (under 3h ago)');
      } else if (hoursAgo <= 6) {
        recencyScore = 16;
        reasons.push('Fresh (under 6h ago)');
      } else if (hoursAgo <= 12) {
        recencyScore = 12;
      } else if (hoursAgo <= 24) {
        recencyScore = 8;
      } else {
        recencyScore = 4;
      }

      // 4. Reading Pace Alignment (0 - 10)
      if (preferences.readingPace === 'quick') {
        paceScore = article.readTimeMinutes <= 3 ? 10 : article.readTimeMinutes <= 5 ? 6 : 2;
      } else if (preferences.readingPace === 'deep') {
        // Deep reading gives full pace credit starting at five minutes and partial credit to
        // shorter stories.
        paceScore = article.readTimeMinutes >= 5 ? 10 : 5;
      } else {
        // standard
        paceScore = article.readTimeMinutes >= 3 && article.readTimeMinutes <= 6 ? 10 : 6;
      }

      // 5. Direct Feedback (Likes / Dislikes)
      // These adjustments are independent. An ID in both lists contributes a net penalty of 25
      // points.
      if (feedback.likedArticleIds.includes(article.id)) {
        feedbackScore += 20;
        reasons.push('You liked this');
      }
      if (feedback.dislikedArticleIds.includes(article.id)) {
        feedbackScore -= 45;
        reasons.push('Previously downvoted');
      }

      const totalRaw = topicScore + keywordScore + recencyScore + paceScore + feedbackScore;
      // Clamp 5 to 99 for a polished percentage display
      const total = Math.min(Math.max(Math.round(totalRaw), 5), 99);

      let rankingReason = '';
      if (reasons.length > 0) {
        // Show the first two reasons in evaluation order. The score breakdown still includes
        // every component.
        rankingReason = reasons.slice(0, 2).join(' • ');
      } else {
        rankingReason = 'Curated general interest from morning wire';
      }

      return {
        ...article,
        relevanceScore: total,
        rankingReason,
        // Deduplicate labels only for display. This step cannot undo any points already
        // awarded for repeated inputs.
        matchedKeywords: Array.from(new Set(matchedKeywords)),
        // Components are rounded independently. Their displayed sum can differ from the
        // bounded total computed above.
        scoreBreakdown: {
          topicScore: Math.round(topicScore),
          keywordScore: Math.round(keywordScore),
          recencyScore: Math.round(recencyScore),
          paceScore: Math.round(paceScore),
          feedbackScore: Math.round(feedbackScore),
          total,
        },
      };
    });

  // Sort by relevance score descending
  return scored.sort((a, b) => (b.relevanceScore || 0) - (a.relevanceScore || 0));
}
