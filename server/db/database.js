import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const isVercel = process.env.VERCEL === '1' || process.env.VERCEL === 'true' || !!process.env.AWS_LAMBDA_FUNCTION_NAME;
const dbDir = isVercel ? '/tmp' : __dirname;
const dbFile = path.resolve(dbDir, 'medilink.db');
const bundledDbFile = path.resolve(__dirname, 'medilink.db');

// If on Vercel and /tmp/medilink.db does not exist, copy the bundled seeded database
if (isVercel && !fs.existsSync(dbFile) && fs.existsSync(bundledDbFile)) {
  try {
    fs.copyFileSync(bundledDbFile, dbFile);
    console.log('[Database] Copied bundled pre-seeded database to /tmp/medilink.db');
  } catch (copyErr) {
    console.warn('[Database] Could not copy bundled DB to /tmp, will initialize fresh:', copyErr);
  }
}

let db;

try {
  db = new Database(dbFile);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  console.log(`[Database] SQLite Database initialized at ${dbFile} (isVercel: ${isVercel})`);
} catch (err) {
  console.error('[Database] Failed to open SQLite DB:', err);
  throw err;
}

// Initialize tables from schema.sql
export function initDatabase() {
  const schemaPath = path.resolve(__dirname, 'schema.sql');
  const schemaSql = fs.readFileSync(schemaPath, 'utf8');

  // Split and run statements
  const statements = schemaSql
    .split(';')
    .map(stmt => stmt.trim())
    .filter(stmt => stmt.length > 0);

  db.transaction(() => {
    for (const stmt of statements) {
      db.prepare(stmt).run();
    }
  })();

  // Migration for doctor stylus / handwritten prescription canvas
  try {
    db.prepare('ALTER TABLE prescriptions ADD COLUMN handwritten_image_data TEXT').run();
  } catch (e) {
    // Column already exists
  }

  console.log('[Database] All MediLink schema tables successfully initialized.');
}

export default db;
