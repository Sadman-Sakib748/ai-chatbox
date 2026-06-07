# Backend Server - Quick Start Guide

## Installation (2 Minutes)

### Step 1: Copy Backend Folder
```bash
# Copy the entire backend folder to your project
cp -r backend /your/project/path
cd backend
```

### Step 2: Setup Environment
```bash
# Copy template
cp .env.example .env.local

# Auto-generate secrets
npm run setup
```

### Step 3: Install & Run
```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

**Done!** Server running at `http://localhost:5000`

## Testing (1 Minute)

### Health Check
```bash
curl http://localhost:5000/health
```

### Register User
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123"
  }'
```

Response:
```json
{
  "user": {
    "id": "uuid-here",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user"
  },
  "token": "eyJhbGciOiJIUzI1NiI..."
}
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

### Create Chat (use token from register/login)
```bash
curl -X POST http://localhost:5000/api/chat/create \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "title": "My First Chat"
  }'
```

## Environment Variables Explained

```env
PORT=5000                              # Server port
NODE_ENV=development                   # development or production
JWT_SECRET=auto-generated              # DO NOT SHARE!
DATABASE_URL=./data/aichat.db         # SQLite file location
CORS_ORIGIN=http://localhost:3000     # Frontend URL
OPENAI_API_KEY=sk_...                 # Optional: for real AI
```

## File Structure Explained

```
backend/
├── src/server.ts          - Main Express app
├── src/db.ts              - Database initialization
├── src/routes/            - API endpoints
├── src/middleware/        - Authentication
├── src/utils/             - Helper functions
├── package.json           - Dependencies
├── .env.example           - Template
├── .env.local             - Your secrets (auto-created)
└── data/aichat.db         - Database (auto-created)
```

## Common Issues

### "Port 5000 already in use"
```bash
# Change port in .env.local
PORT=5001
```

### "JWT_SECRET not found"
```bash
# Run setup
npm run setup
```

### "CORS error from frontend"
```bash
# Update .env.local
CORS_ORIGIN=http://YOUR_FRONTEND_URL
```

## Next Steps

1. ✓ Backend running at `http://localhost:5000`
2. Update frontend to call backend instead of local API
3. Test with frontend registration/login
4. Add real database (PostgreSQL/MongoDB)
5. Add real AI (OpenAI/Claude)
6. Deploy to production

## Connecting Frontend

Replace all API calls in frontend:

**Before (local API routes):**
```javascript
const res = await fetch('/api/auth/login', ...)
```

**After (backend server):**
```javascript
const res = await fetch('http://localhost:5000/api/auth/login', ...)
```

Or use environment variable:
```javascript
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api'
const res = await fetch(`${API_URL}/auth/login`, ...)
```

## Commands

```bash
npm run dev           # Start development server with hot reload
npm run build         # Build to dist/
npm start             # Run production build
npm run setup         # Initialize environment & secrets
```

## That's it! 🎉

Your backend is ready to use. Start developing!
