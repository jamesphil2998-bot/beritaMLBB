import { mockDb, NewsArticle, Match, Team, GameDetail, Profile } from './mockDb';
import { createClient } from '@supabase/supabase-js';

// Define DB Types
export type DbType = 'supabase' | 'mysql' | 'mock';

export const getDbType = (): DbType => {
  const envType = process.env.DB_TYPE || process.env.NEXT_PUBLIC_DB_TYPE;
  if (envType === 'supabase') return 'supabase';
  if (envType === 'mysql') return 'mysql';
  return 'mock';
};

// Supabase Client Setup (for server-side queries)
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
export const supabase = supabaseUrl && supabaseAnonKey ? createClient(supabaseUrl, supabaseAnonKey) : null;

// MySQL Pool Setup (lazy loaded to prevent bundler errors on client-side)
let mysqlPool: any = null;
const getMysqlPool = async () => {
  if (mysqlPool) return mysqlPool;
  
  // Dynamic import of mysql2 to avoid loading it on client-side bundle
  const mysql = await import('mysql2/promise');
  mysqlPool = mysql.createPool({
    host: process.env.MYSQL_HOST || '127.0.0.1',
    user: process.env.MYSQL_USER || 'root',
    password: process.env.MYSQL_PASSWORD || '',
    database: process.env.MYSQL_DATABASE || 'mlbb_news_esports',
    port: parseInt(process.env.MYSQL_PORT || '3306'),
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
  });
  return mysqlPool;
};

// Database functions

// 1. Teams
export async function getTeams(): Promise<Team[]> {
  const type = getDbType();
  if (type === 'supabase' && supabase) {
    const { data, error } = await supabase.from('teams').select('*');
    if (error) throw error;
    return data || [];
  }
  if (type === 'mysql') {
    try {
      const pool = await getMysqlPool();
      const [rows] = await pool.query('SELECT * FROM teams');
      return rows as Team[];
    } catch (e) {
      console.warn("MySQL fail, falling back to mock teams", e);
    }
  }
  return mockDb.getTeams();
}

export async function createTeam(name: string, logoUrl: string, region: string): Promise<Team> {
  const type = getDbType();
  if (type === 'supabase' && supabase) {
    const { data, error } = await supabase
      .from('teams')
      .insert([{ name, logo_url: logoUrl, region }])
      .select()
      .single();
    if (error) throw error;
    return data;
  }
  if (type === 'mysql') {
    const pool = await getMysqlPool();
    const id = 'team-uuid-' + Math.random().toString(36).substr(2, 9);
    await pool.query(
      'INSERT INTO teams (id, name, logo_url, region) VALUES (?, ?, ?, ?)',
      [id, name, logoUrl, region]
    );
    return { id, name, logo_url: logoUrl, region };
  }
  return mockDb.createTeam(name, logoUrl, region);
}

// 2. News Articles
export async function getArticles(category?: string, search?: string): Promise<NewsArticle[]> {
  const type = getDbType();
  if (type === 'supabase' && supabase) {
    let query = supabase.from('news_articles').select('*');
    if (category) {
      query = query.eq('category', category);
    }
    if (search) {
      query = query.ilike('title', `%${search}%`);
    }
    const { data, error } = await query.order('created_at', { ascending: false });
    if (error) throw error;
    return data || [];
  }
  if (type === 'mysql') {
    try {
      const pool = await getMysqlPool();
      let sql = 'SELECT * FROM news_articles';
      const params: any[] = [];
      const conditions: string[] = [];
      
      if (category) {
        conditions.push('category = ?');
        params.push(category);
      }
      if (search) {
        conditions.push('title LIKE ?');
        params.push(`%${search}%`);
      }
      if (conditions.length > 0) {
        sql += ' WHERE ' + conditions.join(' AND ');
      }
      sql += ' ORDER BY created_at DESC';
      const [rows] = await pool.query(sql, params);
      return rows as NewsArticle[];
    } catch (e) {
      console.warn("MySQL fail, falling back to mock news", e);
    }
  }
  return mockDb.getArticles(category, search);
}

export async function getArticleBySlug(slug: string): Promise<NewsArticle | null> {
  const type = getDbType();
  if (type === 'supabase' && supabase) {
    const { data, error } = await supabase
      .from('news_articles')
      .select('*')
      .eq('slug', slug)
      .maybeSingle();
    if (error) throw error;
    return data;
  }
  if (type === 'mysql') {
    try {
      const pool = await getMysqlPool();
      const [rows]: any = await pool.query('SELECT * FROM news_articles WHERE slug = ?', [slug]);
      return rows.length > 0 ? rows[0] : null;
    } catch (e) {
      console.warn("MySQL fail, falling back to mock news slug", e);
    }
  }
  return mockDb.getArticleBySlug(slug) || null;
}

