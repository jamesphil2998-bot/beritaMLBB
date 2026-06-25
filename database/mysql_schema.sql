-- Create Database if not exists (for Docker development)
CREATE DATABASE IF NOT EXISTS mlbb_news_esports;
USE mlbb_news_esports;

-- 1. Profiles Table
CREATE TABLE IF NOT EXISTS profiles (
    id VARCHAR(36) PRIMARY KEY,
    username VARCHAR(255) NOT NULL UNIQUE,
    role ENUM('admin', 'editor', 'user') NOT NULL DEFAULT 'user',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Teams Table
CREATE TABLE IF NOT EXISTS teams (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(255) NOT NULL UNIQUE,
    logo_url TEXT,
    region VARCHAR(100) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. News Articles Table
CREATE TABLE IF NOT EXISTS news_articles (
    id VARCHAR(36) PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL UNIQUE,
    content TEXT NOT NULL,
    category ENUM('News', 'Patch Update', 'Guide') NOT NULL DEFAULT 'News',
    featured_image_url TEXT,
    author_id VARCHAR(36) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (author_id) REFERENCES profiles(id) ON DELETE RESTRICT,
    INDEX (slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Matches Table
CREATE TABLE IF NOT EXISTS matches (
    id VARCHAR(36) PRIMARY KEY,
    team_a_id VARCHAR(36) NOT NULL,
    team_b_id VARCHAR(36) NOT NULL,
    team_a_score INT NOT NULL DEFAULT 0,
    team_b_score INT NOT NULL DEFAULT 0,
    status ENUM('Upcoming', 'Live', 'Completed') NOT NULL DEFAULT 'Upcoming',
    tournament_name VARCHAR(255) NOT NULL,
    match_date DATETIME NOT NULL,
    live_stream_url TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (team_a_id) REFERENCES teams(id) ON DELETE CASCADE,
    FOREIGN KEY (team_b_id) REFERENCES teams(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Game Details Table
CREATE TABLE IF NOT EXISTS game_details (
    id VARCHAR(36) PRIMARY KEY,
    match_id VARCHAR(36) NOT NULL,
    game_number INT NOT NULL,
    mvp_hero VARCHAR(100),
    team_a_bans JSON, -- MySQL JSON field storing array of bans: e.g., ["Ling", "Faramis", "Nolan"]
    team_b_bans JSON, -- MySQL JSON field storing array of bans
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY unique_match_game (match_id, game_number),
    FOREIGN KEY (match_id) REFERENCES matches(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Insert Mock/Seed data for local testing
-- Generate mock UUIDs for initial profile setup
INSERT IGNORE INTO profiles (id, username, role) VALUES
('admin-uuid-1111-2222-333333333333', 'SuperAdmin', 'admin'),
('editor-uuid-4444-5555-666666666666', 'MplEditor', 'editor');

INSERT IGNORE INTO teams (id, name, logo_url, region) VALUES
('team-uuid-srg-1111', 'Selangor Red Giants', 'https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=128&h=128&fit=crop&q=80', 'MPL MY'),
('team-uuid-hb-2222', 'HomeBois', 'https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=128&h=128&fit=crop&q=80', 'MPL MY'),
('team-uuid-onic-3333', 'Fnatic ONIC', 'https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=128&h=128&fit=crop&q=80', 'MPL ID'),
('team-uuid-bren-4444', 'AP Bren', 'https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=128&h=128&fit=crop&q=80', 'MPL PH');
