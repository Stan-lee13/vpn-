import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface StatisticsState {
  sessionStats: {
    duration: number;
    bytesTransferred: { upload: number; download: number };
    protocol: string;
    server: string;
    startTime: Date;
  };
  globalStats: {
    totalConnections: number;
    totalDataTransferred: number;
    averageSessionTime: number;
    favoriteProtocol: string;
    favoriteServer: string;
    protocolUsage: Record<string, number>;
    serverUsage: Record<string, number>;
  };
  protocolUsage: Array<{
    protocol: string;
    count: number;
    percentage: number;
  }>;
  serverUsage: Array<{
    server: string;
    count: number;
    percentage: number;
  }>;
}

const initialState: StatisticsState = {
  sessionStats: {
    duration: 0,
    bytesTransferred: { upload: 0, download: 0 },
    protocol: 'WireGuard',
    server: 'US-West',
    startTime: new Date(),
  },
  globalStats: {
    totalConnections: 0,
    totalDataTransferred: 0,
    averageSessionTime: 0,
    favoriteProtocol: 'WireGuard',
    favoriteServer: 'US-West',
    protocolUsage: {},
    serverUsage: {},
  },
  protocolUsage: [],
  serverUsage: [],
};

export const statisticsSlice = createSlice({
  name: 'statistics',
  initialState,
  reducers: {
    updateSessionStats: (state, action: PayloadAction<{
      duration?: number;
      bytesTransferred?: { upload: number; download: number };
      protocol?: string;
      server?: string;
    }>) => {
      if (action.payload.duration !== undefined) {
        state.sessionStats.duration = action.payload.duration;
      }
      if (action.payload.bytesTransferred) {
        state.sessionStats.bytesTransferred.upload += action.payload.bytesTransferred.upload;
        state.sessionStats.bytesTransferred.download += action.payload.bytesTransferred.download;
      }
      if (action.payload.protocol) {
        state.sessionStats.protocol = action.payload.protocol;
      }
      if (action.payload.server) {
        state.sessionStats.server = action.payload.server;
      }
    },
    resetSessionStats: (state) => {
      state.sessionStats = {
        duration: 0,
        bytesTransferred: { upload: 0, download: 0 },
        protocol: 'WireGuard',
        server: 'US-West',
        startTime: new Date(),
      };
    },
    updateGlobalStats: (state, action: PayloadAction<{
      totalConnections?: number;
      totalDataTransferred?: number;
      averageSessionTime?: number;
      favoriteProtocol?: string;
      favoriteServer?: string;
    }>) => {
      if (action.payload.totalConnections !== undefined) {
        state.globalStats.totalConnections = action.payload.totalConnections;
      }
      if (action.payload.totalDataTransferred !== undefined) {
        state.globalStats.totalDataTransferred = action.payload.totalDataTransferred;
      }
      if (action.payload.averageSessionTime !== undefined) {
        state.globalStats.averageSessionTime = action.payload.averageSessionTime;
      }
      if (action.payload.favoriteProtocol) {
        state.globalStats.favoriteProtocol = action.payload.favoriteProtocol;
      }
      if (action.payload.favoriteServer) {
        state.globalStats.favoriteServer = action.payload.favoriteServer;
      }
    },
    setProtocolUsage: (state, action: PayloadAction<Array<{
      protocol: string;
      count: number;
      percentage: number;
    }>>) => {
      state.protocolUsage = action.payload;
    },
    setServerUsage: (state, action: PayloadAction<Array<{
      server: string;
      count: number;
      percentage: number;
    }>>) => {
      state.serverUsage = action.payload;
    },
    incrementConnection: (state) => {
      state.globalStats.totalConnections += 1;
    },
    addDataTransfer: (state, action: PayloadAction<{ upload: number; download: number }>) => {
      state.globalStats.totalDataTransferred += action.payload.upload + action.payload.download;
    },
    updateProtocolUsageCount: (state, action: PayloadAction<string>) => {
      const protocol = action.payload;
      state.globalStats.protocolUsage[protocol] = (state.globalStats.protocolUsage[protocol] || 0) + 1;
    },
    updateServerUsageCount: (state, action: PayloadAction<string>) => {
      const server = action.payload;
      state.globalStats.serverUsage[server] = (state.globalStats.serverUsage[server] || 0) + 1;
    },
  },
});

export const {
  updateSessionStats,
  resetSessionStats,
  updateGlobalStats,
  setProtocolUsage,
  setServerUsage,
  incrementConnection,
  addDataTransfer,
  updateProtocolUsageCount,
  updateServerUsageCount,
} = statisticsSlice.actions;
