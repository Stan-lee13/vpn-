import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { VPNNode, VPNSession } from '../../types';

export interface VPNState {
  isConnected: boolean;
  isConnecting: boolean;
  currentNode: VPNNode | null;
  session: VPNSession | null;
  connectionTime: number;
  bytesTransferred: { upload: number; download: number };
  error: string | null;
  availableNodes: VPNNode[];
}

const initialState: VPNState = {
  isConnected: false,
  isConnecting: false,
  currentNode: null,
  session: null,
  connectionTime: 0,
  bytesTransferred: { upload: 0, download: 0 },
  error: null,
  availableNodes: [],
};

export const vpnSlice = createSlice({
  name: 'vpn',
  initialState,
  reducers: {
    setConnecting: (state) => {
      state.isConnecting = true;
      state.error = null;
    },
    setConnected: (state, action: PayloadAction<{ node: VPNNode; session: VPNSession }>) => {
      state.isConnected = true;
      state.isConnecting = false;
      state.currentNode = action.payload.node;
      state.session = action.payload.session;
      state.connectionTime = Date.now();
      state.bytesTransferred = { upload: 0, download: 0 };
      state.error = null;
    },
    setDisconnected: (state) => {
      state.isConnected = false;
      state.isConnecting = false;
      state.currentNode = null;
      state.session = null;
      state.connectionTime = 0;
      state.bytesTransferred = { upload: 0, download: 0 };
      state.error = null;
    },
    setError: (state, action: PayloadAction<string>) => {
      state.isConnecting = false;
      state.error = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
    setAvailableNodes: (state, action: PayloadAction<VPNNode[]>) => {
      state.availableNodes = action.payload;
    },
    updateStats: (state, action: PayloadAction<{ upload: number; download: number }>) => {
      state.bytesTransferred.upload += action.payload.upload;
      state.bytesTransferred.download += action.payload.download;
    },
    switchNode: (state, action: PayloadAction<VPNNode>) => {
      state.currentNode = action.payload;
      state.connectionTime = Date.now();
    },
  },
});

export const {
  setConnecting,
  setConnected,
  setDisconnected,
  setError,
  clearError,
  setAvailableNodes,
  updateStats,
  switchNode,
} = vpnSlice.actions;
