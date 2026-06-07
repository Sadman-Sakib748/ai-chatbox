import { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { prepare, getOne, getAll } from '../utils/database.js';
import { authMiddleware } from '@/middleware/auth.js';


export const chatRoutes = Router();

// Create chat
chatRoutes.post('/create', authMiddleware, (req: Request, res: Response) => {
  const { title } = req.body;

  if (!title) {
    res.status(400).json({ error: 'Title is required' });
    return;
  }

  const id = uuidv4();

  prepare('INSERT INTO chats (id, user_id, title) VALUES (?, ?, ?)')
    .run(id, req.user!.id, title);

  res.status(201).json({
    chat: { id, user_id: req.user!.id, title },
  });
});

// List user chats
chatRoutes.get('/list', authMiddleware, (req: Request, res: Response) => {
  const chats = getAll(
    `SELECT id, title, created_at, updated_at FROM chats 
     WHERE user_id = ? 
     ORDER BY updated_at DESC`,
    [req.user!.id]
  );

  res.json({ chats });
});

// Get chat details
chatRoutes.get('/:id', authMiddleware, (req: Request, res: Response) => {
  const { id } = req.params;

  const chat = getOne('SELECT * FROM chats WHERE id = ? AND user_id = ?', [id, req.user!.id]);

  if (!chat) {
    res.status(404).json({ error: 'Chat not found' });
    return;
  }

  const messages = getAll(
    'SELECT id, content, role, created_at FROM messages WHERE chat_id = ? ORDER BY created_at ASC',
    [id]
  );

  res.json({ chat, messages });
});

// Send message
chatRoutes.post('/:id/message', authMiddleware, (req: Request, res: Response) => {
  const { id } = req.params;
  const { content } = req.body;

  if (!content) {
    res.status(400).json({ error: 'Content is required' });
    return;
  }

  // Verify chat exists and belongs to user
  const chat = getOne('SELECT id FROM chats WHERE id = ? AND user_id = ?', [id, req.user!.id]);

  if (!chat) {
    res.status(404).json({ error: 'Chat not found' });
    return;
  }

  // Save user message
  const messageId = uuidv4();
  prepare('INSERT INTO messages (id, chat_id, user_id, content, role) VALUES (?, ?, ?, ?, ?)')
    .run(messageId, id, req.user!.id, content, 'user');

  // Simulate AI response
  const aiResponseId = uuidv4();
  const aiResponse = generateMockAIResponse(content);

  prepare('INSERT INTO messages (id, chat_id, user_id, content, role) VALUES (?, ?, ?, ?, ?)')
    .run(aiResponseId, id, req.user!.id, aiResponse, 'assistant');

  // Update chat timestamp
  prepare('UPDATE chats SET updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(id);

  res.status(201).json({
    messages: [
      { id: messageId, content, role: 'user', created_at: new Date().toISOString() },
      { id: aiResponseId, content: aiResponse, role: 'assistant', created_at: new Date().toISOString() },
    ],
  });
});

// Delete chat
chatRoutes.delete('/:id', authMiddleware, (req: Request, res: Response) => {
  const { id } = req.params;

  const chat = getOne('SELECT id FROM chats WHERE id = ? AND user_id = ?', [id, req.user!.id]);

  if (!chat) {
    res.status(404).json({ error: 'Chat not found' });
    return;
  }

  prepare('DELETE FROM messages WHERE chat_id = ?').run(id);
  prepare('DELETE FROM chats WHERE id = ?').run(id);

  res.json({ message: 'Chat deleted' });
});

function generateMockAIResponse(userMessage: string): string {
  const responses = [
    `That's an interesting question about "${userMessage}". Let me help you with that.`,
    `I understand you're asking about "${userMessage}". Here are some thoughts on this topic.`,
    `Great question! Regarding "${userMessage}", I can provide some insights.`,
    `Thank you for asking about "${userMessage}". Based on my knowledge...`,
    `This is a great point about "${userMessage}". I think the key is...`,
  ];

  return responses[Math.floor(Math.random() * responses.length)];
}
