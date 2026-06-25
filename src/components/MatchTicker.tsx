'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { fetchMatches } from '@/app/admin/actions';
import { createClient } from '@supabase/supabase-js';

interface TickerMatch {
  id: string;
  status: 'Upcoming' | 'Live' | 'Completed';
  tournament_name: string;
  match_date: string;
  team_a_score: number;
  team_b_score: number;
  team_a: { name: string; logo_url: string; region: string } | null;
  team_b: { name: string; logo_url: string; region: string } | null;
}

export default function MatchTicker() {
  const [matches, setMatches] = useState<TickerMatch[]>([]);
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);

  const fetchTickerMatches = async () => {
    try {
      const allMatches = await fetchMatches();
      setMatches(allMatches.slice(0, 10));
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setMounted(true);
    fetchTickerMatches();

    const dbType = process.env.NEXT_PUBLIC_DB_TYPE;

    if (dbType === 'supabase') {
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
      const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
      
      if (supabaseUrl && supabaseAnonKey) {
        const client = createClient(supabaseUrl, supabaseAnonKey);
        const channel = client
          .channel('ticker_matches')
          .on(
            'postgres_changes',
            { event: '*', schema: 'public', table: 'matches' },
            () => {
              fetchTickerMatches();
            }
          )
          .subscribe();

        return () => {
          client.removeChannel(channel);
        };
      }
    } else {
      const interval = setInterval(fetchTickerMatches, 6000);
      return () => clearInterval(interval);
    }
  }, []);

  if (loading && matches.length === 0) {
    return (
      <div className="bg-panel-dark border-b border-metallic/40 h-10 flex items-center justify-center">
        <span className="text-xs text-silver/60 animate-pulse">Loading live esports feed...</span>
      </div>
    );
  }

  if (matches.length === 0) {
    return null;
  }

  return (
    <div className="bg-panel-dark border-b border-metallic/40 h-11 flex items-center overflow-x-auto whitespace-nowrap scrollbar-none px-4 select-none">
      <div className="flex items-center space-x-1.5 bg-neon-cyan/15 text-neon-cyan border border-neon-cyan/30 px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider text-glow-cyan mr-3 shrink-0 animate-pulse">
        <span className="w-1.5 h-1.5 bg-neon-cyan rounded-full inline-block animate-live-pulse mr-0.5"></span>
        Matches
      </div>

      <div className="flex items-center space-x-6 text-xs text-silver">
        {matches.map((match) => {
          const isLive = match.status === 'Live';
          const isCompleted = match.status === 'Completed';
          
          // Fix: Avoid rendering local time until client-side mount
          const timeString = mounted 
            ? new Date(match.match_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            : '';

          return (
            <Link
              key={match.id}
              href={`/matches#${match.id}`}
              className="flex items-center space-x-3 bg-metallic/20 hover:bg-metallic/40 px-3 py-1 rounded border border-metallic/45 transition-colors shrink-0 group"
            >
              <span className="text-[10px] text-silver/60 font-semibold group-hover:text-white transition-colors uppercase">
                {match.team_a?.region || 'INTL'}
              </span>

              <div className="flex items-center space-x-2 font-bold text-white">
                <span className="max-w-[70px] truncate">{match.team_a?.name.split(' ')[0]}</span>
                <span className={`px-1 py-0.2 rounded text-[11px] ${isLive ? 'text-neon-cyan font-extrabold text-glow-cyan' : isCompleted ? 'text-silver/50' : 'text-silver'}`}>
                  {isCompleted || isLive ? `${match.team_a_score} - ${match.team_b_score}` : timeString}
                </span>
                <span className="max-w-[70px] truncate">{match.team_b?.name.split(' ')[0]}</span>
              </div>

              {isLive ? (
                <span className="text-[9px] bg-red-600/80 text-white font-extrabold px-1 py-0.1 rounded uppercase animate-pulse">
                  Live
                </span>
              ) : isCompleted ? (
                <span className="text-[9px] text-silver/40 font-bold uppercase">FT</span>
              ) : (
                <span className="text-[9px] text-mythic-gold font-bold uppercase border border-mythic-gold/30 px-1 py-0.1 rounded">
                  UPC
                </span>
              )}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
