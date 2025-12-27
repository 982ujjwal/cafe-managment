import express from 'express';
import session from 'express-session';
import cors from 'cors';
import dotenv from 'dotenv';
import db, { initializeDatabase } from './database.js';
import { authenticateUser, authenticateWithPin, requireAuth, requireRole } from './auth.js';
import QRCode from 'qrcode';
import bcrypt from 'bcryptjs';

dotenv.config();
const app = express();
const PORT = process.env.PORT || 3000;

await initializeDatabase();

app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5173', credentials: true }));
app.use(express.json());
app.use(session({
  secret: process.env.SESSION_SECRET || 'secret',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 24*60*60*1000 }
}));

// AUTH
app.post('/api/auth/login', async (req, res) => {
  const user = await authenticateUser(req.body.username, req.body.password);
  if (!user) return res.status(401).json({ error: 'Invalid credentials' });
  req.session.user = user;
  res.json({ user });
});

app.post('/api/auth/pin-login', async (req, res) => {
  const user = await authenticateWithPin(req.body.pin);
  if (!user) return res.status(401).json({ error: 'Invalid PIN' });
  req.session.user = user;
  res.json({ user });
});

app.post('/api/auth/logout', (req, res) => {
  req.session.destroy();
  res.json({ message: 'Logged out' });
});

app.get('/api/auth/me', requireAuth, (req, res) => {
  res.json({ user: req.session.user });
});

// CONFIG
app.get('/api/config', (req, res) => {
  const configs = db.prepare('SELECT key,value FROM config').all();
  res.json(configs.reduce((a,{key,value})=>{a[key]=value;return a;},{}));
});

app.put('/api/admin/config', requireAuth, requireRole('admin'), (req, res) => {
  const stmt = db.prepare('INSERT OR REPLACE INTO config(key,value) VALUES(?,?)');
  Object.entries(req.body).forEach(([k,v]) => stmt.run(k, String(v)));
  res.json({ success: true });
});

// ADMIN - Categories
app.get('/api/admin/categories', requireAuth, requireRole('admin'), (req, res) => {
  res.json(db.prepare('SELECT * FROM categories ORDER BY display_order').all());
});

app.post('/api/admin/categories', requireAuth, requireRole('admin'), (req, res) => {
  const {name, display_order} = req.body;
  const r = db.prepare('INSERT INTO categories(name,display_order) VALUES(?,?)').run(name, display_order||0);
  res.json({id: r.lastInsertRowid, name, display_order});
});

app.put('/api/admin/categories/:id', requireAuth, requireRole('admin'), (req, res) => {
  const {name, display_order, active} = req.body;
  db.prepare('UPDATE categories SET name=?,display_order=?,active=? WHERE id=?')
    .run(name, display_order, active?1:0, req.params.id);
  res.json({success:true});
});

app.delete('/api/admin/categories/:id', requireAuth, requireRole('admin'), (req, res) => {
  db.prepare('DELETE FROM categories WHERE id=?').run(req.params.id);
  res.json({success:true});
});

// ADMIN - Dishes
app.get('/api/admin/dishes', requireAuth, requireRole('admin'), (req, res) => {
  res.json(db.prepare('SELECT d.*,c.name as category_name FROM dishes d LEFT JOIN categories c ON d.category_id=c.id ORDER BY d.display_order').all());
});

app.post('/api/admin/dishes', requireAuth, requireRole('admin'), (req, res) => {
  const {category_id, name, description, price, image_url, display_order} = req.body;
  const r = db.prepare('INSERT INTO dishes(category_id,name,description,price,image_url,display_order) VALUES(?,?,?,?,?,?)')
    .run(category_id, name, description||'', price, image_url||'', display_order||0);
  res.json({id: r.lastInsertRowid, ...req.body});
});

app.put('/api/admin/dishes/:id', requireAuth, requireRole('admin'), (req, res) => {
  const {category_id, name, description, price, image_url, available, display_order} = req.body;
  db.prepare('UPDATE dishes SET category_id=?,name=?,description=?,price=?,image_url=?,available=?,display_order=? WHERE id=?')
    .run(category_id, name, description, price, image_url, available?1:0, display_order, req.params.id);
  res.json({success:true});
});

app.delete('/api/admin/dishes/:id', requireAuth, requireRole('admin'), (req, res) => {
  db.prepare('DELETE FROM dishes WHERE id=?').run(req.params.id);
  res.json({success:true});
});

// ADMIN - Tables
app.get('/api/admin/tables', requireAuth, requireRole('admin'), (req, res) => {
  res.json(db.prepare('SELECT * FROM tables ORDER BY table_number').all());
});

app.post('/api/admin/tables', requireAuth, requireRole('admin'), async (req, res) => {
  const {table_number} = req.body;
  const url = `${process.env.FRONTEND_URL}/order/${table_number}`;
  const qr = await QRCode.toDataURL(url);
  const r = db.prepare('INSERT INTO tables(table_number,qr_code) VALUES(?,?)').run(table_number, qr);
  res.json({id: r.lastInsertRowid, table_number, qr_code: qr});
});

