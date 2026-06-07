# AIChat Backend Server

A standalone Node.js/Express backend server for the AIChat platform with SQLite database, JWT authentication, and REST API endpoints.

## Quick Start (5 Minutes)

### 1. Copy and Setup

```bash
# Copy backend folder
cp -r backend /path/to/your/project

# Navigate to backend
cd backend

# Copy environment file
cp .env.example .env.local

# Edit .env.local and add JWT_SECRET
# Or run setup to auto-generate it
npm run setup
```

### 2. Install Dependencies

```bash
npm install
# or
pnpm install
# or
yarn install
```

### 3. Start Development Server

```bash
npm run dev
```

Server will start at `http://localhost:5000`

### 4. Test the API

```bash
# Health check
curl http://localhost:5000/health

# Register user
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"John","email":"john@example.com","password":"password123"}'
```

## Project Structure

```
backend/
├── src/
│   ├── server.ts              # Main Express server
│   ├── db.ts                  # SQLite database setup
│   ├── utils/
│   │   └── auth.ts            # JWT & password utilities
│   ├── middleware/
│   │   └── auth.ts            # Authentication middleware
│   └── routes/
│       ├── auth.ts            # Auth endpoints
│       ├── chat.ts            # Chat endpoints
│       └── admin.ts           # Admin endpoints
├── scripts/
│   └── setup.js               # Initialization script
├── package.json               # Dependencies
├── tsconfig.json              # TypeScript config
├── .env.example               # Environment template
└── data/                       # SQLite database (auto-created)
    └── aichat.db
```

## Environment Variables

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# JWT Authentication
JWT_SECRET=your_secret_key_here

# Database
DATABASE_URL=./data/aichat.db

# CORS
CORS_ORIGIN=http://localhost:3000

# AI Provider (optional)
OPENAI_API_KEY=sk_test_xxx
```

## API Endpoints

### Authentication

**POST /api/auth/register**
Register a new user
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**POST /api/auth/login**
Login user
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**GET /api/auth/me**
Get current user (requires token)
```bash
curl -H "Authorization: Bearer <token>" \
  http://localhost:5000/api/auth/me
```

**PUT /api/auth/profile**
Update user profile
```json
{
  "name": "Jane Doe"
}
```

**POST /api/auth/change-password**
Change password
```json
{
  "oldPassword": "oldpass123",
  "newPassword": "newpass123"
}
```

### Chat

**POST /api/chat/create**
Create a new chat
```json
{
  "title": "Project Discussion"
}
```

**GET /api/chat/list**
List all user chats

**GET /api/chat/:id**
Get chat with messages

**POST /api/chat/:id/message**
Send message to chat
```json
{
  "content": "Hello, how are you?"
}
```

**DELETE /api/chat/:id**
Delete a chat

### Admin

**GET /api/admin/stats** (Admin only)
Get system statistics

**GET /api/admin/users** (Admin only)
List all users

**GET /api/admin/users/:userId** (Admin only)
Get user details

**DELETE /api/admin/users/:userId** (Admin only)
Delete user

**POST /api/admin/users/:userId/promote** (Admin only)
Promote user to admin

**POST /api/admin/users/:userId/demote** (Admin only)
Demote admin to user

## Database Schema

### users
- `id` (TEXT, PRIMARY KEY)
- `name` (TEXT)
- `email` (TEXT, UNIQUE)
- `password` (TEXT, hashed)
- `role` (TEXT: 'user' or 'admin')
- `created_at` (DATETIME)
- `updated_at` (DATETIME)

### chats
- `id` (TEXT, PRIMARY KEY)
- `user_id` (TEXT, FOREIGN KEY)
- `title` (TEXT)
- `created_at` (DATETIME)
- `updated_at` (DATETIME)

### messages
- `id` (TEXT, PRIMARY KEY)
- `chat_id` (TEXT, FOREIGN KEY)
- `user_id` (TEXT, FOREIGN KEY)
- `content` (TEXT)
- `role` (TEXT: 'user' or 'assistant')
- `created_at` (DATETIME)

### sessions (optional)
- `id` (TEXT, PRIMARY KEY)
- `user_id` (TEXT, FOREIGN KEY)
- `token` (TEXT, UNIQUE)
- `expires_at` (DATETIME)
- `created_at` (DATETIME)

## Authentication

The server uses JWT (JSON Web Tokens) for authentication.

1. User registers or logs in
2. Server returns JWT token
3. Client includes token in Authorization header for protected routes
4. Format: `Authorization: Bearer <token>`

Token expires in 30 days.

## Running in Production

### Build

```bash
npm run build
```

This generates TypeScript output in `dist/` folder.

### Start

```bash
npm start
```

### Environment

Set production environment variables:
```env
NODE_ENV=production
PORT=5000
JWT_SECRET=your_secure_secret_key_here
CORS_ORIGIN=https://yourdomain.com
```

## Connecting Frontend

Update your frontend API calls to use the backend server:

```typescript
const API_BASE = 'http://localhost:5000/api';

// Register
const response = await fetch(`${API_BASE}/auth/register`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ name, email, password })
});

// Protected requests
const response = await fetch(`${API_BASE}/chat/list`, {
  headers: { 'Authorization': `Bearer ${token}` }
});
```

## Switching to Real Database

### PostgreSQL

```bash
npm install pg
```

Update `db.ts`:
```typescript
import pg from 'pg';
const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL
});
```

### MongoDB

```bash
npm install mongoose
```

Update with Mongoose connection:
```typescript
import mongoose from 'mongoose';
await mongoose.connect(process.env.MONGODB_URI!);
```

## Adding Real AI

Replace mock response in `routes/chat.ts`:

```typescript
import { Configuration, OpenAIApi } from 'openai';

const openai = new OpenAIApi(new Configuration({
  apiKey: process.env.OPENAI_API_KEY,
}));

const aiResponse = await openai.createChatCompletion({
  model: 'gpt-3.5-turbo',
  messages: [{ role: 'user', content }],
});
```

## Testing with curl

```bash
# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name":"John",
    "email":"john@test.com",
    "password":"pass123"
  }'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email":"john@test.com",
    "password":"pass123"
  }'

# Create chat (replace TOKEN)
curl -X POST http://localhost:5000/api/chat/create \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{"title":"My Chat"}'

# Send message (replace CHAT_ID and TOKEN)
curl -X POST http://localhost:5000/api/chat/CHAT_ID/message \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{"content":"Hello!"}'
```

## Troubleshooting

### Port already in use
```bash
# Change PORT in .env.local or kill process
lsof -i :5000
kill -9 <PID>
```

### JWT_SECRET not set
```bash
# Run setup script
npm run setup
```

### Database locked
```bash
# Remove old database and restart
rm data/aichat.db
npm run dev
```

### CORS errors
```env
# Update CORS_ORIGIN in .env.local
CORS_ORIGIN=http://localhost:3000
```

## Development Tips

- Use `npm run dev` for hot-reload development
- Check `data/aichat.db` for database inspection
- All timestamps are in UTC
- Passwords are hashed with bcryptjs
- Delete `.env.local` and run `npm run setup` to regenerate

## Deployment

### Vercel

```bash
# Create vercel.json
{
  "buildCommand": "npm install && npm run build",
  "outputDirectory": "dist",
  "framework": "express"
}
```

### Heroku

```bash
heroku create your-app-name
git push heroku main
```

### Docker

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package.json .
RUN npm install
COPY src ./src
RUN npm run build
EXPOSE 5000
CMD ["npm", "start"]
```

## License

MIT
