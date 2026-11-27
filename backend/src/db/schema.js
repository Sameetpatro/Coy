import { db } from './sqlite.js';

export function ensureSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS coy_profiles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      age INTEGER NOT NULL CHECK (age >= 18),
      photo_url TEXT NOT NULL,
      photos_json TEXT NOT NULL DEFAULT '[]',
      bio TEXT NOT NULL,
      location TEXT NOT NULL,
      work_position TEXT NOT NULL DEFAULT '',
      interests_json TEXT NOT NULL DEFAULT '[]',
      hobbies_json TEXT NOT NULL DEFAULT '[]',
      choices_json TEXT NOT NULL DEFAULT '[]',
      liked_current_user INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS coy_swipes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      profile_id INTEGER NOT NULL UNIQUE REFERENCES coy_profiles(id) ON DELETE CASCADE,
      direction TEXT NOT NULL CHECK (direction IN ('like', 'pass')),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS coy_matches (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      profile_id INTEGER NOT NULL UNIQUE REFERENCES coy_profiles(id) ON DELETE CASCADE,
      matched_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
}
