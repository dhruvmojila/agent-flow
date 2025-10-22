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
    db.run("PRAGMA foreign_keys = ON;"); // Enable foreign key support
    initDb();
  }
});

function initDb() {
  const createWorkflowsTable = `
    CREATE TABLE IF NOT EXISTS workflows (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      content TEXT NOT NULL
    );
  `;
  db.run(createWorkflowsTable, (err) => {
    if (err) {
      console.error("Error creating workflows table:", err.message);
    } else {
      console.log("Workflows table is ready.");
    }
  });

  const createExecutionLogsTable = `
    CREATE TABLE IF NOT EXISTS execution_logs (
      id TEXT PRIMARY KEY,
      workflow_id TEXT NOT NULL,
      status TEXT NOT NULL,
      started_at TEXT NOT NULL,
      ended_at TEXT,
      logs TEXT,
      FOREIGN KEY (workflow_id) REFERENCES workflows (id) ON DELETE CASCADE
    );
  `;
  db.run(createExecutionLogsTable, (err) => {
    if (err) {
      console.error("Error creating execution_logs table:", err.message);
    } else {
      console.log("Execution logs table is ready.");
    }
  });

  const createCredentialsTable = `
    CREATE TABLE IF NOT EXISTS credentials (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      type TEXT NOT NULL,
      encrypted_data TEXT NOT NULL
    );
  `;
  db.run(createCredentialsTable, (err) => {
    if (err) {
      console.error("Error creating credentials table:", err.message);
    } else {
      console.log("Credentials table is ready.");
    }
  });
}

export default db;
