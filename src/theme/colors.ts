export const colors = {
  // Primary colors
  primary: '#007AFF',
  primaryDark: '#0056CC',
  primaryLight: '#4DA6FF',
  
  // Secondary colors
  secondary: '#E5E5EA',
  secondaryDark: '#C7C7CC',
  secondaryLight: '#F2F2F7',
  
  // Success colors
  success: '#34C759',
  successDark: '#28A745',
  successLight: '#4FD666',
  
  // Warning colors
  warning: '#FF9500',
  warningDark: '#FF8C00',
  warningLight: '#FFB366',
  
  // Error colors
  error: '#FF3B30',
  errorDark: '#DC3545',
  errorLight: '#FF6B6B',
  
  // Text colors
  text: '#000000',
  textSecondary: '#8E8E93',
  textTertiary: '#C7C7CC',
  textInverse: '#FFFFFF',
  
  // Background colors
  background: '#F5F5F7',
  backgroundSecondary: '#FFFFFF',
  backgroundTertiary: '#FAFAFA',
  
  // Border colors
  border: '#E5E5EA',
  borderDark: '#D1D1D6',
  borderLight: '#F0F0F0',
  
  // Status colors
  online: '#34C759',
  offline: '#FF3B30',
  connecting: '#FF9500',
  unknown: '#8E8E93',
  
  // Protocol colors
  wireguard: '#007AFF',
  openvpn: '#34C759',
  shadowsocks: '#FF9500',
  stealth: '#AF52DE',
  quantum: '#FF3B30',
  
  // Security colors
  secure: '#34C759',
  securityWarning: '#FF9500',
  danger: '#FF3B30',
  protected: '#007AFF',
  
  // UI colors
  shadow: 'rgba(0, 0, 0, 0.1)',
  overlay: 'rgba(0, 0, 0, 0.5)',
  placeholder: '#C7C7CC',
};

export const semanticColors = {
  // Status indicators
  status: {
    connected: colors.success,
    disconnected: colors.error,
    connecting: colors.warning,
    protected: colors.primary,
  },
  
  // Load indicators
  load: {
    low: colors.success,
    medium: colors.warning,
    high: colors.error,
  },
  
  // Latency indicators
  latency: {
    excellent: colors.success,
    good: colors.success,
    fair: colors.warning,
    poor: colors.error,
  },
  
  // Security levels
  security: {
    high: colors.success,
    medium: colors.warning,
    low: colors.error,
  },
};
