import bcrypt from 'bcryptjs';
import db from './database.js';

export async function authenticateUser(username, password) {
  const user = db.prepare('SELECT * FROM users WHERE username=? AND active=1').get(username);
  if (!user) return null;
  const valid = await bcrypt.compare(password, user.password);
  return valid ? { id: user.id, username: user.username, role: user.role } : null;
}

export async function authenticateWithPin(pin) {
  const user = db.prepare('SELECT * FROM users WHERE pin=? AND active=1').get(pin);
  return user ? { id: user.id, username: user.username, role: user.role } : null;
}

export function requireAuth(req, res, next) {
  if (!req.session.user) return res.status(401).json({ error: 'Unauthorized' });
  next();
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.session.user || !roles.includes(req.session.user.role)) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    next();
  };
}