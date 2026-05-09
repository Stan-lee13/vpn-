export const AI_CONFIG = {
  MODEL_PATHS: {
    ROUTING: 'localstorage://models/routing-model',
    THREAT_DETECTION: 'localstorage://models/threat-detection-model',
    OPTIMIZATION: 'localstorage://models/optimization-model',
  },
  
  TRAINING_CONFIG: {
    BATCH_SIZE: 32,
    EPOCHS: 10,
    VALIDATION_SPLIT: 0.2,
    LEARNING_RATE: 0.001,
    OPTIMIZER: 'adam',
    LOSS_FUNCTIONS: {
      ROUTING: 'categoricalCrossentropy',
      THREAT_DETECTION: 'binaryCrossentropy',
      OPTIMIZATION: 'meanSquaredError',
    },
    METRICS: {
      ROUTING: ['accuracy', 'precision', 'recall'],
      THREAT_DETECTION: ['accuracy', 'precision', 'recall'],
      OPTIMIZATION: ['mae', 'mse'],
    },
  },
  
  INFERENCE_CONFIG: {
    MAX_PREDICTION_TIME: 5000, // 5 seconds
    CONFIDENCE_THRESHOLD: 0.7,
    BATCH_INFERENCE_SIZE: 16,
    MODEL_WARMUP_TIME: 1000, // 1 second
  },
  
  TELEMETRY_CONFIG: {
    TELEMETRY_INTERVAL: 60000, // 1 minute
    MAX_TELEMETRY_BATCH_SIZE: 100,
    MAX_TELEMETRY_AGE: 24 * 60 * 60 * 1000, // 24 hours
    ANONYMIZATION_SALT_LENGTH: 32,
  },
  
  FEATURE_EXTRACTION: {
    ROUTING_FEATURES: {
      NODE_LOAD: 'loadPercentage',
      LATENCY: 'latencyMs',
      UPTIME: 'uptimePercentage',
      REPUTATION: 'reputation.overall',
      BANDWIDTH: 'bandwidth.download',
      QUANTUM_READY: 'isQuantumReady',
    },
    THREAT_FEATURES: {
      LATENCY: 'latency',
      THROUGHPUT: 'throughput',
      PACKET_LOSS: 'packetLoss',
      JITTER: 'jitter',
      SESSION_HISTORY: 'sessionHistory.length',
      ANOMALY_SCORE: 'anomalyScore',
      CONNECTION_STABILITY: 'connectionStability',
    },
    OPTIMIZATION_FEATURES: {
      CURRENT_LATENCY: 'latency',
      CURRENT_THROUGHPUT: 'throughput',
      CURRENT_PACKET_LOSS: 'packetLoss',
      CURRENT_JITTER: 'jitter',
      TARGET_LATENCY: 'targetMetrics.latency',
      TARGET_THROUGHPUT: 'targetMetrics.throughput',
      TARGET_PACKET_LOSS: 'targetMetrics.packetLoss',
      TARGET_JITTER: 'targetMetrics.jitter',
    },
  },
  
  THREAT_DETECTION: {
    THRESHOLDS: {
      CRITICAL: 0.9,
      HIGH: 0.7,
      MEDIUM: 0.5,
      LOW: 0.3,
    },
    THREAT_TYPES: {
      DDOS: 'ddos',
      MITM: 'mitm',
      CENSORSHIP: 'censorship',
      SURVEILLANCE: 'surveillance',
      MALWARE: 'malware',
    },
    RESPONSE_ACTIONS: {
      CRITICAL: ['activate_panic_mode', 'disconnect_vpn', 'notify_user'],
      HIGH: ['switch_protocol', 'enable_additional_security', 'notify_user'],
      MEDIUM: ['increase_monitoring', 'log_incident'],
      LOW: ['continue_monitoring'],
    },
  },
  
  ROUTING_OPTIMIZATION: {
    ALGORITHMS: {
      SHORTEST_PATH: 'shortest_path',
      LEAST_LOADED: 'least_loaded',
      HIGHEST_REPUTATION: 'highest_reputation',
      QUANTUM_PREFERRED: 'quantum_preferred',
      ML_OPTIMIZED: 'ml_optimized',
    },
    WEIGHTS: {
      LATENCY: 0.3,
      THROUGHPUT: 0.25,
      RELIABILITY: 0.25,
      SECURITY: 0.2,
    },
    CONSTRAINTS: {
      MAX_LATENCY: 1000, // 1 second
      MIN_BANDWIDTH: 1000000, // 1 Mbps
      MIN_REPUTATION: 0.7,
      MAX_CIRCUIT_LENGTH: 7,
    },
  },
  
  PERFORMANCE_MONITORING: {
    MODEL_PERFORMANCE_METRICS: {
      INFERENCE_TIME: 'inference_time',
      ACCURACY: 'accuracy',
      PRECISION: 'precision',
      RECALL: 'recall',
      F1_SCORE: 'f1_score',
    },
    ALERT_THRESHOLDS: {
      INFERENCE_TIME: 1000, // 1 second
      ACCURACY_DROP: 0.1, // 10% drop
      MEMORY_USAGE: 0.8, // 80% of available memory
    },
  },
};

export const AI_MODELS = {
  ROUTING_MODEL: {
    INPUT_SHAPE: [10], // 10 features
    OUTPUT_SHAPE: [1], // 1 output (routing score)
    HIDDEN_LAYERS: [64, 32, 16],
    ACTIVATION_FUNCTIONS: ['relu', 'relu', 'relu', 'linear'],
    DROPOUT_RATES: [0.2, 0.2, 0.1],
  },
  
  THREAT_DETECTION_MODEL: {
    INPUT_SHAPE: [14], // 14 features
    OUTPUT_SHAPE: [5], // 5 threat types
    HIDDEN_LAYERS: [128, 64, 32],
    ACTIVATION_FUNCTIONS: ['relu', 'relu', 'relu', 'softmax'],
    DROPOUT_RATES: [0.3, 0.3, 0.2],
  },
  
  OPTIMIZATION_MODEL: {
    INPUT_SHAPE: [8], // 8 features
    OUTPUT_SHAPE: [3], // 3 outputs (latency, throughput, jitter)
    HIDDEN_LAYERS: [64, 32, 16],
    ACTIVATION_FUNCTIONS: ['relu', 'relu', 'relu', 'linear'],
    DROPOUT_RATES: [0.2, 0.2, 0.1],
  },
};

export const AI_TRAINING_DATA = {
  SYNTHETIC_DATA_GENERATION: {
    SAMPLE_SIZE: 10000,
    NOISE_LEVEL: 0.1,
    FEATURE_DISTRIBUTION: 'normal',
    CORRELATION_MATRIX: 'identity',
  },
  
  DATA_AUGMENTATION: {
    NOISE_INJECTION: true,
    FEATURE_SCALING: true,
    OUTLIER_REMOVAL: true,
    BALANCED_SAMPLING: true,
  },
  
  VALIDATION_STRATEGY: {
    CROSS_VALIDATION_FOLDS: 5,
    STRATIFIED_SAMPLING: true,
    TEMPORAL_SPLIT: false,
    HOLDOUT_RATIO: 0.2,
  },
};
