// In-memory mock database that persists across Next.js hot-reloads

export interface Profile {
  id: string;
  username: string;
  role: 'admin' | 'editor' | 'user';
  created_at: string;
}

export interface Team {
  id: string;
  name: string;
  logo_url: string;
  region: string;
}

export interface NewsArticle {
  id: string;
  title: string;
  slug: string;
  content: string;
  category: 'News' | 'Patch Update' | 'Guide';
  featured_image_url: string;
  author_id: string;
  created_at: string;
}

export interface Match {
  id: string;
  team_a_id: string;
  team_b_id: string;
  team_a_score: number;
  team_b_score: number;
  status: 'Upcoming' | 'Live' | 'Completed';
  tournament_name: string;
  match_date: string;
  live_stream_url?: string;
  created_at: string;
}

export interface GameDetail {
  id: string;
  match_id: string;
  game_number: number;
  mvp_hero: string;
  team_a_bans: string[];
  team_b_bans: string[];
  created_at: string;
}

// Global registry to prevent state reset on Hot Module Replacement (HMR)
const globalForDb = globalThis as unknown as {
  mockProfiles: Profile[];
  mockTeams: Team[];
  mockArticles: NewsArticle[];
  mockMatches: Match[];
  mockGameDetails: GameDetail[];
};

if (!globalForDb.mockProfiles) {
  globalForDb.mockProfiles = [
    {
      id: "admin-uuid-1111-2222-333333333333",
      username: "SuperAdmin",
      role: "admin",
      created_at: new Date().toISOString(),
    },
    {
      id: "editor-uuid-4444-5555-666666666666",
      username: "MplEditor",
      role: "editor",
      created_at: new Date().toISOString(),
    }
  ];
}

if (!globalForDb.mockTeams) {
  globalForDb.mockTeams = [
    {
      id: "team-uuid-srg-1111",
      name: "Selangor Red Giants",
      logo_url: "https://images.unsplash.com/photo-1518156677180-95a2893f3e9f?w=128&h=128&fit=crop&q=80",
      region: "MPL MY"
    },
    {
      id: "team-uuid-hb-2222",
      name: "HomeBois",
      logo_url: "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=128&h=128&fit=crop&q=80",
      region: "MPL MY"
    },
    {
      id: "team-uuid-onic-3333",
      name: "Fnatic ONIC",
      logo_url: "https://images.unsplash.com/photo-1511512578047-dfb367046420?w=128&h=128&fit=crop&q=80",
      region: "MPL ID"
    },
    {
      id: "team-uuid-bren-4444",
      name: "AP Bren",
      logo_url: "https://images.unsplash.com/photo-1538481199705-c710c4e965fc?w=128&h=128&fit=crop&q=80",
      region: "MPL PH"
    },
    {
      id: "team-uuid-echo-5555",
      name: "Liquid ECHO",
      logo_url: "https://images.unsplash.com/photo-1560253023-3ec5d502959f?w=128&h=128&fit=crop&q=80",
      region: "MPL PH"
    },
    {
      id: "team-uuid-todak-6666",
      name: "TODAK",
      logo_url: "https://images.unsplash.com/photo-1552820728-8b83bb6b773f?w=128&h=128&fit=crop&q=80",
      region: "MPL MY"
    },
    {
      id: "team-uuid-smg-7777",
      name: "Team SMG",
      logo_url: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=128&h=128&fit=crop&q=80",
      region: "MPL MY"
    },
    {
      id: "team-uuid-btk-8888",
      name: "BloodThirstyKings",
      logo_url: "https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=128&h=128&fit=crop&q=80",
      region: "M-Series"
    }
  ];
}

