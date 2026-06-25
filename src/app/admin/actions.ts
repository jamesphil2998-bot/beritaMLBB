'use server';

import { 
  createMatch as dbCreateMatch, 
  updateMatchScore as dbUpdateMatchScore, 
  upsertGameDetail as dbUpsertGameDetail, 
  createArticle as dbCreateArticle,
  getTeams as dbGetTeams,
  getMatches as dbGetMatches,
  getArticles as dbGetArticles,
  createTeam as dbCreateTeam
} from '@/lib/db';

export async function fetchTeams() {
  return await dbGetTeams();
}

export async function fetchMatches() {
  return await dbGetMatches();
}

export async function fetchArticles() {
  return await dbGetArticles();
}

export async function createTeamAction(name: string, logoUrl: string, region: string) {
  try {
    return await dbCreateTeam(name, logoUrl, region);
  } catch (e: any) {
    throw new Error(e.message || 'Failed to create team');
  }
}

export async function createMatchAction(match: {
  team_a_id: string;
  team_b_id: string;
  status: 'Upcoming' | 'Live' | 'Completed';
  tournament_name: string;
  match_date: string;
  live_stream_url?: string;
}) {
  try {
    return await dbCreateMatch(match);
  } catch (e: any) {
    throw new Error(e.message || 'Failed to create match');
  }
}

export async function updateMatchScoreAction(
  id: string, 
  team_a_score: number, 
  team_b_score: number, 
  status: 'Upcoming' | 'Live' | 'Completed'
) {
  try {
    return await dbUpdateMatchScore(id, team_a_score, team_b_score, status);
  } catch (e: any) {
    throw new Error(e.message || 'Failed to update score');
  }
}

export async function upsertGameDetailAction(detail: {
  match_id: string;
  game_number: number;
  mvp_hero: string;
  team_a_bans: string[];
  team_b_bans: string[];
}) {
  try {
    return await dbUpsertGameDetail(detail);
  } catch (e: any) {
    throw new Error(e.message || 'Failed to save game stats');
  }
}

export async function createArticleAction(article: {
  title: string;
  slug: string;
  content: string;
  category: 'News' | 'Patch Update' | 'Guide';
  featured_image_url: string;
  author_id: string;
}) {
  try {
    return await dbCreateArticle(article);
  } catch (e: any) {
    throw new Error(e.message || 'Failed to publish article');
  }
}
