import express from 'express';
import http from 'http';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import path from 'path';
import mongoose from 'mongoose';
import { Server as SocketIOServer } from 'socket.io';

import authRoutes from './routes/authRoutes';
import cameraRoutes from './routes/cameraRoutes';
import alertRoutes from './routes/alertRoutes';
import analyticsRoutes from './routes/analyticsRoutes';
import reportRoutes from './routes/reportRoutes';
import { initWebSocketBridge } from './websockets/socketServer';

const app = express();
const server = http.createServer(app);

const io = new SocketIOServer(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

// Middleware
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Rate Limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  message: { error: 'Too many requests from this IP, please try again later.' }
});
app.use('/api/', limiter);

// Serve generated reports statically
app.use('/reports', express.static(path.join(__dirname, '../public/reports')));

// API Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/cameras', cameraRoutes);
app.use('/api/v1/alerts', alertRoutes);
app.use('/api/v1/analytics', analyticsRoutes);
app.use('/api/v1/reports', reportRoutes);

app.get('/health', (req, res) => {
  res.json({
    status: 'OPERATIONAL',
    service: 'SENTRY AI Express Backend',
    timestamp: new Date()
  });
});

// Initialize WebSocket Telemetry Bridge
initWebSocketBridge(io);

// MongoDB Database Connection with Graceful Fallback
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/sentry_ai_db';

mongoose
  .connect(MONGO_URI)
  .then(() => console.log('[MongoDB] Successfully connected to SENTRY AI database'))
  .catch((err) => console.log('[MongoDB Warning] MongoDB offline. Running with in-memory state models.'));

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`=======================================================`);
  console.log(`   SENTRY AI Backend Server Running on Port ${PORT}`);
  console.log(`   API Endpoint: http://localhost:${PORT}/api/v1`);
  console.log(`   WebSocket Server Ready`);
  console.log(`=======================================================`);
});
