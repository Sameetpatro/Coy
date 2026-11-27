import { db } from './sqlite.js';
import { ensureSchema } from './schema.js';
import { MOCK_PROFILES } from './seedData.js';

export function seedProfiles({ force = false } = {}) {
  ensureSchema();

  const row = db.prepare('SELECT COUNT(*) AS count FROM coy_profiles').get();
  const existingCount = row?.count ?? 0;

  if (existingCount > 0 && !force) {
    return { seeded: false, count: existingCount };
  }

  const insertProfile = db.prepare(`
    INSERT INTO coy_profiles (
      name,
      age,
      photo_url,
      photos_json,
      bio,
      location,
      work_position,
      interests_json,
      hobbies_json,
      choices_json,
      liked_current_user
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const runSeed = db.transaction(() => {
    if (force) {
      db.exec(`
        DELETE FROM coy_matches;
        DELETE FROM coy_swipes;
        DELETE FROM coy_profiles;
        DELETE FROM sqlite_sequence WHERE name IN ('coy_profiles', 'coy_swipes', 'coy_matches');
      `);
    }

    for (const p of MOCK_PROFILES) {
      insertProfile.run(
        p.name,
        p.age,
        p.photo_url,
        JSON.stringify(p.photos ?? [p.photo_url]),
        p.bio,
        p.location,
        p.work_position ?? '',
        JSON.stringify(p.interests ?? []),
        JSON.stringify(p.hobbies ?? []),
        JSON.stringify(p.choices ?? []),
        p.liked_current_user ? 1 : 0
      );
    }
  });

  runSeed();
  db.pragma('wal_checkpoint(TRUNCATE)');
  return { seeded: true, count: MOCK_PROFILES.length };
}

export function resetSwipesAndMatches() {
  ensureSchema();
  db.exec(`
    DELETE FROM coy_matches;
    DELETE FROM coy_swipes;
    DELETE FROM sqlite_sequence WHERE name IN ('coy_swipes', 'coy_matches');
  `);
}

const isDirectRun =
  process.argv[1] && import.meta.url === `file://${process.argv[1]}`;

if (isDirectRun) {
  try {
    const res = seedProfiles({ force: true });
    console.log(`[coy-seed] Seeded ${res.count} profiles into SQLite (${res.seeded ? 'fresh' : 'existing'}).`);
    process.exit(0);
  } catch (err) {
    console.error('[coy-seed] Failed to seed SQLite profiles:', err);
    process.exit(1);
  }
}
