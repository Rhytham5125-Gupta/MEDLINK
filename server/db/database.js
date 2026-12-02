import { DatabaseSync } from 'node:sqlite';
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

function normalizeParams(params) {
  return params.map(p => {
    if (p === undefined) return null;
    if (typeof p === 'boolean') return p ? 1 : 0;
    return p;
  });
}

function createCompatDb(rawDb) {
  let txDepth = 0;

  return {
    exec(sql) {
      return rawDb.exec(sql);
    },
    pragma(statement) {
      return rawDb.prepare(`PRAGMA ${statement}`).all().map(r => ({ ...r }));
    },
    prepare(sql) {
      const stmt = rawDb.prepare(sql);
      return {
        get(...params) {
          const row = stmt.get(...normalizeParams(params));
          return row ? { ...row } : undefined;
        },
        all(...params) {
          return stmt.all(...normalizeParams(params)).map(r => ({ ...r }));
        },
        run(...params) {
          return stmt.run(...normalizeParams(params));
        }
      };
    },
    transaction(fn) {
      return (...args) => {
        const isOuter = txDepth === 0;
        const savepoint = `sp_${txDepth}`;
        txDepth += 1;
        rawDb.exec(isOuter ? 'BEGIN IMMEDIATE' : `SAVEPOINT ${savepoint}`);
        try {
          const result = fn(...args);
          rawDb.exec(isOuter ? 'COMMIT' : `RELEASE SAVEPOINT ${savepoint}`);
          return result;
        } catch (err) {
          try {
            rawDb.exec(isOuter ? 'ROLLBACK' : `ROLLBACK TO SAVEPOINT ${savepoint}`);
          } catch {
            // Ignore rollback errors
          }
          throw err;
        } finally {
          txDepth -= 1;
        }
      };
    }
  };
}

let rawDb;
let db;

try {
  rawDb = new DatabaseSync(dbFile);
  db = createCompatDb(rawDb);

  // Production-grade SQLite tuning for high concurrency & 1M+ records
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  db.pragma('synchronous = NORMAL');
  db.pragma('cache_size = -64000');
  db.pragma('temp_store = MEMORY');
  db.pragma('busy_timeout = 5000');

  console.log(`[Database] Built-in node:sqlite Engine initialized at ${dbFile} (isVercel: ${isVercel})`);
} catch (err) {
  console.error('[Database] Failed to open SQLite DB:', err);
  throw err;
}

// Initialize tables from schema.sql
export function initDatabase() {
  const schemaPath = path.resolve(__dirname, 'schema.sql');
  const schemaSql = fs.readFileSync(schemaPath, 'utf8');
  db.exec(schemaSql);

  // Migration for doctor stylus / handwritten prescription canvas
  try {
    db.prepare('ALTER TABLE prescriptions ADD COLUMN handwritten_image_data TEXT').run();
  } catch {
    // Column already exists
  }

  console.log('[Database] All MediLink schema tables successfully initialized.');
}

export default db;
