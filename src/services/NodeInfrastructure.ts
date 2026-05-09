import { VPNNode, NodeReputation, NodeHealth } from '@/types';
import { supabase, subscribeToNodeHealth } from '@/services/supabase';
import { neuralNetGuard } from '@/services/ai/NeuralNetGuard';

export interface NodeMetrics {
  nodeId: string;
  cpuUsage: number;
  memoryUsage: number;
  diskUsage: number;
  networkIn: number;
  networkOut: number;
  activeConnections: number;
  responseTime: number;
  errorRate: number;
  bandwidthUtilization: number;
  uptime: number;
  loadAverage: number;
}

export interface NodeAlert {
  id: string;
  nodeId: string;
  type: 'performance' | 'availability' | 'security' | 'capacity';
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  description: string;
  timestamp: Date;
  resolved: boolean;
  autoResolved: boolean;
}

export interface LoadBalancingStrategy {
  type: 'round_robin' | 'weighted' | 'least_connections' | 'geographic' | 'ai_optimized';
  weights?: Map<string, number>;
  geographicRegions?: Map<string, string[]>;
}

export class NodeInfrastructure {
  private nodes: Map<string, VPNNode> = new Map();
  private nodeHealth: Map<string, NodeHealth> = new Map();
  private nodeReputation: Map<string, NodeReputation> = new Map();
  private nodeMetrics: Map<string, NodeMetrics> = new Map();
  private alerts: Map<string, NodeAlert> = new Map();
  private loadBalancingStrategy: LoadBalancingStrategy = { type: 'ai_optimized' };
  private monitoringInterval: NodeJS.Timeout | null = null;
  private healthCheckInterval: NodeJS.Timeout | null = null;
  private alertThresholds = {
    cpuUsage: 80,
    memoryUsage: 85,
    diskUsage: 90,
    errorRate: 5,
    responseTime: 1000,
    uptime: 95
  };

  constructor() {
    this.initializeMonitoring();
    this.loadNodesFromDatabase();
    this.setupRealtimeSubscriptions();
  }

  private async initializeMonitoring(): Promise<void> {
    // Start health monitoring every 30 seconds
    this.healthCheckInterval = setInterval(() => {
      this.performHealthChecks();
    }, 30000);

    // Start metrics collection every 10 seconds
    this.monitoringInterval = setInterval(() => {
      this.collectNodeMetrics();
    }, 10000);
  }

  private async loadNodesFromDatabase(): Promise<void> {
    try {
      const { data: nodes, error } = await supabase
        .from('vpn_nodes')
        .select(`
          *,
          node_reputation(*),
          node_health(*)
        `);

      if (error) throw error;

      nodes?.forEach(node => {
        this.nodes.set(node.id, this.mapDatabaseNode(node));
        
        if (node.node_reputation?.[0]) {
          this.nodeReputation.set(node.id, node.node_reputation[0]);
        }
        
        if (node.node_health?.[0]) {
          this.nodeHealth.set(node.id, node.node_health[0]);
        }
      });

      console.log(`Loaded ${this.nodes.size} VPN nodes`);
    } catch (error) {
      console.error('Failed to load nodes from database:', error);
    }
  }

