'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Calendar, ChevronLeft, ChevronRight, User } from 'lucide-react';

interface Slide {
  id: string;
  title: string;
  slug: string;
  category: 'News' | 'Patch Update' | 'Guide';
  featured_image_url: string;
  created_at: string;
  content: string;
}

interface HeroSliderProps {
  slides: Slide[];
}

export default function HeroSlider({ slides }: HeroSliderProps) {
  const [current, setCurrent] = useState(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (slides.length === 0) return;
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [slides]);

  if (slides.length === 0) return null;

  const nextSlide = () => {
    setCurrent((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setCurrent((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const activeSlide = slides[current];

  const getSnippet = (text: string) => {
    const clean = text
      .replace(/#+\s+/g, '')
      .replace(/\*\*|__/g, '')
      .replace(/-\s+/g, '');
    return clean.slice(0, 140) + '...';
  };

  const dateString = mounted 
    ? new Date(activeSlide.created_at).toLocaleDateString()
    : '';

  return (
    <div className="relative h-[300px] md:h-[450px] w-full rounded-2xl overflow-hidden glass-panel-gold group border border-metallic">
      <div className="absolute inset-0 z-0">
        <img
          src={activeSlide.featured_image_url || 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=1200&h=600&fit=crop&q=80'}
          alt={activeSlide.title}
          className="w-full h-full object-cover transition-transform duration-700 ease-in-out scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/60 to-transparent"></div>
      </div>

      <div className="absolute inset-x-0 bottom-0 p-6 md:p-10 z-10 flex flex-col justify-end h-full">
        <div className="max-w-3xl">
          <span className={`inline-block px-3 py-1 rounded text-xs font-black uppercase tracking-wider mb-3 ${
            activeSlide.category === 'Patch Update'
              ? 'bg-mythic-gold/25 text-mythic-gold border border-mythic-gold/40 text-glow-gold'
              : activeSlide.category === 'Guide'
              ? 'bg-accent-blue/20 text-accent-blue border border-accent-blue/30'
              : 'bg-neon-cyan/20 text-neon-cyan border border-neon-cyan/30 text-glow-cyan'
          }`}>
            {activeSlide.category}
          </span>

          <h2 className="text-2xl md:text-4xl font-extrabold text-white leading-tight tracking-tight hover:text-neon-cyan transition-colors">
            <Link href={`/news/${activeSlide.slug}`}>{activeSlide.title}</Link>
          </h2>

          <p className="text-sm text-silver/80 mt-2 md:mt-3 hidden sm:block">
            {getSnippet(activeSlide.content)}
          </p>

          <div className="flex items-center space-x-4 mt-4 text-xs text-silver/60">
            {dateString && (
              <div className="flex items-center space-x-1">
                <Calendar className="w-3.5 h-3.5" />
                <span>{dateString}</span>
              </div>
            )}
            <Link
              href={`/news/${activeSlide.slug}`}
              className="text-neon-cyan hover:underline font-bold text-glow-cyan"
            >
              Read Article →
            </Link>
          </div>
        </div>
      </div>

      <button
        onClick={prevSlide}
        className="absolute left-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-obsidian/60 border border-metallic text-white hover:text-neon-cyan opacity-0 group-hover:opacity-100 transition-opacity z-25"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>
      <button
        onClick={nextSlide}
        className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-obsidian/60 border border-metallic text-white hover:text-neon-cyan opacity-0 group-hover:opacity-100 transition-opacity z-25"
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      <div className="absolute bottom-4 right-6 z-25 flex space-x-2">
        {slides.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setCurrent(idx)}
            className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${
              idx === current ? 'bg-neon-cyan w-6' : 'bg-silver/45 hover:bg-white'
            }`}
          ></button>
        ))}
      </div>
    </div>
  );
}
