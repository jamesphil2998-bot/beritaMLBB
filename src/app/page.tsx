import { getArticles, getMatches } from '@/lib/db';
import HeroSlider from '@/components/HeroSlider';
import ScoreBoardWidget from '@/components/ScoreBoardWidget';
import Link from 'next/link';
import { Calendar, Eye, ArrowRight, BookOpen, MessageSquare, Zap } from 'lucide-react';

export const revalidate = 6; // Revalidate every 6 seconds to capture live scores and news

export default async function Home() {
  // Fetch data directly on the server
  const articles = await getArticles();
  const matches = await getMatches();

  // Separate slides (top 3 news/patches) and grid items
  const featuredSlides = articles.slice(0, 3);
  const trendingArticles = articles.slice(3, 9); // showing up to 6 trending items

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* 1. Hero Banner Area */}
      <div className="mb-8">
        <HeroSlider slides={featuredSlides} />
      </div>

      {/* 2. Content Grid (News Grid & Scoreboard Widget) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Side: Trending News Grid (occupies 2 cols on desktop) */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-black uppercase text-white tracking-widest flex items-center gap-2">
              <Zap className="w-5 h-5 text-neon-cyan animate-pulse" />
              <span>Trending News</span>
            </h2>
            <Link
              href="/news"
              className="text-xs text-neon-cyan hover:underline font-bold flex items-center gap-1 group"
            >
              <span>See all news</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          {trendingArticles.length === 0 ? (
            <div className="glass-panel p-8 rounded-xl border border-metallic text-center text-silver/50">
              No trending news found. Check back later!
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {trendingArticles.map((article) => {
                // Short snippet of content
                const snippet = article.content
                  .replace(/#+\s+/g, '')
                  .replace(/\*\*|__/g, '')
                  .slice(0, 95) + '...';

                return (
                  <article
                    key={article.id}
                    className="glass-panel rounded-xl overflow-hidden border border-metallic hover:border-neon-cyan/40 hover:-translate-y-1 transition-all duration-300 flex flex-col group"
                  >
                    {/* Featured Image */}
                    <div className="relative h-44 w-full bg-metallic/30 overflow-hidden shrink-0">
                      <img
                        src={article.featured_image_url || 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=600&h=300&fit=crop&q=80'}
                        alt={article.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <span className={`absolute top-3 left-3 px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider ${
                        article.category === 'Patch Update'
                          ? 'bg-mythic-gold text-obsidian text-glow-gold'
                          : article.category === 'Guide'
                          ? 'bg-accent-blue text-white'
                          : 'bg-neon-cyan text-obsidian text-glow-cyan'
                      }`}>
                        {article.category}
                      </span>
                    </div>

                    {/* Meta & Title */}
                    <div className="p-4 flex-grow flex flex-col">
                      <div className="flex items-center space-x-2 text-[10px] text-silver/50 mb-2">
                        <Calendar className="w-3 h-3" />
                        <span>{new Date(article.created_at).toLocaleDateString()}</span>
                      </div>

                      <h3 className="text-base font-extrabold text-white leading-snug group-hover:text-neon-cyan transition-colors mb-2 line-clamp-2">
                        <Link href={`/news/${article.slug}`}>{article.title}</Link>
                      </h3>

                      <p className="text-xs text-silver/70 leading-relaxed mb-4 flex-grow line-clamp-3">
                        {snippet}
                      </p>

                      <div className="pt-3 border-t border-metallic/30 flex items-center justify-between text-[11px]">
                        <Link
                          href={`/news/${article.slug}`}
                          className="text-neon-cyan hover:underline font-bold"
                        >
                          Read Article →
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Side: Scoreboard Sidebar & Hero Spotlight (occupies 1 col on desktop) */}
        <div className="space-y-6">
          <ScoreBoardWidget matches={matches} />

          {/* Quick Patch Spotlight Card */}
          <div className="glass-panel-gold p-5 rounded-2xl border border-mythic-gold/25 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-mythic-gold/5 rounded-full blur-2xl group-hover:bg-mythic-gold/10 transition-all duration-500"></div>
            <div className="flex items-center space-x-2 text-mythic-gold font-bold text-xs uppercase tracking-widest mb-3">
              <BookOpen className="w-4 h-4" />
              <span>Pro Meta Quick Tip</span>
            </div>
            <h4 className="text-sm font-extrabold text-white mb-2">
              Sky Piercer Meta Adjustment
            </h4>
            <p className="text-xs text-silver/70 leading-relaxed mb-4">
              With Patch 1.8.92 lowering the Sky Piercer execution threshold to 5% and increasing stack decay on death to 30%, building this item is high-risk on scaling assassins like Ling. Focus on standard defense-piercing options instead!
            </p>
            <Link
              href="/news/patch-notes-1-8-92-adjustments"
              className="inline-flex items-center space-x-1.5 text-xs text-mythic-gold font-bold hover:underline"
            >
              <span>Read Full Patch Notes</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
