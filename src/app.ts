import express from 'express';
import cors from 'cors';
import 'express-async-errors';

import { authRoutes } from './routes/auth.js';
import { chatRoutes } from './routes/chat.js';
import { adminRoutes } from './routes/admin.js';

const app = express();

// Middleware
app.use(express.json());

app.use(
    cors({
        origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
        credentials: true,
    })
);

// Health Check
app.get('/health', (req, res) => {
    res.json({
        status: 'ok',
        timestamp: new Date().toISOString(),
    });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/admin', adminRoutes);

// Error Handler
app.use(
    (
        err: any,
        req: express.Request,
        res: express.Response,
        next: express.NextFunction
    ) => {
        console.error(err);

        res.status(err.status || 500).json({
            success: false,
            message: err.message || 'Internal Server Error',
        });
    }
);

// 404 Handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Route Not Found',
    });
});

export default app;