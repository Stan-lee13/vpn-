import { VPNProtocol, EncryptionStandard } from '@/types';

export const VPN_PROTOCOLS: VPNProtocol[] = [
  {
    name: 'WireGuard',
    type: 'wireguard',
    port: 51820,
    encryption: 'ChaCha20-Poly1305',
    obfuscation: false,
    stealthLevel: 2,
    quantumResistant: false
  },
  {
    name: 'OpenVPN (AES-256)',
    type: 'openvpn',
    port: 1194,
    encryption: 'AES-256-GCM',
    obfuscation: false,
    stealthLevel: 1,
    quantumResistant: false
  },
  {
    name: 'TLS-Tunneled OpenVPN',
    type: 'tls-tunneled',
    port: 443,
    encryption: 'AES-256-GCM',
    obfuscation: true,
    stealthLevel: 4,
    quantumResistant: false
  },
  {
    name: 'Shadowsocks (AES-256)',
    type: 'shadowsocks',
    port: 8388,
    encryption: 'AES-256-GCM',
    obfuscation: true,
    stealthLevel: 3,
    quantumResistant: false
  },
  {
    name: 'Stealth-TCP',
    type: 'stealth-tcp',
    port: 443,
    encryption: 'ChaCha20-Poly1305',
    obfuscation: true,
    stealthLevel: 5,
    quantumResistant: true
  }
];

export const ENCRYPTION_STANDARDS: EncryptionStandard[] = [
  {
    name: 'AES-128-GCM',
    algorithm: 'AES',
    keySize: 128,
    quantumResistant: false,
    strength: 8
  },
  {
    name: 'AES-256-GCM',
    algorithm: 'AES',
    keySize: 256,
    quantumResistant: false,
    strength: 9
  },
  {
    name: 'ChaCha20-Poly1305',
    algorithm: 'ChaCha20',
    keySize: 256,
    quantumResistant: false,
    strength: 9
  },
  {
    name: 'Kyber-1024',
    algorithm: 'Kyber',
    keySize: 1024,
    quantumResistant: true,
    strength: 10
  },
  {
    name: 'Dilithium3',
    algorithm: 'Dilithium',
    keySize: 2048,
    quantumResistant: true,
    strength: 10
  },
  {
    name: 'SPHINCS+-256f',
    algorithm: 'SPHINCS+',
    keySize: 256,
    quantumResistant: true,
    strength: 10
  }
];

export const QUANTUM_ALGORITHMS = {
  KEY_EXCHANGE: ['kyber', 'kyber512', 'kyber768', 'kyber1024'],
  SIGNATURE: ['dilithium', 'dilithium2', 'dilithium3', 'dilithium5'],
  HASH: ['sphincs+', 'sphincs-sha2-128f', 'sphincs-sha2-256f', 'sphincs-shake-128f']
};

export const MIXNET_CONFIG = {
  MIN_CIRCUIT_LENGTH: 3,
  MAX_CIRCUIT_LENGTH: 7,
  DEFAULT_CIRCUIT_LENGTH: 3,
  CIRCUIT_LIFETIME: 10 * 60 * 1000, // 10 minutes
  MAX_HOP_LATENCY: 500, // ms
  MIN_REPUTATION_SCORE: 0.7,
  ENCRYPTION_LAYERS: 3
};

export const SECURITY_THRESHOLDS = {
  THREAT_PROBABILITY_CRITICAL: 0.9,
  THREAT_PROBABILITY_HIGH: 0.7,
  THREAT_PROBABILITY_MEDIUM: 0.5,
  NODE_REPUTATION_MINIMUM: 0.6,
  PACKET_LOSS_MAXIMUM: 0.05,
  LATENCY_MAXIMUM: 1000, // ms
  JITTER_MAXIMUM: 50, // ms
  CONNECTION_TIMEOUT: 30000, // ms
  MAX_RETRIES: 3
};

export const BLOCKCHAIN_CONFIG = {
  NETWORKS: {
    ETHEREUM: {
      chainId: 1,
      rpcUrl: 'https://mainnet.infura.io/v3/YOUR_PROJECT_ID',
      gasLimit: 21000,
      blockTime: 12000
    },
    POLYGON: {
      chainId: 137,
      rpcUrl: 'https://polygon-mainnet.infura.io/v3/YOUR_PROJECT_ID',
      gasLimit: 21000,
      blockTime: 2000
    },
    BSC: {
      chainId: 56,
      rpcUrl: 'https://bsc-dataseed.binance.org',
      gasLimit: 21000,
      blockTime: 3000
    }
  },
  TOKEN_CONTRACTS: {
    REWARDS: '0x...',
    GOVERNANCE: '0x...',
    STAKING: '0x...'
  }
};

export const AI_CONFIG = {
  TELEMETRY_INTERVAL: 5000, // 5 seconds
  MODEL_UPDATE_INTERVAL: 24 * 60 * 60 * 1000, // 24 hours
  PREDICTION_HORIZON: 60 * 60 * 1000, // 1 hour
  MIN_CONFIDENCE_THRESHOLD: 0.7,
  MAX_TELEMETRY_BATCH_SIZE: 100,
  MODEL_PATHS: {
    ROUTING: '/models/routing_model.tflite',
    THREAT_DETECTION: '/models/threat_detection_model.tflite',
    OPTIMIZATION: '/models/optimization_model.tflite'
  }
};

export const BIOMETRIC_CONFIG = {
  MIN_CONFIDENCE: 0.8,
  MAX_TEMPLATE_SIZE: 1024,
  ENCRYPTION_ALGORITHM: 'AES-256-GCM',
  LIVENESS_DETECTION: true,
  ANTI_SPOOFING_ENABLED: true,
  MAX_ATTEMPTS: 3,
  LOCKOUT_DURATION: 5 * 60 * 1000, // 5 minutes
  TEMPLATE_EXPIRY: 90 * 24 * 60 * 60 * 1000 // 90 days
};

export const SERVER_LOCATIONS = [
  { country: 'United States', countryCode: 'US', cities: ['New York', 'Los Angeles', 'Chicago', 'Miami', 'Seattle'] },
  { country: 'United Kingdom', countryCode: 'GB', cities: ['London', 'Manchester', 'Birmingham'] },
  { country: 'Germany', countryCode: 'DE', cities: ['Frankfurt', 'Berlin', 'Munich'] },
  { country: 'Japan', countryCode: 'JP', cities: ['Tokyo', 'Osaka', 'Nagoya'] },
  { country: 'Singapore', countryCode: 'SG', cities: ['Singapore'] },
  { country: 'Australia', countryCode: 'AU', cities: ['Sydney', 'Melbourne', 'Perth'] },
  { country: 'Canada', countryCode: 'CA', cities: ['Toronto', 'Vancouver', 'Montreal'] },
  { country: 'Netherlands', countryCode: 'NL', cities: ['Amsterdam', 'Rotterdam'] },
  { country: 'France', countryCode: 'FR', cities: ['Paris', 'Lyon', 'Marseille'] },
  { country: 'Switzerland', countryCode: 'CH', cities: ['Zurich', 'Geneva'] },
  { country: 'Sweden', countryCode: 'SE', cities: ['Stockholm', 'Gothenburg'] },
  { country: 'India', countryCode: 'IN', cities: ['Mumbai', 'Bangalore', 'Delhi'] },
  { country: 'Brazil', countryCode: 'BR', cities: ['São Paulo', 'Rio de Janeiro'] },
  { country: 'South Korea', countryCode: 'KR', cities: ['Seoul', 'Busan'] },
  { country: 'Hong Kong', countryCode: 'HK', cities: ['Hong Kong'] }
];
