import { getMatches } from '@/lib/db';
import MatchesClient from './MatchesClient';

export const revalidate = 6; // Revalidate frequently to fetch live updates

export default async function MatchesPage() {
  const matches = await getMatches();
  
  // Format matches to include empty game_details arrays if not fetched
  const formattedMatches = matches.map(m => ({
    ...m,
    game_details: m.game_details || []
  }));

  return (
    <div className="bg-obsidian min-h-screen">
      <MatchesClient initialMatches={formattedMatches} />
    </div>
  );
}
