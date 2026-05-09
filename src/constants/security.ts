export const SECURITY_THRESHOLDS = {
  THREAT_PROBABILITY_CRITICAL: 0.9,
  THREAT_PROBABILITY_HIGH: 0.7,
  THREAT_PROBABILITY_MEDIUM: 0.5,
  THREAT_PROBABILITY_LOW: 0.3,
  
  SECURITY_SCORE_CRITICAL: 30,
  SECURITY_SCORE_LOW: 50,
  SECURITY_SCORE_MEDIUM: 70,
  SECURITY_SCORE_HIGH: 85,
  SECURITY_SCORE_EXCELLENT: 95,
  
  BIOMETRIC_CONFIDENCE_THRESHOLD: 0.7,
  BIOMETRIC_MAX_ATTEMPTS: 3,
  BIOMETRIC_LOCKOUT_DURATION: 5 * 60 * 1000, // 5 minutes
  
  QUANTUM_KEY_ROTATION_INTERVAL: 24 * 60 * 60 * 1000, // 24 hours
  QUANTUM_MIN_KEY_LENGTH: 256,
  QUANTUM_MAX_ERROR_RATE: 0.05, // 5%
  
  DEVICE_FINGERPRINT_CONFIDENCE_THRESHOLD: 0.8,
  DEVICE_FINGERPRINT_RISK_THRESHOLD: 0.7,
  DEVICE_FINGERPRINT_MAX_PER_USER: 5,
  DEVICE_FINGERPRINT_MAX_AGE: 30 * 24 * 60 * 60 * 1000, // 30 days
  
  MIXNET_MIN_CIRCUIT_LENGTH: 3,
  MIXNET_MAX_CIRCUIT_LENGTH: 7,
  MIXNET_DEFAULT_CIRCUIT_LENGTH: 5,
  MIXNET_MAX_HOP_LATENCY: 1000, // 1 second
  MIXNET_MIN_REPUTATION_SCORE: 0.7,
  
  BLOCKCHAIN_MIN_STAKE_AMOUNT: '1000000000000000000', // 1 ETH
  BLOCKCHAIN_MIN_CONFIRMATIONS: 3,
  BLOCKCHAIN_GAS_LIMIT: 21000,
  BLOCKCHAIN_MAX_GAS_PRICE: '100000000000', // 100 gwei
};

export const SECURITY_FEATURES = {
  KILL_SWITCH: {
    name: 'Kill Switch',
    description: 'Blocks internet if VPN disconnects',
    enabled: true,
    priority: 'high',
  },
  DNS_PROTECTION: {
    name: 'DNS Protection',
    description: 'Prevents DNS leaks',
    enabled: true,
    priority: 'high',
  },
  MALWARE_BLOCKING: {
    name: 'Malware Blocking',
    description: 'Blocks malicious websites',
    enabled: true,
    priority: 'medium',
  },
  WEBRTC_PROTECTION: {
    name: 'WebRTC Protection',
    description: 'Prevents WebRTC IP leaks',
    enabled: true,
    priority: 'high',
  },
  PANIC_MODE: {
    name: 'Panic Mode',
    description: 'Emergency disconnection and data wipe',
    enabled: false,
    priority: 'critical',
  },
};

export const THREAT_TYPES = {
  DDOS: {
    name: 'DDoS Attack',
    severity: 'critical',
    description: 'Distributed Denial of Service attack',
    mitigation: ['Enable connection multiplexing', 'Switch protocol', 'Activate traffic shaping'],
  },
  MITM: {
    name: 'Man-in-the-Middle',
    severity: 'high',
    description: 'Intercepting communication between two parties',
    mitigation: ['Enable certificate pinning', 'Switch to quantum encryption', 'Verify endpoints'],
  },
  CENSORSHIP: {
    name: 'Censorship',
    severity: 'medium',
    description: 'Blocking or filtering of internet content',
    mitigation: ['Enable obfuscation', 'Switch to stealth mode', 'Use domain fronting'],
  },
  SURVEILLANCE: {
    name: 'Surveillance',
    severity: 'high',
    description: 'Monitoring of user activities',
    mitigation: ['Enable mixnet routing', 'Activate personas', 'Use decoy traffic'],
  },
  MALWARE: {
    name: 'Malware',
    severity: 'critical',
    description: 'Malicious software infection',
    mitigation: ['Enable malware protection', 'Scan all traffic', 'Block suspicious domains'],
  },
};

export const SECURITY_AUDIT_CHECKS = {
  DNS_LEAKS: {
    name: 'DNS Leak Detection',
    description: 'Check for DNS leaks',
    weight: 0.2,
  },
  IP_LEAKS: {
    name: 'IP Leak Detection',
    description: 'Check for IP leaks',
    weight: 0.2,
  },
  WEBRTC_LEAKS: {
    name: 'WebRTC Leak Detection',
    description: 'Check for WebRTC leaks',
    weight: 0.15,
  },
  ENCRYPTION: {
    name: 'Encryption Strength',
    description: 'Verify encryption protocols',
    weight: 0.15,
  },
  FIREWALL: {
    name: 'Firewall Status',
    description: 'Check firewall configuration',
    weight: 0.1,
  },
  UPDATES: {
    name: 'System Updates',
    description: 'Check for security updates',
    weight: 0.1,
  },
  BIOMETRICS: {
    name: 'Biometric Security',
    description: 'Verify biometric authentication',
    weight: 0.05,
  },
  QUANTUM: {
    name: 'Quantum Security',
    description: 'Check quantum cryptography status',
    weight: 0.05,
  },
};
