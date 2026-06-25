'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Trophy, Newspaper, ShieldCheck, LogIn, LogOut, Plus, Edit3, Save, Tv, Calendar, RefreshCw, Layers, Users, FileText
} from 'lucide-react';
import { getSession, loginWithCredentials, logout, UserSession } from '@/lib/auth';
import { MLBB_HEROES } from '@/lib/heroes';
import { 
  fetchTeams, fetchMatches, fetchArticles, createTeamAction, createMatchAction, 
  updateMatchScoreAction, upsertGameDetailAction, createArticleAction 
} from './actions';

export default function AdminDashboard() {
  const router = useRouter();
  
  // Auth state
  const [session, setSession] = useState<UserSession | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // Active Admin Tab
  const [activeTab, setActiveTab] = useState<'matches' | 'news' | 'teams'>('matches');

  // Loaded database registries
  const [teams, setTeams] = useState<any[]>([]);
  const [matches, setMatches] = useState<any[]>([]);
  const [articles, setArticles] = useState<any[]>([]);
  const [isLoadingData, setIsLoadingData] = useState(false);

  // Forms states
  // 1. Create Team Form
  const [teamName, setTeamName] = useState('');
  const [teamLogoUrl, setTeamLogoUrl] = useState('');
  const [teamRegion, setTeamRegion] = useState('MPL MY');
  const [teamMsg, setTeamMsg] = useState({ type: '', text: '' });

  // 2. Create Match Form
  const [matchTeamA, setMatchTeamA] = useState('');
  const [matchTeamB, setMatchTeamB] = useState('');
  const [matchStatus, setMatchStatus] = useState<'Upcoming' | 'Live' | 'Completed'>('Upcoming');
  const [matchTournament, setMatchTournament] = useState('MPL Malaysia S13');
  const [matchDate, setMatchDate] = useState('');
  const [matchStream, setMatchStream] = useState('');
  const [matchMsg, setMatchMsg] = useState({ type: '', text: '' });

  // 3. Edit Match / Score Form (Modal or inline)
  const [editingMatch, setEditingMatch] = useState<any | null>(null);
  const [editScoreA, setEditScoreA] = useState(0);
  const [editScoreB, setEditScoreB] = useState(0);
  const [editStatus, setEditStatus] = useState<'Upcoming' | 'Live' | 'Completed'>('Upcoming');
  const [editMsg, setEditMsg] = useState({ type: '', text: '' });

  // 4. Game Detail breakdown form (linked inside match editor)
  const [gameNum, setGameNum] = useState(1);
  const [mvpHero, setMvpHero] = useState(MLBB_HEROES[0]);
  const [bansA, setBansA] = useState<string[]>(['', '', '']);
  const [bansB, setBansB] = useState<string[]>(['', '', '']);
  const [gameMsg, setGameMsg] = useState({ type: '', text: '' });

  // 5. Create News Form
  const [artTitle, setArtTitle] = useState('');
  const [artSlug, setArtSlug] = useState('');
  const [artCategory, setArtCategory] = useState<'News' | 'Patch Update' | 'Guide'>('News');
  const [artFeaturedImage, setArtFeaturedImage] = useState('');
  const [artContent, setArtContent] = useState('');
  const [artMsg, setArtMsg] = useState({ type: '', text: '' });

  // Initial authentication check
  useEffect(() => {
    const checkAuth = async () => {
      const activeSession = await getSession();
      setSession(activeSession);
      setAuthLoading(false);
      if (activeSession) {
        loadDashboardData();
      }
    };
    checkAuth();
  }, []);

  // Fetch all DB data
  const loadDashboardData = async () => {
    setIsLoadingData(true);
    try {
      const [tList, mList, aList] = await Promise.all([
        fetchTeams(),
        fetchMatches(),
        fetchArticles()
      ]);
      setTeams(tList);
      setMatches(mList);
      setArticles(aList);
    } catch (e) {
      console.error("Failed to load admin data", e);
    } finally {
      setIsLoadingData(false);
    }
  };

  // Auto-fill slug from news title
  useEffect(() => {
    if (artTitle) {
      const generated = artTitle
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      setArtSlug(generated);
    }
  }, [artTitle]);

  // Authenticate user
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    try {
      const user = await loginWithCredentials(loginUsername, loginPassword);
      if (user) {
        setSession(user);
        loadDashboardData();
      } else {
        setLoginError('Invalid credentials! Hint: Use admin / admin');
      }
    } catch (err) {
      setLoginError('Authentication error. Check server log.');
    }
  };

  const handleLogout = async () => {
    await logout();
    setSession(null);
  };

  // Submit handlers
  // 1. Create Team
  const handleCreateTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    setTeamMsg({ type: '', text: '' });
    if (!teamName) return;
    try {
      await createTeamAction(teamName, teamLogoUrl, teamRegion);
      setTeamMsg({ type: 'success', text: 'Team created successfully!' });
      setTeamName('');
      setTeamLogoUrl('');
      loadDashboardData();
    } catch (err: any) {
      setTeamMsg({ type: 'error', text: err.message || 'Error creating team' });
    }
  };

  // 2. Create Match
  const handleCreateMatch = async (e: React.FormEvent) => {
    e.preventDefault();
    setMatchMsg({ type: '', text: '' });
    if (!matchTeamA || !matchTeamB || !matchDate) {
      setMatchMsg({ type: 'error', text: 'Please fill in teams and dates.' });
      return;
    }
    if (matchTeamA === matchTeamB) {
      setMatchMsg({ type: 'error', text: 'A team cannot play against itself.' });
      return;
    }
    try {
      await createMatchAction({
        team_a_id: matchTeamA,
        team_b_id: matchTeamB,
        status: matchStatus,
        tournament_name: matchTournament,
        match_date: new Date(matchDate).toISOString(),
        live_stream_url: matchStream || undefined
      });
      setMatchMsg({ type: 'success', text: 'Match scheduled successfully!' });
      setMatchStream('');
      loadDashboardData();
    } catch (err: any) {
      setMatchMsg({ type: 'error', text: err.message || 'Error creating match' });
    }
  };

  // 3. Open Edit Match Modal
  const openEditMatch = (match: any) => {
    setEditingMatch(match);
    setEditScoreA(match.team_a_score);
    setEditScoreB(match.team_b_score);
    setEditStatus(match.status);
    setEditMsg({ type: '', text: '' });
    setGameMsg({ type: '', text: '' });
    setGameNum((match.game_details?.length || 0) + 1);
    setBansA(['', '', '']);
    setBansB(['', '', '']);
  };

  // 4. Update scores and match status
  const handleUpdateMatchScore = async (e: React.FormEvent) => {
    e.preventDefault();
    setEditMsg({ type: '', text: '' });
    if (!editingMatch) return;
    try {
      await updateMatchScoreAction(editingMatch.id, editScoreA, editScoreB, editStatus);
      setEditMsg({ type: 'success', text: 'Score updated successfully!' });
      
      // Update editing match reference in place
      setEditingMatch({
        ...editingMatch,
        team_a_score: editScoreA,
        team_b_score: editScoreB,
        status: editStatus
      });
      loadDashboardData();
    } catch (err: any) {
      setEditMsg({ type: 'error', text: err.message || 'Error updating scores' });
    }
  };

  // 5. Submit single game breakdown stats (bans, MVP)
  const handleAddGameStats = async (e: React.FormEvent) => {
    e.preventDefault();
    setGameMsg({ type: '', text: '' });
    if (!editingMatch) return;
    
    // Clean ban arrays
    const cleanBansA = bansA.filter(b => b !== '');
    const cleanBansB = bansB.filter(b => b !== '');

    try {
      const savedDetail = await upsertGameDetailAction({
        match_id: editingMatch.id,
        game_number: gameNum,
        mvp_hero: mvpHero,
        team_a_bans: cleanBansA,
        team_b_bans: cleanBansB
      });
      
      setGameMsg({ type: 'success', text: `Game ${gameNum} stats saved successfully!` });
      
      // Re-trigger fetch to sync lists
      const updatedMatch = await fetchMatches().then(list => list.find(m => m.id === editingMatch.id));
      if (updatedMatch) {
        setEditingMatch(updatedMatch);
      }
      
      // Increment default game number for next insertion
      setGameNum(prev => prev + 1);
      setBansA(['', '', '']);
      setBansB(['', '', '']);
    } catch (err: any) {
      setGameMsg({ type: 'error', text: err.message || 'Error saving game details' });
    }
  };

  // 6. Publish News Article
  const handlePublishNews = async (e: React.FormEvent) => {
    e.preventDefault();
    setArtMsg({ type: '', text: '' });
    if (!artTitle || !artSlug || !artContent) {
      setArtMsg({ type: 'error', text: 'Please enter a title, slug, and content.' });
      return;
    }
    if (!session) return;

    try {
      await createArticleAction({
        title: artTitle,
        slug: artSlug,
        content: artContent,
        category: artCategory,
        featured_image_url: artFeaturedImage || undefined as any,
        author_id: session.id
      });
      setArtMsg({ type: 'success', text: 'Article published successfully!' });
      setArtTitle('');
      setArtSlug('');
      setArtContent('');
      setArtFeaturedImage('');
      loadDashboardData();
    } catch (err: any) {
      setArtMsg({ type: 'error', text: err.message || 'Error publishing article' });
    }
  };

  if (authLoading) {
    return (
      <div className="flex-grow flex items-center justify-center min-h-screen bg-obsidian">
        <div className="text-center text-silver/60 animate-pulse font-extrabold uppercase tracking-widest text-sm">
          Securing dashboard gateway...
        </div>
      </div>
    );
  }

  // PORTAL LOGIN VIEW
  if (!session) {
    return (
      <div className="flex-grow flex items-center justify-center min-h-screen bg-obsidian py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8 glass-panel p-8 rounded-2xl border border-metallic/80 shadow-2xl relative">
          <div className="absolute -top-6 -right-6 w-32 h-32 bg-neon-cyan/5 rounded-full blur-3xl"></div>
          <div className="text-center">
            <span className="inline-flex items-center justify-center p-3.5 bg-neon-cyan/10 rounded-full border border-neon-cyan/20 mb-4">
              <LogIn className="w-8 h-8 text-neon-cyan text-glow-cyan" />
            </span>
            <h2 className="text-2xl font-black text-white uppercase tracking-widest">
              Publisher Portal
            </h2>
            <p className="mt-1 text-xs text-silver/60">
              Admin & editor authorization gate
            </p>
          </div>

          <form className="mt-8 space-y-5" onSubmit={handleLoginSubmit}>
            {loginError && (
              <div className="p-3 text-xs bg-red-950/40 border border-red-900/40 text-red-400 rounded-lg font-bold">
                {loginError}
              </div>
            )}
            
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-silver/65 mb-1.5">Username / Email</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. admin"
                  value={loginUsername}
                  onChange={(e) => setLoginUsername(e.target.value)}
                  className="block w-full px-3.5 py-2.5 bg-obsidian border border-metallic/80 hover:border-silver/20 focus:border-neon-cyan focus:outline-none rounded-lg text-white text-sm placeholder-silver/30 font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-silver/65 mb-1.5">Password</label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="block w-full px-3.5 py-2.5 bg-obsidian border border-metallic/80 hover:border-silver/20 focus:border-neon-cyan focus:outline-none rounded-lg text-white text-sm placeholder-silver/30 font-semibold"
                />
              </div>
            </div>

            <button type="submit" className="w-full btn-cyan py-3 text-sm flex items-center justify-center gap-2">
              <ShieldCheck className="w-4 h-4" />
              <span>Authorize Login</span>
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-metallic/40 text-center text-[10px] text-silver/40 leading-relaxed font-semibold">
            Default credentials for mockup mode: <br />
            Admin: <strong className="text-white">admin</strong> / <strong className="text-white">admin</strong> • Editor: <strong className="text-white">editor</strong> / <strong className="text-white">editor</strong>
          </div>
        </div>
      </div>
    );
  }

  // MAIN AUTHENTICATED ADMIN DASHBOARD VIEW
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      
      {/* Header Info Banner */}
      <div className="glass-panel p-5 rounded-2xl border border-metallic flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div className="flex items-center space-x-3.5">
          <span className="p-2.5 bg-mythic-gold/15 text-mythic-gold rounded-full border border-mythic-gold/20 shrink-0">
            <ShieldCheck className="w-6 h-6 text-glow-gold" />
          </span>
          <div>
            <h1 className="text-lg font-black uppercase text-white tracking-widest leading-none flex items-center gap-1.5">
              <span>Admin Dashboard</span>
              <span className="text-[10px] bg-mythic-gold/20 text-mythic-gold border border-mythic-gold/40 px-2 py-0.5 rounded uppercase font-bold text-glow-gold">
                {session.role}
              </span>
            </h1>
            <p className="text-[11px] text-silver/65 mt-1">
              Currently logged in as <strong className="text-white">{session.username}</strong>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <button
            onClick={loadDashboardData}
            disabled={isLoadingData}
            className="px-3.5 py-2.5 text-xs font-bold bg-metallic/45 border border-metallic hover:bg-metallic/80 text-silver hover:text-white rounded-lg flex items-center gap-1.5 transition-colors disabled:opacity-50 w-1/2 sm:w-auto justify-center"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoadingData ? 'animate-spin' : ''}`} />
            <span>Reload DB</span>
          </button>
          
          <button
            onClick={handleLogout}
            className="px-3.5 py-2.5 text-xs font-bold border border-red-900/60 bg-red-950/20 text-red-400 hover:bg-red-950/50 rounded-lg flex items-center gap-1.5 transition-colors w-1/2 sm:w-auto justify-center"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Tabs list */}
      <div className="flex space-x-2 border-b border-metallic/65 mb-8">
        <button
          onClick={() => setActiveTab('matches')}
          className={`flex items-center space-x-2 px-5 py-3 font-extrabold text-xs uppercase tracking-wider border-b-2 -mb-0.5 transition-all ${
            activeTab === 'matches'
              ? 'text-neon-cyan border-neon-cyan'
              : 'text-silver border-transparent hover:text-white'
          }`}
        >
          <Trophy className="w-4 h-4" />
          <span>Match Manager</span>
        </button>

        <button
          onClick={() => setActiveTab('news')}
          className={`flex items-center space-x-2 px-5 py-3 font-extrabold text-xs uppercase tracking-wider border-b-2 -mb-0.5 transition-all ${
            activeTab === 'news'
              ? 'text-neon-cyan border-neon-cyan'
              : 'text-silver border-transparent hover:text-white'
          }`}
        >
          <Newspaper className="w-4 h-4" />
          <span>News Publisher</span>
        </button>

        <button
          onClick={() => setActiveTab('teams')}
          className={`flex items-center space-x-2 px-5 py-3 font-extrabold text-xs uppercase tracking-wider border-b-2 -mb-0.5 transition-all ${
            activeTab === 'teams'
              ? 'text-neon-cyan border-neon-cyan'
              : 'text-silver border-transparent hover:text-white'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Team Creator</span>
        </button>
      </div>

      {/* TABS WORKSPACES */}

      {/* 1. MATCH MANAGER TAB */}
      {activeTab === 'matches' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Create Match Column */}
          <div className="lg:col-span-1 glass-panel p-5 rounded-2xl border border-metallic h-fit">
            <h3 className="text-sm font-black uppercase text-white tracking-wider flex items-center gap-1.5 mb-4 pb-2.5 border-b border-metallic/40">
              <Plus className="w-4.5 h-4.5 text-neon-cyan" />
              <span>Schedule New Match</span>
            </h3>

            <form onSubmit={handleCreateMatch} className="space-y-4">
              {matchMsg.text && (
                <div className={`p-3 text-xs rounded-lg font-bold ${
                  matchMsg.type === 'success' 
                    ? 'bg-emerald-950/40 border border-emerald-900/40 text-emerald-400' 
                    : 'bg-red-950/40 border border-red-900/40 text-red-400'
                }`}>
                  {matchMsg.text}
                </div>
              )}

              {/* Team A */}
              <div>
                <label className="block text-[10px] font-black uppercase text-silver/65 mb-1">Blue Side Team</label>
                <select
                  required
                  value={matchTeamA}
                  onChange={(e) => setMatchTeamA(e.target.value)}
                  className="block w-full px-3 py-2 bg-obsidian border border-metallic/80 text-white text-xs rounded-lg font-semibold focus:border-neon-cyan focus:outline-none"
                >
                  <option value="">Select Team...</option>
                  {teams.map((t) => (
                    <option key={t.id} value={t.id}>{t.name} ({t.region})</option>
                  ))}
                </select>
              </div>

              {/* Team B */}
              <div>
                <label className="block text-[10px] font-black uppercase text-silver/65 mb-1">Red Side Team</label>
                <select
                  required
                  value={matchTeamB}
                  onChange={(e) => setMatchTeamB(e.target.value)}
                  className="block w-full px-3 py-2 bg-obsidian border border-metallic/80 text-white text-xs rounded-lg font-semibold focus:border-neon-cyan focus:outline-none"
                >
                  <option value="">Select Team...</option>
                  {teams.map((t) => (
                    <option key={t.id} value={t.id}>{t.name} ({t.region})</option>
                  ))}
                </select>
              </div>

              {/* Tournament */}
              <div>
                <label className="block text-[10px] font-black uppercase text-silver/65 mb-1">Tournament League</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. MPL Malaysia S13"
                  value={matchTournament}
                  onChange={(e) => setMatchTournament(e.target.value)}
                  className="block w-full px-3 py-2 bg-obsidian border border-metallic/80 text-white text-xs rounded-lg font-semibold focus:border-neon-cyan focus:outline-none"
                />
              </div>

              {/* Match Date */}
              <div>
                <label className="block text-[10px] font-black uppercase text-silver/65 mb-1">Match Date & Time</label>
                <input
                  type="datetime-local"
                  required
                  value={matchDate}
                  onChange={(e) => setMatchDate(e.target.value)}
                  className="block w-full px-3 py-2 bg-obsidian border border-metallic/80 text-white text-xs rounded-lg font-semibold focus:border-neon-cyan focus:outline-none"
                />
              </div>

              {/* Stream link */}
              <div>
                <label className="block text-[10px] font-black uppercase text-silver/65 mb-1">Live Stream URL (Optional)</label>
                <input
                  type="url"
                  placeholder="https://..."
                  value={matchStream}
                  onChange={(e) => setMatchStream(e.target.value)}
                  className="block w-full px-3 py-2 bg-obsidian border border-metallic/80 text-white text-xs rounded-lg font-semibold focus:border-neon-cyan focus:outline-none"
                />
              </div>

              {/* Match status */}
              <div>
                <label className="block text-[10px] font-black uppercase text-silver/65 mb-1">Initial Status</label>
                <select
                  value={matchStatus}
                  onChange={(e) => setMatchStatus(e.target.value as any)}
                  className="block w-full px-3 py-2 bg-obsidian border border-metallic/80 text-white text-xs rounded-lg font-semibold focus:border-neon-cyan focus:outline-none"
                >
                  <option value="Upcoming">Upcoming</option>
                  <option value="Live">Live</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>

              <button type="submit" className="w-full btn-cyan py-2.5 text-xs flex items-center justify-center gap-1.5">
                <Plus className="w-3.5 h-3.5 text-obsidian" />
                <span>Publish Schedule</span>
              </button>
            </form>
          </div>

          {/* List Matches Column */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-metallic/40">
              <h3 className="text-sm font-black uppercase text-white tracking-wider flex items-center gap-1.5">
                <Layers className="w-4.5 h-4.5 text-mythic-gold" />
                <span>Matches Registry ({matches.length})</span>
              </h3>
              <span className="text-[10px] text-silver/50">Edit scores or record bans</span>
            </div>

            {matches.length === 0 ? (
              <div className="glass-panel p-8 rounded-xl border border-metallic text-center text-silver/50 text-xs">
                No matches registered. Schedule one first!
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3.5">
                {matches.map((m) => (
                  <div
                    key={m.id}
                    className="glass-panel p-4 rounded-xl border border-metallic/80 hover:border-silver/10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 transition-colors"
                  >
                    <div>
                      <div className="flex items-center gap-2 text-[10px] text-silver/50 font-bold mb-1">
                        <span>{m.tournament_name}</span>
                        <span className="text-silver/60 border-l border-metallic/60 pl-2">
                          {new Date(m.match_date).toLocaleString()}
                        </span>
                      </div>
                      
                      {/* Match names and current scores */}
                      <div className="flex items-center gap-3 text-sm font-extrabold text-white py-1">
                        <span className="text-neon-cyan">{m.team_a?.name || 'Blue Team'}</span>
                        <span className="bg-obsidian px-2.5 py-0.5 rounded border border-metallic font-black text-xs text-white leading-none">
                          {m.team_a_score} - {m.team_b_score}
                        </span>
                        <span className="text-neon-cyan">{m.team_b?.name || 'Red Team'}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 w-full md:w-auto justify-between">
                      <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider ${
                        m.status === 'Live'
                          ? 'bg-red-600/20 text-red-500 border border-red-800/40 animate-pulse'
                          : m.status === 'Completed'
                          ? 'bg-metallic/50 text-silver/60'
                          : 'bg-mythic-gold/25 text-mythic-gold border border-mythic-gold/45'
                      }`}>
                        {m.status}
                      </span>

                      <button
                        onClick={() => openEditMatch(m)}
                        className="px-3 py-1.5 text-xs font-bold bg-metallic/60 hover:bg-metallic text-white rounded-lg flex items-center gap-1 transition-colors border border-metallic"
                      >
                        <Edit3 className="w-3.5 h-3.5 text-mythic-gold" />
                        <span>Update Scores & Stats</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 2. NEWS PUBLISHER TAB */}
      {activeTab === 'news' && (
        <div className="glass-panel p-6 rounded-2xl border border-metallic">
          <h3 className="text-sm font-black uppercase text-white tracking-wider flex items-center gap-1.5 mb-6 pb-3 border-b border-metallic/40">
            <Plus className="w-4.5 h-4.5 text-neon-cyan" />
            <span>Publish News Article / Patch Update</span>
          </h3>

          <form onSubmit={handlePublishNews} className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Input Controls */}
            <div className="space-y-4">
              {artMsg.text && (
                <div className={`p-3 text-xs rounded-lg font-bold ${
                  artMsg.type === 'success' 
                    ? 'bg-emerald-950/40 border border-emerald-900/40 text-emerald-400' 
                    : 'bg-red-950/40 border border-red-900/40 text-red-400'
                }`}>
                  {artMsg.text}
                </div>
              )}

              {/* Title */}
              <div>
                <label className="block text-[10px] font-black uppercase text-silver/65 mb-1.5">Article Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Patch 1.8.92 Notes: Assassin Meta Rebalance"
                  value={artTitle}
                  onChange={(e) => setArtTitle(e.target.value)}
                  className="block w-full px-3.5 py-2.5 bg-obsidian border border-metallic/80 text-white text-xs rounded-lg font-semibold focus:border-neon-cyan focus:outline-none"
                />
              </div>

              {/* Slug */}
              <div>
                <label className="block text-[10px] font-black uppercase text-silver/65 mb-1.5">URL Slug (Auto-generated)</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. patch-1-8-92-assassin-meta"
                  value={artSlug}
                  onChange={(e) => setArtSlug(e.target.value)}
                  className="block w-full px-3.5 py-2.5 bg-obsidian border border-metallic/80 text-silver text-xs rounded-lg font-semibold focus:border-neon-cyan focus:outline-none"
                />
              </div>

              {/* Category */}
              <div>
                <label className="block text-[10px] font-black uppercase text-silver/65 mb-1.5">Publication Category</label>
                <select
                  value={artCategory}
                  onChange={(e) => setArtCategory(e.target.value as any)}
                  className="block w-full px-3.5 py-2 bg-obsidian border border-metallic/80 text-white text-xs rounded-lg font-semibold focus:border-neon-cyan focus:outline-none"
                >
                  <option value="News">News</option>
                  <option value="Patch Update">Patch Update</option>
                  <option value="Guide">Guide</option>
                </select>
              </div>

              {/* Featured Image */}
              <div>
                <label className="block text-[10px] font-black uppercase text-silver/65 mb-1.5">Featured Image URL</label>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/..."
                  value={artFeaturedImage}
                  onChange={(e) => setArtFeaturedImage(e.target.value)}
                  className="block w-full px-3.5 py-2.5 bg-obsidian border border-metallic/80 text-white text-xs rounded-lg font-semibold focus:border-neon-cyan focus:outline-none"
                />
              </div>

              <button type="submit" className="w-full btn-cyan py-3 text-xs flex items-center justify-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-obsidian" />
                <span>Publish Article</span>
              </button>
            </div>

            {/* Content text area (Markdown body) */}
            <div className="flex flex-col h-full space-y-2">
              <label className="block text-[10px] font-black uppercase text-silver/65 mb-0.5">Article Body (Supports Markdown)</label>
              <textarea
                required
                rows={12}
                placeholder="## Subheading&#10;Write content here. Supports bold **text**, `code`, lists, etc."
                value={artContent}
                onChange={(e) => setArtContent(e.target.value)}
                className="flex-grow w-full px-3.5 py-2.5 bg-obsidian border border-metallic/80 text-white text-xs rounded-lg font-semibold focus:border-neon-cyan focus:outline-none font-mono"
              ></textarea>
            </div>
          </form>
        </div>
      )}

      {/* 3. TEAM CREATOR TAB */}
      {activeTab === 'teams' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Create Team Form */}
          <div className="lg:col-span-1 glass-panel p-5 rounded-2xl border border-metallic h-fit">
            <h3 className="text-sm font-black uppercase text-white tracking-wider flex items-center gap-1.5 mb-4 pb-2.5 border-b border-metallic/40">
              <Plus className="w-4.5 h-4.5 text-neon-cyan" />
              <span>Create New Team</span>
            </h3>

            <form onSubmit={handleCreateTeam} className="space-y-4">
              {teamMsg.text && (
                <div className={`p-3 text-xs rounded-lg font-bold ${
                  teamMsg.type === 'success' 
                    ? 'bg-emerald-950/40 border border-emerald-900/40 text-emerald-400' 
                    : 'bg-red-950/40 border border-red-900/40 text-red-400'
                }`}>
                  {teamMsg.text}
                </div>
              )}

              {/* Name */}
              <div>
                <label className="block text-[10px] font-black uppercase text-silver/65 mb-1">Team Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Selangor Red Giants"
                  value={teamName}
                  onChange={(e) => setTeamName(e.target.value)}
                  className="block w-full px-3 py-2 bg-obsidian border border-metallic/80 text-white text-xs rounded-lg font-semibold focus:border-neon-cyan focus:outline-none"
                />
              </div>

              {/* Region */}
              <div>
                <label className="block text-[10px] font-black uppercase text-silver/65 mb-1">Region League</label>
                <select
                  value={teamRegion}
                  onChange={(e) => setTeamRegion(e.target.value)}
                  className="block w-full px-3 py-2 bg-obsidian border border-metallic/80 text-white text-xs rounded-lg font-semibold focus:border-neon-cyan focus:outline-none"
                >
                  <option value="MPL MY">MPL Malaysia (MY)</option>
                  <option value="MPL ID">MPL Indonesia (ID)</option>
                  <option value="MPL PH">MPL Philippines (PH)</option>
                  <option value="M-Series">M-Series (International)</option>
                </select>
              </div>

              {/* Logo */}
              <div>
                <label className="block text-[10px] font-black uppercase text-silver/65 mb-1">Logo URL (Optional)</label>
                <input
                  type="url"
                  placeholder="https://..."
                  value={teamLogoUrl}
                  onChange={(e) => setTeamLogoUrl(e.target.value)}
                  className="block w-full px-3 py-2 bg-obsidian border border-metallic/80 text-white text-xs rounded-lg font-semibold focus:border-neon-cyan focus:outline-none"
                />
              </div>

              <button type="submit" className="w-full btn-cyan py-2.5 text-xs flex items-center justify-center gap-1.5">
                <Plus className="w-3.5 h-3.5 text-obsidian" />
                <span>Create Team</span>
              </button>
            </form>
          </div>

          {/* List Teams Column */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-sm font-black uppercase text-white tracking-wider flex items-center gap-1.5 pb-2 border-b border-metallic/40">
              <Users className="w-4.5 h-4.5 text-mythic-gold" />
              <span>Registered Teams Registry ({teams.length})</span>
            </h3>

            {teams.length === 0 ? (
              <div className="glass-panel p-8 rounded-xl border border-metallic text-center text-silver/50 text-xs">
                No teams registered.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {teams.map((t) => (
                  <div
                    key={t.id}
                    className="glass-panel p-4 rounded-xl border border-metallic/80 hover:border-silver/10 flex items-center justify-between gap-4 transition-all"
                  >
                    <div className="flex items-center space-x-3.5">
                      <div className="w-10 h-10 bg-metallic/40 rounded-full flex items-center justify-center p-1.5 border border-metallic shrink-0">
                        <img src={t.logo_url} alt="" className="w-full h-full object-contain" />
                      </div>
                      <div className="truncate">
                        <p className="text-xs font-black text-white truncate">{t.name}</p>
                        <p className="text-[9px] text-mythic-gold font-bold uppercase">{t.region}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* UPDATE SCORES & GAME DETAILS MODAL */}
      {editingMatch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm overflow-y-auto">
          <div className="relative w-full max-w-2xl bg-panel rounded-2xl overflow-hidden border border-metallic shadow-2xl flex flex-col my-8 max-h-[90vh]">
            
            {/* Modal Header */}
            <div className="p-5 border-b border-metallic bg-panel-dark flex items-center justify-between shrink-0">
              <div>
                <span className="text-[10px] text-mythic-gold font-bold uppercase tracking-wider">
                  Update Scores & Game Stats
                </span>
                <h2 className="text-base font-black text-white uppercase mt-0.5">
                  {editingMatch.team_a?.name} vs {editingMatch.team_b?.name}
                </h2>
              </div>
              <button
                onClick={() => setEditingMatch(null)}
                className="p-1.5 text-silver hover:text-white bg-metallic/40 rounded-lg border border-metallic"
              >
                Close
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto flex-grow space-y-8">
              
              {/* SECTION A: UPDATE MATCH SCORE AND STATUS */}
              <form onSubmit={handleUpdateMatchScore} className="space-y-4 pb-6 border-b border-metallic/40">
                <h4 className="text-xs font-black uppercase text-white tracking-widest flex items-center gap-1">
                  <RefreshCw className="w-3.5 h-3.5 text-neon-cyan" />
                  <span>1. Update Match Status & Scores</span>
                </h4>

                {editMsg.text && (
                  <div className={`p-2.5 text-xs rounded-lg font-bold ${
                    editMsg.type === 'success' 
                      ? 'bg-emerald-950/40 border border-emerald-900/40 text-emerald-400' 
                      : 'bg-red-950/40 border border-red-900/40 text-red-400'
                  }`}>
                    {editMsg.text}
                  </div>
                )}

                <div className="grid grid-cols-3 gap-4 items-end">
                  {/* Team A Score */}
                  <div>
                    <label className="block text-[9px] font-black uppercase text-silver/65 mb-1.5">
                      {editingMatch.team_a?.name.split(' ')[0]} Score
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={editScoreA}
                      onChange={(e) => setEditScoreA(parseInt(e.target.value) || 0)}
                      className="block w-full px-3 py-1.5 bg-obsidian border border-metallic/80 text-white text-xs font-bold text-center rounded-lg focus:border-neon-cyan focus:outline-none"
                    />
                  </div>

                  {/* VS Indicator */}
                  <div className="text-center pb-2 text-xs font-bold text-silver/40">
                    VS
                  </div>

                  {/* Team B Score */}
                  <div>
                    <label className="block text-[9px] font-black uppercase text-silver/65 mb-1.5">
                      {editingMatch.team_b?.name.split(' ')[0]} Score
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={editScoreB}
                      onChange={(e) => setEditScoreB(parseInt(e.target.value) || 0)}
                      className="block w-full px-3 py-1.5 bg-obsidian border border-metallic/80 text-white text-xs font-bold text-center rounded-lg focus:border-neon-cyan focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {/* Status */}
                  <div>
                    <label className="block text-[9px] font-black uppercase text-silver/65 mb-1.5">Match Status</label>
                    <select
                      value={editStatus}
                      onChange={(e) => setEditStatus(e.target.value as any)}
                      className="block w-full px-3 py-2 bg-obsidian border border-metallic/80 text-white text-xs rounded-lg font-semibold focus:border-neon-cyan focus:outline-none"
                    >
                      <option value="Upcoming">Upcoming</option>
                      <option value="Live">Live</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </div>

                  {/* Save scores button */}
                  <div className="flex items-end">
                    <button type="submit" className="w-full btn-cyan py-2.5 text-xs flex items-center justify-center gap-1.5">
                      <Save className="w-4 h-4 text-obsidian" />
                      <span>Save Score Updates</span>
                    </button>
                  </div>
                </div>
              </form>

              {/* SECTION B: GAME-BY-GAME BAN & MVP DETAILS */}
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h4 className="text-xs font-black uppercase text-white tracking-widest flex items-center gap-1">
                    <Layers className="w-3.5 h-3.5 text-mythic-gold" />
                    <span>2. Add Game Stats Breakdown</span>
                  </h4>
                  <span className="text-[9px] text-silver/50 italic">Required for completed status view</span>
                </div>

                {gameMsg.text && (
                  <div className={`p-2.5 text-xs rounded-lg font-bold ${
                    gameMsg.type === 'success' 
                      ? 'bg-emerald-950/40 border border-emerald-900/40 text-emerald-400' 
                      : 'bg-red-950/40 border border-red-900/40 text-red-400'
                  }`}>
                    {gameMsg.text}
                  </div>
                )}

                {/* Display currently saved games */}
                {editingMatch.game_details && editingMatch.game_details.length > 0 && (
                  <div className="bg-obsidian/40 p-3 rounded-lg border border-metallic/60 space-y-2">
                    <p className="text-[9px] font-black text-silver/50 uppercase mb-1.5">Saved Games Stats:</p>
                    <div className="flex flex-wrap gap-2">
                      {editingMatch.game_details.map((gd: any) => (
                        <div key={gd.id} className="text-[10px] bg-metallic/60 border border-metallic/80 px-2.5 py-1 rounded text-white font-semibold">
                          Game {gd.game_number} MVP: <strong className="text-mythic-gold font-bold">{gd.mvp_hero}</strong>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <form onSubmit={handleAddGameStats} className="space-y-4 bg-obsidian/50 p-4 rounded-xl border border-metallic/80">
                  <div className="grid grid-cols-2 gap-4">
                    {/* Game Number */}
                    <div>
                      <label className="block text-[9px] font-black uppercase text-silver/65 mb-1">Game Number</label>
                      <input
                        type="number"
                        min={1}
                        required
                        value={gameNum}
                        onChange={(e) => setGameNum(parseInt(e.target.value) || 1)}
                        className="block w-full px-3 py-1.5 bg-obsidian border border-metallic/80 text-white text-xs font-bold rounded-lg focus:border-neon-cyan focus:outline-none"
                      />
                    </div>

                    {/* MVP Hero */}
                    <div>
                      <label className="block text-[9px] font-black uppercase text-silver/65 mb-1">Game MVP Hero</label>
                      <select
                        value={mvpHero}
                        onChange={(e) => setMvpHero(e.target.value)}
                        className="block w-full px-3 py-1.5 bg-obsidian border border-metallic/80 text-white text-xs rounded-lg font-semibold focus:border-neon-cyan focus:outline-none"
                      >
                        {MLBB_HEROES.map((hero) => (
                          <option key={hero} value={hero}>{hero}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Bans Inputs grid */}
                  <div className="grid grid-cols-2 gap-4">
                    {/* Blue Side Team Bans (3 heroes) */}
                    <div className="space-y-2">
                      <label className="block text-[9px] font-black uppercase text-silver/65">
                        {editingMatch.team_a?.name.split(' ')[0]} Bans (3)
                      </label>
                      {[0, 1, 2].map((idx) => (
                        <select
                          key={idx}
                          value={bansA[idx]}
                          onChange={(e) => {
                            const newBans = [...bansA];
                            newBans[idx] = e.target.value;
                            setBansA(newBans);
                          }}
                          className="block w-full px-2.5 py-1 bg-obsidian border border-metallic/70 text-white text-[11px] rounded font-medium focus:border-neon-cyan focus:outline-none"
                        >
                          <option value="">No Ban</option>
                          {MLBB_HEROES.map((hero) => (
                            <option key={hero} value={hero}>{hero}</option>
                          ))}
                        </select>
                      ))}
                    </div>

                    {/* Red Side Team Bans (3 heroes) */}
                    <div className="space-y-2">
                      <label className="block text-[9px] font-black uppercase text-silver/65">
                        {editingMatch.team_b?.name.split(' ')[0]} Bans (3)
                      </label>
                      {[0, 1, 2].map((idx) => (
                        <select
                          key={idx}
                          value={bansB[idx]}
                          onChange={(e) => {
                            const newBans = [...bansB];
                            newBans[idx] = e.target.value;
                            setBansB(newBans);
                          }}
                          className="block w-full px-2.5 py-1 bg-obsidian border border-metallic/70 text-white text-[11px] rounded font-medium focus:border-neon-cyan focus:outline-none"
                        >
                          <option value="">No Ban</option>
                          {MLBB_HEROES.map((hero) => (
                            <option key={hero} value={hero}>{hero}</option>
                          ))}
                        </select>
                      ))}
                    </div>
                  </div>

                  <button type="submit" className="w-full btn-gold py-2 text-xs flex items-center justify-center gap-1.5">
                    <Save className="w-4 h-4 text-obsidian" />
                    <span>Save Game Breakdown</span>
                  </button>
                </form>
              </div>

            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-panel-dark border-t border-metallic/50 flex justify-end shrink-0">
              <button
                onClick={() => setEditingMatch(null)}
                className="px-5 py-2 text-xs font-bold bg-metallic hover:bg-metallic/80 text-white rounded-lg transition-colors border border-metallic"
              >
                Finish Updating
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
