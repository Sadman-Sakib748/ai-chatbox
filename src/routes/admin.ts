import { Router, Request, Response } from 'express';
import { prepare, getOne, getAll } from '../utils/database.js';
import { authMiddleware, adminMiddleware } from '../middleware/auth.js';

export const adminRoutes = Router();

// Get statistics
adminRoutes.get('/stats', authMiddleware, adminMiddleware, (req: Request, res: Response) => {
  const totalUsers = getOne('SELECT COUNT(*) as count FROM users', []) as any;
  const activeUsers = getOne(
    'SELECT COUNT(DISTINCT user_id) as count FROM chats WHERE created_at >= datetime("now", "-30 days")',
    []
  ) as any;
  const totalChats = getOne('SELECT COUNT(*) as count FROM chats', []) as any;
  const totalMessages = getOne('SELECT COUNT(*) as count FROM messages', []) as any;

  res.json({
    stats: {
      totalUsers: totalUsers?.count || 0,
      activeUsers: activeUsers?.count || 0,
      totalChats: totalChats?.count || 0,
      totalMessages: totalMessages?.count || 0,
    },
  });
});

// Get all users
adminRoutes.get('/users', authMiddleware, adminMiddleware, (req: Request, res: Response) => {
  const users = getAll(`
    SELECT 
      u.id, 
      u.name, 
      u.email, 
      u.role, 
      u.created_at,
      COUNT(c.id) as chat_count
    FROM users u
    LEFT JOIN chats c ON u.id = c.user_id
    GROUP BY u.id
    ORDER BY u.created_at DESC
  `);

  res.json({ users });
});

// Get user details
adminRoutes.get('/users/:userId', authMiddleware, adminMiddleware, (req: Request, res: Response) => {
  const { userId } = req.params;

  const user = getOne('SELECT id, name, email, role, created_at FROM users WHERE id = ?', [userId]);

  if (!user) {
    res.status(404).json({ error: 'User not found' });
    return;
  }

  const chats = getAll('SELECT id, title, created_at FROM chats WHERE user_id = ? ORDER BY created_at DESC', [
    userId,
  ]);

  const messageCount = getOne('SELECT COUNT(*) as count FROM messages WHERE user_id = ?', [userId]) as any;

  res.json({
    user,
    stats: {
      chatCount: chats.length,
      messageCount: messageCount?.count || 0,
    },
    chats,
  });
});

// Delete user
adminRoutes.delete('/users/:userId', authMiddleware, adminMiddleware, (req: Request, res: Response) => {
  const { userId } = req.params;

  if (userId === req.user!.id) {
    res.status(400).json({ error: 'Cannot delete your own account' });
    return;
  }

  const user = getOne('SELECT id FROM users WHERE id = ?', [userId]);
  if (!user) {
    res.status(404).json({ error: 'User not found' });
    return;
  }

  prepare('DELETE FROM users WHERE id = ?').run(userId);

  res.json({ message: 'User deleted successfully' });
});

// Promote user to admin
adminRoutes.post('/users/:userId/promote', authMiddleware, adminMiddleware, (req: Request, res: Response) => {
  const { userId } = req.params;

  if (userId === req.user!.id) {
    res.status(400).json({ error: 'Cannot change your own role' });
    return;
  }

  const user = getOne('SELECT id, role FROM users WHERE id = ?', [userId]) as any;
  if (!user) {
    res.status(404).json({ error: 'User not found' });
    return;
  }

  if (user.role === 'admin') {
    res.status(400).json({ error: 'User is already admin' });
    return;
  }

  prepare('UPDATE users SET role = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run('admin', userId);

  res.json({ message: 'User promoted to admin' });
});

// Demote admin to user
adminRoutes.post('/users/:userId/demote', authMiddleware, adminMiddleware, (req: Request, res: Response) => {
  const { userId } = req.params;

  if (userId === req.user!.id) {
    res.status(400).json({ error: 'Cannot change your own role' });
    return;
  }

  const user = getOne('SELECT id, role FROM users WHERE id = ?', [userId]) as any;
  if (!user) {
    res.status(404).json({ error: 'User not found' });
    return;
  }

  if (user.role !== 'admin') {
    res.status(400).json({ error: 'User is not an admin' });
    return;
  }

  prepare('UPDATE users SET role = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run('user', userId);

  res.json({ message: 'Admin demoted to user' });
});
