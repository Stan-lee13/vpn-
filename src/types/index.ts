export interface User {
  id: string;
  email: string;
  username: string;
  biometricTemplates?: BiometricTemplate[];
  subscriptionTier: 'free' | 'premium' | 'enterprise';
  createdAt: Date;
  updatedAt: Date;
  lastActiveAt: Date;
  isActive: boolean;
  isVerified: boolean;
  twoFactorEnabled: boolean;
  securitySettings: SecuritySettings;
}

export interface BiometricTemplate {
  id: string;
  userId: string;
  type: 'fingerprint' | 'face' | 'voice' | 'iris';
  templateHash: string;
  encryptedData: string;
  createdAt: Date;
  isActive: boolean;
  deviceId: string;
}

export interface SecuritySettings {
  killSwitchEnabled: boolean;
  panicModeEnabled: boolean;
  autoConnectOnLaunch: boolean;
  protocolPreference: VPNProtocol;
  dnsProtection: boolean;
  malwareProtection: boolean;
  adBlocking: boolean;
  dataLeakProtection: boolean;
  emergencyWipe: boolean;
  quantumSecurity: boolean;
  biometricAuth: boolean;
  zeroKnowledgeProof: boolean;
}

export interface VPNNode {
  id: string;
  name: string;
  country: string;
  countryCode: string;
  city: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  protocols: VPNProtocol[];
  load: number;
  loadPercentage: number;
  bandwidth: {
    upload: number;
    download: number;
  };
  latency: number;
  latencyMs: number;
  uptime: number;
  uptimePercentage: number;
  isOnline: boolean;
  reputation: NodeReputation;
  encryptionStandards: EncryptionStandard[];
  quantumReady: boolean;
  isQuantumReady: boolean;
  mixnetCapable: boolean;
  createdAt: Date;
  lastHealthCheck: Date;
  ipv4Address: string;
  ipv6Address?: string;
}

export interface NodeReputation {
  overall: number;
  performance: number;
  reliability: number;
  security: number;
  community: number;
  totalReviews: number;
  averageRating: number;
  penalties: number;
  rewards: number;
}

export interface VPNProtocol {
  name: string;
  type: 'wireguard' | 'openvpn' | 'tls-tunneled' | 'shadowsocks' | 'stealth-tcp';
  port: number;
  encryption: string;
  obfuscation: boolean;
  stealthLevel: number;
  quantumResistant: boolean;
}

export interface EncryptionStandard {
  name: string;
  algorithm: string;
  keySize: number;
  quantumResistant: boolean;
  strength: number;
}

export interface VPNSession {
  id: string;
  userId: string;
  nodeId: string;
  protocol: VPNProtocol;
  startTime: Date;
  endTime?: Date;
  duration: number;
  bytesTransferred: {
    upload: number;
    download: number;
  };
  ipAddresses: {
    local: string;
    remote: string;
    public: string;
  };
  encryptionDetails: EncryptionDetails;
  securityEvents: SecurityEvent[];
  performance: SessionPerformance;
  isActive: boolean;
}

export interface EncryptionDetails {
  keyExchange: string;
  cipherSuite: string;
  keySize: number;
  handshakeTime: number;
  quantumResistant: boolean;
  perfectForwardSecrecy: boolean;
}

export interface SecurityEvent {
  id: string;
  sessionId: string;
  type: 'threat_detected' | 'connection_drop' | 'protocol_switch' | 'panic_mode' | 'kill_switch';
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  timestamp: Date;
  resolved: boolean;
  mitigationAction?: string;
}

export interface SessionPerformance {
  averageLatency: number;
  jitter: number;
  packetLoss: number;
  throughput: {
    upload: number;
    download: number;
  };
  stability: number;
  efficiency: number;
}

export interface PersonaProfile {
  id: string;
  userId: string;
  name: string;
  deviceFingerprint: DeviceFingerprint;
  location: GeoLocation;
  behaviorProfile: BehaviorProfile;
  browserProfile: BrowserProfile;
  networkProfile: NetworkProfile;
  isActive: boolean;
  createdAt: Date;
  lastUsed: Date;
}

export interface DeviceFingerprint {
  userAgent: string;
  screenResolution: string;
  timezone: string;
  language: string;
  platform: string;
  hardware: {
    cpuCores: number;
    memory: number;
    gpu: string;
  };
  canvasFingerprint: string;
  webglFingerprint: string;
  audioFingerprint: string;
}

export interface GeoLocation {
  country: string;
  countryCode: string;
  region: string;
  city: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  timezone: string;
  timezoneOffset: number;
  isp: string;
  asn: string;
}

export interface BehaviorProfile {
  browsingPatterns: string[];
  clickPatterns: string[];
  typingPatterns: string[];
  mouseMovements: string[];
  sessionDuration: number;
  activeHours: number[];
  interests: string[];
}

export interface BrowserProfile {
  cookies: string[];
  localStorage: string;
  sessionStorage: string;
  indexedDB: string;
  history: string[];
  bookmarks: string[];
  extensions: string[];
}

export interface NetworkProfile {
  dnsQueries: string[];
  connectionTypes: string[];
  bandwidthUsage: number;
  latencyPatterns: number[];
  protocolUsage: Record<string, number>;
}

export interface SplitTunnelRule {
  id: string;
  userId: string;
  name: string;
  type: 'allow' | 'block' | 'bypass';
  targets: string[];
  applications?: string[];
  domains?: string[];
  ipRanges?: string[];
  isActive: boolean;
  priority: number;
  createdAt: Date;
}

