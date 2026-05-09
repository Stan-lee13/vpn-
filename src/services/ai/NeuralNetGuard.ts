// @ts-ignore - TensorFlow JS types may not be available in React Native
import * as tf from '@tensorflow/tfjs';
import { AITelemetry, VPNNode, ThreatPrediction, TelemetryMetrics } from '@/types';
import { supabase, submitAITelemetry } from '@/services/supabase';
import { AI_CONFIG, SECURITY_THRESHOLDS } from '@/constants/protocols';

export class NeuralNetGuard {
  private routingModel: tf.LayersModel | null = null;
  private threatDetectionModel: tf.LayersModel | null = null;
  private optimizationModel: tf.LayersModel | null = null;
  private telemetryBuffer: AITelemetry[] = [];
  private isInitialized = false;
  private telemetryInterval: NodeJS.Timeout | null = null;

  constructor() {
    this.initializeModels();
    this.startTelemetryCollection();
  }

  private async initializeModels() {
    try {
      // Initialize TensorFlow backend
      await tf.ready();
      
      // Load or create models
      await this.loadRoutingModel();
      await this.loadThreatDetectionModel();
      await this.loadOptimizationModel();
      
      this.isInitialized = true;
      console.log('NeuralNetGuard AI Engine initialized successfully');
    } catch (error) {
      console.error('Failed to initialize NeuralNetGuard:', error);
    }
  }

  private async loadRoutingModel() {
    try {
      // Try to load existing model
      this.routingModel = await tf.loadLayersModel(AI_CONFIG.MODEL_PATHS.ROUTING);
    } catch {
      // Create new model if none exists
      this.routingModel = this.createRoutingModel();
      await this.saveModel(this.routingModel, AI_CONFIG.MODEL_PATHS.ROUTING);
    }
  }

  private async loadThreatDetectionModel() {
    try {
      this.threatDetectionModel = await tf.loadLayersModel(AI_CONFIG.MODEL_PATHS.THREAT_DETECTION);
    } catch {
      this.threatDetectionModel = this.createThreatDetectionModel();
      await this.saveModel(this.threatDetectionModel, AI_CONFIG.MODEL_PATHS.THREAT_DETECTION);
    }
  }

  private async loadOptimizationModel() {
    try {
      this.optimizationModel = await tf.loadLayersModel(AI_CONFIG.MODEL_PATHS.OPTIMIZATION);
    } catch {
      this.optimizationModel = this.createOptimizationModel();
      await this.saveModel(this.optimizationModel, AI_CONFIG.MODEL_PATHS.OPTIMIZATION);
    }
  }

  private createRoutingModel(): tf.LayersModel {
    const model = tf.sequential({
      layers: [
        tf.layers.dense({ inputShape: [10], units: 128, activation: 'relu' }),
        tf.layers.dropout({ rate: 0.2 }),
        tf.layers.dense({ units: 64, activation: 'relu' }),
        tf.layers.dropout({ rate: 0.2 }),
        tf.layers.dense({ units: 32, activation: 'relu' }),
        tf.layers.dense({ units: 1, activation: 'sigmoid' })
      ]
    });

    model.compile({
      optimizer: tf.train.adam(0.001),
      loss: 'binaryCrossentropy',
      metrics: ['accuracy']
    });

    return model;
  }

  private createThreatDetectionModel(): tf.LayersModel {
    const model = tf.sequential({
      layers: [
        tf.layers.dense({ inputShape: [15], units: 256, activation: 'relu' }),
        tf.layers.batchNormalization(),
        tf.layers.dropout({ rate: 0.3 }),
        tf.layers.dense({ units: 128, activation: 'relu' }),
        tf.layers.batchNormalization(),
        tf.layers.dropout({ rate: 0.3 }),
        tf.layers.dense({ units: 64, activation: 'relu' }),
        tf.layers.dropout({ rate: 0.2 }),
        tf.layers.dense({ units: 32, activation: 'relu' }),
        tf.layers.dense({ units: 5, activation: 'softmax' }) // 5 threat types
      ]
    });

    model.compile({
      optimizer: tf.train.adam(0.0005),
      loss: 'categoricalCrossentropy',
      metrics: ['accuracy', 'precision', 'recall']
    });

    return model;
  }

