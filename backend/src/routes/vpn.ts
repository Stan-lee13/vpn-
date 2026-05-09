import express from 'express';
import { body, query, param } from 'express-validator';
import { validateRequest } from '@/middleware/validation';
import { authMiddleware } from '@/middleware/auth';
import { VPNController } from '@/controllers/vpn';

const router = express.Router();
const vpnController = new VPNController();

// Get available VPN nodes
router.get('/nodes', [
  authMiddleware,
  query('country').optional().isString(),
  query('protocol').optional().isIn(['wireguard', 'openvpn', 'tls-tunneled', 'shadowsocks', 'stealth-tcp']),
  query('quantum_ready').optional().isBoolean(),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  validateRequest
], vpnController.getNodes.bind(vpnController));

// Get optimal nodes for user
router.get('/nodes/optimal', [
  authMiddleware,
  query('user_lat').optional().isFloat({ min: -90, max: 90 }),
  query('user_lng').optional().isFloat({ min: -180, max: 180 }),
  query('count').optional().isInt({ min: 1, max: 20 }),
  validateRequest
], vpnController.getOptimalNodes.bind(vpnController));

// Create VPN session
router.post('/sessions', [
  authMiddleware,
  body('node_id').isUUID().withMessage('Valid node ID required'),
  body('protocol').isIn(['wireguard', 'openvpn', 'tls-tunneled', 'shadowsocks', 'stealth-tcp']),
  body('encryption_details').optional().isObject(),
  validateRequest
], vpnController.createSession.bind(vpnController));

// Get user sessions
router.get('/sessions', [
  authMiddleware,
  query('active_only').optional().isBoolean(),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('offset').optional().isInt({ min: 0 }),
  validateRequest
], vpnController.getSessions.bind(vpnController));

// Get specific session
router.get('/sessions/:sessionId', [
  authMiddleware,
  param('sessionId').isUUID().withMessage('Valid session ID required'),
  validateRequest
], vpnController.getSession.bind(vpnController));

// Update VPN session
router.put('/sessions/:sessionId', [
  authMiddleware,
  param('sessionId').isUUID().withMessage('Valid session ID required'),
  body('status').optional().isIn(['connecting', 'connected', 'disconnecting', 'disconnected', 'error']),
  body('bytes_uploaded').optional().isInt({ min: 0 }),
  body('bytes_downloaded').optional().isInt({ min: 0 }),
  body('duration_seconds').optional().isInt({ min: 0 }),
  validateRequest
], vpnController.updateSession.bind(vpnController));

// Disconnect VPN session
router.delete('/sessions/:sessionId', [
  authMiddleware,
  param('sessionId').isUUID().withMessage('Valid session ID required'),
  body('disconnection_reason').optional().isString(),
  validateRequest
], vpnController.disconnectSession.bind(vpnController));

// Get session statistics
router.get('/sessions/:sessionId/stats', [
  authMiddleware,
  param('sessionId').isUUID().withMessage('Valid session ID required'),
  validateRequest
], vpnController.getSessionStats.bind(vpnController));

// Test node connectivity
router.post('/nodes/:nodeId/test', [
  authMiddleware,
  param('nodeId').isUUID().withMessage('Valid node ID required'),
  validateRequest
], vpnController.testNodeConnectivity.bind(vpnController));

// Get node health status
router.get('/nodes/:nodeId/health', [
  authMiddleware,
  param('nodeId').isUUID().withMessage('Valid node ID required'),
  validateRequest
], vpnController.getNodeHealth.bind(vpnController));

// Get node performance metrics
router.get('/nodes/:nodeId/metrics', [
  authMiddleware,
  param('nodeId').isUUID().withMessage('Valid node ID required'),
  query('period').optional().isIn(['1h', '6h', '24h', '7d', '30d']),
  query('start_time').optional().isISO8601(),
  query('end_time').optional().isISO8601(),
  validateRequest
], vpnController.getNodeMetrics.bind(vpnController));

// Get user connection history
router.get('/history', [
  authMiddleware,
  query('start_date').optional().isISO8601(),
  query('end_date').optional().isISO8601(),
  query('limit').optional().isInt({ min: 1, max: 1000 }),
  query('offset').optional().isInt({ min: 0 }),
  validateRequest
], vpnController.getConnectionHistory.bind(vpnController));

// Get user statistics
router.get('/stats', [
  authMiddleware,
  query('period').optional().isIn(['day', 'week', 'month', 'year']),
  validateRequest
], vpnController.getUserStats.bind(vpnController));

// Get global VPN statistics
router.get('/stats/global', [
  authMiddleware,
  query('period').optional().isIn(['hour', 'day', 'week', 'month']),
  validateRequest
], vpnController.getGlobalStats.bind(vpnController));

// Get protocol recommendations
router.get('/recommendations/protocol', [
  authMiddleware,
  query('user_location').optional().isString(),
  query('target_location').optional().isString(),
  query('activity_type').optional().isIn(['browsing', 'streaming', 'gaming', 'torrenting', 'business']),
  validateRequest
], vpnController.getProtocolRecommendations.bind(vpnController));

// Get node recommendations
router.get('/recommendations/nodes', [
  authMiddleware,
  query('target_country').optional().isString(),
  query('protocol').optional().isIn(['wireguard', 'openvpn', 'tls-tunneled', 'shadowsocks', 'stealth-tcp']),
  query('min_bandwidth').optional().isInt({ min: 0 }),
  query('max_latency').optional().isInt({ min: 0 }),
  query('count').optional().isInt({ min: 1, max: 10 }),
  validateRequest
], vpnController.getNodeRecommendations.bind(vpnController));

// Check IP leak
router.get('/check/leak/ip', [
  authMiddleware,
  validateRequest
], vpnController.checkIPLEak.bind(vpnController));

// Check DNS leak
router.get('/check/leak/dns', [
  authMiddleware,
  validateRequest
], vpnController.checkDNSLeak.bind(vpnController));

// Check WebRTC leak
router.get('/check/leak/webrtc', [
  authMiddleware,
  validateRequest
], vpnController.checkWebRTCLink.bind(vpnController));

// Run comprehensive security check
router.post('/check/security', [
  authMiddleware,
  body('session_id').optional().isUUID(),
  body('checks').optional().isArray(),
  validateRequest
], vpnController.runSecurityCheck.bind(vpnController));

// Get connection quality score
router.get('/quality/:sessionId', [
  authMiddleware,
  param('sessionId').isUUID().withMessage('Valid session ID required'),
  validateRequest
], vpnController.getConnectionQuality.bind(vpnController));

// Switch protocol for active session
router.post('/sessions/:sessionId/switch-protocol', [
  authMiddleware,
  param('sessionId').isUUID().withMessage('Valid session ID required'),
  body('new_protocol').isIn(['wireguard', 'openvpn', 'tls-tunneled', 'shadowsocks', 'stealth-tcp']),
  body('reason').optional().isString(),
  validateRequest
], vpnController.switchProtocol.bind(vpnController));

// Switch node for active session
router.post('/sessions/:sessionId/switch-node', [
  authMiddleware,
  param('sessionId').isUUID().withMessage('Valid session ID required'),
  body('new_node_id').isUUID().withMessage('Valid new node ID required'),
  body('reason').optional().isString(),
  validateRequest
], vpnController.switchNode.bind(vpnController));

export default router;