export interface MixnetCircuit {
  id: string;
  sessionId: string;
  userId: string;
  circuitNodes: MixnetNode[];
  path: string[];
  encryptionLayers: number;
  createTime: Date;
  expireTime: Date;
  isActive: boolean;
  performance: CircuitPerformance;
}

export interface MixnetNode {
  id: string;
  address: string;
  port: number;
  publicKey: string;
  privateKey?: string;
  fingerprint: string;
  country: string;
  load: number;
  bandwidth: number;
  latency: number;
  reputation: number;
}

export interface CircuitPerformance {
  totalLatency: number;
  hopLatencies: number[];
  throughput: number;
  reliability: number;
  anonymity: number;
}

export interface MixnetPacket {
  id: string;
  payload: string;
  destination: string;
  circuitId: string;
  hopIndex: number;
  encryptedLayers: string[];
  timestamp: number;
  size: number;
  isDummy: boolean;
  nextHop?: string;
}

export interface TokenTransaction {
  id: string;
  from: string;
  to: string;
  amount: string;
  type: 'reward' | 'penalty' | 'stake' | 'unstake' | 'transfer';
  timestamp: Date;
  blockNumber: number;
  transactionHash: string;
  gasUsed: number;
  status: 'pending' | 'confirmed' | 'failed';
}

export interface BlockchainData {
  contractAddress: string;
  network: 'ethereum' | 'polygon' | 'bsc';
  totalSupply: string;
  circulatingSupply: string;
  stakingPool: string;
  governanceEnabled: boolean;
  lastBlock: number;
  gasPrice: string;
}

export interface QuantumKeyExchange {
  id: string;
  sessionId: string;
  algorithm: 'kyber' | 'dilithium' | 'sphincs+';
  publicKey: string;
  privateKey: string;
  sharedSecret: string;
  keySize: number;
  securityLevel: number;
  createdAt: Date;
  expiresAt: Date;
  isActive: boolean;
}

export interface AITelemetry {
  id: string;
  nodeId: string;
  userId?: string;
  sessionId?: string;
  metrics: TelemetryMetrics;
  timestamp: Date;
  anonymized: boolean;
  processed: boolean;
}

export interface TelemetryMetrics {
  latency: number;
  throughput: number;
  packetLoss: number;
  jitter: number;
  connectionTime: number;
  encryptionOverhead: number;
  cpuUsage: number;
  memoryUsage: number;
  batteryUsage?: number;
  networkType: string;
  signalStrength: number;
}

export interface ThreatPrediction {
  id: string;
  type: 'ddos' | 'mitm' | 'censorship' | 'surveillance' | 'malware';
  probability: number;
  confidence: number;
  impact: 'low' | 'medium' | 'high' | 'critical';
  timeframe: number;
  description: string;
  recommendations: string[];
  timestamp: Date;
  resolved: boolean;
}

export interface ZeroKnowledgeProof {
  id: string;
  userId: string;
  challengeId: string;
  proof: string;
  publicInputs: string[];
  verificationKey: string;
  timestamp: Date;
  verified: boolean;
  expiresAt: Date;
}

export interface HomomorphicComputation {
  id: string;
  type: 'analytics' | 'aggregation' | 'comparison';
  encryptedInputs: string[];
  parameters: Record<string, any>;
  result: string;
  computationTime: number;
  timestamp: Date;
  verified: boolean;
}

export interface MirrorWorld {
  id: string;
  userId: string;
  name: string;
  location: GeoLocation;
  culturalProfile: CulturalProfile;
  languageProfile: LanguageProfile;
  credibilityScore: number;
  isActive: boolean;
  createdAt: Date;
  lastActivated: Date;
}

export interface CulturalProfile {
  customs: string[];
  behaviors: string[];
  preferences: string[];
  socialNorms: string[];
  communicationStyle: string;
  workPatterns: string[];
  leisureActivities: string[];
}

export interface LanguageProfile {
  primaryLanguage: string;
  secondaryLanguages: string[];
  dialect: string;
  proficiency: number;
  vocabulary: string[];
  grammarPatterns: string[];
  writingStyle: string;
}

export interface NodeHealth {
  id: string;
  nodeId: string;
  cpuUsage: number;
  memoryUsage: number;
  diskUsage: number;
  networkIn: number;
  networkOut: number;
  activeConnections: number;
  responseTimeMs: number;
  errorRate: number;
  isHealthy: boolean;
  checkTimestamp: Date;
  created_at?: string;
  metadata?: Record<string, any>;
}

export interface ServerConfig {
  api: {
    baseUrl: string;
    version: string;
    timeout: number;
    retries: number;
  };
  vpn: {
    protocols: VPNProtocol[];
    fallbackProtocols: VPNProtocol[];
    maxRetries: number;
    connectionTimeout: number;
    keepAlive: boolean;
  };
  security: {
    encryptionLevel: 'standard' | 'high' | 'maximum';
    quantumSecurity: boolean;
    biometricSecurity: boolean;
    zeroKnowledgeEnabled: boolean;
  };
  ai: {
    telemetryEnabled: boolean;
    predictiveRouting: boolean;
    threatDetection: boolean;
    optimizationEnabled: boolean;
  };
  blockchain: {
    enabled: boolean;
    network: string;
    contractAddress: string;
    rewardsEnabled: boolean;
  };
}
