-- 1. Create custom types / enums
CREATE TYPE user_role AS ENUM ('admin', 'editor', 'user');
CREATE TYPE article_category AS ENUM ('News', 'Patch Update', 'Guide');
CREATE TYPE match_status AS ENUM ('Upcoming', 'Live', 'Completed');

-- 2. Create tables

-- Profiles (linked to Supabase auth.users)
CREATE TABLE profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    username VARCHAR(255) NOT NULL UNIQUE,
    role user_role NOT NULL DEFAULT 'user',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Teams
CREATE TABLE teams (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL UNIQUE,
    logo_url TEXT,
    region VARCHAR(100) NOT NULL -- e.g., 'MPL ID', 'MPL PH', 'MPL MY', 'M-Series'
);

-- News Articles
CREATE TABLE news_articles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL UNIQUE,
    content TEXT NOT NULL,
    category article_category NOT NULL DEFAULT 'News',
    featured_image_url TEXT,
    author_id UUID NOT NULL REFERENCES profiles(id) ON DELETE RESTRICT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Matches
CREATE TABLE matches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    team_a_id UUID NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
    team_b_id UUID NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
    team_a_score INT NOT NULL DEFAULT 0,
    team_b_score INT NOT NULL DEFAULT 0,
    status match_status NOT NULL DEFAULT 'Upcoming',
    tournament_name VARCHAR(255) NOT NULL,
    match_date TIMESTAMP WITH TIME ZONE NOT NULL,
    live_stream_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Game Details (breakdowns per game of a match)
CREATE TABLE game_details (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    match_id UUID NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
    game_number INT NOT NULL,
    mvp_hero VARCHAR(100),
    team_a_bans VARCHAR(100)[] DEFAULT '{}', -- Array of banned heroes
    team_b_bans VARCHAR(100)[] DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    UNIQUE(match_id, game_number)
);

-- 3. Row Level Security (RLS) policies

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE news_articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE game_details ENABLE ROW LEVEL SECURITY;

-- Profiles Policies
CREATE POLICY "Public profiles are viewable by everyone" ON profiles
    FOR SELECT USING (true);
CREATE POLICY "Users can update their own profile" ON profiles
    FOR UPDATE USING (auth.uid() = id);

-- Teams Policies
CREATE POLICY "Teams are viewable by everyone" ON teams
    FOR SELECT USING (true);
CREATE POLICY "Only admins/editors can modify teams" ON teams
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM profiles 
            WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'editor')
        )
    );

-- News Articles Policies
CREATE POLICY "News articles are viewable by everyone" ON news_articles
    FOR SELECT USING (true);
CREATE POLICY "Only admins/editors can modify news_articles" ON news_articles
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM profiles 
            WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'editor')
        )
    );

-- Matches Policies
CREATE POLICY "Matches are viewable by everyone" ON matches
    FOR SELECT USING (true);
CREATE POLICY "Only admins/editors can modify matches" ON matches
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM profiles 
            WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'editor')
        )
    );

-- Game Details Policies
CREATE POLICY "Game details are viewable by everyone" ON game_details
    FOR SELECT USING (true);
CREATE POLICY "Only admins/editors can modify game_details" ON game_details
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM profiles 
            WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'editor')
        )
    );

-- 4. Triggers to handle new user registration in Supabase Auth

-- Trigger function to create profile record when auth.users is created
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, username, role)
    VALUES (
        new.id,
        COALESCE(new.raw_user_meta_data->>'username', 'User_' || substr(new.id::text, 1, 8)),
        COALESCE((new.raw_user_meta_data->>'role')::user_role, 'user')
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- The actual trigger
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Enable realtime replication for matches table (so live scores sync instantly!)
alter publication supabase_realtime add table matches;

-- 5. Seed Data (Teams)
INSERT INTO teams (name, logo_url, region) VALUES
('Selangor Red Giants', 'https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=128&h=128&fit=crop&q=80', 'MPL MY'),
('HomeBois', 'https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=128&h=128&fit=crop&q=80', 'MPL MY'),
('Team SMG', 'https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=128&h=128&fit=crop&q=80', 'MPL MY'),
('TODAK', 'https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=128&h=128&fit=crop&q=80', 'MPL MY'),
('Fnatic ONIC', 'https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=128&h=128&fit=crop&q=80', 'MPL ID'),
('EVOS Glory', 'https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=128&h=128&fit=crop&q=80', 'MPL ID'),
('AP Bren', 'https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=128&h=128&fit=crop&q=80', 'MPL PH'),
('Liquid ECHO', 'https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=128&h=128&fit=crop&q=80', 'MPL PH'),
('BloodThirstyKings', 'https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=128&h=128&fit=crop&q=80', 'M-Series');
