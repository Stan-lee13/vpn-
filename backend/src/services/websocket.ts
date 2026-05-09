import { Server as SocketIOServer, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import { logger } from '@/utils/logger';
import { redis } from '@/services/redis';
import { db } from '@/database/connection';

interface AuthenticatedSocket extends Socket {
  userId?: string;
  user?: any;
}

interface WebSocketEvent {
  type: string;
  data: any;
  timestamp: Date;
  userId?: string;
}

export function handleSocketConnections(io: SocketIOServer): void {
  // Authentication middleware
  io.use(async (socket: AuthenticatedSocket, next) => {
    try {
      const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.replace('Bearer ', '');
      
      if (!token) {
        return next(new Error('Authentication required'));
      }

      // Verify JWT token
      const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;
      socket.userId = decoded.userId;
      
      // Get user details
      const user = await db.queryOne('SELECT id, username, email, subscription_plan FROM users WHERE id = $1', [decoded.userId]);
      
      if (!user) {
        return next(new Error('User not found'));
      }
      
      socket.user = user;
      next();
    } catch (error) {
      logger.error('Socket authentication failed:', error);
      next(new Error('Authentication failed'));
    }
  });

  io.on('connection', (socket: AuthenticatedSocket) => {
    const userId = socket.userId!;
    logger.info(`User ${userId} connected via WebSocket`);

    // Set user as online
    redis.users.setOnline(userId, socket.id);

    // Join user-specific room
    socket.join(`user:${userId}`);

    // Join subscription plan room for targeted broadcasts
    socket.join(`plan:${socket.user.subscription_plan}`);

    // Handle session monitoring
    socket.on('join_session', async (sessionId: string) => {
      try {
        // Verify user owns the session
        const session = await db.queryOne(
          'SELECT id FROM vpn_sessions WHERE id = $1 AND user_id = $2 AND is_active = true',
          [sessionId, userId]
        );

        if (session) {
          socket.join(`session:${sessionId}`);
          socket.emit('session_joined', { sessionId });
          logger.debug(`User ${userId} joined session ${sessionId}`);
        } else {
          socket.emit('error', { message: 'Session not found or not active' });
        }
      } catch (error) {
        logger.error('Failed to join session:', error);
        socket.emit('error', { message: 'Failed to join session' });
      }
    });

    // Handle real-time metrics updates
    socket.on('metrics_update', async (data: any) => {
      try {
        const { sessionId, metrics } = data;
        
        // Verify session ownership
        const session = await db.queryOne(
          'SELECT id FROM vpn_sessions WHERE id = $1 AND user_id = $2 AND is_active = true',
          [sessionId, userId]
        );

        if (session) {
          // Store metrics in database
          await db.query(
            `INSERT INTO performance_metrics 
             (session_id, node_id, user_id, latency_ms, throughput_mbps, packet_loss_rate, jitter_ms, connection_time_ms, encryption_overhead_ms)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
            [
              sessionId,
              metrics.node_id,
              userId,
              metrics.latency_ms,
              metrics.throughput_mbps,
              metrics.packet_loss_rate,
              metrics.jitter_ms,
              metrics.connection_time_ms,
              metrics.encryption_overhead_ms
            ]
          );

          // Broadcast to session room
          socket.to(`session:${sessionId}`).emit('metrics_updated', {
            sessionId,
            metrics,
            timestamp: new Date()
          });
        }
      } catch (error) {
        logger.error('Failed to update metrics:', error);
        socket.emit('error', { message: 'Failed to update metrics' });
      }
    });

    // Handle AI telemetry
    socket.on('ai_telemetry', async (data: any) => {
      try {
        const { sessionId, telemetry } = data;
        
        // Store telemetry
        await db.query(
          `INSERT INTO ai_telemetry 
           (user_id, session_id, node_id, metrics, model_version)
           VALUES ($1, $2, $3, $4, $5)`,
          [
            userId,
            sessionId,
            telemetry.node_id,
            telemetry.metrics,
            telemetry.model_version || '1.0.0'
          ]
        );

        // Cache telemetry for AI processing
        await redis.setCache(`telemetry:${userId}:${sessionId}`, telemetry, 300);

        socket.emit('telemetry_received', { sessionId });
      } catch (error) {
        logger.error('Failed to process AI telemetry:', error);
        socket.emit('error', { message: 'Failed to process telemetry' });
      }
    });

    // Handle security events
    socket.on('security_event', async (data: any) => {
      try {
        const { sessionId, event_type, severity, title, description } = data;
        
        // Store security event
        await db.query(
          `INSERT INTO security_events 
           (user_id, session_id, event_type, severity, title, description, metadata)
           VALUES ($1, $2, $3, $4, $5, $6, $7)`,
          [
            userId,
            sessionId,
            event_type,
            severity,
            title,
            description,
            JSON.stringify({ source: 'websocket', timestamp: new Date() })
          ]
        );

        // Broadcast to user room
        socket.to(`user:${userId}`).emit('security_alert', {
          event_type,
          severity,
          title,
          description,
          timestamp: new Date()
        });

        // If critical, broadcast to admin room
        if (severity === 'critical') {
          io.to('plan:enterprise').emit('critical_security_event', {
            userId,
            sessionId,
            event_type,
            title,
            timestamp: new Date()
          });
        }
      } catch (error) {
        logger.error('Failed to process security event:', error);
        socket.emit('error', { message: 'Failed to process security event' });
      }
    });

    // Handle node health updates (admin only)
    socket.on('node_health_update', async (data: any) => {
      try {
        if (socket.user.subscription_plan !== 'enterprise') {
          socket.emit('error', { message: 'Insufficient permissions' });
          return;
        }

        const { nodeId, health_data } = data;
        
        // Update node health
        await db.query(
          `INSERT INTO node_health 
           (node_id, cpu_usage, memory_usage, disk_usage, network_in, network_out, active_connections, response_time_ms, error_rate, is_healthy)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
          [
            nodeId,
            health_data.cpu_usage,
            health_data.memory_usage,
            health_data.disk_usage,
            health_data.network_in,
            health_data.network_out,
            health_data.active_connections,
            health_data.response_time_ms,
            health_data.error_rate,
            health_data.is_healthy
          ]
        );

        // Broadcast to all users
        io.emit('node_health_updated', {
          nodeId,
          health_data,
          timestamp: new Date()
        });
      } catch (error) {
        logger.error('Failed to update node health:', error);
        socket.emit('error', { message: 'Failed to update node health' });
      }
    });

    // Handle threat predictions
    socket.on('threat_prediction', async (data: any) => {
      try {
        const { sessionId, threat_type, probability, impact_level, confidence, prediction_data } = data;
        
        // Store threat prediction
        await db.query(
          `INSERT INTO threat_predictions 
           (user_id, session_id, threat_type, probability, impact_level, confidence, prediction_data)
           VALUES ($1, $2, $3, $4, $5, $6, $7)`,
          [
            userId,
            sessionId,
            threat_type,
            probability,
            impact_level,
            confidence,
            JSON.stringify(prediction_data)
          ]
        );

        // Broadcast to user room
        socket.to(`user:${userId}`).emit('threat_detected', {
          sessionId,
          threat_type,
          probability,
          impact_level,
          confidence,
          timestamp: new Date()
        });

        // If high probability or critical impact, alert admins
        if (probability > 0.8 || impact_level === 'critical') {
          io.to('plan:enterprise').emit('high_threat_alert', {
            userId,
            sessionId,
            threat_type,
            probability,
            impact_level,
            timestamp: new Date()
          });
        }
      } catch (error) {
        logger.error('Failed to process threat prediction:', error);
        socket.emit('error', { message: 'Failed to process threat prediction' });
      }
    });

    // Handle mixnet circuit updates
    socket.on('mixnet_circuit_update', async (data: any) => {
      try {
        const { sessionId, circuit_data } = data;
        
        // Update circuit
        await db.query(
          `UPDATE mixnet_circuits 
           SET performance_metrics = $1, updated_at = CURRENT_TIMESTAMP
           WHERE session_id = $2`,
          [JSON.stringify(circuit_data.performance_metrics), sessionId]
        );

        // Broadcast to session room
        socket.to(`session:${sessionId}`).emit('circuit_updated', {
          sessionId,
          circuit_data,
          timestamp: new Date()
        });
      } catch (error) {
        logger.error('Failed to update mixnet circuit:', error);
        socket.emit('error', { message: 'Failed to update circuit' });
      }
    });

    // Handle blockchain transactions
    socket.on('blockchain_transaction', async (data: any) => {
      try {
        const { transaction_data } = data;
        
        // Store transaction
        await db.query(
          `INSERT INTO token_transactions 
           (from_address, to_address, amount, transaction_type, blockchain_network, transaction_hash, status, metadata)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
          [
            transaction_data.from_address,
            transaction_data.to_address,
            transaction_data.amount,
            transaction_data.transaction_type,
            transaction_data.blockchain_network,
            transaction_data.transaction_hash,
            transaction_data.status,
            JSON.stringify(transaction_data.metadata)
          ]
        );

        // Broadcast to user room
        socket.to(`user:${userId}`).emit('transaction_processed', {
          transaction_data,
          timestamp: new Date()
        });
      } catch (error) {
        logger.error('Failed to process blockchain transaction:', error);
        socket.emit('error', { message: 'Failed to process transaction' });
      }
    });

    // Handle real-time status requests
    socket.on('get_status', async () => {
      try {
        // Get user's active sessions
        const activeSessions = await db.query(
          `SELECT s.*, n.name as node_name, n.country as node_country
           FROM vpn_sessions s
           JOIN vpn_nodes n ON s.node_id = n.id
           WHERE s.user_id = $1 AND s.is_active = true`,
          [userId]
        );

        // Get recent security events
        const recentEvents = await db.query(
          `SELECT * FROM security_events 
           WHERE user_id = $1 
           ORDER BY created_at DESC 
           LIMIT 5`,
          [userId]
        );

        // Get recent threat predictions
        const recentThreats = await db.query(
          `SELECT * FROM threat_predictions 
           WHERE user_id = $1 AND is_resolved = false
           ORDER BY created_at DESC 
           LIMIT 5`,
          [userId]
        );

        socket.emit('status_update', {
          active_sessions: activeSessions,
          recent_events: recentEvents,
          recent_threats: recentThreats,
          timestamp: new Date()
        });
      } catch (error) {
        logger.error('Failed to get status:', error);
        socket.emit('error', { message: 'Failed to get status' });
      }
    });

    // Handle global statistics requests
    socket.on('get_global_stats', async () => {
      try {
        // Only enterprise users can access global stats
        if (socket.user.subscription_plan !== 'enterprise') {
          socket.emit('error', { message: 'Insufficient permissions' });
          return;
        }

        const stats = await db.queryOne(
          `SELECT 
            COUNT(DISTINCT s.user_id) as active_users,
            COUNT(s.id) as active_sessions,
            COUNT(DISTINCT s.node_id) as active_nodes,
            AVG(s.duration_seconds) as avg_session_duration
          FROM vpn_sessions s
          WHERE s.is_active = true`
        );

        const nodeStats = await db.queryOne(
          `SELECT 
            COUNT(*) as total_nodes,
            COUNT(CASE WHEN is_online = true THEN 1 END) as online_nodes,
            AVG(load_percentage) as avg_load
          FROM vpn_nodes`
        );

        socket.emit('global_stats', {
          user_stats: stats,
          node_stats: nodeStats,
          timestamp: new Date()
        });
      } catch (error) {
        logger.error('Failed to get global stats:', error);
        socket.emit('error', { message: 'Failed to get global stats' });
      }
    });

    // Handle disconnection
    socket.on('disconnect', async (reason) => {
      logger.info(`User ${userId} disconnected: ${reason}`);
      
      // Set user as offline
      await redis.users.setOffline(userId);
      
      // Clean up any session-specific rooms
      const rooms = Array.from(socket.rooms);
      rooms.forEach(room => {
        if (room.startsWith('session:')) {
          socket.leave(room);
        }
      });
    });

    // Handle errors
    socket.on('error', (error) => {
      logger.error(`Socket error for user ${userId}:`, error);
    });

    // Send initial connection confirmation
    socket.emit('connected', {
      message: 'Successfully connected to VPN WebSocket',
      userId,
      timestamp: new Date()
    });
  });

  // Handle server-wide events
  setInterval(async () => {
    try {
      // Broadcast node health updates
      const unhealthyNodes = await db.query(
        `SELECT n.id, n.name, n.country, h.is_healthy
         FROM vpn_nodes n
         LEFT JOIN node_health h ON n.id = h.node_id
         WHERE n.is_online = true AND (h.is_healthy = false OR h.check_timestamp < NOW() - INTERVAL '5 minutes')`
      );

      if (unhealthyNodes.length > 0) {
        io.emit('node_health_alert', {
          unhealthy_nodes,
          timestamp: new Date()
        });
      }

      // Broadcast high-priority security events
      const criticalEvents = await db.query(
        `SELECT * FROM security_events 
         WHERE severity = 'critical' AND created_at > NOW() - INTERVAL '1 minute'`
      );

      criticalEvents.forEach(event => {
        io.to('plan:enterprise').emit('critical_security_alert', {
          event,
          timestamp: new Date()
        });
      });

    } catch (error) {
      logger.error('Error in periodic WebSocket broadcast:', error);
    }
  }, 30000); // Every 30 seconds

  logger.info('WebSocket server initialized');
}

// Helper functions for broadcasting specific events
export class WebSocketBroadcaster {
  constructor(private io: SocketIOServer) {}

  async broadcastToUser(userId: string, event: string, data: any): Promise<void> {
    this.io.to(`user:${userId}`).emit(event, {
      ...data,
      timestamp: new Date()
    });
  }

  async broadcastToSession(sessionId: string, event: string, data: any): Promise<void> {
    this.io.to(`session:${sessionId}`).emit(event, {
      ...data,
      timestamp: new Date()
    });
  }

  async broadcastToPlan(plan: string, event: string, data: any): Promise<void> {
    this.io.to(`plan:${plan}`).emit(event, {
      ...data,
      timestamp: new Date()
    });
  }

  async broadcastToAll(event: string, data: any): Promise<void> {
    this.io.emit(event, {
      ...data,
      timestamp: new Date()
    });
  }

  async broadcastSecurityAlert(userId: string, alert: any): Promise<void> {
    this.broadcastToUser(userId, 'security_alert', alert);
    
    if (alert.severity === 'critical') {
      this.broadcastToPlan('enterprise', 'critical_security_alert', {
        userId,
        ...alert
      });
    }
  }

  async broadcastThreatAlert(userId: string, threat: any): Promise<void> {
    this.broadcastToUser(userId, 'threat_detected', threat);
    
    if (threat.probability > 0.8 || threat.impact_level === 'critical') {
      this.broadcastToPlan('enterprise', 'high_threat_alert', {
        userId,
        ...threat
      });
    }
  }

  async broadcastNodeUpdate(nodeId: string, healthData: any): Promise<void> {
    this.broadcastToAll('node_health_updated', {
      nodeId,
      healthData
    });
  }

  async broadcastGlobalStats(): Promise<void> {
    try {
      const stats = await db.queryOne(
        `SELECT 
          COUNT(DISTINCT s.user_id) as active_users,
          COUNT(s.id) as active_sessions,
          COUNT(DISTINCT s.node_id) as active_nodes
        FROM vpn_sessions s
        WHERE s.is_active = true`
      );

      this.broadcastToAll('global_stats_update', stats);
    } catch (error) {
      logger.error('Failed to broadcast global stats:', error);
    }
  }
}
