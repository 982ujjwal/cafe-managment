import Database from 'better-sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import bcrypt from 'bcryptjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const db = new Database(join(__dirname, '../database/cafe.db'));
db.pragma('foreign_keys = ON');

export async function initializeDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT CHECK(role IN ('admin','reception','kitchen')),
      pin TEXT,
      active INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS config (
      key TEXT PRIMARY KEY,
      value TEXT
    );

    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      display_order INTEGER DEFAULT 0,
      active INTEGER DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS dishes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category_id INTEGER,
      name TEXT NOT NULL,
      description TEXT,
      price REAL NOT NULL,
      image_url TEXT,
      available INTEGER DEFAULT 1,
      display_order INTEGER DEFAULT 0,
      FOREIGN KEY(category_id) REFERENCES categories(id)
    );

    CREATE TABLE IF NOT EXISTS tables (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      table_number TEXT UNIQUE,
      qr_code TEXT,
      active INTEGER DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      table_id INTEGER,
      table_number TEXT,
      customer_name TEXT,
      status TEXT DEFAULT 'pending',
      total_amount REAL DEFAULT 0,
      notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER,
      dish_id INTEGER,
      dish_name TEXT,
      quantity INTEGER,
      price REAL,
      notes TEXT,
      FOREIGN KEY(order_id) REFERENCES orders(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS permissions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      role TEXT,
      permission TEXT,
      enabled INTEGER DEFAULT 1,
      UNIQUE(role, permission)
    );
  `);

  const adminExists = db.prepare('SELECT id FROM users WHERE role=?').get('admin');
  if (!adminExists) {
    const hash = await bcrypt.hash('admin123', 10);
    db.prepare('INSERT INTO users(username,password,role) VALUES(?,?,?)').run('admin', hash, 'admin');
    console.log('✅ Default admin created: username=admin, password=admin123');
  }

  const configCount = db.prepare('SELECT COUNT(*) as c FROM config').get().c;
  if (configCount === 0) {
    const defaults = [
      ['cafe_name', 'My Café'],
      ['theme_color', '#FF6B6B'],
      ['whatsapp_number', '']
    ];
    const stmt = db.prepare('INSERT INTO config(key,value) VALUES(?,?)');
    defaults.forEach(([k, v]) => stmt.run(k, v));
  }
}

export default db;