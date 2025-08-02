import { NextRequest, NextResponse } from 'next/server';
import { fetchAllNews } from '@/lib/rss';
import { NewsTopic } from '@/types/news';
import { asyncDbGetArticleLikes } from '@/lib/db';

export const dynamic = 'force-dynamic';
export const revalidate = 300; // 5 min cache

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const topicsParam = searchParams.get('topics');

    let topics: NewsTopic[] | undefined = undefined;
    // Leave topics undefined for both an absent parameter and an empty
    // query value. Splitting an empty string would produce one empty topic.
    if (topicsParam) {
      // The type assertion only informs TypeScript. A nonempty topic list can still contain
      // blank entries between commas.
      topics = topicsParam.split(',').map((t) => t.trim() as NewsTopic);
    }

    const rawArticles = await fetchAllNews(topics);

    // Hydrate articles with persistent likes counts from MongoDB
    const articleIds = rawArticles.map((a) => a.id);
    // Fetch counts for the whole batch before mapping. Response order still follows the news
    // feed.
    const likesMap = await asyncDbGetArticleLikes(articleIds);

    // Preserve a recorded count of zero and use the default only for missing counts.
    const articles = rawArticles.map((a) => ({
      ...a,
      likesCount: likesMap[a.id] !== undefined ? likesMap[a.id] : 18,
    }));

    return NextResponse.json({
      success: true,
      articles,
      total: articles.length,
      fetchedAt: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error('API /api/news failed:', error);
    return NextResponse.json(
      {
        success: false,
        error: error?.message || 'Failed to fetch live morning feeds',
        articles: [],
      },
      { status: 500 }
    );
  }
}
