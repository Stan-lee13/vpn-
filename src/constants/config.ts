export const APP_CONFIG = {
  APP_NAME: 'Phantom VPN',
  APP_VERSION: '1.0.0',
  BUILD_NUMBER: '1',
  ENVIRONMENT: 'production',
  
  API_ENDPOINTS: {
    BASE_URL: 'https://api.phantomvpn.com',
    AUTH: '/auth',
    VPN: '/vpn',
    NODES: '/nodes',
    TELEMETRY: '/telemetry',
    BILLING: '/billing',
    SUPPORT: '/support',
  },
  
  WEBSOCKET_ENDPOINTS: {
    REAL_TIME_STATS: '/ws/stats',
    NOTIFICATIONS: '/ws/notifications',
    STATUS_UPDATES: '/ws/status',
  },
  
  STORAGE_KEYS: {
    USER_TOKEN: 'user_token',
    VPN_SETTINGS: 'vpn_settings',
    PERSONAS: 'personas',
    STATISTICS: 'statistics',
    SECURITY_CONFIG: 'security_config',
    LAST_CONNECTION: 'last_connection',
  },
  
  TIMEOUTS: {
    API_REQUEST: 10000, // 10 seconds
    VPN_CONNECTION: 30000, // 30 seconds
    AUTHENTICATION: 15000, // 15 seconds
    MODEL_LOADING: 5000, // 5 seconds
  },
  
  LIMITS: {
    MAX_CONNECTION_ATTEMPTS: 3,
    MAX_PERSONAS_PER_USER: 10,
    MAX_TELEMETRY_BATCH_SIZE: 100,
    MAX_SESSION_DURATION: 24 * 60 * 60 * 1000, // 24 hours
    MAX_FILE_UPLOAD_SIZE: 10 * 1024 * 1024, // 10MB
  },
  
  FEATURES: {
    QUANTUM_CRYPTOGRAPHY: true,
    BLOCKCHAIN_INTEGRATION: true,
    BIOMETRIC_AUTH: true,
    MIXNET_ROUTING: true,
    AI_OPTIMIZATION: true,
    PERSONA_MANAGEMENT: true,
    DEVICE_FINGERPRINTING: true,
  },
  
  LOGGING: {
    LEVEL: 'info',
    MAX_LOG_SIZE: 10 * 1024 * 1024, // 10MB
    MAX_LOG_FILES: 5,
    LOG_TO_CONSOLE: true,
    LOG_TO_FILE: true,
    LOG_TO_SERVER: true,
  },
};

export const NETWORK_CONFIG = {
  PROTOCOLS: {
    WIREGUARD: {
      name: 'WireGuard',
      port: 51820,
      encryption: 'ChaCha20-Poly1305',
      keyExchange: 'Curve25519',
      handshakeTimeout: 5000,
      keepAlive: 25,
    },
    OPENVPN: {
      name: 'OpenVPN',
      port: 1194,
      encryption: 'AES-256-GCM',
      keyExchange: 'ECDHE-RSA',
      handshakeTimeout: 10000,
      keepAlive: 10,
    },
    SHADOWSOCKS: {
      name: 'Shadowsocks',
      port: 8388,
      encryption: 'AES-256-GCM',
      handshakeTimeout: 3000,
      keepAlive: 30,
    },
    STEALTH_TCP: {
      name: 'Stealth TCP',
      port: 443,
      encryption: 'AES-256-GCM',
      handshakeTimeout: 8000,
      keepAlive: 15,
    },
  },
  
  DNS_SERVERS: {
    PRIMARY: '1.1.1.1',
    SECONDARY: '8.8.8.8',
    TERTIARY: '9.9.9.9',
    QUAD9: '9.9.9.9',
    CLOUDFLARE: '1.1.1.1',
    GOOGLE: '8.8.8.8',
    OPEN_DNS: '208.67.222.222',
  },
  
  MIXNET_CONFIG: {
    MIN_CIRCUIT_LENGTH: 3,
    MAX_CIRCUIT_LENGTH: 7,
    DEFAULT_CIRCUIT_LENGTH: 5,
    CIRCUIT_ROTATION_INTERVAL: 10 * 60 * 1000, // 10 minutes
    TRAFFIC_MIXING_INTERVAL: 1000, // 1 second
    MAX_HOP_LATENCY: 1000, // 1 second
    MIN_REPUTATION_SCORE: 0.7,
    PACKET_SIZE: 1500, // MTU
  },
};

export const UI_CONFIG = {
  ANIMATIONS: {
    DURATION: {
      SHORT: 200,
      MEDIUM: 300,
      LONG: 500,
    },
    EASING: {
      EASE_IN: 'ease-in',
      EASE_OUT: 'ease-out',
      EASE_IN_OUT: 'ease-in-out',
    },
  },
  
  BREAKPOINTS: {
    SMALL: 320,
    MEDIUM: 768,
    LARGE: 1024,
    EXTRA_LARGE: 1440,
  },
  
  SPACING: {
    XS: 4,
    SM: 8,
    MD: 16,
    LG: 24,
    XL: 32,
    XXL: 48,
  },
  
  FONT_SIZES: {
    XS: 10,
    SM: 12,
    MD: 14,
    LG: 16,
    XL: 18,
    XXL: 24,
    XXXL: 32,
  },
  
  BORDER_RADIUS: {
    SM: 4,
    MD: 8,
    LG: 12,
    XL: 16,
    ROUND: 9999,
  },
  
  SHADOWS: {
    LIGHT: 'rgba(0, 0, 0, 0.1)',
    MEDIUM: 'rgba(0, 0, 0, 0.2)',
    DARK: 'rgba(0, 0, 0, 0.3)',
  },
};

export const DEVELOPMENT_CONFIG = {
  DEBUG_MODE: false,
  MOCK_DATA: false,
  LOG_LEVEL: 'debug',
  PERFORMANCE_MONITORING: true,
  ERROR_REPORTING: true,
  ANALYTICS: true,
  
  TESTING: {
    UNIT_TESTS: true,
    INTEGRATION_TESTS: true,
    E2E_TESTS: false,
    PERFORMANCE_TESTS: true,
  },
  
  HOT_RELOAD: true,
  SOURCE_MAPS: true,
  MINIFICATION: false,
  BUNDLE_ANALYSIS: false,
};
