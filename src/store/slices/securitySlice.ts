import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface SecurityState {
  killSwitchEnabled: boolean;
  dnsProtection: boolean;
  malwareBlocking: boolean;
  webRTCProtection: boolean;
  panicMode: boolean;
  securityScore: number;
  threats: Array<{
    id: string;
    type: string;
    severity: 'low' | 'medium' | 'high' | 'critical';
    description: string;
    timestamp: Date;
    resolved: boolean;
  }>;
  auditResults: {
    securityScore: number;
    vulnerabilities: string[];
    recommendations: string[];
    lastAudit: Date;
  } | null;
}

const initialState: SecurityState = {
  killSwitchEnabled: true,
  dnsProtection: true,
  malwareBlocking: true,
  webRTCProtection: true,
  panicMode: false,
  securityScore: 85,
  threats: [],
  auditResults: null,
};

export const securitySlice = createSlice({
  name: 'security',
  initialState,
  reducers: {
    setKillSwitch: (state, action: PayloadAction<boolean>) => {
      state.killSwitchEnabled = action.payload;
    },
    setDNSProtection: (state, action: PayloadAction<boolean>) => {
      state.dnsProtection = action.payload;
    },
    setMalwareBlocking: (state, action: PayloadAction<boolean>) => {
      state.malwareBlocking = action.payload;
    },
    setWebRTCProtection: (state, action: PayloadAction<boolean>) => {
      state.webRTCProtection = action.payload;
    },
    setPanicMode: (state, action: PayloadAction<boolean>) => {
      state.panicMode = action.payload;
    },
    setSecurityScore: (state, action: PayloadAction<number>) => {
      state.securityScore = action.payload;
    },
    addThreat: (state, action: PayloadAction<{
      id: string;
      type: string;
      severity: 'low' | 'medium' | 'high' | 'critical';
      description: string;
    }>) => {
      state.threats.push({
        ...action.payload,
        timestamp: new Date(),
        resolved: false,
      });
    },
    resolveThreat: (state, action: PayloadAction<string>) => {
      const threat = state.threats.find(t => t.id === action.payload);
      if (threat) {
        threat.resolved = true;
      }
    },
    setAuditResults: (state, action: PayloadAction<{
      securityScore: number;
      vulnerabilities: string[];
      recommendations: string[];
    }>) => {
      state.auditResults = {
        ...action.payload,
        lastAudit: new Date(),
      };
      state.securityScore = action.payload.securityScore;
    },
    clearThreats: (state) => {
      state.threats = [];
    },
  },
});

export const {
  setKillSwitch,
  setDNSProtection,
  setMalwareBlocking,
  setWebRTCProtection,
  setPanicMode,
  setSecurityScore,
  addThreat,
  resolveThreat,
  setAuditResults,
  clearThreats,
} = securitySlice.actions;
