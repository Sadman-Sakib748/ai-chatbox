import { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { prepare, getOne } from '../utils/database.js';
import { generateToken, hashPassword, comparePassword } from '../utils/auth.js';
import { authMiddleware } from '../middleware/auth.js';

export const authRoutes = Router();

// Register
authRoutes.post('/register', (req: Request, res: Response) => {
  const { name, email, password } = req.body;


  if (!name || !email || !password) {
    res.status(400).json({ error: 'Name, email, and password are required' });
    return;
  }

  if (password.length < 6) {
    res.status(400).json({ error: 'Password must be at least 6 characters' });
    return;
  }

  // Check if user exists
  const existing = getOne('SELECT id FROM users WHERE email = ?', [email]);
  if (existing) {
    res.status(400).json({ error: 'User already exists' });
    return;
  }

  const id = uuidv4();
  const hashedPassword = hashPassword(password);

  prepare('INSERT INTO users (id, name, email, password) VALUES (?, ?, ?, ?)')
    .run(id, name, email, hashedPassword);

  const token = generateToken({ id, email, role: 'user' });

  res.status(201).json({
    user: { id, name, email, role: 'user' },
    token,
  });
});

// Login
authRoutes.post('/login', (req: Request, res: Response) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400).json({ error: 'Email and password are required' });
    return;
  }

  const user = getOne('SELECT * FROM users WHERE email = ?', [email]);

  if (!user) {
    res.status(401).json({ error: 'Invalid credentials' });
    return;
  }

  const isPasswordValid = comparePassword(password, user.password);
  if (!isPasswordValid) {
    res.status(401).json({ error: 'Invalid credentials' });
    return;
  }

  const token = generateToken({ id: user.id, email: user.email, role: user.role });

  res.json({
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
    token,
  });
});

// Get current user
authRoutes.get('/me', authMiddleware, (req: Request, res: Response) => {
  const user = getOne('SELECT id, name, email, role FROM users WHERE id = ?', [req.user!.id]);
  console.log(user, "sdffgd")
  if (!user) {
    res.status(404).json({ error: 'User not found' });
    return;
  }

  res.json({ user });
});

// Update profile
authRoutes.put('/profile', authMiddleware, (req: Request, res: Response) => {
  const { name } = req.body;

  if (!name) {
    res.status(400).json({ error: 'Name is required' });
    return;
  }

  prepare('UPDATE users SET name = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
    .run(name, req.user!.id);

  const user = getOne('SELECT id, name, email, role FROM users WHERE id = ?', [req.user!.id]);

  res.json({ user });
});

// Change password
authRoutes.post('/change-password', authMiddleware, (req: Request, res: Response) => {
  const { oldPassword, newPassword } = req.body;

  if (!oldPassword || !newPassword) {
    res.status(400).json({ error: 'Old password and new password are required' });
    return;
  }

  if (newPassword.length < 6) {
    res.status(400).json({ error: 'New password must be at least 6 characters' });
    return;
  }

  const user = getOne('SELECT password FROM users WHERE id = ?', [req.user!.id]);

  if (!user) {
    res.status(404).json({ error: 'User not found' });
    return;
  }

  const isPasswordValid = comparePassword(oldPassword, user.password);
  if (!isPasswordValid) {
    res.status(401).json({ error: 'Invalid password' });
    return;
  }

  const hashedPassword = hashPassword(newPassword);
  prepare('UPDATE users SET password = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
    .run(hashedPassword, req.user!.id);

  res.json({ message: 'Password changed successfully' });
});
