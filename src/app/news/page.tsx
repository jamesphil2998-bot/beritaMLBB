import { getArticles } from '@/lib/db';
import NewsClient from './NewsClient';

export const revalidate = 60; // Revalidate news articles every 60 seconds

export default async function NewsPage() {
  const articles = await getArticles();
  
  return (
    <div className="bg-obsidian min-h-screen">
      <NewsClient initialArticles={articles} />
    </div>
  );
}
