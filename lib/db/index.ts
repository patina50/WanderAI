// Export SQLite functions
export { query, getDB, closeDB } from './sqlite';

// For compatibility
export async function initializeDatabase() {
  const { getDB } = require('./sqlite');
  getDB(); // This will initialize the database
  console.log('Database initialized successfully');
}

export async function closePool() {
  const { closeDB } = require('./sqlite');
  closeDB();
}
