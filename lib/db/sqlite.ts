import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

let db: Database.Database | null = null;

export function getDB(): Database.Database {
  if (!db) {
    const dbPath = path.join(process.cwd(), 'wanderai.db');
    db = new Database(dbPath);
    db.pragma('journal_mode = WAL');
    initializeDatabase();
  }
  return db;
}

function initializeDatabase() {
  if (!db) return;

  // Create Users table
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      home_country TEXT,
      passport_country TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Create index on email
  db.exec(`CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);`);

  // Create Trips table
  db.exec(`
    CREATE TABLE IF NOT EXISTS trips (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      trip_name TEXT NOT NULL,
      destination TEXT NOT NULL,
      origin TEXT NOT NULL,
      start_date TEXT NOT NULL,
      duration INTEGER NOT NULL,
      budget_level TEXT NOT NULL CHECK (budget_level IN ('budget', 'moderate', 'luxury')),
      travelers TEXT NOT NULL CHECK (travelers IN ('solo', 'couple', 'family', 'friends')),
      traveler_details TEXT,
      travel_style TEXT NOT NULL CHECK (travel_style IN ('relaxed', 'fast-paced', 'balanced')),
      interests TEXT NOT NULL,
      transport_types TEXT NOT NULL,
      accessibility TEXT,
      passport_country TEXT NOT NULL,
      currency_symbol TEXT,
      itinerary_data TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      is_public INTEGER DEFAULT 0,
      share_token TEXT UNIQUE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);
  
  // Add traveler_details column if it doesn't exist (migration for existing databases)
  try {
    db.exec(`ALTER TABLE trips ADD COLUMN traveler_details TEXT;`);
  } catch (error: any) {
    // Column already exists or other error, ignore
    if (!error.message?.includes('duplicate column')) {
      console.log('Traveler details column migration: ', error.message);
    }
  }

  // Create indexes
  db.exec(`CREATE INDEX IF NOT EXISTS idx_trips_user_id ON trips(user_id);`);
  db.exec(`CREATE INDEX IF NOT EXISTS idx_trips_share_token ON trips(share_token);`);
  db.exec(`CREATE INDEX IF NOT EXISTS idx_trips_created_at ON trips(created_at DESC);`);

  console.log('✅ SQLite database initialized');
}

// Helper function for queries
export function query(sql: string, params: any[] = []) {
  const db = getDB();
  
  try {
    // Check if it's a SELECT query
    if (sql.trim().toUpperCase().startsWith('SELECT')) {
      const stmt = db.prepare(sql);
      const rows = stmt.all(...params);
      return { rows, rowCount: rows.length };
    } else {
      // INSERT, UPDATE, DELETE
      const stmt = db.prepare(sql);
      const info = stmt.run(...params);
      
      // For INSERT with RETURNING clause (SQLite doesn't support RETURNING)
      if (sql.trim().toUpperCase().startsWith('INSERT') && sql.includes('RETURNING')) {
        // Extract table name
        const match = sql.match(/INSERT INTO (\w+)/i);
        const tableName = match ? match[1] : '';
        
        // Get the last inserted row
        const lastId = info.lastInsertRowid;
        const selectSql = `SELECT * FROM ${tableName} WHERE rowid = ?`;
        const stmt2 = db.prepare(selectSql);
        const row = stmt2.get(lastId);
        return { rows: row ? [row] : [], rowCount: 1 };
      }
      
      return { rows: [], rowCount: info.changes };
    }
  } catch (error) {
    console.error('Database query error:', error);
    throw error;
  }
}

export function closeDB() {
  if (db) {
    db.close();
    db = null;
  }
}