export async function createArticle(article: Omit<NewsArticle, 'id' | 'created_at'>): Promise<NewsArticle> {
  const type = getDbType();
  if (type === 'supabase' && supabase) {
    const { data, error } = await supabase
      .from('news_articles')
      .insert([article])
      .select()
      .single();
    if (error) throw error;
    return data;
  }
  if (type === 'mysql') {
    const pool = await getMysqlPool();
    const id = 'art-uuid-' + Math.random().toString(36).substr(2, 9);
    const createdAt = new Date().toISOString().slice(0, 19).replace('T', ' ');
    await pool.query(
      'INSERT INTO news_articles (id, title, slug, content, category, featured_image_url, author_id) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [id, article.title, article.slug, article.content, article.category, article.featured_image_url, article.author_id]
    );
    return { ...article, id, created_at: createdAt };
  }
  return mockDb.createArticle(article);
}

// 3. Matches
export async function getMatches(status?: string, region?: string): Promise<any[]> {
  const type = getDbType();
  const teams = await getTeams();
  const teamMap = new Map(teams.map(t => [t.id, t]));

  if (type === 'supabase' && supabase) {
    let query = supabase.from('matches').select('*');
    if (status) {
      query = query.eq('status', status);
    }
    const { data, error } = await query;
    if (error) throw error;
    
    let matches = (data || []).map(m => ({
      ...m,
      team_a: teamMap.get(m.team_a_id) || null,
      team_b: teamMap.get(m.team_b_id) || null,
    }));

    if (region) {
      matches = matches.filter(m => m.team_a?.region === region || m.team_b?.region === region);
    }

    // Sort: Live, Upcoming, Completed
    return sortMatches(matches);
  }
  
  if (type === 'mysql') {
    try {
      const pool = await getMysqlPool();
      let sql = 'SELECT * FROM matches';
      const params: any[] = [];
      if (status) {
        sql += ' WHERE status = ?';
        params.push(status);
      }
      const [rows]: any = await pool.query(sql, params);
      let matches = rows.map((m: any) => ({
        ...m,
        team_a: teamMap.get(m.team_a_id) || null,
        team_b: teamMap.get(m.team_b_id) || null,
      }));

      if (region) {
        matches = matches.filter((m: any) => m.team_a?.region === region || m.team_b?.region === region);
      }

      return sortMatches(matches);
    } catch (e) {
      console.warn("MySQL fail, falling back to mock matches", e);
    }
  }

  // Fallback / Mock
  const mockMatches = mockDb.getMatches(status, region);
  return mockMatches.map(m => ({
    ...m,
    team_a: teamMap.get(m.team_a_id) || null,
    team_b: teamMap.get(m.team_b_id) || null,
  }));
}

function sortMatches(matches: any[]) {
  return matches.sort((a, b) => {
    const order = { Live: 1, Upcoming: 2, Completed: 3 };
    if (order[a.status as 'Live' | 'Upcoming' | 'Completed'] !== order[b.status as 'Live' | 'Upcoming' | 'Completed']) {
      return order[a.status as 'Live' | 'Upcoming' | 'Completed'] - order[b.status as 'Live' | 'Upcoming' | 'Completed'];
    }
    if (a.status === 'Upcoming') {
      return new Date(a.match_date).getTime() - new Date(b.match_date).getTime();
    }
    return new Date(b.match_date).getTime() - new Date(a.match_date).getTime();
  });
}

export async function getMatchById(id: string): Promise<any | null> {
  const type = getDbType();
  const teams = await getTeams();
  const teamMap = new Map(teams.map(t => [t.id, t]));

  if (type === 'supabase' && supabase) {
    const { data: match, error: mErr } = await supabase.from('matches').select('*').eq('id', id).maybeSingle();
    if (mErr) throw mErr;
    if (!match) return null;

    const { data: details, error: dErr } = await supabase.from('game_details').select('*').eq('match_id', id);
    if (dErr) throw dErr;

    return {
      ...match,
      team_a: teamMap.get(match.team_a_id) || null,
      team_b: teamMap.get(match.team_b_id) || null,
      game_details: details || []
    };
  }

  if (type === 'mysql') {
    try {
      const pool = await getMysqlPool();
      const [mRows]: any = await pool.query('SELECT * FROM matches WHERE id = ?', [id]);
      if (mRows.length === 0) return null;
      const match = mRows[0];

      const [dRows]: any = await pool.query('SELECT * FROM game_details WHERE match_id = ?', [id]);
      // Parse JSON columns in MySQL
      const details = dRows.map((gd: any) => ({
        ...gd,
        team_a_bans: typeof gd.team_a_bans === 'string' ? JSON.parse(gd.team_a_bans) : gd.team_a_bans || [],
        team_b_bans: typeof gd.team_b_bans === 'string' ? JSON.parse(gd.team_b_bans) : gd.team_b_bans || []
      }));

      return {
        ...match,
        team_a: teamMap.get(match.team_a_id) || null,
        team_b: teamMap.get(match.team_b_id) || null,
        game_details: details
      };
    } catch (e) {
      console.warn("MySQL fail, falling back to mock match detail", e);
    }
  }

  return mockDb.getMatchById(id);
}

