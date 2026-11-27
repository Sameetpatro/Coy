import { Router } from 'express';
import { db } from '../db/sqlite.js';
import { resetSwipesAndMatches, seedProfiles } from '../db/seed.js';

const router = Router();

function parseJsonArray(raw) {
  if (Array.isArray(raw)) return raw;
  try {
    const parsed = JSON.parse(raw || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

// Public profile serializer — NEVER includes `liked_current_user`.
function serializePublicProfile(row) {
  return {
    id: row.id,
    name: row.name,
    age: row.age,
    photoUrl: row.photo_url,
    photos: parseJsonArray(row.photos_json),
    bio: row.bio,
    location: row.location,
    workPosition: row.work_position,
    interests: parseJsonArray(row.interests_json),
    hobbies: parseJsonArray(row.hobbies_json),
    choices: parseJsonArray(row.choices_json),
  };
}

/**
 * GET /feed
 * Returns profiles the logged-in user has not yet swiped on.
 * Never reveals `liked_current_user` (core privacy promise of Coy).
 */
router.get('/feed', (_req, res, next) => {
  try {
    const rows = db
      .prepare(
        `SELECT
           p.id,
           p.name,
           p.age,
           p.photo_url,
           p.photos_json,
           p.bio,
           p.location,
           p.work_position,
           p.interests_json,
           p.hobbies_json,
           p.choices_json
         FROM coy_profiles p
         LEFT JOIN coy_swipes s ON s.profile_id = p.id
         WHERE s.id IS NULL
         ORDER BY p.id ASC`
      )
      .all();

    const profiles = rows.map(serializePublicProfile);
    res.json({
      profiles,
      remaining: profiles.length,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /swipe
 * Body: { profileId: number, direction: 'like' | 'pass' }
 * Records a like or pass and returns whether it created a mutual match.
 */
router.post('/swipe', (req, res, next) => {
  const profileId = Number(req.body?.profileId);
  const direction = req.body?.direction;

  if (!Number.isInteger(profileId) || profileId <= 0) {
    return res.status(400).json({ error: 'Valid profileId is required.' });
  }
  if (direction !== 'like' && direction !== 'pass') {
    return res.status(400).json({ error: "direction must be 'like' or 'pass'." });
  }

  try {
    const runSwipeTx = db.transaction(() => {
      const profile = db
        .prepare(
          `SELECT
             id,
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
           FROM coy_profiles
           WHERE id = ?`
        )
        .get(profileId);

      if (!profile) {
        return { status: 404, body: { error: 'Profile not found.' } };
      }

      const swipeInsert = db
        .prepare(
          `INSERT OR IGNORE INTO coy_swipes (profile_id, direction)
           VALUES (?, ?)`
        )
        .run(profileId, direction);

      if (swipeInsert.changes === 0) {
        return { status: 409, body: { error: 'Profile has already been swiped on.' } };
      }

      const isMutualMatch = direction === 'like' && profile.liked_current_user === 1;
      let matchPayload = null;

      if (isMutualMatch) {
        db.prepare(
          `INSERT OR IGNORE INTO coy_matches (profile_id)
           VALUES (?)`
        ).run(profileId);

        const matchRow = db
          .prepare('SELECT matched_at FROM coy_matches WHERE profile_id = ?')
          .get(profileId);

        matchPayload = {
          ...serializePublicProfile(profile),
          matchedAt: matchRow?.matched_at ?? new Date().toISOString(),
        };
      }

      return {
        status: 201,
        body: {
          swiped: true,
          profileId,
          direction,
          isMatch: isMutualMatch,
          match: matchPayload,
        },
      };
    });

    const outcome = runSwipeTx();
    return res.status(outcome.status).json(outcome.body);
  } catch (err) {
    next(err);
  }
});

/**
 * GET /matches
 * Returns all mutual matches for the logged-in user.
 */
router.get('/matches', (_req, res, next) => {
  try {
    const rows = db
      .prepare(
        `SELECT
           p.id,
           p.name,
           p.age,
           p.photo_url,
           p.photos_json,
           p.bio,
           p.location,
           p.work_position,
           p.interests_json,
           p.hobbies_json,
           p.choices_json,
           m.matched_at
         FROM coy_matches m
         INNER JOIN coy_profiles p ON p.id = m.profile_id
         ORDER BY m.matched_at DESC, m.id DESC`
      )
      .all();

    const matches = rows.map((row) => ({
      ...serializePublicProfile(row),
      matchedAt: row.matched_at,
    }));

    res.json({
      matches,
      count: matches.length,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /demo/reset
 * Resets swipes & matches for re-running the demo cleanly.
 */
router.post('/demo/reset', (_req, res, next) => {
  try {
    seedProfiles({ force: false });
    resetSwipesAndMatches();
    res.json({ reset: true });
  } catch (err) {
    next(err);
  }
});

export default router;
