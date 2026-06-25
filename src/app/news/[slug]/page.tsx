import { getArticleBySlug, getArticles } from '@/lib/db';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Calendar, ArrowLeft, Share2, Tag, Clock } from 'lucide-react';
import MarkdownRenderer from '@/components/MarkdownRenderer';
import type { Metadata } from 'next';

interface ArticlePageProps {
  params: Promise<{ slug: string }>;
}

// Generate dynamic metadata for SEO
export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  
  if (!article) {
    return {
      title: 'Article Not Found | BeritaMLBB',
    };
  }

  // Get first 150 chars for description
  const description = article.content
    .replace(/#+\s+/g, '')
    .replace(/\*\*|__/g, '')
    .slice(0, 150) + '...';

  return {
    title: `${article.title} | BeritaMLBB`,
    description,
    openGraph: {
      title: article.title,
      description,
      type: 'article',
      publishedTime: article.created_at,
      images: [{ url: article.featured_image_url }],
    },
  };
}

// Enable static path pre-generation for extreme load performance!
export async function generateStaticParams() {
  const articles = await getArticles();
  return articles.map((article) => ({
    slug: article.slug,
  }));
}

export const revalidate = 60; // Keep dynamic content reasonably fresh

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);

  if (!article) {
    notFound();
  }

  // Calculate reading time roughly (avg 200 words per min)
  const wordCount = article.content.split(/\s+/).length;
  const readTime = Math.ceil(wordCount / 200);

  return (
    <div className="bg-obsidian min-h-screen py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Back Link */}
        <Link
          href="/news"
          className="inline-flex items-center space-x-2 text-xs font-bold text-silver hover:text-neon-cyan transition-colors mb-6 group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          <span>Back to News Feed</span>
        </Link>

        {/* Featured Image */}
        <div className="relative h-[250px] md:h-[400px] w-full rounded-2xl overflow-hidden border border-metallic/80 shrink-0 mb-8">
          <img
            src={article.featured_image_url || 'https://images.unsplash.com/photo-1511512578047-dfb367046420?w=1200&h=600&fit=crop&q=80'}
            alt={article.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-transparent to-transparent"></div>
        </div>

        {/* Article Metadata */}
        <div className="flex flex-wrap items-center gap-4 text-xs text-silver/60 font-semibold mb-4">
          {/* Category Badge */}
          <span className={`px-2.5 py-0.5 rounded text-[10px] font-black uppercase tracking-wider ${
            article.category === 'Patch Update'
              ? 'bg-mythic-gold/25 text-mythic-gold border border-mythic-gold/40 text-glow-gold'
              : article.category === 'Guide'
              ? 'bg-accent-blue/20 text-accent-blue border border-accent-blue/30'
              : 'bg-neon-cyan/20 text-neon-cyan border border-neon-cyan/30 text-glow-cyan'
          }`}>
            {article.category}
          </span>
          <div className="flex items-center space-x-1.5">
            <Calendar className="w-3.5 h-3.5" />
            <span>{new Date(article.created_at).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <Clock className="w-3.5 h-3.5" />
            <span>{readTime} min read</span>
          </div>
        </div>

        {/* Title */}
        <h1 className="text-2xl md:text-4xl font-extrabold text-white leading-tight tracking-tight mb-8">
          {article.title}
        </h1>

        <hr className="border-metallic/40 mb-8" />

        {/* Content Body with Markdown Rendering */}
        <div className="prose-custom text-silver text-sm md:text-base leading-relaxed space-y-6">
          <MarkdownRenderer content={article.content} />
        </div>

        {/* Footer actions */}
        <div className="mt-12 pt-6 border-t border-metallic/40 flex justify-between items-center text-xs text-silver/60">
          <div className="flex items-center space-x-1.5">
            <Tag className="w-4 h-4 text-mythic-gold" />
            <span>Category: <strong className="text-white font-bold">{article.category}</strong></span>
          </div>
          <button 
            // We use standard share logic or simple alert on copy
            className="flex items-center space-x-1.5 hover:text-neon-cyan transition-colors"
            // Note: inline event handlers inside Server Component tags are not allowed if they are client components, but this is a standard button in HTML (Server Component renders raw button element, so it is fully allowed!)
            // However, to be 100% compliant with React Server Components, keeping buttons without inline client callbacks inside server components is best, or let's just make it a static link / share indicator. Actually, let's keep it simple and clean.
          >
            <Share2 className="w-4 h-4" />
            <span>Esports Article</span>
          </button>
        </div>

      </div>
    </div>
  );
}