export async function createMatch(match: Omit<Match, 'id' | 'created_at' | 'team_a_score' | 'team_b_score'>): Promise<Match> {
  const type = getDbType();
  if (type === 'supabase' && supabase) {
    const { data, error } = await supabase
      .from('matches')
      .insert([match])
      .select()
      .single();
    if (error) throw error;
    return data;
  }
  if (type === 'mysql') {
    const pool = await getMysqlPool();
    const id = 'match-uuid-' + Math.random().toString(36).substr(2, 9);
    await pool.query(
      'INSERT INTO matches (id, team_a_id, team_b_id, status, tournament_name, match_date, live_stream_url) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [id, match.team_a_id, match.team_b_id, match.status, match.tournament_name, match.match_date, match.live_stream_url]
    );
    return { ...match, id, team_a_score: 0, team_b_score: 0, created_at: new Date().toISOString() };
  }
  return mockDb.createMatch(match);
}

export async function updateMatchScore(id: string, team_a_score: number, team_b_score: number, status: 'Upcoming' | 'Live' | 'Completed'): Promise<any> {
  const type = getDbType();
  if (type === 'supabase' && supabase) {
    const { data, error } = await supabase
      .from('matches')
      .update({ team_a_score, team_b_score, status })
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  }
  if (type === 'mysql') {
    const pool = await getMysqlPool();
    await pool.query(
      'UPDATE matches SET team_a_score = ?, team_b_score = ?, status = ? WHERE id = ?',
      [team_a_score, team_b_score, status, id]
    );
    return { id, team_a_score, team_b_score, status };
  }
  return mockDb.updateMatchScore(id, team_a_score, team_b_score, status);
}

// 4. Game Details (MVP, Bans)
export async function upsertGameDetail(detail: Omit<GameDetail, 'id' | 'created_at'>): Promise<GameDetail> {
  const type = getDbType();
  if (type === 'supabase' && supabase) {
    // Check if game detail exists to update, or insert
    const { data: existing } = await supabase
      .from('game_details')
      .select('id')
      .eq('match_id', detail.match_id)
      .eq('game_number', detail.game_number)
      .maybeSingle();

    if (existing) {
      const { data, error } = await supabase
        .from('game_details')
        .update({
          mvp_hero: detail.mvp_hero,
          team_a_bans: detail.team_a_bans,
          team_b_bans: detail.team_b_bans
        })
        .eq('id', existing.id)
        .select()
        .single();
      if (error) throw error;
      return data;
    } else {
      const { data, error } = await supabase
        .from('game_details')
        .insert([detail])
        .select()
        .single();
      if (error) throw error;
      return data;
    }
  }
  if (type === 'mysql') {
    const pool = await getMysqlPool();
    // Check if exists
    const [rows]: any = await pool.query(
      'SELECT id FROM game_details WHERE match_id = ? AND game_number = ?',
      [detail.match_id, detail.game_number]
    );

    const teamABansJson = JSON.stringify(detail.team_a_bans);
    const teamBBansJson = JSON.stringify(detail.team_b_bans);

    if (rows.length > 0) {
      const existingId = rows[0].id;
      await pool.query(
        'UPDATE game_details SET mvp_hero = ?, team_a_bans = ?, team_b_bans = ? WHERE id = ?',
        [detail.mvp_hero, teamABansJson, teamBBansJson, existingId]
      );
      return { ...detail, id: existingId, created_at: new Date().toISOString() };
    } else {
      const id = 'gd-uuid-' + Math.random().toString(36).substr(2, 9);
      await pool.query(
        'INSERT INTO game_details (id, match_id, game_number, mvp_hero, team_a_bans, team_b_bans) VALUES (?, ?, ?, ?, ?, ?)',
        [id, detail.match_id, detail.game_number, detail.mvp_hero, teamABansJson, teamBBansJson]
      );
      return { ...detail, id, created_at: new Date().toISOString() };
    }
  }
  return mockDb.upsertGameDetail(detail);
}

// 5. Auth / Profiles
export async function getProfile(userId: string): Promise<Profile | null> {
  const type = getDbType();
  if (type === 'supabase' && supabase) {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();
    if (error) throw error;
    return data;
  }
  if (type === 'mysql') {
    try {
      const pool = await getMysqlPool();
      const [rows]: any = await pool.query('SELECT * FROM profiles WHERE id = ?', [userId]);
      return rows.length > 0 ? rows[0] : null;
    } catch (e) {
      console.warn("MySQL fail, falling back to mock profile", e);
    }
  }
  return mockDb.getProfileById(userId) || null;
}
