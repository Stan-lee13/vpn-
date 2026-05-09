import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import morgan from 'morgan';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import dotenv from 'dotenv';
import cluster from 'cluster';
import os from 'os';

import { connectDatabase } from '@/database/connection';
import { connectRedis } from '@/services/redis';
import { logger } from '@/utils/logger';
import { errorHandler } from '@/middleware/errorHandler';
import { authMiddleware } from '@/middleware/auth';
import { validateRequest } from '@/middleware/validation';

// Routes
import authRoutes from '@/routes/auth';
import userRoutes from '@/routes/users';
import vpnRoutes from '@/routes/vpn';
import nodeRoutes from '@/routes/nodes';
import aiRoutes from '@/routes/ai';
import securityRoutes from '@/routes/security';
import mixnetRoutes from '@/routes/mixnet';
import blockchainRoutes from '@/routes/blockchain';
import personaRoutes from '@/routes/persona';
import monitoringRoutes from '@/routes/monitoring';

// WebSocket handlers
import { handleSocketConnections } from '@/services/websocket';

// Load environment variables
dotenv.config();

const app = express();
const server = createServer(app);
const io = new SocketIOServer(server, {
  cors: {
    origin: process.env.CORS_ORIGIN?.split(',') || ['http://localhost:3000'],
    methods: ['GET', 'POST'],
    credentials: true
  }
});

// Configuration
const PORT = process.env.PORT || 3000;
const NODE_ENV = process.env.NODE_ENV || 'development';
const NUM_CPUS = process.env.WEB_CONCURRENCY ? parseInt(process.env.WEB_CONCURRENCY) : os.cpus().length;

// Security middleware
app.use(helmet({
  contentSecurityPolicy: process.env.HELMET_CSP_ENABLED === 'true' ? undefined : false,
  crossOriginEmbedderPolicy: false
}));

// CORS configuration
app.use(cors({
  origin: process.env.CORS_ORIGIN?.split(',') || ['http://localhost:3000'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));

// Compression
app.use(compression());

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000'), // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100'),
  message: {
    error: 'Too many requests from this IP, please try again later.',
    retryAfter: Math.ceil(parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000') / 1000)
  },
  standardHeaders: true,
  legacyHeaders: false
});

app.use('/api/', limiter);

// Logging
if (NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined', {
    stream: {
      write: (message: string) => logger.info(message.trim())
    }
  }));
}

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: NODE_ENV,
    version: process.env.npm_package_version || '1.0.0',
    memory: process.memoryUsage(),
    cpu: process.cpuUsage()
  });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/users', authMiddleware, userRoutes);
app.use('/api/vpn', authMiddleware, vpnRoutes);
app.use('/api/nodes', authMiddleware, nodeRoutes);
app.use('/api/ai', authMiddleware, aiRoutes);
app.use('/api/security', authMiddleware, securityRoutes);
app.use('/api/mixnet', authMiddleware, mixnetRoutes);
app.use('/api/blockchain', authMiddleware, blockchainRoutes);
app.use('/api/persona', authMiddleware, personaRoutes);
app.use('/api/monitoring', authMiddleware, monitoringRoutes);

// API documentation (development only)
if (NODE_ENV === 'development' && process.env.SWAGGER_ENABLED === 'true') {
  app.get('/api-docs', (req, res) => {
    res.json({
      message: 'API Documentation',
      version: '1.0.0',
      endpoints: {
        auth: '/api/auth',
        users: '/api/users',
        vpn: '/api/vpn',
        nodes: '/api/nodes',
        ai: '/api/ai',
        security: '/api/security',
        mixnet: '/api/mixnet',
        blockchain: '/api/blockchain',
        persona: '/api/persona',
        monitoring: '/api/monitoring'
      }
    });
  });
}

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Endpoint not found',
    message: `Cannot ${req.method} ${req.originalUrl}`,
    timestamp: new Date().toISOString()
  });
});

// Error handling middleware
app.use(errorHandler);

// WebSocket connections
handleSocketConnections(io);

// Graceful shutdown
process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);

async function gracefulShutdown(signal: string) {
  logger.info(`Received ${signal}. Starting graceful shutdown...`);
  
  server.close(() => {
    logger.info('HTTP server closed');
    process.exit(0);
  });

  // Force close after 30 seconds
  setTimeout(() => {
    logger.error('Could not close connections in time, forcefully shutting down');
    process.exit(1);
  }, 30000);
}

// Cluster mode for production
if (NODE_ENV === 'production' && cluster.isMaster) {
  logger.info(`Master ${process.pid} is running`);
  
  // Fork workers
  for (let i = 0; i < NUM_CPUS; i++) {
    cluster.fork();
  }
  
  cluster.on('exit', (worker, code, signal) => {
    logger.warn(`Worker ${worker.process.pid} died with code ${code} and signal ${signal}`);
    logger.info('Starting a new worker');
    cluster.fork();
  });
  
} else {
  // Worker process
  async function startServer() {
    try {
      // Connect to database
      await connectDatabase();
      logger.info('Database connected successfully');
      
      // Connect to Redis
      await connectRedis();
      logger.info('Redis connected successfully');
      
      // Start server
      server.listen(PORT, () => {
        logger.info(`Server running in ${NODE_ENV} mode on port ${PORT}`);
        logger.info(`Worker ${process.pid} started`);
        
        if (NODE_ENV === 'development') {
          console.log(`🚀 VPN Backend Server is running on http://localhost:${PORT}`);
          console.log(`📊 Health Check: http://localhost:${PORT}/health`);
          console.log(`📚 API Docs: http://localhost:${PORT}/api-docs`);
        }
      });
      
    } catch (error) {
      logger.error('Failed to start server:', error);
      process.exit(1);
    }
  }
  
  startServer();
}

export { app, server, io };