if (!globalForDb.mockArticles) {
  globalForDb.mockArticles = [
    {
      id: "art-uuid-1",
      title: "SRG Claims Historic Victory in MPL MY Grand Finals!",
      slug: "srg-historic-victory-mpl-my-finals",
      category: "News",
      featured_image_url: "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800&h=450&fit=crop&q=80",
      content: `## Selangor Red Giants Make Esports History!

In an intense best-of-7 series that went down to the absolute wire, the **Selangor Red Giants (SRG)** have successfully defeated **HomeBois** with a 4-3 scoreline to secure their championship title in the MPL MY Grand Finals. 

The match was witnessed by thousands of fans at the stadium and hundreds of thousands watching online.

### How it Happened
- **Game 1:** SRG controlled the early game, utilizing a strong utility jungle setup with Barats.
- **Game 2 & 3:** HomeBois fought back, thanks to stellar performance on assassin picks from their jungler, securing two quick victories.
- **Game 4:** SRG adjusted, banning out the Ling and opting for a high-burst mage composition.
- **Game 5 & 6:** Both teams traded intense team fights around the Lord, locking the score at 3-3.
- **Game 7:** The final match saw a spectacular performance by SRG's gold laner on Harith, claiming a maniac in the final base siege to end the game.

### Match MVP
The Finals MVP was awarded to **SRG Sekysss**, who displayed unmatched prowess on tank and fighter junglers throughout the tournament. 

This victory cements SRG as Malaysia's top representative going into the international stage at the upcoming MSC!`,
      author_id: "editor-uuid-4444-5555-666666666666",
      created_at: new Date(Date.now() - 3600000 * 2).toISOString() // 2 hours ago
    },
    {
      id: "art-uuid-2",
      title: "Patch Notes 1.8.92: Hero Buffs, Nerfs & Battlefield Adjustments",
      slug: "patch-notes-1-8-92-adjustments",
      category: "Patch Update",
      featured_image_url: "https://images.unsplash.com/photo-1511512578047-dfb367046420?w=800&h=450&fit=crop&q=80",
      content: `## MLBB Official Patch Notes 1.8.92

The new patch update focuses on balancing high-priority picks in the competitive scene while reviving some underutilized heroes. Here is the full breakdown of hero buffs, nerfs, and system adjustments.

---

### [BUFF] Hayabusa (Assassin)
Developers want to make Hayabusa more viable in the early-game skirmishes without relying solely on his ultimate.
* **Skill 1 (Phantom Shuriken):** Energy cost reduced from 30 to 20. Base damage increased from 150-250 to 180-280.
* **Skill 2 (Quad Shadow):** Cooldown decreased from 20s to 18s.

### [NERF] Ling (Assassin)
Ling has been dominating high-rank matches and esports drafts due to his extremely safe split-push potential and high crit burst.
* **Passive (Cloud Walker):** Critical Chance gained per level reduced from 1.5% to 1.0%.
* **Ultimate (Tempest of Blades):** Cooldown increased from 55-45s to 62-52s.

### [BUFF] Phoveus (Fighter)
Phoveus has received a significant rework to make his gameplay more fluid and less situational.
* **Passive (Demonic Force):** Shield scaling increased. Phoveus can now trigger his ultimate on enemies hit by his own knock-ups.
* **Skill 1 (Malefic Terror):** Range increased by 15%.

---

### Battlefield System Changes
1. **Sky Piercer (Item):** Execution threshold decreased from 6% to 5% base. Stacks now decay by 30% instead of 20% on death.
2. **Gold Lane Minions:** Siege minion gold bounty increased slightly during the first 3 minutes.
`,
      author_id: "admin-uuid-1111-2222-333333333333",
      created_at: new Date(Date.now() - 3600000 * 12).toISOString() // 12 hours ago
    },
    {
      id: "art-uuid-3",
      title: "Mid-Lane Meta Guide: Top 5 Mages to Rank Up in Season 32",
      slug: "mid-lane-meta-guide-season-32",
      category: "Guide",
      featured_image_url: "https://images.unsplash.com/photo-1538481199705-c710c4e965fc?w=800&h=450&fit=crop&q=80",
      content: `## Master the Mid Lane in Season 32

To climb high in the Mythic ranks, understanding the mid-lane rotation and draft priority is crucial. Here are the top 5 mages you should master to carry your games:

1. **Faramis**
   - *Why he is S-Tier:* Cult Altar provides a second life to the entire team, making him the ultimate team fight counter.
   - *Pro Tip:* Use Skill 1 to group enemies together before casting Skill 2 for maximum bounce damage.

2. **Novaria**
   - *Why she is S-Tier:* High range poke, vision scouting with her ultimate, and high mobility through walls.
   - *Pro Tip:* Keep firing astral spheres at the enemy jungler during Lord contests to zone them out.

3. **Luo Yi**
   - *Why she is A-Tier:* Yin-Yang reactions can wipe out grouped enemies in seconds. Excellent for counter-initiating.
   - *Pro Tip:* Use her ultimate (Diversion) to teleport behind the enemy gold laner for surprise ganks.

4. **Vexana**
   - *Why she is A-Tier:* Powerful crowd control (Eternal Guard knock-up) and fast wave clear. Excellent for low-to-mid Mythic.
   - *Pro Tip:* Build Flask of the Oasis to enhance the survivability of your summon.

5. **Lunox**
   - *Why she is A-Tier:* High single-target burst that melts tanks instantly. Invincibility in Light state.
   - *Pro Tip:* Toggle your Power state carefully. Keep one stack of Dark state ready to burst any assassin diving you.
`,
      author_id: "editor-uuid-4444-5555-666666666666",
      created_at: new Date(Date.now() - 3600000 * 48).toISOString() // 2 days ago
    }
  ];
}

