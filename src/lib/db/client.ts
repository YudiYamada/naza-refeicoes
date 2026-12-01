import Database from "@tauri-apps/plugin-sql";

const DB_URL = "sqlite:naza-refeicoes.db";

let dbInstance: Database | null = null;

async function runMigrations(db: Database): Promise<void> {
  await db.execute(`
    CREATE TABLE IF NOT EXISTS meals (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      price_cents INTEGER NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
}

export async function getDb(): Promise<Database> {
  if (!dbInstance) {
    dbInstance = await Database.load(DB_URL);
    await runMigrations(dbInstance);
  }

  return dbInstance;
}