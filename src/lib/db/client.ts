import Database from "@tauri-apps/plugin-sql";

const DB_URL = "sqlite:naza-refeicoes.db";

let dbPromise: Promise<Database> | null = null;

async function runMigrations(db: Database): Promise<void> {
  await db.execute("PRAGMA foreign_keys = ON");
  await db.execute(`
    CREATE TABLE IF NOT EXISTS meals (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      price_cents INTEGER NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
  await db.execute(`
    CREATE TABLE IF NOT EXISTS clients (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      address TEXT NOT NULL,
      balance_cents INTEGER NOT NULL DEFAULT 0 CHECK (balance_cents >= 0),
      orders_count INTEGER NOT NULL DEFAULT 0 CHECK (orders_count >= 0),
      lifetime_orders INTEGER NOT NULL DEFAULT 0 CHECK (lifetime_orders >= 0),
      registered_at TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
  await db.execute(`
    CREATE TABLE IF NOT EXISTS client_phones (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
      phone TEXT NOT NULL,
      position INTEGER NOT NULL DEFAULT 0
    );
  `);
  await db.execute(`
    CREATE TABLE IF NOT EXISTS client_addresses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
      address TEXT NOT NULL,
      position INTEGER NOT NULL DEFAULT 0
    );
  `);
  await db.execute(`
    CREATE TABLE IF NOT EXISTS client_location_info (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
      info TEXT NOT NULL,
      position INTEGER NOT NULL DEFAULT 0
    );
  `);
  await db.execute(`
    CREATE TABLE IF NOT EXISTS client_orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
      order_number TEXT NOT NULL,
      order_date TEXT NOT NULL,
      summary TEXT NOT NULL,
      payment_method TEXT NOT NULL,
      total_cents INTEGER NOT NULL CHECK (total_cents >= 0),
      status TEXT NOT NULL,
      payment_status TEXT NOT NULL CHECK (payment_status IN ('credit', 'paid')),
      UNIQUE (client_id, order_number)
    );
  `);
  await db.execute(`
    CREATE TABLE IF NOT EXISTS client_order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL REFERENCES client_orders(id) ON DELETE CASCADE,
      item TEXT NOT NULL,
      position INTEGER NOT NULL DEFAULT 0
    );
  `);
}

export async function getDb(): Promise<Database> {
  if (!dbPromise) {
    dbPromise = Database.load(DB_URL)
      .then(async (db) => {
        await runMigrations(db);
        return db;
      })
      .catch((error: unknown) => {
        dbPromise = null;
        throw error;
      });
  }

  return dbPromise;
}