  private mapDatabaseNode(dbNode: any): VPNNode {
    return {
      id: dbNode.id,
      name: dbNode.name,
      country: dbNode.country,
      countryCode: dbNode.country_code,
      city: dbNode.city,
      coordinates: {
        lat: dbNode.latitude,
        lng: dbNode.longitude
      },
      protocols: dbNode.protocols || [],
      load: dbNode.load_percentage,
      loadPercentage: dbNode.load_percentage,
      bandwidth: {
        upload: dbNode.bandwidth_upload,
        download: dbNode.bandwidth_download
      },
      latency: dbNode.latency_ms,
      latencyMs: dbNode.latency_ms,
      uptime: dbNode.uptime_percentage,
      uptimePercentage: dbNode.uptime_percentage,
      isOnline: dbNode.is_online,
      reputation: this.nodeReputation.get(dbNode.id) || {
        overall: 5.0,
        performance: 5.0,
        reliability: 5.0,
        security: 5.0,
        community: 5.0,
        totalReviews: 0,
        averageRating: 5.0,
        penalties: 0,
        rewards: 0
      },
      encryptionStandards: dbNode.encryption_standards || [],
      quantumReady: dbNode.is_quantum_ready,
      isQuantumReady: dbNode.is_quantum_ready,
      mixnetCapable: dbNode.is_mixnet_capable,
      createdAt: new Date(dbNode.created_at),
      lastHealthCheck: new Date(dbNode.last_health_check),
      ipv4Address: dbNode.ipv4_address,
      ipv6Address: dbNode.ipv6_address
    };
  }

  private setupRealtimeSubscriptions(): void {
    subscribeToNodeHealth((payload) => {
      const healthData = payload.new as NodeHealth;
      this.nodeHealth.set(healthData.nodeId, healthData);
      this.evaluateNodeHealth(healthData);
    });
  }

  private async performHealthChecks(): Promise<void> {
    const healthCheckPromises = Array.from(this.nodes.values()).map(async (node) => {
      try {
        const health = await this.checkNodeHealth(node);
        this.nodeHealth.set(node.id, health);
        await this.updateNodeHealthInDatabase(health);
      } catch (error) {
        console.error(`Health check failed for node ${node.id}:`, error);
        this.createAlert(node.id, 'availability', 'high', 'Health Check Failed', 
          `Unable to perform health check on ${node.name}`);
      }
    });

    await Promise.allSettled(healthCheckPromises);
  }

  private async checkNodeHealth(node: VPNNode): Promise<NodeHealth> {
    const startTime = Date.now();
    
    try {
      // Simulate health check (in production, this would be actual network tests)
      const isHealthy = await this.performConnectivityTest(node);
      const responseTime = Date.now() - startTime;
      
      // Collect system metrics (simulated)
      const metrics = await this.collectSystemMetrics(node);
      
      return {
        id: `health_${node.id}_${Date.now()}`,
        nodeId: node.id,
        cpuUsage: metrics.cpu,
        memoryUsage: metrics.memory,
        diskUsage: metrics.disk,
        networkIn: metrics.networkIn,
        networkOut: metrics.networkOut,
        activeConnections: metrics.connections,
        responseTimeMs: responseTime,
        errorRate: metrics.errorRate,
        isHealthy: isHealthy && metrics.errorRate < this.alertThresholds.errorRate,
        checkTimestamp: new Date(),
        created_at: new Date().toISOString(),
        metadata: {
          lastCheck: new Date().toISOString(),
          checkType: 'automated'
        }
      };
    } catch (error) {
      return {
        id: `health_${node.id}_${Date.now()}`,
        nodeId: node.id,
        cpuUsage: 0,
        memoryUsage: 0,
        diskUsage: 0,
        networkIn: 0,
        networkOut: 0,
        activeConnections: 0,
        responseTimeMs: 9999,
        errorRate: 100,
        isHealthy: false,
        checkTimestamp: new Date(),
        created_at: new Date().toISOString(),
        metadata: {
          lastCheck: new Date().toISOString(),
          checkType: 'automated',
          error: error instanceof Error ? error.message : 'Unknown error'
        }
      };
    }
  }

  private async performConnectivityTest(node: VPNNode): Promise<boolean> {
    // Simulate connectivity test
    return new Promise((resolve) => {
      setTimeout(() => {
        // 95% chance of successful connectivity
        resolve(Math.random() > 0.05);
      }, 100 + Math.random() * 200);
    });
  }