app.delete('/api/admin/tables/:id', requireAuth, requireRole('admin'), (req, res) => {
  db.prepare('DELETE FROM tables WHERE id=?').run(req.params.id);
  res.json({success:true});
});

// ADMIN - Users
app.get('/api/admin/users', requireAuth, requireRole('admin'), (req, res) => {
  res.json(db.prepare('SELECT id,username,role,pin,active,created_at FROM users').all());
});

app.post('/api/admin/users', requireAuth, requireRole('admin'), async (req, res) => {
  const {username, password, role, pin} = req.body;
  const hash = await bcrypt.hash(password, 10);
  const r = db.prepare('INSERT INTO users(username,password,role,pin) VALUES(?,?,?,?)').run(username, hash, role, pin||null);
  res.json({id: r.lastInsertRowid, username, role});
});

app.put('/api/admin/users/:id', requireAuth, requireRole('admin'), async (req, res) => {
  const {password, role, pin, active} = req.body;
  if (password) {
    const hash = await bcrypt.hash(password, 10);
    db.prepare('UPDATE users SET password=?,role=?,pin=?,active=? WHERE id=?').run(hash, role, pin||null, active?1:0, req.params.id);
  } else {
    db.prepare('UPDATE users SET role=?,pin=?,active=? WHERE id=?').run(role, pin||null, active?1:0, req.params.id);
  }
  res.json({success:true});
});

// RECEPTION - Orders
app.get('/api/reception/orders', requireAuth, requireRole('admin','reception'), (req, res) => {
  res.json(db.prepare("SELECT * FROM orders WHERE status NOT IN ('served','cancelled') ORDER BY created_at DESC").all());
});

app.get('/api/reception/orders/:id', requireAuth, requireRole('admin','reception'), (req, res) => {
  const order = db.prepare('SELECT * FROM orders WHERE id=?').get(req.params.id);
  const items = db.prepare('SELECT * FROM order_items WHERE order_id=?').all(req.params.id);
  res.json({...order, items});
});

app.put('/api/reception/orders/:id', requireAuth, requireRole('admin','reception'), (req, res) => {
  const {status, notes} = req.body;
  db.prepare('UPDATE orders SET status=?,notes=?,updated_at=CURRENT_TIMESTAMP WHERE id=?').run(status, notes, req.params.id);
  res.json({success:true});
});

// KITCHEN - Orders
app.get('/api/kitchen/orders', requireAuth, requireRole('admin','kitchen'), (req, res) => {
  const orders = db.prepare("SELECT * FROM orders WHERE status IN ('pending','confirmed','preparing') ORDER BY created_at").all();
  const result = orders.map(o => ({...o, items: db.prepare('SELECT * FROM order_items WHERE order_id=?').all(o.id)}));
  res.json(result);
});

app.patch('/api/kitchen/orders/:id/status', requireAuth, requireRole('admin','kitchen'), (req, res) => {
  db.prepare('UPDATE orders SET status=?,updated_at=CURRENT_TIMESTAMP WHERE id=?').run(req.body.status, req.params.id);
  res.json({success:true});
});

// CUSTOMER - Public
app.get('/api/customer/menu/:tableNumber?', (req, res) => {
  const categories = db.prepare('SELECT * FROM categories WHERE active=1 ORDER BY display_order').all();
  const dishes = db.prepare('SELECT d.* FROM dishes d JOIN categories c ON d.category_id=c.id WHERE d.available=1 AND c.active=1 ORDER BY d.display_order').all();
  const menu = categories.map(c => ({...c, dishes: dishes.filter(d => d.category_id === c.id)}));
  res.json({menu, tableNumber: req.params.tableNumber});
});

app.post('/api/customer/orders', (req, res) => {
  const {table_number, customer_name, items, notes} = req.body;
  if (!items?.length) return res.status(400).json({error: 'No items'});
  
  const total = items.reduce((s,i) => s + (i.price * i.quantity), 0);
  const table = db.prepare('SELECT id FROM tables WHERE table_number=?').get(table_number);
  const r = db.prepare('INSERT INTO orders(table_id,table_number,customer_name,total_amount,notes,status) VALUES(?,?,?,?,?,?)').run(table?.id||null, table_number, customer_name||'', total, notes||'', 'pending');
  
  const stmt = db.prepare('INSERT INTO order_items(order_id,dish_id,dish_name,quantity,price,notes) VALUES(?,?,?,?,?,?)');
  items.forEach(i => stmt.run(r.lastInsertRowid, i.dish_id, i.dish_name, i.quantity, i.price, i.notes||''));
  
  res.json({success: true, orderId: r.lastInsertRowid, message: 'Order placed successfully!'});
});

app.listen(PORT, () => {
  console.log(`\n🚀 Server: http://localhost:${PORT}`);
  console.log(`📊 Database: SQLite`);
  console.log(`🔐 Admin: username=admin, password=admin123\n`);
});