import Link from 'next/link';
import { Calendar, Play, Trophy, Tv } from 'lucide-react';

interface Team {
  id: string;
  name: string;
  logo_url: string;
  region: string;
}

interface Match {
  id: string;
  team_a_id: string;
  team_b_id: string;
  team_a_score: number;
  team_b_score: number;
  status: 'Upcoming' | 'Live' | 'Completed';
  tournament_name: string;
  match_date: string;
  live_stream_url?: string;
  team_a: Team | null;
  team_b: Team | null;
}

interface ScoreBoardWidgetProps {
  matches: Match[];
}

export default function ScoreBoardWidget({ matches }: ScoreBoardWidgetProps) {
  // Sort matches so that Live shows first, then completed, then upcoming
  const sorted = [...matches].slice(0, 4);

  return (
    <div className="glass-panel p-5 rounded-2xl border border-metallic">
      <div className="flex items-center justify-between mb-4 pb-3 border-b border-metallic/65">
        <h3 className="text-sm font-black uppercase text-white tracking-widest flex items-center gap-1.5">
          <Trophy className="w-4 h-4 text-mythic-gold" />
          <span>Match Scoreboard</span>
        </h3>
        <Link href="/matches" className="text-xs text-neon-cyan hover:underline font-bold">
          View All Schedules →
        </Link>
      </div>

      <div className="space-y-3.5">
        {sorted.map((match) => {
          const isLive = match.status === 'Live';
          const isCompleted = match.status === 'Completed';

          return (
            <div
              key={match.id}
              className={`p-3.5 rounded-xl transition-all border ${
                isLive
                  ? 'bg-neon-cyan/5 border-neon-cyan/25'
                  : 'bg-obsidian/40 border-metallic hover:border-silver/20'
              }`}
            >
              {/* Header: Tournament name & Status */}
              <div className="flex justify-between items-center text-[10px] text-silver/50 font-bold mb-2">
                <span className="truncate max-w-[150px]">{match.tournament_name}</span>
                <span className="uppercase text-silver/65">{match.team_a?.region || 'International'}</span>
              </div>

              {/* Matchup row */}
              <div className="flex items-center justify-between py-1">
                {/* Team A */}
                <div className="flex items-center space-x-2.5 w-[38%]">
                  <div className="w-7 h-7 bg-metallic/40 rounded-full flex items-center justify-center p-1 border border-metallic/80 shrink-0">
                    <img src={match.team_a?.logo_url} alt={match.team_a?.name} className="w-full h-full object-contain" />
                  </div>
                  <span className="text-xs font-bold text-white truncate max-w-[70px] sm:max-w-none">{match.team_a?.name.split(' ')[0]}</span>
                </div>

                {/* Score / Time Box */}
                <div className="flex flex-col items-center justify-center w-[24%] shrink-0">
                  {isLive || isCompleted ? (
                    <div className={`text-sm font-black px-2 py-0.5 rounded ${
                      isLive 
                        ? 'bg-neon-cyan/20 text-neon-cyan text-glow-cyan' 
                        : 'bg-metallic/50 text-silver/50'
                    }`}>
                      {match.team_a_score} - {match.team_b_score}
                    </div>
                  ) : (
                    <div className="text-[11px] font-bold text-mythic-gold bg-mythic-gold/10 px-2 py-0.5 rounded border border-mythic-gold/20">
                      {new Date(match.match_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  )}

                  {isLive && (
                    <span className="text-[8px] text-red-500 font-extrabold uppercase mt-1 animate-pulse flex items-center gap-0.5">
                      <span className="w-1 h-1 bg-red-500 rounded-full inline-block animate-live-pulse"></span>
                      Live
                    </span>
                  )}
                  {isCompleted && (
                    <span className="text-[8px] text-silver/40 font-bold uppercase mt-1">
                      FT
                    </span>
                  )}
                  {!isLive && !isCompleted && (
                    <span className="text-[8px] text-silver/50 font-bold uppercase mt-1">
                      {new Date(match.match_date).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                    </span>
                  )}
                </div>

                {/* Team B */}
                <div className="flex items-center justify-end space-x-2.5 w-[38%] text-right">
                  <span className="text-xs font-bold text-white truncate max-w-[70px] sm:max-w-none">{match.team_b?.name.split(' ')[0]}</span>
                  <div className="w-7 h-7 bg-metallic/40 rounded-full flex items-center justify-center p-1 border border-metallic/80 shrink-0">
                    <img src={match.team_b?.logo_url} alt={match.team_b?.name} className="w-full h-full object-contain" />
                  </div>
                </div>
              </div>

              {/* Action details footer */}
              <div className="flex justify-between items-center mt-2.5 pt-2 border-t border-metallic/30 text-[10px]">
                {match.live_stream_url && (isLive || !isCompleted) ? (
                  <a
                    href={match.live_stream_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center space-x-1 text-neon-cyan hover:underline"
                  >
                    <Tv className="w-3 h-3" />
                    <span>Watch Stream</span>
                  </a>
                ) : (
                  <span className="text-silver/30">Match details</span>
                )}

                <Link
                  href={`/matches#${match.id}`}
                  className="text-silver/70 hover:text-white font-semibold transition-colors"
                >
                  Game stats →
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