if (!globalForDb.mockMatches) {
  const baseDate = new Date();
  globalForDb.mockMatches = [
    {
      id: "match-uuid-1",
      team_a_id: "team-uuid-srg-1111", // Selangor Red Giants
      team_b_id: "team-uuid-hb-2222",  // HomeBois
      team_a_score: 2,
      team_b_score: 1,
      status: "Live",
      tournament_name: "MPL Malaysia S13",
      match_date: new Date(baseDate.getTime() - 1800000).toISOString(), // Started 30 mins ago
      live_stream_url: "https://youtube.com",
      created_at: new Date().toISOString()
    },
    {
      id: "match-uuid-2",
      team_a_id: "team-uuid-onic-3333", // Fnatic ONIC
      team_b_id: "team-uuid-bren-4444",  // AP Bren
      team_a_score: 0,
      team_b_score: 0,
      status: "Upcoming",
      tournament_name: "MSC 2026",
      match_date: new Date(baseDate.getTime() + 7200000).toISOString(), // Starts in 2 hours
      live_stream_url: "https://youtube.com",
      created_at: new Date().toISOString()
    },
    {
      id: "match-uuid-3",
      team_a_id: "team-uuid-srg-1111", // Selangor Red Giants
      team_b_id: "team-uuid-todak-6666", // TODAK
      team_a_score: 3,
      team_b_score: 0,
      status: "Completed",
      tournament_name: "MPL Malaysia S13",
      match_date: new Date(baseDate.getTime() - 86400000).toISOString(), // Yesterday
      live_stream_url: "https://youtube.com",
      created_at: new Date().toISOString()
    },
    {
      id: "match-uuid-4",
      team_a_id: "team-uuid-onic-3333", // Fnatic ONIC
      team_b_id: "team-uuid-echo-5555",  // Liquid ECHO
      team_a_score: 1,
      team_b_score: 3,
      status: "Completed",
      tournament_name: "M5 World Championship",
      match_date: new Date(baseDate.getTime() - 86400000 * 5).toISOString(), // 5 days ago
      live_stream_url: "https://youtube.com",
      created_at: new Date().toISOString()
    }
  ];
}

if (!globalForDb.mockGameDetails) {
  globalForDb.mockGameDetails = [
    {
      id: "gd-uuid-1",
      match_id: "match-uuid-3", // SRG vs TODAK (Game 1)
      game_number: 1,
      mvp_hero: "Lancelot",
      team_a_bans: ["Ling", "Mathilda", "Angela"],
      team_b_bans: ["Faramis", "Nolan", "Chou"],
      created_at: new Date().toISOString()
    },
    {
      id: "gd-uuid-2",
      match_id: "match-uuid-3", // SRG vs TODAK (Game 2)
      game_number: 2,
      mvp_hero: "Harith",
      team_a_bans: ["Ling", "Nolan", "Joy"],
      team_b_bans: ["Faramis", "Angela", "Fredrinn"],
      created_at: new Date().toISOString()
    },
    {
      id: "gd-uuid-3",
      match_id: "match-uuid-3", // SRG vs TODAK (Game 3)
      game_number: 3,
      mvp_hero: "Fredrinn",
      team_a_bans: ["Lancelot", "Mathilda", "Ling"],
      team_b_bans: ["Faramis", "Nolan", "Harith"],
      created_at: new Date().toISOString()
    },
    {
      id: "gd-uuid-4",
      match_id: "match-uuid-4", // ONIC vs ECHO (Game 1)
      game_number: 1,
      mvp_hero: "Karrie",
      team_a_bans: ["Nolan", "Harith", "Angela"],
      team_b_bans: ["Ling", "Faramis", "Kaja"],
      created_at: new Date().toISOString()
    }
  ];
}