  private async collectSystemMetrics(node: VPNNode): Promise<{
    cpu: number;
    memory: number;
    disk: number;
    networkIn: number;
    networkOut: number;
    connections: number;
    errorRate: number;
  }> {
    // Simulate system metrics collection
    return {
      cpu: 20 + Math.random() * 60, // 20-80%
      memory: 30 + Math.random() * 50, // 30-80%
      disk: 10 + Math.random() * 40, // 10-50%
      networkIn: Math.random() * 1000000000, // 0-1GB
      networkOut: Math.random() * 1000000000, // 0-1GB
      connections: Math.floor(Math.random() * 500), // 0-500 connections
      errorRate: Math.random() * 10 // 0-10%
    };
  }

  private async updateNodeHealthInDatabase(health: NodeHealth): Promise<void> {
    try {
      const { error } = await supabase
        .from('node_health')
        .upsert({
          node_id: health.nodeId,
          cpu_usage: health.cpuUsage,
          memory_usage: health.memoryUsage,
          disk_usage: health.diskUsage,
          network_in: health.networkIn,
          network_out: health.networkOut,
          active_connections: health.activeConnections,
          response_time_ms: health.responseTimeMs,
          error_rate: health.errorRate,
          is_healthy: health.isHealthy,
          check_timestamp: health.checkTimestamp,
          metadata: health.metadata
        });

      if (error) throw error;
    } catch (error) {
      console.error('Failed to update node health in database:', error);
    }
  }

  private evaluateNodeHealth(health: NodeHealth): void {
    const node = this.nodes.get(health.nodeId);
    if (!node) return;

    // Check for alert conditions
    if (health.cpuUsage > this.alertThresholds.cpuUsage) {
      this.createAlert(health.nodeId, 'performance', 'medium', 'High CPU Usage',
        `CPU usage is ${health.cpuUsage.toFixed(1)}% on ${node.name}`);
    }

    if (health.memoryUsage > this.alertThresholds.memoryUsage) {
      this.createAlert(health.nodeId, 'performance', 'medium', 'High Memory Usage',
        `Memory usage is ${health.memoryUsage.toFixed(1)}% on ${node.name}`);
    }

    if (health.errorRate > this.alertThresholds.errorRate) {
      this.createAlert(health.nodeId, 'performance', 'high', 'High Error Rate',
        `Error rate is ${health.errorRate.toFixed(2)}% on ${node.name}`);
    }

    if (health.responseTimeMs > this.alertThresholds.responseTime) {
      this.createAlert(health.nodeId, 'performance', 'medium', 'High Response Time',
        `Response time is ${health.responseTimeMs}ms on ${node.name}`);
    }

    if (!health.isHealthy) {
      this.createAlert(health.nodeId, 'availability', 'high', 'Node Unhealthy',
        `Node ${node.name} is reporting unhealthy status`);
    }
  }

  private createAlert(
    nodeId: string,
    type: NodeAlert['type'],
    severity: NodeAlert['severity'],
    title: string,
    description: string
  ): void {
    const alert: NodeAlert = {
      id: `alert_${nodeId}_${Date.now()}`,
      nodeId,
      type,
      severity,
      title,
      description,
      timestamp: new Date(),
      resolved: false,
      autoResolved: false
    };

    this.alerts.set(alert.id, alert);
    console.warn(`ALERT [${severity.toUpperCase()}]: ${title} - ${description}`);
  }

