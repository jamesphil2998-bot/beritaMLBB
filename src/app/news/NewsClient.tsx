'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Calendar, Search, Newspaper, Zap } from 'lucide-react';

interface NewsArticle {
  id: string;
  title: string;
  slug: string;
  content: string;
  category: 'News' | 'Patch Update' | 'Guide';
  featured_image_url: string;
  created_at: string;
  author_id: string;
}

interface NewsClientProps {
  initialArticles: NewsArticle[];
}

export default function NewsClient({ initialArticles }: NewsClientProps) {
  const [articles, setArticles] = useState<NewsArticle[]>(initialArticles);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('All');

  useEffect(() => {
    setArticles(initialArticles);
  }, [initialArticles]);

  const categories = ['All', 'News', 'Patch Update', 'Guide'];

  const filteredArticles = articles.filter((art) => {
    const categoryMatch = activeCategory === 'All' || art.category === activeCategory;
    const searchMatch =
      art.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      art.content.toLowerCase().includes(searchQuery.toLowerCase());
    return categoryMatch && searchMatch;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Title Header */}
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-black uppercase text-white tracking-widest flex items-center gap-2">
          <Newspaper className="w-6 h-6 text-neon-cyan text-glow-cyan" />
          <span>News & Patch Notes</span>
        </h1>
        <p className="text-xs text-silver/60 mt-1">
          Stay updated with character balances, meta rotations, rank guides, and esports league news.
        </p>
      </div>

      {/* Filter and Search Controls */}
      <div className="flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center mb-8">
        {/* Category Tabs */}
        <div className="flex flex-wrap gap-2 order-2 md:order-1">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                activeCategory === cat
                  ? cat === 'Patch Update'
                    ? 'bg-mythic-gold text-obsidian font-extrabold text-glow-gold'
                    : cat === 'Guide'
                    ? 'bg-accent-blue text-white font-extrabold'
                    : 'bg-neon-cyan text-obsidian font-extrabold text-glow-cyan'
                  : 'bg-metallic/40 text-silver hover:text-white hover:bg-metallic/60'
              }`}
            >
              {cat === 'All' ? 'All Publications' : cat + 's'}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative order-1 md:order-2 w-full md:max-w-xs shrink-0">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-silver/45">
            <Search className="h-4 w-4" />
          </span>
          <input
            type="text"
            placeholder="Search news & patches..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="block w-full pl-9 pr-4 py-2 text-sm bg-obsidian border border-metallic/80 hover:border-silver/20 focus:border-neon-cyan/85 focus:outline-none rounded-lg text-white placeholder-silver/40 font-semibold"
          />
        </div>
      </div>

      {/* News Grid */}
      {filteredArticles.length === 0 ? (
        <div className="glass-panel p-16 rounded-2xl border border-metallic text-center text-silver/50">
          No articles found matching your criteria.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredArticles.map((article) => {
            const snippet = article.content
              .replace(/#+\s+/g, '')
              .replace(/\*\*|__/g, '')
              .slice(0, 110) + '...';

            return (
              <article
                key={article.id}
                className="glass-panel rounded-2xl overflow-hidden border border-metallic hover:border-neon-cyan/45 hover:-translate-y-1 transition-all duration-300 flex flex-col group"
              >
                {/* Featured Image */}
                <div className="relative h-48 w-full bg-metallic/30 overflow-hidden shrink-0">
                  <img
                    src={article.featured_image_url || 'https://images.unsplash.com/photo-1511512578047-dfb367046420?w=600&h=300&fit=crop&q=80'}
                    alt={article.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className={`absolute top-3 left-3 px-2.5 py-0.5 rounded text-[10px] font-black uppercase tracking-wider ${
                    article.category === 'Patch Update'
                      ? 'bg-mythic-gold text-obsidian text-glow-gold'
                      : article.category === 'Guide'
                      ? 'bg-accent-blue text-white'
                      : 'bg-neon-cyan text-obsidian text-glow-cyan'
                  }`}>
                    {article.category}
                  </span>
                </div>

                {/* Content body */}
                <div className="p-5 flex-grow flex flex-col">
                  {/* Meta */}
                  <div className="flex items-center space-x-2 text-[10px] text-silver/50 mb-2 font-bold">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{new Date(article.created_at).toLocaleDateString()}</span>
                  </div>

                  {/* Title */}
                  <h3 className="text-base font-extrabold text-white leading-snug group-hover:text-neon-cyan transition-colors mb-2 line-clamp-2">
                    <Link href={`/news/${article.slug}`}>{article.title}</Link>
                  </h3>

                  {/* Snippet */}
                  <p className="text-xs text-silver/70 leading-relaxed mb-5 flex-grow line-clamp-3">
                    {snippet}
                  </p>

                  {/* Read Link */}
                  <div className="pt-3 border-t border-metallic/35 flex items-center justify-between text-xs">
                    <Link
                      href={`/news/${article.slug}`}
                      className="text-neon-cyan hover:underline font-bold text-glow-cyan"
                    >
                      Read full update →
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