export const mockDb = {
  // Profiles
  getProfiles: () => globalForDb.mockProfiles,
  getProfileById: (id: string) => globalForDb.mockProfiles.find(p => p.id === id),
  
  // Teams
  getTeams: () => globalForDb.mockTeams,
  getTeamById: (id: string) => globalForDb.mockTeams.find(t => t.id === id),
  createTeam: (name: string, logoUrl: string, region: string) => {
    const newTeam: Team = {
      id: "team-uuid-" + Math.random().toString(36).substr(2, 9),
      name,
      logo_url: logoUrl || "https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=128&h=128&fit=crop&q=80",
      region
    };
    globalForDb.mockTeams.push(newTeam);
    return newTeam;
  },

  // News Articles
  getArticles: (category?: string, search?: string) => {
    let list = [...globalForDb.mockArticles];
    if (category) {
      list = list.filter(a => a.category === category);
    }
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(a => a.title.toLowerCase().includes(q) || a.content.toLowerCase().includes(q));
    }
    // Sort by latest
    return list.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  },
  getArticleBySlug: (slug: string) => globalForDb.mockArticles.find(a => a.slug === slug),
  createArticle: (article: Omit<NewsArticle, 'id' | 'created_at'>) => {
    const newArt: NewsArticle = {
      ...article,
      id: "art-uuid-" + Math.random().toString(36).substr(2, 9),
      created_at: new Date().toISOString()
    };
    globalForDb.mockArticles.push(newArt);
    return newArt;
  },

  // Matches
  getMatches: (status?: string, region?: string) => {
    let list = [...globalForDb.mockMatches];
    if (status) {
      list = list.filter(m => m.status === status);
    }
    if (region) {
      // Find matches where either team belongs to that region
      list = list.filter(m => {
        const teamA = globalForDb.mockTeams.find(t => t.id === m.team_a_id);
        const teamB = globalForDb.mockTeams.find(t => t.id === m.team_b_id);
        return (teamA && teamA.region === region) || (teamB && teamB.region === region);
      });
    }
    // Sort matches: Live first, then Upcoming (earliest first), then Completed (latest first)
    return list.sort((a, b) => {
      const order = { Live: 1, Upcoming: 2, Completed: 3 };
      if (order[a.status] !== order[b.status]) {
        return order[a.status] - order[b.status];
      }
      if (a.status === 'Upcoming') {
        return new Date(a.match_date).getTime() - new Date(b.match_date).getTime();
      }
      return new Date(b.match_date).getTime() - new Date(a.match_date).getTime();
    });
  },
  getMatchById: (id: string) => {
    const match = globalForDb.mockMatches.find(m => m.id === id);
    if (!match) return null;
    
    const teamA = globalForDb.mockTeams.find(t => t.id === match.team_a_id);
    const teamB = globalForDb.mockTeams.find(t => t.id === match.team_b_id);
    const details = globalForDb.mockGameDetails.filter(gd => gd.match_id === id);
    
    return {
      ...match,
      team_a: teamA,
      team_b: teamB,
      game_details: details
    };
  },
  createMatch: (match: Omit<Match, 'id' | 'created_at' | 'team_a_score' | 'team_b_score'>) => {
    const newMatch: Match = {
      ...match,
      id: "match-uuid-" + Math.random().toString(36).substr(2, 9),
      team_a_score: 0,
      team_b_score: 0,
      created_at: new Date().toISOString()
    };
    globalForDb.mockMatches.push(newMatch);
    return newMatch;
  },
  updateMatchScore: (id: string, team_a_score: number, team_b_score: number, status: 'Upcoming' | 'Live' | 'Completed') => {
    const match = globalForDb.mockMatches.find(m => m.id === id);
    if (match) {
      match.team_a_score = team_a_score;
      match.team_b_score = team_b_score;
      match.status = status;
      return match;
    }
    return null;
  },

  // Game Details
  getGameDetails: (matchId: string) => globalForDb.mockGameDetails.filter(gd => gd.match_id === matchId),
  upsertGameDetail: (detail: Omit<GameDetail, 'id' | 'created_at'>) => {
    const existing = globalForDb.mockGameDetails.find(
      gd => gd.match_id === detail.match_id && gd.game_number === detail.game_number
    );
    if (existing) {
      existing.mvp_hero = detail.mvp_hero;
      existing.team_a_bans = detail.team_a_bans;
      existing.team_b_bans = detail.team_b_bans;
      return existing;
    } else {
      const newDetail: GameDetail = {
        ...detail,
        id: "gd-uuid-" + Math.random().toString(36).substr(2, 9),
        created_at: new Date().toISOString()
      };
      globalForDb.mockGameDetails.push(newDetail);
      return newDetail;
    }
  }
};
