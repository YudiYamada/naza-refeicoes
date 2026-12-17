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
    CREATE TABLE IF NOT EXISTS app_settings (
      setting_key TEXT PRIMARY KEY,
      setting_value TEXT NOT NULL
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
      paid_cents INTEGER NOT NULL DEFAULT 0 CHECK (paid_cents >= 0),
      balance_used_cents INTEGER NOT NULL DEFAULT 0 CHECK (balance_used_cents >= 0),
      status TEXT NOT NULL,
      payment_status TEXT NOT NULL CHECK (payment_status IN ('credit', 'paid')),
      items_json TEXT NOT NULL DEFAULT '[]',
      delivery_time TEXT NOT NULL DEFAULT '',
      delivery_address TEXT NOT NULL DEFAULT '',
      notes TEXT NOT NULL DEFAULT '',
      completed_at TEXT,
      UNIQUE (client_id, order_number)
    );
  `);
  const orderColumns = new Set(
    (
      await db.select<{ name: string }[]>("PRAGMA table_info(client_orders)")
    ).map((column) => column.name),
  );

  if (!orderColumns.has("items_json")) {
    await db.execute(
      "ALTER TABLE client_orders ADD COLUMN items_json TEXT NOT NULL DEFAULT '[]'",
    );
  }
  if (!orderColumns.has("delivery_time")) {
    await db.execute(
      "ALTER TABLE client_orders ADD COLUMN delivery_time TEXT NOT NULL DEFAULT ''",
    );
  }
  if (!orderColumns.has("delivery_address")) {
    await db.execute(
      "ALTER TABLE client_orders ADD COLUMN delivery_address TEXT NOT NULL DEFAULT ''",
    );
  }
  if (!orderColumns.has("notes")) {
    await db.execute(
      "ALTER TABLE client_orders ADD COLUMN notes TEXT NOT NULL DEFAULT ''",
    );
  }
  if (!orderColumns.has("paid_cents")) {
    await db.execute(
      "ALTER TABLE client_orders ADD COLUMN paid_cents INTEGER NOT NULL DEFAULT 0 CHECK (paid_cents >= 0)",
    );
  }
  if (!orderColumns.has("balance_used_cents")) {
    await db.execute(
      "ALTER TABLE client_orders ADD COLUMN balance_used_cents INTEGER NOT NULL DEFAULT 0 CHECK (balance_used_cents >= 0)",
    );
  }
  if (!orderColumns.has("completed_at")) {
    await db.execute("ALTER TABLE client_orders ADD COLUMN completed_at TEXT");
  }
  await db.execute(`
    UPDATE client_orders
    SET paid_cents = total_cents
    WHERE payment_status = 'paid' AND paid_cents = 0
  `);
  await db.execute(`
    UPDATE client_orders
    SET payment_method = 'Pix'
    WHERE payment_status = 'paid' AND payment_method = 'Fiado'
  `);
  await db.execute(
    "CREATE INDEX IF NOT EXISTS idx_client_orders_date ON client_orders(order_date)",
  );
  await db.execute(`
    CREATE TRIGGER IF NOT EXISTS trg_client_orders_insert_count
    AFTER INSERT ON client_orders
    BEGIN
      UPDATE clients
      SET orders_count = orders_count + 1,
          lifetime_orders = lifetime_orders + 1,
          updated_at = datetime('now')
      WHERE id = NEW.client_id;
    END;
  `);
  await db.execute(`
    CREATE TRIGGER IF NOT EXISTS trg_client_orders_update_client_count
    AFTER UPDATE OF client_id ON client_orders
    WHEN OLD.client_id <> NEW.client_id
    BEGIN
      UPDATE clients
      SET orders_count = max(orders_count - 1, 0),
          lifetime_orders = max(lifetime_orders - 1, 0),
          updated_at = datetime('now')
      WHERE id = OLD.client_id;

      UPDATE clients
      SET orders_count = orders_count + 1,
          lifetime_orders = lifetime_orders + 1,
          updated_at = datetime('now')
      WHERE id = NEW.client_id;
    END;
  `);
  await db.execute(`
    CREATE TRIGGER IF NOT EXISTS trg_client_orders_delete_count
    AFTER DELETE ON client_orders
    BEGIN
      UPDATE clients
      SET orders_count = max(orders_count - 1, 0),
          lifetime_orders = max(lifetime_orders - 1, 0),
          updated_at = datetime('now')
      WHERE id = OLD.client_id;
    END;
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
