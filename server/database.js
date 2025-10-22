import sqlite3Pkg from "sqlite3";
import path from "path";
import { fileURLToPath } from "url";

// ✅ Same as __dirname in CommonJS
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ✅ Initialize verbose mode
const sqlite3 = sqlite3Pkg.verbose();

const dbPath = path.resolve(__dirname, "agent-flow.db");
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error("Error opening database:", err.message);
  } else {
    console.log("Connected to the SQLite database.");
    initDb();
  }
});

function initDb() {
  const createTableSql = `
    CREATE TABLE IF NOT EXISTS workflows (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      content TEXT NOT NULL
    );
  `;
  db.run(createTableSql, (err) => {
    if (err) {
      console.error("Error creating table:", err.message);
    } else {
      console.log("Workflows table is ready.");
    }
  });
}

export default db;