  private async collectNodeMetrics(): Promise<void> {
    const metricsPromises = Array.from(this.nodes.values()).map(async (node) => {
      const health = this.nodeHealth.get(node.id);
      if (!health) return;

      const metrics: NodeMetrics = {
        nodeId: node.id,
        cpuUsage: health.cpuUsage,
        memoryUsage: health.memoryUsage,
        diskUsage: health.diskUsage,
        networkIn: health.networkIn,
        networkOut: health.networkOut,
        activeConnections: health.activeConnections,
        responseTime: health.responseTimeMs,
        errorRate: health.errorRate,
        bandwidthUtilization: this.calculateBandwidthUtilization(node, health),
        uptime: node.uptimePercentage,
        loadAverage: node.loadPercentage
      };

      this.nodeMetrics.set(node.id, metrics);

      // Submit telemetry to AI engine
      await neuralNetGuard.collectTelemetry({
        nodeId: node.id,
        metrics: {
          latency: metrics.responseTime,
          throughput: (health.networkIn + health.networkOut) / 2,
          packetLoss: metrics.errorRate / 100,
          jitter: Math.random() * 20, // Simulated jitter
          connectionTime: 0,
          encryptionOverhead: 5 + Math.random() * 10,
          cpuUsage: metrics.cpuUsage,
          memoryUsage: metrics.memoryUsage,
          networkType: 'wifi',
          signalStrength: 80 + Math.random() * 20
        }
      });
    });

    await Promise.allSettled(metricsPromises);
  }

  private calculateBandwidthUtilization(node: VPNNode, health: NodeHealth): number {
    const totalBandwidth = node.bandwidth.download + node.bandwidth.upload;
    const currentUsage = health.networkIn + health.networkOut;
    return (currentUsage / totalBandwidth) * 100;
  }

  public getOptimalNodes(
    count: number = 5,
    filters?: {
      country?: string;
      protocol?: string;
      quantumReady?: boolean;
      mixnetCapable?: boolean;
    }
  ): VPNNode[] {
    let candidateNodes = Array.from(this.nodes.values())
      .filter(node => node.isOnline)
      .filter(node => {
        if (filters?.country && node.country !== filters.country) return false;
        if (filters?.protocol && !node.protocols.some(p => p.type === filters.protocol)) return false;
        if (filters?.quantumReady && !node.isQuantumReady) return false;
        if (filters?.mixnetCapable && !node.mixnetCapable) return false;
        return true;
      });

    // Sort by AI-optimized score
    candidateNodes.sort((a, b) => {
      const scoreA = this.calculateNodeScore(a);
      const scoreB = this.calculateNodeScore(b);
      return scoreB - scoreA;
    });

    return candidateNodes.slice(0, count);
  }

  private calculateNodeScore(node: VPNNode): number {
    const health = this.nodeHealth.get(node.id);
    const metrics = this.nodeMetrics.get(node.id);
    const reputation = this.nodeReputation.get(node.id);

    let score = 0;

    // Reputation score (40% weight)
    score += (reputation?.overall || 5.0) * 0.4;

    // Health score (30% weight)
    if (health?.isHealthy) {
      const healthScore = (100 - health.cpuUsage) / 100 * 0.3;
      score += healthScore;
    }

    // Performance score (20% weight)
    if (metrics) {
      const performanceScore = (100 - metrics.responseTime / 10) / 100 * 0.2;
      score += Math.max(0, performanceScore);
    }

    // Load score (10% weight)
    const loadScore = (100 - node.loadPercentage) / 100 * 0.1;
    score += loadScore;

    return Math.max(0, Math.min(10, score));
  }

  public getNodesByRegion(): Map<string, VPNNode[]> {
    const regionMap = new Map<string, VPNNode[]>();

    this.nodes.forEach(node => {
      const region = node.country;
      if (!regionMap.has(region)) {
        regionMap.set(region, []);
      }
      regionMap.get(region)!.push(node);
    });

    return regionMap;
  }

  public getNodeMetrics(nodeId: string): NodeMetrics | null {
    return this.nodeMetrics.get(nodeId) || null;
  }

  public getNodeHealth(nodeId: string): NodeHealth | null {
    return this.nodeHealth.get(nodeId) || null;
  }

  public getNodeReputation(nodeId: string): NodeReputation | null {
    return this.nodeReputation.get(nodeId) || null;
  }

