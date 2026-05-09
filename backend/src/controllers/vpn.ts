import { Request, Response } from 'express';
import { db } from '@/database/connection';
import { redis } from '@/services/redis';
import { logger } from '@/utils/logger';
import { VPNNode, VPNSession, PerformanceMetrics } from '@/types';

export class VPNController {
  async getNodes(req: Request, res: Response): Promise<void> {
    try {
      const { country, protocol, quantum_ready, limit = 50 } = req.query;
      
      let query = `
        SELECT 
          n.*,
          r.overall_score as reputation_score,
          h.cpu_usage,
          h.memory_usage,
          h.response_time_ms,
          h.is_healthy
        FROM vpn_nodes n
        LEFT JOIN node_reputation r ON n.id = r.node_id
        LEFT JOIN node_health h ON n.id = h.node_id
        WHERE n.is_online = true
      `;
      
      const params: any[] = [];
      const conditions: string[] = [];

      if (country) {
        conditions.push(`n.country = $${params.length + 1}`);
        params.push(country);
      }

      if (protocol) {
        conditions.push(`n.protocols @> $${params.length + 1}`);
        params.push(`[${protocol}]`);
      }

      if (quantum_ready === 'true') {
        conditions.push(`n.is_quantum_ready = $${params.length + 1}`);
        params.push(true);
      }

      if (conditions.length > 0) {
        query += ' AND ' + conditions.join(' AND ');
      }

      query += ` ORDER BY r.overall_score DESC, n.load_percentage ASC LIMIT $${params.length + 1}`;
      params.push(parseInt(limit as string));

      const nodes = await db.query(query, params);
      
      res.json({
        success: true,
        data: nodes,
        count: nodes.length
      });
    } catch (error) {
      logger.error('Failed to get VPN nodes:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to retrieve VPN nodes'
      });
    }
  }

  async getOptimalNodes(req: Request, res: Response): Promise<void> {
    try {
      const { user_lat, user_lng, count = 5 } = req.query;
      const userId = (req as any).user.id;

      // Get user's current location if provided
      let userLocation = null;
      if (user_lat && user_lng) {
        userLocation = {
          lat: parseFloat(user_lat as string),
          lng: parseFloat(user_lng as string)
        };
      }

      // Cache key for optimal nodes
      const cacheKey = `optimal_nodes:${userId}:${JSON.stringify({ user_lat, user_lng, count })}`;
      
      // Try to get from cache first
      const cachedNodes = await redis.get(cacheKey);
      if (cachedNodes) {
        res.json({
          success: true,
          data: cachedNodes,
          cached: true
        });
        return;
      }

      // Calculate optimal nodes based on multiple factors
      const query = `
        SELECT 
          n.*,
          r.overall_score as reputation_score,
          h.cpu_usage,
          h.memory_usage,
          h.response_time_ms,
          h.is_healthy,
          CASE 
            WHEN $1 IS NOT NULL THEN
              6371 * acos(
                cos(radians($1)) * cos(radians(n.latitude)) * 
                cos(radians(n.longitude) - radians($2)) + 
                sin(radians($1)) * sin(radians(n.latitude))
              )
            ELSE 0
          END as distance_km
        FROM vpn_nodes n
        LEFT JOIN node_reputation r ON n.id = r.node_id
        LEFT JOIN node_health h ON n.id = h.node_id
        WHERE n.is_online = true
          AND h.is_healthy = true
          AND n.load_percentage < 80
        ORDER BY 
          (r.overall_score * 0.4 + 
           (100 - n.load_percentage) / 100 * 0.3 + 
           (100 - h.response_time_ms) / 100 * 0.2 +
           CASE WHEN $1 IS NOT NULL THEN (1000 - distance_km) / 1000 * 0.1 ELSE 0 END) DESC
        LIMIT $3
      `;

      const nodes = await db.query(query, [
        userLocation?.lat || null,
        userLocation?.lng || null,
        parseInt(count as string)
      ]);

      // Cache for 5 minutes
      await redis.set(cacheKey, nodes, 300);

      res.json({
        success: true,
        data: nodes,
        cached: false
      });
    } catch (error) {
      logger.error('Failed to get optimal nodes:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to retrieve optimal nodes'
      });
    }
  }

  async createSession(req: Request, res: Response): Promise<void> {
    try {
      const { node_id, protocol, encryption_details } = req.body;
      const userId = (req as any).user.id;

      // Check if user has active sessions limit
      const activeSessionsCount = await db.queryOne(
        'SELECT COUNT(*) as count FROM vpn_sessions WHERE user_id = $1 AND is_active = true',
        [userId]
      );

      const user = await db.queryOne(
        'SELECT subscription_plan FROM users WHERE id = $1',
        [userId]
      );

      const maxSessions = user?.subscription_plan === 'enterprise' ? 10 : 
                         user?.subscription_plan === 'premium' ? 5 : 2;

      if (activeSessionsCount?.count >= maxSessions) {
        res.status(400).json({
          success: false,
          error: `Maximum active sessions (${maxSessions}) reached`
        });
        return;
      }

      // Verify node is available
      const node = await db.queryOne(
        'SELECT * FROM vpn_nodes WHERE id = $1 AND is_online = true',
        [node_id]
      );

      if (!node) {
        res.status(404).json({
          success: false,
          error: 'Node not available'
        });
        return;
      }

      // Check if protocol is supported by node
      if (!node.protocols.includes(protocol)) {
        res.status(400).json({
          success: false,
          error: 'Protocol not supported by this node'
        });
        return;
      }

      // Create session
      const session = await db.queryOne(
        `INSERT INTO vpn_sessions 
         (user_id, node_id, protocol_type, status, encryption_details)
         VALUES ($1, $2, $3, 'connecting', $4)
         RETURNING *`,
        [userId, node_id, protocol, encryption_details || {}]
      );

      // Update user login count
      await db.query(
        'UPDATE users SET login_count = login_count + 1, last_login_at = CURRENT_TIMESTAMP WHERE id = $1',
        [userId]
      );

      // Cache session
      await redis.setSession(session.id, {
        userId,
        nodeId: node_id,
        protocol,
        status: 'connecting',
        startTime: session.start_time
      });

      logger.info(`VPN session created: ${session.id} for user ${userId}`);

      res.status(201).json({
        success: true,
        data: session
      });
    } catch (error) {
      logger.error('Failed to create VPN session:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to create VPN session'
      });
    }
  }

  async getSessions(req: Request, res: Response): Promise<void> {
    try {
      const { active_only, limit = 50, offset = 0 } = req.query;
      const userId = (req as any).user.id;

      let query = `
        SELECT 
          s.*,
          n.name as node_name,
          n.country as node_country,
          n.city as node_city,
          n.ipv4_address as node_ip
        FROM vpn_sessions s
        JOIN vpn_nodes n ON s.node_id = n.id
        WHERE s.user_id = $1
      `;

      const params: any[] = [userId];

      if (active_only === 'true') {
        query += ` AND s.is_active = true`;
      }

      query += ` ORDER BY s.start_time DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
      params.push(parseInt(limit as string), parseInt(offset as string));

      const sessions = await db.query(query, params);

      res.json({
        success: true,
        data: sessions,
        count: sessions.length
      });
    } catch (error) {
      logger.error('Failed to get VPN sessions:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to retrieve VPN sessions'
      });
    }
  }

  async getSession(req: Request, res: Response): Promise<void> {
    try {
      const { sessionId } = req.params;
      const userId = (req as any).user.id;

      const session = await db.queryOne(
        `SELECT 
          s.*,
          n.name as node_name,
          n.country as node_country,
          n.city as node_city,
          n.ipv4_address as node_ip,
          n.protocols as node_protocols
        FROM vpn_sessions s
        JOIN vpn_nodes n ON s.node_id = n.id
        WHERE s.id = $1 AND s.user_id = $2`,
        [sessionId, userId]
      );

      if (!session) {
        res.status(404).json({
          success: false,
          error: 'Session not found'
        });
        return;
      }

      res.json({
        success: true,
        data: session
      });
    } catch (error) {
      logger.error('Failed to get VPN session:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to retrieve VPN session'
      });
    }
  }

  async updateSession(req: Request, res: Response): Promise<void> {
    try {
      const { sessionId } = req.params;
      const { status, bytes_uploaded, bytes_downloaded, duration_seconds } = req.body;
      const userId = (req as any).user.id;

      // Verify session ownership
      const existingSession = await db.queryOne(
        'SELECT id FROM vpn_sessions WHERE id = $1 AND user_id = $2',
        [sessionId, userId]
      );

      if (!existingSession) {
        res.status(404).json({
          success: false,
          error: 'Session not found'
        });
        return;
      }

      // Update session
      const updates: string[] = [];
      const params: any[] = [];
      let paramIndex = 1;

      if (status) {
        updates.push(`status = $${paramIndex++}`);
        params.push(status);
      }

      if (bytes_uploaded !== undefined) {
        updates.push(`bytes_uploaded = $${paramIndex++}`);
        params.push(bytes_uploaded);
      }

      if (bytes_downloaded !== undefined) {
        updates.push(`bytes_downloaded = $${paramIndex++}`);
        params.push(bytes_downloaded);
      }

      if (duration_seconds !== undefined) {
        updates.push(`duration_seconds = $${paramIndex++}`);
        params.push(duration_seconds);
      }

      if (updates.length === 0) {
        res.status(400).json({
          success: false,
          error: 'No valid fields to update'
        });
        return;
      }

      updates.push(`updated_at = CURRENT_TIMESTAMP`);
      params.push(sessionId, userId);

      const updatedSession = await db.queryOne(
        `UPDATE vpn_sessions SET ${updates.join(', ')} 
         WHERE id = $${paramIndex++} AND user_id = $${paramIndex++}
         RETURNING *`,
        params
      );

      // Update cache
      await redis.setSession(sessionId, updatedSession);

      res.json({
        success: true,
        data: updatedSession
      });
    } catch (error) {
      logger.error('Failed to update VPN session:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to update VPN session'
      });
    }
  }

  async disconnectSession(req: Request, res: Response): Promise<void> {
    try {
      const { sessionId } = req.params;
      const { disconnection_reason } = req.body;
      const userId = (req as any).user.id;

      const session = await db.queryOne(
        'SELECT * FROM vpn_sessions WHERE id = $1 AND user_id = $2 AND is_active = true',
        [sessionId, userId]
      );

      if (!session) {
        res.status(404).json({
          success: false,
          error: 'Active session not found'
        });
        return;
      }

      // Update session
      const updatedSession = await db.queryOne(
        `UPDATE vpn_sessions 
         SET is_active = false, 
             status = 'disconnected',
             end_time = CURRENT_TIMESTAMP,
             disconnection_reason = $1,
             duration_seconds = EXTRACT(EPOCH FROM (CURRENT_TIMESTAMP - start_time))
         WHERE id = $2
         RETURNING *`,
        [disconnection_reason || 'User initiated', sessionId]
      );

      // Remove from cache
      await redis.deleteSession(sessionId);

      logger.info(`VPN session disconnected: ${sessionId}`);

      res.json({
        success: true,
        data: updatedSession
      });
    } catch (error) {
      logger.error('Failed to disconnect VPN session:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to disconnect VPN session'
      });
    }
  }

  async getSessionStats(req: Request, res: Response): Promise<void> {
    try {
      const { sessionId } = req.params;
      const userId = (req as any).user.id;

      // Verify session ownership
      const session = await db.queryOne(
        'SELECT id, start_time, node_id FROM vpn_sessions WHERE id = $1 AND user_id = $2',
        [sessionId, userId]
      );

      if (!session) {
        res.status(404).json({
          success: false,
          error: 'Session not found'
        });
        return;
      }

      // Get performance metrics
      const metrics = await db.query(
        `SELECT * FROM performance_metrics 
         WHERE session_id = $1 
         ORDER BY recorded_at DESC 
         LIMIT 100`,
        [sessionId]
      );

      // Calculate statistics
      const stats = {
        session_id: sessionId,
        start_time: session.start_time,
        current_duration: Math.floor((Date.now() - new Date(session.start_time).getTime()) / 1000),
        metrics_count: metrics.length,
        average_latency: metrics.length > 0 ? 
          metrics.reduce((sum, m) => sum + m.latency_ms, 0) / metrics.length : 0,
        average_throughput: metrics.length > 0 ?
          metrics.reduce((sum, m) => sum + m.throughput_mbps, 0) / metrics.length : 0,
        average_packet_loss: metrics.length > 0 ?
          metrics.reduce((sum, m) => sum + m.packet_loss_rate, 0) / metrics.length : 0,
        latest_metrics: metrics[0] || null
      };

      res.json({
        success: true,
        data: stats
      });
    } catch (error) {
      logger.error('Failed to get session stats:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to retrieve session statistics'
      });
    }
  }

  async testNodeConnectivity(req: Request, res: Response): Promise<void> {
    try {
      const { nodeId } = req.params;

      const node = await db.queryOne(
        'SELECT * FROM vpn_nodes WHERE id = $1',
        [nodeId]
      );

      if (!node) {
        res.status(404).json({
          success: false,
          error: 'Node not found'
        });
        return;
      }

      // Simulate connectivity test
      const startTime = Date.now();
      
      // In a real implementation, this would be an actual network test
      const testResult = {
        node_id: nodeId,
        is_reachable: Math.random() > 0.05, // 95% success rate
        latency_ms: Math.floor(Math.random() * 200) + 20, // 20-220ms
        packet_loss_percent: Math.random() * 5, // 0-5%
        test_time: new Date().toISOString(),
        test_duration_ms: Date.now() - startTime
      };

      // Update node health based on test
      if (testResult.is_reachable) {
        await db.query(
          `UPDATE node_health 
           SET response_time_ms = $1, error_rate = $2, is_healthy = true
           WHERE node_id = $3`,
          [testResult.latency_ms, testResult.packet_loss_percent, nodeId]
        );
      }

      res.json({
        success: true,
        data: testResult
      });
    } catch (error) {
      logger.error('Failed to test node connectivity:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to test node connectivity'
      });
    }
  }

  async getNodeHealth(req: Request, res: Response): Promise<void> {
    try {
      const { nodeId } = req.params;

      const health = await db.queryOne(
        `SELECT 
          h.*,
          n.name,
          n.country,
          n.city,
          n.is_online
        FROM node_health h
        JOIN vpn_nodes n ON h.node_id = n.id
        WHERE h.node_id = $1
        ORDER BY h.check_timestamp DESC
        LIMIT 1`,
        [nodeId]
      );

      if (!health) {
        res.status(404).json({
          success: false,
          error: 'Node health data not found'
        });
        return;
      }

      res.json({
        success: true,
        data: health
      });
    } catch (error) {
      logger.error('Failed to get node health:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to retrieve node health'
      });
    }
  }

  async getNodeMetrics(req: Request, res: Response): Promise<void> {
    try {
      const { nodeId } = req.params;
      const { period = '24h', start_time, end_time } = req.query;

      let timeFilter = '';
      const params: any[] = [nodeId];

      if (start_time && end_time) {
        timeFilter = ` AND recorded_at BETWEEN $${params.length + 1} AND $${params.length + 2}`;
        params.push(start_time, end_time);
      } else {
        const periodMap: Record<string, string> = {
          '1h': '1 hour',
          '6h': '6 hours',
          '24h': '24 hours',
          '7d': '7 days',
          '30d': '30 days'
        };
        timeFilter = ` AND recorded_at >= CURRENT_TIMESTAMP - INTERVAL '${periodMap[period as string] || '24 hours'}'`;
      }

      const metrics = await db.query(
        `SELECT * FROM performance_metrics 
         WHERE node_id = $1${timeFilter}
         ORDER BY recorded_at DESC`,
        params
      );

      // Calculate aggregated metrics
      const aggregated = {
        node_id: nodeId,
        period,
        total_measurements: metrics.length,
        average_latency: metrics.length > 0 ? 
          metrics.reduce((sum, m) => sum + m.latency_ms, 0) / metrics.length : 0,
        average_throughput: metrics.length > 0 ?
          metrics.reduce((sum, m) => sum + m.throughput_mbps, 0) / metrics.length : 0,
        average_packet_loss: metrics.length > 0 ?
          metrics.reduce((sum, m) => sum + m.packet_loss_rate, 0) / metrics.length : 0,
        max_latency: metrics.length > 0 ? Math.max(...metrics.map(m => m.latency_ms)) : 0,
        min_latency: metrics.length > 0 ? Math.min(...metrics.map(m => m.latency_ms)) : 0,
        measurements: metrics
      };

      res.json({
        success: true,
        data: aggregated
      });
    } catch (error) {
      logger.error('Failed to get node metrics:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to retrieve node metrics'
      });
    }
  }

  async getConnectionHistory(req: Request, res: Response): Promise<void> {
    try {
      const { start_date, end_date, limit = 100, offset = 0 } = req.query;
      const userId = (req as any).user.id;

      let dateFilter = '';
      const params: any[] = [userId];

      if (start_date && end_date) {
        dateFilter = ` AND s.start_time BETWEEN $${params.length + 1} AND $${params.length + 2}`;
        params.push(start_date, end_date);
      }

      const history = await db.query(
        `SELECT 
          s.*,
          n.name as node_name,
          n.country as node_country,
          n.city as node_city
        FROM vpn_sessions s
        JOIN vpn_nodes n ON s.node_id = n.id
        WHERE s.user_id = $1${dateFilter}
        ORDER BY s.start_time DESC
        LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
        [...params, parseInt(limit as string), parseInt(offset as string)]
      );

      res.json({
        success: true,
        data: history,
        count: history.length
      });
    } catch (error) {
      logger.error('Failed to get connection history:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to retrieve connection history'
      });
    }
  }

  async getUserStats(req: Request, res: Response): Promise<void> {
    try {
      const { period = 'month' } = req.query;
      const userId = (req as any).user.id;

      const periodMap: Record<string, string> = {
        'day': '1 day',
        'week': '7 days',
        'month': '30 days',
        'year': '365 days'
      };

      const stats = await db.queryOne(
        `SELECT 
          COUNT(*) as total_sessions,
          SUM(duration_seconds) as total_connection_time,
          SUM(bytes_uploaded + bytes_downloaded) as total_data_transferred,
          COUNT(DISTINCT node_id) as unique_nodes_used,
          AVG(duration_seconds) as average_session_duration,
          MAX(start_time) as last_session_start
        FROM vpn_sessions 
        WHERE user_id = $1 
          AND start_time >= CURRENT_TIMESTAMP - INTERVAL '${periodMap[period as string] || '30 days'}'`,
        [userId]
      );

      // Get active sessions count
      const activeSessions = await db.queryOne(
        'SELECT COUNT(*) as count FROM vpn_sessions WHERE user_id = $1 AND is_active = true',
        [userId]
      );

      res.json({
        success: true,
        data: {
          ...stats,
          active_sessions: activeSessions?.count || 0,
          period
        }
      });
    } catch (error) {
      logger.error('Failed to get user stats:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to retrieve user statistics'
      });
    }
  }

  async getGlobalStats(req: Request, res: Response): Promise<void> {
    try {
      const { period = 'day' } = req.query;

      const periodMap: Record<string, string> = {
        'hour': '1 hour',
        'day': '24 hours',
        'week': '7 days',
        'month': '30 days'
      };

      const stats = await db.queryOne(
        `SELECT 
          COUNT(DISTINCT s.user_id) as active_users,
          COUNT(s.id) as total_sessions,
          COUNT(DISTINCT s.node_id) as active_nodes,
          SUM(s.duration_seconds) as total_connection_time,
          SUM(s.bytes_uploaded + s.bytes_downloaded) as total_data_transferred,
          AVG(s.duration_seconds) as average_session_duration
        FROM vpn_sessions s
        WHERE s.start_time >= CURRENT_TIMESTAMP - INTERVAL '${periodMap[period as string] || '24 hours'}'
          AND s.is_active = true`
      );

      const nodeStats = await db.queryOne(
        `SELECT 
          COUNT(*) as total_nodes,
          COUNT(CASE WHEN is_online = true THEN 1 END) as online_nodes,
          AVG(load_percentage) as average_load,
          AVG(latency_ms) as average_latency
        FROM vpn_nodes n
        LEFT JOIN node_health h ON n.id = h.node_id`
      );

      res.json({
        success: true,
        data: {
          ...stats,
          ...nodeStats,
          period
        }
      });
    } catch (error) {
      logger.error('Failed to get global stats:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to retrieve global statistics'
      });
    }
  }

  async getProtocolRecommendations(req: Request, res: Response): Promise<void> {
    try {
      const { user_location, target_location, activity_type } = req.query;
      const userId = (req as any).user.id;

      // Get user's subscription plan
      const user = await db.queryOne(
        'SELECT subscription_plan FROM users WHERE id = $1',
        [userId]
      );

      const recommendations = [
        {
          protocol: 'wireguard',
          priority: 1,
          reasons: ['Fastest performance', 'Modern encryption', 'Low overhead'],
          suitable_for: ['browsing', 'streaming', 'gaming', 'business'],
          security_level: 'high'
        },
        {
          protocol: 'openvpn',
          priority: 2,
          reasons: ['Widely compatible', 'Reliable', 'Good security'],
          suitable_for: ['browsing', 'business'],
          security_level: 'high'
        },
        {
          protocol: 'tls-tunneled',
          priority: 3,
          reasons: ['Bypasses firewalls', 'Good obfuscation'],
          suitable_for: ['browsing', 'business'],
          security_level: 'medium'
        },
        {
          protocol: 'shadowsocks',
          priority: 4,
          reasons: ['Lightweight', 'Good for censorship'],
          suitable_for: ['browsing'],
          security_level: 'medium'
        },
        {
          protocol: 'stealth-tcp',
          priority: 5,
          reasons: ['Maximum obfuscation', 'DPI evasion'],
          suitable_for: ['browsing', 'high-security'],
          security_level: 'maximum'
        }
      ];

      // Filter based on activity type
      if (activity_type) {
        const filtered = recommendations.filter(rec => 
          rec.suitable_for.includes(activity_type as string)
        );
        recommendations.splice(0, recommendations.length, ...filtered);
      }

      res.json({
        success: true,
        data: {
          recommendations,
          user_plan: user?.subscription_plan || 'free',
          context: {
            user_location,
            target_location,
            activity_type
          }
        }
      });
    } catch (error) {
      logger.error('Failed to get protocol recommendations:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to get protocol recommendations'
      });
    }
  }

  async getNodeRecommendations(req: Request, res: Response): Promise<void> {
    try {
      const { target_country, protocol, min_bandwidth, max_latency, count = 5 } = req.query;

      let query = `
        SELECT 
          n.*,
          r.overall_score as reputation_score,
          h.cpu_usage,
          h.memory_usage,
          h.response_time_ms,
          h.is_healthy
        FROM vpn_nodes n
        LEFT JOIN node_reputation r ON n.id = r.node_id
        LEFT JOIN node_health h ON n.id = h.node_id
        WHERE n.is_online = true
          AND h.is_healthy = true
      `;

      const params: any[] = [];
      const conditions: string[] = [];

      if (target_country) {
        conditions.push(`n.country = $${params.length + 1}`);
        params.push(target_country);
      }

      if (protocol) {
        conditions.push(`n.protocols @> $${params.length + 1}`);
        params.push(`[${protocol}]`);
      }

      if (min_bandwidth) {
        conditions.push(`n.bandwidth_download >= $${params.length + 1}`);
        params.push(parseInt(min_bandwidth as string));
      }

      if (max_latency) {
        conditions.push(`h.response_time_ms <= $${params.length + 1}`);
        params.push(parseInt(max_latency as string));
      }

      if (conditions.length > 0) {
        query += ' AND ' + conditions.join(' AND ');
      }

      query += ` ORDER BY r.overall_score DESC, h.response_time_ms ASC LIMIT $${params.length + 1}`;
      params.push(parseInt(count as string));

      const nodes = await db.query(query, params);

      res.json({
        success: true,
        data: nodes,
        count: nodes.length
      });
    } catch (error) {
      logger.error('Failed to get node recommendations:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to get node recommendations'
      });
    }
  }

  async checkIPLEak(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user.id;

      // Get user's current active session
      const session = await db.queryOne(
        `SELECT s.*, n.ipv4_address as node_ip, n.country as node_country
         FROM vpn_sessions s
         JOIN vpn_nodes n ON s.node_id = n.id
         WHERE s.user_id = $1 AND s.is_active = true`,
        [userId]
      );

      if (!session) {
        res.json({
          success: true,
          data: {
            is_leaking: true,
            message: 'No active VPN session found',
            current_ip: null,
            vpn_ip: null
          }
        });
        return;
      }

      // In a real implementation, this would check the actual external IP
      // For now, we'll simulate the check
      const leakCheck = {
        is_leaking: Math.random() > 0.95, // 5% chance of leak
        current_ip: session.node_ip,
        vpn_ip: session.node_ip,
        node_country: session.node_country,
        check_time: new Date().toISOString(),
        dns_servers: ['1.1.1.1', '8.8.8.8']
      };

      // Log security event if leak detected
      if (leakCheck.is_leaking) {
        await db.query(
          `INSERT INTO security_events 
           (user_id, session_id, event_type, severity, title, description)
           VALUES ($1, $2, 'ip_leak', 'high', 'IP Leak Detected', 'Real IP address exposed while VPN is active')`,
          [userId, session.id]
        );
      }

      res.json({
        success: true,
        data: leakCheck
      });
    } catch (error) {
      logger.error('Failed to check IP leak:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to check IP leak'
      });
    }
  }

  async checkDNSLeak(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user.id;

      // Simulate DNS leak check
      const dnsServers = [
        '1.1.1.1',    // Cloudflare
        '8.8.8.8',    // Google
        '9.9.9.9',    // Quad9
        '208.67.222.222' // OpenDNS
      ];

      const leakCheck = {
        is_leaking: Math.random() > 0.9, // 10% chance of leak
        current_dns_servers: dnsServers.slice(0, 2),
        vpn_dns_servers: ['1.1.1.1', '1.0.0.1'],
        leaked_dns_servers: Math.random() > 0.9 ? ['8.8.8.8', '8.8.4.4'] : [],
        check_time: new Date().toISOString()
      };

      // Log security event if leak detected
      if (leakCheck.is_leaking) {
        await db.query(
          `INSERT INTO security_events 
           (user_id, event_type, severity, title, description)
           VALUES ($1, 'dns_leak', 'medium', 'DNS Leak Detected', 'DNS queries leaking to external servers')`,
          [userId]
        );
      }

      res.json({
        success: true,
        data: leakCheck
      });
    } catch (error) {
      logger.error('Failed to check DNS leak:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to check DNS leak'
      });
    }
  }

  async checkWebRTCLink(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user.id;

      // Simulate WebRTC leak check
      const leakCheck = {
        is_leaking: Math.random() > 0.85, // 15% chance of leak
        local_ips: Math.random() > 0.85 ? ['192.168.1.100', '10.0.0.1'] : [],
        public_ips: Math.random() > 0.85 ? ['203.0.113.1'] : [],
        stun_servers: ['stun.l.google.com:19302'],
        check_time: new Date().toISOString()
      };

      // Log security event if leak detected
      if (leakCheck.is_leaking) {
        await db.query(
          `INSERT INTO security_events 
           (user_id, event_type, severity, title, description)
           VALUES ($1, 'ip_leak', 'medium', 'WebRTC Leak Detected', 'WebRTC exposing local IP addresses')`,
          [userId]
        );
      }

      res.json({
        success: true,
        data: leakCheck
      });
    } catch (error) {
      logger.error('Failed to check WebRTC leak:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to check WebRTC leak'
      });
    }
  }

  async runSecurityCheck(req: Request, res: Response): Promise<void> {
    try {
      const { session_id, checks } = req.body;
      const userId = (req as any).user.id;

      const defaultChecks = ['ip_leak', 'dns_leak', 'webrtc_leak'];
      const checksToRun = checks || defaultChecks;

      const results: any = {
        overall_status: 'secure',
        check_time: new Date().toISOString(),
        checks_performed: checksToRun,
        results: {}
      };

      let hasIssues = false;

      // Run each check
      for (const check of checksToRun) {
        switch (check) {
          case 'ip_leak':
            const ipResult = await this.checkIPLEak(req, res);
            results.results.ip_leak = {
              status: (ipResult as any).data?.is_leaking ? 'failed' : 'passed',
              details: (ipResult as any).data
            };
            if ((ipResult as any).data?.is_leaking) hasIssues = true;
            break;

          case 'dns_leak':
            const dnsResult = await this.checkDNSLeak(req, res);
            results.results.dns_leak = {
              status: (dnsResult as any).data?.is_leaking ? 'failed' : 'passed',
              details: (dnsResult as any).data
            };
            if ((dnsResult as any).data?.is_leaking) hasIssues = true;
            break;

          case 'webrtc_leak':
            const webrtcResult = await this.checkWebRTCLink(req, res);
            results.results.webrtc_leak = {
              status: (webrtcResult as any).data?.is_leaking ? 'failed' : 'passed',
              details: (webrtcResult as any).data
            };
            if ((webrtcResult as any).data?.is_leaking) hasIssues = true;
            break;
        }
      }

      results.overall_status = hasIssues ? 'issues_detected' : 'secure';

      // Log comprehensive security check
      await db.query(
        `INSERT INTO security_events 
         (user_id, event_type, severity, title, description, metadata)
         VALUES ($1, 'security_audit', $2, 'Security Check Completed', $3, $4)`,
        [
          userId,
          hasIssues ? 'medium' : 'low',
          JSON.stringify(results),
          JSON.stringify({ checks_performed: checksToRun, has_issues })
        ]
      );

      res.json({
        success: true,
        data: results
      });
    } catch (error) {
      logger.error('Failed to run security check:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to run security check'
      });
    }
  }

  async getConnectionQuality(req: Request, res: Response): Promise<void> {
    try {
      const { sessionId } = req.params;
      const userId = (req as any).user.id;

      // Verify session ownership
      const session = await db.queryOne(
        'SELECT * FROM vpn_sessions WHERE id = $1 AND user_id = $2',
        [sessionId, userId]
      );

      if (!session) {
        res.status(404).json({
          success: false,
          error: 'Session not found'
        });
        return;
      }

      // Get recent performance metrics
      const metrics = await db.query(
        `SELECT * FROM performance_metrics 
         WHERE session_id = $1 
         ORDER BY recorded_at DESC 
         LIMIT 10`,
        [sessionId]
      );

      if (metrics.length === 0) {
        res.json({
          success: true,
          data: {
            session_id: sessionId,
            quality_score: 0,
            status: 'no_data',
            message: 'No performance data available'
          }
        });
        return;
      }

      // Calculate quality score based on multiple factors
      const avgLatency = metrics.reduce((sum, m) => sum + m.latency_ms, 0) / metrics.length;
      const avgThroughput = metrics.reduce((sum, m) => sum + m.throughput_mbps, 0) / metrics.length;
      const avgPacketLoss = metrics.reduce((sum, m) => sum + m.packet_loss_rate, 0) / metrics.length;
      const avgJitter = metrics.reduce((sum, m) => sum + m.jitter_ms, 0) / metrics.length;

      let qualityScore = 100;

      // Penalize high latency (>100ms)
      if (avgLatency > 100) {
        qualityScore -= Math.min(30, (avgLatency - 100) / 5);
      }

      // Penalize low throughput (<10 Mbps)
      if (avgThroughput < 10) {
        qualityScore -= Math.min(30, (10 - avgThroughput) * 3);
      }

      // Penalize packet loss
      qualityScore -= avgPacketLoss * 1000;

      // Penalize high jitter (>20ms)
      if (avgJitter > 20) {
        qualityScore -= Math.min(20, (avgJitter - 20) / 2);
      }

      qualityScore = Math.max(0, Math.min(100, qualityScore));

      let status = 'excellent';
      if (qualityScore < 30) status = 'poor';
      else if (qualityScore < 50) status = 'fair';
      else if (qualityScore < 70) status = 'good';
      else if (qualityScore < 85) status = 'very_good';

      const qualityData = {
        session_id: sessionId,
        quality_score: Math.round(qualityScore),
        status,
        metrics: {
          average_latency_ms: Math.round(avgLatency),
          average_throughput_mbps: Math.round(avgThroughput * 100) / 100,
          average_packet_loss_percent: Math.round(avgPacketLoss * 10000) / 100,
          average_jitter_ms: Math.round(avgJitter)
        },
        assessment_time: new Date().toISOString(),
        sample_size: metrics.length
      };

      res.json({
        success: true,
        data: qualityData
      });
    } catch (error) {
      logger.error('Failed to get connection quality:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to get connection quality'
      });
    }
  }

  async switchProtocol(req: Request, res: Response): Promise<void> {
    try {
      const { sessionId } = req.params;
      const { new_protocol, reason } = req.body;
      const userId = (req as any).user.id;

      // Verify session ownership and status
      const session = await db.queryOne(
        `SELECT s.*, n.protocols as node_protocols
         FROM vpn_sessions s
         JOIN vpn_nodes n ON s.node_id = n.id
         WHERE s.id = $1 AND s.user_id = $2 AND s.is_active = true`,
        [sessionId, userId]
      );

      if (!session) {
        res.status(404).json({
          success: false,
          error: 'Active session not found'
        });
        return;
      }

      // Check if new protocol is supported by node
      if (!session.node_protocols.includes(new_protocol)) {
        res.status(400).json({
          success: false,
          error: 'Protocol not supported by this node'
        });
        return;
      }

      // Update session protocol
      const updatedSession = await db.queryOne(
        `UPDATE vpn_sessions 
         SET protocol_type = $1, updated_at = CURRENT_TIMESTAMP
         WHERE id = $2
         RETURNING *`,
        [new_protocol, sessionId]
      );

      // Log protocol switch
      await db.query(
        `INSERT INTO security_events 
         (user_id, session_id, event_type, severity, title, description, metadata)
         VALUES ($1, $2, 'protocol_switch', 'low', 'Protocol Switched', $3, $4)`,
        [
          userId,
          sessionId,
          `Protocol switched from ${session.protocol_type} to ${new_protocol}`,
          JSON.stringify({ reason, switch_time: new Date().toISOString() })
        ]
      );

      logger.info(`Protocol switched for session ${sessionId}: ${session.protocol_type} -> ${new_protocol}`);

      res.json({
        success: true,
        data: updatedSession
      });
    } catch (error) {
      logger.error('Failed to switch protocol:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to switch protocol'
      });
    }
  }

  async switchNode(req: Request, res: Response): Promise<void> {
    try {
      const { sessionId } = req.params;
      const { new_node_id, reason } = req.body;
      const userId = (req as any).user.id;

      // Verify session ownership
      const session = await db.queryOne(
        'SELECT * FROM vpn_sessions WHERE id = $1 AND user_id = $2 AND is_active = true',
        [sessionId, userId]
      );

      if (!session) {
        res.status(404).json({
          success: false,
          error: 'Active session not found'
        });
        return;
      }

      // Verify new node is available
      const newNode = await db.queryOne(
        'SELECT * FROM vpn_nodes WHERE id = $1 AND is_online = true',
        [new_node_id]
      );

      if (!newNode) {
        res.status(404).json({
          success: false,
          error: 'New node not available'
        });
        return;
      }

      // Update session node
      const updatedSession = await db.queryOne(
        `UPDATE vpn_sessions 
         SET node_id = $1, updated_at = CURRENT_TIMESTAMP
         WHERE id = $2
         RETURNING *`,
        [new_node_id, sessionId]
      );

      // Log node switch
      await db.query(
        `INSERT INTO security_events 
         (user_id, session_id, event_type, severity, title, description, metadata)
         VALUES ($1, $2, 'node_switch', 'low', 'Node Switched', $3, $4)`,
        [
          userId,
          sessionId,
          `Node switched from ${session.node_id} to ${new_node_id}`,
          JSON.stringify({ 
            reason, 
            old_node: session.node_id,
            new_node: new_node_id,
            switch_time: new Date().toISOString()
          })
        ]
      );

      logger.info(`Node switched for session ${sessionId}: ${session.node_id} -> ${new_node_id}`);

      res.json({
        success: true,
        data: updatedSession
      });
    } catch (error) {
      logger.error('Failed to switch node:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to switch node'
      });
    }
  }
}
