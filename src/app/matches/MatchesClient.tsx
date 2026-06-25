'use client';

import { useState, useEffect } from 'react';
import { Calendar, Play, Trophy, Tv, X, Award, ShieldClose, Info } from 'lucide-react';

interface Team {
  id: string;
  name: string;
  logo_url: string;
  region: string;
}

interface GameDetail {
  id: string;
  match_id: string;
  game_number: number;
  mvp_hero: string;
  team_a_bans: string[];
  team_b_bans: string[];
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
  game_details: GameDetail[];
}

interface MatchesClientProps {
  initialMatches: Match[];
}

export default function MatchesClient({ initialMatches }: MatchesClientProps) {
  const [matches, setMatches] = useState<Match[]>(initialMatches);
  const [selectedStatus, setSelectedStatus] = useState<string>('All');
  const [selectedRegion, setSelectedRegion] = useState<string>('All');
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);
  const [activeGameTab, setActiveGameTab] = useState<number>(1);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setMatches(initialMatches);
  }, [initialMatches]);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.hash) {
      const matchId = window.location.hash.substring(1);
      const targetMatch = matches.find(m => m.id === matchId);
      if (targetMatch) {
        if (targetMatch.status === 'Completed') {
          handleOpenDetails(targetMatch);
        }
        
        const element = document.getElementById(matchId);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'center' });
          element.classList.add('ring-2', 'ring-neon-cyan');
          setTimeout(() => {
            element.classList.remove('ring-2', 'ring-neon-cyan');
          }, 3000);
        }
      }
    }
  }, [matches]);

  const regions = ['All', 'MPL MY', 'MPL ID', 'MPL PH', 'M-Series'];
  const statuses = ['All', 'Live', 'Upcoming', 'Completed'];

  const filteredMatches = matches.filter((match) => {
    const statusMatch = selectedStatus === 'All' || match.status === selectedStatus;
    const regionMatch =
      selectedRegion === 'All' ||
      match.team_a?.region === selectedRegion ||
      match.team_b?.region === selectedRegion;
    return statusMatch && regionMatch;
  });

  const handleOpenDetails = (match: Match) => {
    setSelectedMatch(match);
    if (match.game_details && match.game_details.length > 0) {
      const sortedGames = [...match.game_details].sort((a, b) => a.game_number - b.game_number);
      setActiveGameTab(sortedGames[0].game_number);
    } else {
      setActiveGameTab(1);
    }
  };

  const getActiveGameInfo = () => {
    if (!selectedMatch) return null;
    return selectedMatch.game_details.find(g => g.game_number === activeGameTab) || null;
  };

  const activeGame = getActiveGameInfo();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Title */}
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-black uppercase text-white tracking-widest flex items-center gap-2">
          <Trophy className="w-6 h-6 text-neon-cyan text-glow-cyan" />
          <span>Match Center</span>
        </h1>
        <p className="text-xs text-silver/60 mt-1">
          Explore schedules, live scores, and game breakdowns for regional and global leagues.
        </p>
      </div>

      {/* Filters Area */}
      <div className="glass-panel p-4 rounded-xl border border-metallic mb-8 flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
        <div className="flex flex-wrap gap-2">
          {statuses.map((status) => (
            <button
              key={status}
              onClick={() => setSelectedStatus(status)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                selectedStatus === status
                  ? 'bg-neon-cyan text-obsidian font-extrabold text-glow-cyan'
                  : 'bg-metallic/40 text-silver hover:text-white hover:bg-metallic/60'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-2">
          {regions.map((region) => (
            <button
              key={region}
              onClick={() => setSelectedRegion(region)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                selectedRegion === region
                  ? 'bg-mythic-gold text-obsidian font-extrabold text-glow-gold'
                  : 'bg-metallic/40 text-silver hover:text-white hover:bg-metallic/60'
              }`}
            >
              {region}
            </button>
          ))}
        </div>
      </div>

      {/* Matches Grid */}
      {filteredMatches.length === 0 ? (
        <div className="glass-panel p-12 rounded-2xl border border-metallic text-center text-silver/50">
          No matches found matching these filters.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredMatches.map((match) => {
            const isLive = match.status === 'Live';
            const isCompleted = match.status === 'Completed';
            const dateObj = new Date(match.match_date);

            // Hydration safe strings
            const timeString = mounted 
              ? dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
              : '--:--';
            
            const dateString = mounted 
              ? dateObj.toLocaleDateString([], { month: 'short', day: 'numeric' })
              : '--';

            return (
              <div
                key={match.id}
                id={match.id}
                className={`glass-panel p-5 rounded-2xl border transition-all duration-300 flex flex-col justify-between ${
                  isLive
                    ? 'border-neon-cyan/45 shadow-[0_0_20px_rgba(102,252,241,0.08)] bg-neon-cyan/5'
                    : 'border-metallic hover:border-silver/20'
                }`}
              >
                {/* Ticker Header */}
                <div className="flex justify-between items-center text-[10px] text-silver/50 font-bold mb-4">
                  <span>{match.tournament_name}</span>
                  <div className="flex items-center space-x-2">
                    <span className="bg-metallic/60 px-2 py-0.5 rounded text-white text-[9px] uppercase tracking-wider">
                      {match.team_a?.region || 'MPL'}
                    </span>
                  </div>
                </div>

                {/* Team Matchup Grid */}
                <div className="flex items-center justify-between py-2">
                  <div className="flex items-center space-x-3 w-[38%]">
                    <div className="w-10 h-10 bg-metallic/35 rounded-full flex items-center justify-center p-1.5 border border-metallic shrink-0">
                      <img src={match.team_a?.logo_url} alt={match.team_a?.name} className="w-full h-full object-contain" />
                    </div>
                    <div className="truncate">
                      <p className="text-sm font-black text-white truncate leading-tight">{match.team_a?.name}</p>
                      <p className="text-[9px] text-silver/45">Blue Side</p>
                    </div>
                  </div>

                  <div className="flex flex-col items-center justify-center w-[24%] shrink-0 text-center">
                    {isLive || isCompleted ? (
                      <div className={`text-xl font-black px-3 py-1 rounded-lg ${
                        isLive 
                          ? 'bg-neon-cyan/20 text-neon-cyan text-glow-cyan' 
                          : 'bg-metallic/60 text-silver/65'
                      }`}>
                        {match.team_a_score} - {match.team_b_score}
                      </div>
                    ) : (
                      <div className="text-xs font-bold text-mythic-gold bg-mythic-gold/10 px-2.5 py-1 rounded border border-mythic-gold/25">
                        {timeString}
                      </div>
                    )}

                    {isLive ? (
                      <span className="text-[9px] text-red-500 font-extrabold uppercase mt-2.5 animate-pulse flex items-center gap-1">
                        <span className="w-1.5 h-1.5 bg-red-500 rounded-full inline-block animate-live-pulse"></span>
                        LIVE NOW
                      </span>
                    ) : isCompleted ? (
                      <span className="text-[9px] text-silver/40 font-bold uppercase mt-2">
                        FINAL SCORE
                      </span>
                    ) : (
                      <span className="text-[9px] text-silver/50 font-bold uppercase mt-2 flex items-center gap-1">
                        <Calendar className="w-3 text-mythic-gold" />
                        {dateString}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-end space-x-3 w-[38%] text-right">
                    <div className="truncate">
                      <p className="text-sm font-black text-white truncate leading-tight">{match.team_b?.name}</p>
                      <p className="text-[9px] text-silver/45">Red Side</p>
                    </div>
                    <div className="w-10 h-10 bg-metallic/35 rounded-full flex items-center justify-center p-1.5 border border-metallic shrink-0">
                      <img src={match.team_b?.logo_url} alt={match.team_b?.name} className="w-full h-full object-contain" />
                    </div>
                  </div>
                </div>

                {/* Footer Actions */}
                <div className="flex justify-between items-center mt-5 pt-3.5 border-t border-metallic/30 text-xs">
                  {match.live_stream_url && (isLive || !isCompleted) ? (
                    <a
                      href={match.live_stream_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center space-x-1.5 text-neon-cyan hover:underline font-bold"
                    >
                      <Tv className="w-4 h-4" />
                      <span>Watch Stream</span>
                    </a>
                  ) : (
                    <span className="text-silver/30 flex items-center gap-1 text-[10px]">
                      <Info className="w-3.5 h-3.5" />
                      Tournament Match
                    </span>
                  )}

                  {isCompleted ? (
                    <button
                      onClick={() => handleOpenDetails(match)}
                      className="px-3.5 py-1.5 text-xs font-black rounded-lg border border-mythic-gold text-mythic-gold hover:bg-mythic-gold/15 transition-all text-glow-gold"
                    >
                      View Game Stats
                    </button>
                  ) : (
                    <span className="text-[10px] text-silver/40 font-semibold italic">Stats will lock after FT</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Match Statistics Details Modal */}
      {selectedMatch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm transition-opacity">
          <div className="relative w-full max-w-2xl bg-panel rounded-2xl overflow-hidden border border-metallic/80 shadow-2xl flex flex-col max-h-[90vh]">
            
            {/* Modal Header */}
            <div className="p-5 border-b border-metallic bg-panel-dark flex items-center justify-between shrink-0">
              <div>
                <span className="text-[10px] text-mythic-gold font-bold uppercase tracking-wider">
                  {selectedMatch.tournament_name} • Region: {selectedMatch.team_a?.region}
                </span>
                <h2 className="text-lg font-black text-white uppercase mt-0.5">
                  Match Statistics Breakdown
                </h2>
              </div>
              <button
                onClick={() => setSelectedMatch(null)}
                className="p-1.5 text-silver hover:text-white bg-metallic/40 rounded-lg transition-colors border border-metallic"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Score Summary Panel */}
            <div className="bg-metallic/20 p-4 border-b border-metallic/50 flex justify-between items-center shrink-0">
              <div className="flex items-center space-x-3 w-[40%]">
                <img src={selectedMatch.team_a?.logo_url} alt="" className="w-8 h-8 object-contain shrink-0" />
                <span className="text-sm font-extrabold text-white truncate">{selectedMatch.team_a?.name}</span>
              </div>
              <div className="text-xl font-black text-neon-cyan text-glow-cyan bg-obsidian px-4 py-1 rounded-lg border border-neon-cyan/20">
                {selectedMatch.team_a_score} - {selectedMatch.team_b_score}
              </div>
              <div className="flex items-center justify-end space-x-3 w-[40%] text-right">
                <span className="text-sm font-extrabold text-white truncate">{selectedMatch.team_b?.name}</span>
                <img src={selectedMatch.team_b?.logo_url} alt="" className="w-8 h-8 object-contain shrink-0" />
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto flex-grow space-y-6">
              {selectedMatch.game_details.length === 0 ? (
                <div className="text-center py-10 text-silver/50 text-sm">
                  No detailed game statistics available for this match.
                </div>
              ) : (
                <>
                  {/* Game Number Tabs */}
                  <div className="flex border-b border-metallic/45">
                    {selectedMatch.game_details
                      .sort((a, b) => a.game_number - b.game_number)
                      .map((detail) => (
                        <button
                          key={detail.id}
                          onClick={() => setActiveGameTab(detail.game_number)}
                          className={`px-5 py-2.5 font-extrabold text-xs uppercase transition-all border-b-2 -mb-0.5 ${
                            activeGameTab === detail.game_number
                              ? 'text-neon-cyan border-neon-cyan'
                              : 'text-silver/65 border-transparent hover:text-white'
                          }`}
                        >
                          Game {detail.game_number}
                        </button>
                      ))}
                  </div>

                  {/* Active Game Stats Display */}
                  {activeGame ? (
                    <div className="space-y-6 animate-fadeIn">
                      {/* MVP Info */}
                      <div className="glass-panel-gold p-4.5 rounded-xl border border-mythic-gold/25 flex items-center space-x-4">
                        <div className="w-12 h-12 bg-mythic-gold/10 rounded-full flex items-center justify-center border border-mythic-gold/30 shrink-0">
                          <Award className="w-6 h-6 text-mythic-gold text-glow-gold" />
                        </div>
                        <div>
                          <p className="text-[10px] text-mythic-gold font-bold uppercase tracking-wider">Game MVP Hero</p>
                          <p className="text-base font-black text-white uppercase mt-0.5">{activeGame.mvp_hero || 'Undecided'}</p>
                        </div>
                      </div>

                      {/* Draft Ban Comparison Grid */}
                      <div className="grid grid-cols-2 gap-4">
                        {/* Team A Bans */}
                        <div className="bg-obsidian/60 p-4 rounded-xl border border-metallic/60">
                          <div className="flex items-center space-x-2 text-xs font-bold text-white mb-3">
                            <ShieldClose className="w-4 h-4 text-red-500" />
                            <span>{selectedMatch.team_a?.name.split(' ')[0]} Bans</span>
                          </div>
                          
                          {activeGame.team_a_bans && activeGame.team_a_bans.length > 0 ? (
                            <div className="flex flex-wrap gap-1.5">
                              {activeGame.team_a_bans.map((ban, idx) => (
                                <span
                                  key={idx}
                                  className="text-[10px] bg-red-950/40 text-red-400 border border-red-900/40 px-2 py-1 rounded font-bold"
                                >
                                  {ban}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <span className="text-[10px] text-silver/40">No bans recorded</span>
                          )}
                        </div>

                        {/* Team B Bans */}
                        <div className="bg-obsidian/60 p-4 rounded-xl border border-metallic/60">
                          <div className="flex items-center space-x-2 text-xs font-bold text-white mb-3">
                            <ShieldClose className="w-4 h-4 text-red-500" />
                            <span>{selectedMatch.team_b?.name.split(' ')[0]} Bans</span>
                          </div>

                          {activeGame.team_b_bans && activeGame.team_b_bans.length > 0 ? (
                            <div className="flex flex-wrap gap-1.5">
                              {activeGame.team_b_bans.map((ban, idx) => (
                                <span
                                  key={idx}
                                  className="text-[10px] bg-red-950/40 text-red-400 border border-red-900/40 px-2 py-1 rounded font-bold"
                                >
                                  {ban}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <span className="text-[10px] text-silver/40">No bans recorded</span>
                          )}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-6 text-silver/40 text-xs">
                      Select a game tab to view details.
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-panel-dark border-t border-metallic/50 flex justify-end shrink-0">
              <button
                onClick={() => setSelectedMatch(null)}
                className="px-4 py-2 text-xs font-bold bg-metallic hover:bg-metallic/80 text-white rounded-lg transition-colors border border-metallic"
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