  private createOptimizationModel(): tf.LayersModel {
    const model = tf.sequential({
      layers: [
        tf.layers.dense({ inputShape: [8], units: 64, activation: 'relu' }),
        tf.layers.dense({ units: 32, activation: 'relu' }),
        tf.layers.dense({ units: 16, activation: 'relu' }),
        tf.layers.dense({ units: 3, activation: 'linear' }) // [latency, throughput, stability]
      ]
    });

    model.compile({
      optimizer: tf.train.adam(0.001),
      loss: 'meanSquaredError',
      metrics: ['mae']
    });

    return model;
  }

  private async saveModel(model: tf.LayersModel, path: string): Promise<void> {
    try {
      await model.save(`localstorage://${path}`);
    } catch (error) {
      console.warn(`Failed to save model to ${path}:`, error);
    }
  }

  public async predictOptimalRoute(
    availableNodes: VPNNode[],
    currentConditions: TelemetryMetrics
  ): Promise<VPNNode[]> {
    if (!this.isInitialized || !this.routingModel) {
      return availableNodes.sort((a, b) => b.reputation.overall - a.reputation.overall);
    }

    const nodeScores: { node: VPNNode; score: number }[] = [];

    for (const node of availableNodes) {
      const features = this.extractRoutingFeatures(node, currentConditions);
      const prediction = await this.routingModel.predict(tf.tensor2d([features])) as tf.Tensor;
      const score = (await prediction.data())[0];
      prediction.dispose();
      
      nodeScores.push({ node, score });
    }

    return nodeScores
      .sort((a, b) => b.score - a.score)
      .map(item => item.node);
  }

  private extractRoutingFeatures(node: VPNNode, conditions: TelemetryMetrics): number[] {
    return [
      node.loadPercentage / 100,
      node.latencyMs / 1000,
      node.uptimePercentage / 100,
      node.reputation.overall / 5,
      node.bandwidth.download / 1000000, // Convert to MB/s
      conditions.latency / 1000,
      conditions.throughput / 1000000,
      conditions.packetLoss,
      conditions.jitter / 100,
      node.isQuantumReady ? 1 : 0
    ];
  }

  public async detectThreats(
    telemetryData: TelemetryMetrics,
    sessionHistory: TelemetryMetrics[]
  ): Promise<ThreatPrediction[]> {
    if (!this.isInitialized || !this.threatDetectionModel) {
      return [];
    }

    const features = this.extractThreatFeatures(telemetryData, sessionHistory);
    const prediction = await this.threatDetectionModel.predict(tf.tensor2d([features])) as tf.Tensor;
    const probabilities = await prediction.data();
    prediction.dispose();

    const threats: ThreatPrediction[] = [];
    const threatTypes = ['ddos', 'mitm', 'censorship', 'surveillance', 'malware'];

    for (let i = 0; i < threatTypes.length; i++) {
      const probability = probabilities[i];
      
      if (probability > SECURITY_THRESHOLDS.THREAT_PROBABILITY_MEDIUM) {
        threats.push({
          id: `threat_${Date.now()}_${i}`,
          type: threatTypes[i] as any,
          probability,
          confidence: Math.min(probability * 1.2, 1.0),
          impact: this.calculateImpact(probability),
          timeframe: AI_CONFIG.PREDICTION_HORIZON,
          description: `AI-detected ${threatTypes[i]} threat with ${Math.round(probability * 100)}% probability`,
          recommendations: this.getThreatRecommendations(threatTypes[i]),
          timestamp: new Date(),
          resolved: false
        });
      }
    }

    return threats;
  }

  private extractThreatFeatures(current: TelemetryMetrics, history: TelemetryMetrics[]): number[] {
    const recentHistory = history.slice(-10);
    
    return [
      current.latency / 1000,
      current.throughput / 1000000,
      current.packetLoss,
      current.jitter / 100,
      current.connectionTime / 10000,
      current.encryptionOverhead / 100,
      current.cpuUsage / 100,
      current.memoryUsage / 100,
      this.calculateLatencyVariance(recentHistory),
      this.calculateThroughputVariance(recentHistory),
      this.calculatePacketLossTrend(recentHistory),
      this.calculateAnomalyScore(current, recentHistory),
      current.networkType === 'wifi' ? 1 : 0,
      current.signalStrength / 100,
      recentHistory.length > 0 ? this.calculateConnectionStability(recentHistory) : 0
    ];
  }