  public getActiveAlerts(): NodeAlert[] {
    return Array.from(this.alerts.values())
      .filter(alert => !alert.resolved)
      .sort((a, b) => {
        const severityOrder = { critical: 4, high: 3, medium: 2, low: 1 };
        return severityOrder[b.severity] - severityOrder[a.severity];
      });
  }

  public resolveAlert(alertId: string): void {
    const alert = this.alerts.get(alertId);
    if (alert) {
      alert.resolved = true;
      alert.autoResolved = false;
    }
  }

  public setLoadBalancingStrategy(strategy: LoadBalancingStrategy): void {
    this.loadBalancingStrategy = strategy;
  }

  public getInfrastructureStats(): {
    totalNodes: number;
    onlineNodes: number;
    healthyNodes: number;
    totalConnections: number;
    averageLoad: number;
    averageResponseTime: number;
    activeAlerts: number;
  } {
    const nodes = Array.from(this.nodes.values());
    const onlineNodes = nodes.filter(node => node.isOnline);
    const healthyNodes = Array.from(this.nodeHealth.values())
      .filter(health => health.isHealthy);
    
    const totalConnections = Array.from(this.nodeMetrics.values())
      .reduce((sum, metrics) => sum + metrics.activeConnections, 0);
    
    const averageLoad = nodes.reduce((sum, node) => sum + node.loadPercentage, 0) / nodes.length;
    const averageResponseTime = Array.from(this.nodeHealth.values())
      .reduce((sum, health) => sum + health.responseTimeMs, 0) / this.nodeHealth.size;

    return {
      totalNodes: nodes.length,
      onlineNodes: onlineNodes.length,
      healthyNodes: healthyNodes.length,
      totalConnections,
      averageLoad,
      averageResponseTime,
      activeAlerts: this.getActiveAlerts().length
    };
  }

  public async registerNewNode(nodeData: Partial<VPNNode>): Promise<VPNNode> {
    try {
      const { data, error } = await supabase
        .from('vpn_nodes')
        .insert({
          name: nodeData.name,
          country: nodeData.country,
          country_code: nodeData.countryCode,
          city: nodeData.city,
          latitude: nodeData.coordinates?.lat,
          longitude: nodeData.coordinates?.lng,
          ipv4_address: nodeData.ipv4Address,
          ipv6_address: nodeData.ipv6Address,
          protocols: nodeData.protocols,
          is_online: true,
          is_quantum_ready: nodeData.isQuantumReady || false,
          is_mixnet_capable: nodeData.mixnetCapable || false,
          load_percentage: 0,
          bandwidth_upload: nodeData.bandwidth?.upload || 1000000000,
          bandwidth_download: nodeData.bandwidth?.download || 1000000000,
          latency_ms: 0,
          uptime_percentage: 100,
          reputation_score: 5.0,
          total_reviews: 0
        })
        .select()
        .single();

      if (error) throw error;
      if (!data) throw new Error('Failed to create node');

      const newNode = this.mapDatabaseNode(data);
      this.nodes.set(newNode.id, newNode);

      // Initialize reputation
      await this.initializeNodeReputation(newNode.id);

      console.log(`Registered new node: ${newNode.name}`);
      return newNode;
    } catch (error) {
      console.error('Failed to register new node:', error);
      throw error;
    }
  }

  private async initializeNodeReputation(nodeId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('node_reputation')
        .insert({
          node_id: nodeId,
          performance_score: 5.0,
          reliability_score: 5.0,
          security_score: 5.0,
          community_score: 5.0,
          overall_score: 5.0,
          total_reviews: 0,
          average_rating: 5.0,
          penalties: 0,
          rewards: 0
        });

      if (error) throw error;
    } catch (error) {
      console.error('Failed to initialize node reputation:', error);
    }
  }

  public cleanup(): void {
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
    }
    if (this.healthCheckInterval) {
      clearInterval(this.healthCheckInterval);
    }
  }
}

export const nodeInfrastructure = new NodeInfrastructure();
