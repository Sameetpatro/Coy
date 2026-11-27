import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import coyRoutes from './routes/coyRoutes.js';
import { ensureSchema } from './db/schema.js';
import { seedProfiles } from './db/seed.js';
import { db, DB_PATH } from './db/sqlite.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const app = express();
const PORT = Number(process.env.PORT || 5050);

const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, cb) {
      if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
      return cb(null, true);
    },
    credentials: true,
  })
);
app.use(express.json());

app.get('/health', (_req, res) => {
  try {
    db.prepare('SELECT 1').get();
    res.json({ ok: true, db: 'sqlite', path: path.basename(DB_PATH) });
  } catch (err) {
    res.status(503).json({ ok: false, db: 'disconnected', error: err.message });
  }
});

app.use('/', coyRoutes);
app.use('/api', coyRoutes);

app.use((err, _req, res, _next) => {
  console.error('[coy-backend] Error:', err);
  res.status(500).json({
    error: 'Internal server error',
    detail: process.env.NODE_ENV === 'production' ? undefined : err.message,
  });
});

function bootstrap() {
  ensureSchema();
  const seedResult = seedProfiles({ force: false });
  if (seedResult.seeded) {
    console.log(`[coy-backend] Auto-seeded ${seedResult.count} mock profiles into SQLite (${DB_PATH}).`);
  } else {
    console.log(`[coy-backend] SQLite ready (${seedResult.count} profiles loaded from ${DB_PATH}).`);
  }

  app.listen(PORT, () => {
    console.log(`[coy-backend] Listening on http://localhost:${PORT}`);
  });
}

bootstrap();