  private calculateLatencyVariance(history: TelemetryMetrics[]): number {
    if (history.length < 2) return 0;
    
    const latencies = history.map(h => h.latency);
    const mean = latencies.reduce((a, b) => a + b, 0) / latencies.length;
    const variance = latencies.reduce((sum, lat) => sum + Math.pow(lat - mean, 2), 0) / latencies.length;
    
    return Math.sqrt(variance) / 1000;
  }


  private calculateImpact(probability: number): 'low' | 'medium' | 'high' | 'critical' {
    if (probability >= SECURITY_THRESHOLDS.THREAT_PROBABILITY_CRITICAL) return 'critical';
    if (probability >= SECURITY_THRESHOLDS.THREAT_PROBABILITY_HIGH) return 'high';
    if (probability >= SECURITY_THRESHOLDS.THREAT_PROBABILITY_MEDIUM) return 'medium';
    return 'low';
  }

  private getThreatRecommendations(threatType: string): string[] {
    const recommendations: Record<string, string[]> = {
      ddos: [
        'Enable connection multiplexing',
        'Switch to different protocol',
        'Activate traffic shaping'
      ],
      mitm: [
        'Enable certificate pinning',
        'Switch to quantum-resistant encryption',
        'Verify endpoint authenticity'
      ],
      censorship: [
        'Enable obfuscation protocols',
        'Switch to stealth mode',
        'Use domain fronting'
      ],
      surveillance: [
        'Enable mixnet routing',
        'Activate persona profiles',
        'Use decoy traffic'
      ],
      malware: [
        'Enable malware protection',
        'Scan all traffic',
        'Block suspicious domains'
      ]
    };
    
    return recommendations[threatType] || ['Enable additional security measures'];
  }

  public async optimizeConnection(
    currentMetrics: TelemetryMetrics,
    targetMetrics: Partial<TelemetryMetrics>
  ): Promise<TelemetryMetrics> {
    if (!this.isInitialized || !this.optimizationModel) {
      return currentMetrics;
    }

    const features = this.extractOptimizationFeatures(currentMetrics, targetMetrics);
    const prediction = await this.optimizationModel.predict(tf.tensor2d([features])) as tf.Tensor;
    const optimizedValues = await prediction.data();
    prediction.dispose();

    return {
      ...currentMetrics,
      latency: Math.max(10, currentMetrics.latency * optimizedValues[0]),
      throughput: Math.max(100000, currentMetrics.throughput * optimizedValues[1]),
      jitter: Math.max(1, currentMetrics.jitter * optimizedValues[2])
    };
  }

  private extractOptimizationFeatures(
    current: TelemetryMetrics,
    target: Partial<TelemetryMetrics>
  ): number[] {
    return [
      current.latency / 1000,
      current.throughput / 1000000,
      current.packetLoss,
      current.jitter / 100,
      (target.latency || current.latency) / 1000,
      (target.throughput || current.throughput) / 1000000,
      (target.packetLoss || current.packetLoss),
      (target.jitter || current.jitter) / 100
    ];
  }

