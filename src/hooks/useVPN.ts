import { useState, useEffect, useCallback } from 'react';
import { PhantomProtocol } from '../services/PhantomProtocol';
import { VPNNode, VPNSession } from '../types';

export interface VPNState {
  isConnected: boolean;
  isConnecting: boolean;
  currentNode: VPNNode | null;
  session: VPNSession | null;
  connectionTime: number;
  bytesTransferred: { upload: number; download: number };
  error: string | null;
}

export interface UseVPNReturn {
  state: VPNState;
  connect: (node: VPNNode) => Promise<void>;
  disconnect: () => Promise<void>;
  switchNode: (node: VPNNode) => Promise<void>;
  getConnectionStatus: () => Promise<VPNState>;
}

export const useVPN = (): UseVPNReturn => {
  const [state, setState] = useState<VPNState>({
    isConnected: false,
    isConnecting: false,
    currentNode: null,
    session: null,
    connectionTime: 0,
    bytesTransferred: { upload: 0, download: 0 },
    error: null,
  });

  const phantomProtocol = new PhantomProtocol();

  const connect = useCallback(async (node: VPNNode) => {
    try {
      setState(prev => ({ ...prev, isConnecting: true, error: null }));
      
      const session = await phantomProtocol.connect(node, 'current_user');
      
      setState(prev => ({
        ...prev,
        isConnected: true,
        isConnecting: false,
        currentNode: node,
        session,
        connectionTime: Date.now(),
        bytesTransferred: { upload: 0, download: 0 },
        error: null,
      }));
    } catch (error) {
      setState(prev => ({
        ...prev,
        isConnecting: false,
        error: error instanceof Error ? error.message : 'Connection failed',
      }));
    }
  }, [phantomProtocol]);

  const disconnect = useCallback(async () => {
    try {
      if (state.session) {
        await phantomProtocol.disconnect();
      }
      
      setState(prev => ({
        ...prev,
        isConnected: false,
        currentNode: null,
        session: null,
        connectionTime: 0,
        bytesTransferred: { upload: 0, download: 0 },
        error: null,
      }));
    } catch (error) {
      setState(prev => ({
        ...prev,
        error: error instanceof Error ? error.message : 'Disconnection failed',
      }));
    }
  }, [phantomProtocol, state.session]);

  const switchNode = useCallback(async (node: VPNNode) => {
    try {
      setState(prev => ({ ...prev, isConnecting: true, error: null }));
      
      // Disconnect from current node
      if (state.session) {
        await phantomProtocol.disconnect();
      }
      
      // Connect to new node
      const session = await phantomProtocol.connect(node, 'current_user');
      
      setState(prev => ({
        ...prev,
        isConnected: true,
        isConnecting: false,
        currentNode: node,
        session,
        connectionTime: Date.now(),
        bytesTransferred: { upload: 0, download: 0 },
        error: null,
      }));
    } catch (error) {
      setState(prev => ({
        ...prev,
        isConnecting: false,
        error: error instanceof Error ? error.message : 'Node switch failed',
      }));
    }
  }, [phantomProtocol, state.session]);

  const getConnectionStatus = useCallback(async (): Promise<VPNState> => {
    try {
      // Get current connection status from PhantomProtocol
      const status = await phantomProtocol.getConnectionStatus();
      
      setState(prev => ({
        ...prev,
        isConnected: status.isConnected,
        error: null,
      }));
      
      return state;
    } catch (error) {
      setState(prev => ({
        ...prev,
        error: error instanceof Error ? error.message : 'Status check failed',
      }));
      return state;
    }
  }, [phantomProtocol, state]);

  // Update connection time and bytes transferred periodically
  useEffect(() => {
    if (!state.isConnected) return;

    const interval = setInterval(() => {
      setState(prev => ({
        ...prev,
        connectionTime: Date.now() - (prev.connectionTime || Date.now()),
        bytesTransferred: {
          upload: prev.bytesTransferred.upload + Math.floor(Math.random() * 1000),
          download: prev.bytesTransferred.download + Math.floor(Math.random() * 5000),
        },
      }));
    }, 1000);

    return () => clearInterval(interval);
  }, [state.isConnected]);

  return {
    state,
    connect,
    disconnect,
    switchNode,
    getConnectionStatus,
  };
};