  public async collectTelemetry(telemetryData: {
    nodeId?: string;
    userId?: string;
    sessionId?: string;
    metrics: TelemetryMetrics;
  }): Promise<void> {
    const telemetry: AITelemetry = {
      id: `telemetry_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      nodeId: telemetryData.nodeId || undefined,
      userId: telemetryData.userId || undefined,
      sessionId: telemetryData.sessionId || undefined,
      metrics: telemetryData.metrics,
      isAnonymized: true,
      isProcessed: false,
      timestamp: new Date(),
      metadata: {
        platform: 'mobile',
        version: '1.0.0',
        modelVersion: '1.0.0'
      }
    };

    this.telemetryBuffer.push(telemetryData as any);

    // Submit telemetry if buffer is full or on interval
    if (this.telemetryBuffer.length >= AI_CONFIG.MAX_TELEMETRY_BATCH_SIZE) {
      await this.submitTelemetryBatch();
    }
  }

  private async submitTelemetryBatch(): Promise<void> {
    if (this.telemetryBuffer.length === 0) return;

    try {
      for (const telemetry of this.telemetryBuffer) {
        await submitAITelemetry(telemetry);
      }
      
      this.telemetryBuffer = [];
      console.log(`Submitted ${this.telemetryBuffer.length} telemetry records`);
    } catch (error) {
      console.error('Failed to submit telemetry batch:', error);
    }
  }

  private startTelemetryCollection(): void {
    this.telemetryInterval = setInterval(() => {
      this.submitTelemetryBatch();
    }, AI_CONFIG.TELEMETRY_INTERVAL);
  }

  public async trainModels(newTrainingData: { routing?: any[]; threats?: any[]; optimization?: any[] }): Promise<void> {
    if (!this.isInitialized) return;

    try {
      // Train routing model
      if (this.routingModel && newTrainingData.routing) {
        const { features, labels } = this.prepareRoutingTrainingData(newTrainingData.routing);
        await this.trainModel(this.routingModel, features, labels);
      }

      // Train threat detection model
      if (this.threatDetectionModel && newTrainingData.threats) {
        const { features, labels } = this.prepareThreatTrainingData(newTrainingData.threats);
        await this.trainModel(this.threatDetectionModel, features, labels);
      }

      // Train optimization model
      if (this.optimizationModel && newTrainingData.optimization) {
        const { features, labels } = this.prepareOptimizationTrainingData(newTrainingData.optimization);
        await this.trainModel(this.optimizationModel, features, labels);
      }

      console.log('Model training completed successfully');
    } catch (error) {
      console.error('Model training failed:', error);
    }
  }

  private prepareRoutingTrainingData(data: any[]): { features: number[][]; labels: number[][] } {
    const features: number[][] = [];
    const labels: number[][] = [];
    
    data.forEach(item => {
      const feature = [
        item.node.loadPercentage / 100,
        item.node.latencyMs / 1000,
        item.node.uptimePercentage / 100,
        item.node.reputation.overall / 5,
        item.node.bandwidth.download / 1000000,
        item.currentConditions.latency / 1000,
        item.currentConditions.throughput / 1000000,
        item.currentConditions.packetLoss,
        item.currentConditions.jitter / 100,
        item.node.isQuantumReady ? 1 : 0
      ];
      
      const label = [item.performanceScore / 5]; // Normalize to 0-1
      
      features.push(feature);
      labels.push(label);
    });
    
    return { features, labels };
  }

  private prepareThreatTrainingData(data: any[]): { features: number[][]; labels: number[][] } {
    const features: number[][] = [];
    const labels: number[][] = [];
    
    data.forEach(item => {
      const feature = [
        item.telemetry.latency / 1000,
        item.telemetry.throughput / 1000000,
        item.telemetry.packetLoss,
        item.telemetry.jitter / 100,
        item.sessionHistory.length / 100,
        this.calculatePacketLossTrend(item.sessionHistory),
        this.calculateThroughputVariance(item.sessionHistory),
        this.calculateAnomalyScore(item.telemetry, item.sessionHistory),
        this.calculateConnectionStability(item.sessionHistory),
        item.threatType === 'ddos' ? 1 : 0,
        item.threatType === 'mitm' ? 1 : 0,
        item.threatType === 'censorship' ? 1 : 0,
        item.threatType === 'surveillance' ? 1 : 0,
        item.threatType === 'malware' ? 1 : 0
      ];
      
      const label = [
        item.threatType === 'ddos' ? 1 : 0,
        item.threatType === 'mitm' ? 1 : 0,
        item.threatType === 'censorship' ? 1 : 0,
        item.threatType === 'surveillance' ? 1 : 0,
        item.threatType === 'malware' ? 1 : 0
      ];
      
      features.push(feature);
      labels.push(label);
    });
    
    return { features, labels };
  }

  private calculatePacketLossTrend(sessionHistory: any[]): number {
    if (sessionHistory.length < 2) return 0;
    
    const recent = sessionHistory.slice(-10);
    const packetLosses = recent.map(h => h.packetLoss || 0);
    const trend = packetLosses[packetLosses.length - 1] - packetLosses[0];
    return Math.max(-1, Math.min(1, trend / 0.1)); // Normalize to -1 to 1
  }

  private calculateThroughputVariance(sessionHistory: any[]): number {
    if (sessionHistory.length < 2) return 0;
    
    const throughputs = sessionHistory.map(h => h.throughput || 0);
    const mean = throughputs.reduce((a, b) => a + b, 0) / throughputs.length;
    const variance = throughputs.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / throughputs.length;
    return Math.min(1, variance / 1000000); // Normalize to 0-1
  }

  private calculateAnomalyScore(telemetry: any, sessionHistory: any[]): number {
    let score = 0;
    
    // Check latency anomalies
    if (telemetry.latency > 1000) score += 0.3;
    if (telemetry.latency < 10) score += 0.2;
    
    // Check packet loss anomalies
    if (telemetry.packetLoss > 0.05) score += 0.4;
    
    // Check throughput anomalies
    if (telemetry.throughput < 100000) score += 0.2;
    
    // Check jitter anomalies
    if (telemetry.jitter > 200) score += 0.1;
    
    return Math.min(1, score);
  }

  private calculateConnectionStability(sessionHistory: any[]): number {
    if (sessionHistory.length < 2) return 1;
    
    const recent = sessionHistory.slice(-20);
    let stability = 0;
    
    for (let i = 1; i < recent.length; i++) {
      const prev = recent[i - 1];
      const curr = recent[i];
      
      const latencyDiff = Math.abs((curr.latency || 0) - (prev.latency || 0));
      const throughputDiff = Math.abs((curr.throughput || 0) - (prev.throughput || 0));
      
      if (latencyDiff < 50 && throughputDiff < 100000) {
        stability += 1;
      }
    }
    
    return stability / (recent.length - 1);
  }

  private prepareOptimizationTrainingData(data: any[]): { features: number[][]; labels: number[][] } {
    const features: number[][] = [];
    const labels: number[][] = [];
    
    data.forEach(item => {
      const feature = [
        item.currentMetrics.latency / 1000,
        item.currentMetrics.throughput / 1000000,
        item.currentMetrics.packetLoss,
        item.currentMetrics.jitter / 100,
        (item.targetMetrics.latency || item.currentMetrics.latency) / 1000,
        (item.targetMetrics.throughput || item.currentMetrics.throughput) / 1000000,
        (item.targetMetrics.packetLoss || item.currentMetrics.packetLoss),
        (item.targetMetrics.jitter || item.currentMetrics.jitter) / 100
      ];
      
      const label = [
        item.optimizedLatency / 1000,
        item.optimizedThroughput / 1000000,
        item.optimizedJitter / 100
      ];
      
      features.push(feature);
      labels.push(label);
    });
    
    return { features, labels };
  }

  private async trainModel(
    model: tf.LayersModel,
    features: number[][],
    labels: number[][]
  ): Promise<void> {
    const xs = tf.tensor2d(features);
    const ys = tf.tensor2d(labels);
    
    await model.fit(xs, ys, {
      epochs: 10,
      batchSize: 32,
      validationSplit: 0.2,
      callbacks: {
        onEpochEnd: (epoch: any, logs: any) => {
          console.log(`Epoch ${epoch + 1}: loss = ${logs?.loss}`);
        }
      }
    });
    
    xs.dispose();
    ys.dispose();
  }

  public cleanup(): void {
    if (this.telemetryInterval) {
      clearInterval(this.telemetryInterval);
      this.telemetryInterval = null;
    }
    
    this.submitTelemetryBatch(); // Final submission
    
    // Dispose TensorFlow models
    if (this.routingModel) {
      this.routingModel.dispose();
    }
    if (this.threatDetectionModel) {
      this.threatDetectionModel.dispose();
    }
    if (this.optimizationModel) {
      this.optimizationModel.dispose();
    }
  }
}

export const neuralNetGuard = new NeuralNetGuard();
