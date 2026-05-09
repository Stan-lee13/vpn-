import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { VPNNode, VPNSession } from '../types';
import { PhantomProtocol } from '../services/PhantomProtocol';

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

export interface VPNContextType {
  state: VPNState;
  connect: (node: VPNNode) => Promise<void>;
  disconnect: () => Promise<void>;
  switchNode: (node: VPNNode) => Promise<void>;
  loadAvailableNodes: () => Promise<void>;
  clearError: () => void;
}

type VPNAction =
  | { type: 'SET_CONNECTING' }
  | { type: 'SET_CONNECTED'; payload: { node: VPNNode; session: VPNSession } }
  | { type: 'SET_DISCONNECTED' }
  | { type: 'SET_ERROR'; payload: string }
  | { type: 'CLEAR_ERROR' }
  | { type: 'SET_AVAILABLE_NODES'; payload: VPNNode[] }
  | { type: 'UPDATE_STATS'; payload: { upload: number; download: number } }
  | { type: 'SWITCH_NODE'; payload: VPNNode };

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

const vpnReducer = (state: VPNState, action: VPNAction): VPNState => {
  switch (action.type) {
    case 'SET_CONNECTING':
      return {
        ...state,
        isConnecting: true,
        error: null,
      };
    case 'SET_CONNECTED':
      return {
        ...state,
        isConnected: true,
        isConnecting: false,
        currentNode: action.payload.node,
        session: action.payload.session,
        connectionTime: Date.now(),
        bytesTransferred: { upload: 0, download: 0 },
        error: null,
      };
    case 'SET_DISCONNECTED':
      return {
        ...state,
        isConnected: false,
        isConnecting: false,
        currentNode: null,
        session: null,
        connectionTime: 0,
        bytesTransferred: { upload: 0, download: 0 },
        error: null,
      };
    case 'SET_ERROR':
      return {
        ...state,
        isConnecting: false,
        error: action.payload,
      };
    case 'CLEAR_ERROR':
      return {
        ...state,
        error: null,
      };
    case 'SET_AVAILABLE_NODES':
      return {
        ...state,
        availableNodes: action.payload,
      };
    case 'UPDATE_STATS':
      return {
        ...state,
        bytesTransferred: {
          upload: state.bytesTransferred.upload + action.payload.upload,
          download: state.bytesTransferred.download + action.payload.download,
        },
      };
    case 'SWITCH_NODE':
      return {
        ...state,
        currentNode: action.payload,
        connectionTime: Date.now(),
      };
    default:
      return state;
  }
};

const VPNContext = createContext<VPNContextType | undefined>(undefined);

export const VPNProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(vpnReducer, initialState);
  const phantomProtocol = new PhantomProtocol();

  const connect = async (node: VPNNode) => {
    try {
      dispatch({ type: 'SET_CONNECTING' });
      
      const session = await phantomProtocol.connect(node, 'current_user');
      
      dispatch({
        type: 'SET_CONNECTED',
        payload: { node, session },
      });
    } catch (error) {
      dispatch({
        type: 'SET_ERROR',
        payload: error instanceof Error ? error.message : 'Connection failed',
      });
    }
  };

  const disconnect = async () => {
    try {
      if (state.session) {
        await phantomProtocol.disconnect();
      }
      
      dispatch({ type: 'SET_DISCONNECTED' });
    } catch (error) {
      dispatch({
        type: 'SET_ERROR',
        payload: error instanceof Error ? error.message : 'Disconnection failed',
      });
    }
  };

  const switchNode = async (node: VPNNode) => {
    try {
      dispatch({ type: 'SET_CONNECTING' });
      
      // Disconnect from current node
      if (state.session) {
        await phantomProtocol.disconnect();
      }
      
      // Connect to new node
      const session = await phantomProtocol.connect(node, 'current_user');
      
      dispatch({
        type: 'SET_CONNECTED',
        payload: { node, session },
      });
    } catch (error) {
      dispatch({
        type: 'SET_ERROR',
        payload: error instanceof Error ? error.message : 'Node switch failed',
      });
    }
  };

  const loadAvailableNodes = async () => {
    try {
      // Mock implementation - would load from backend
      const mockNodes: VPNNode[] = [
        {
          id: '1',
          name: 'US-West',
          country: 'United States',
          countryCode: 'US',
          city: 'San Francisco',
          ipv4Address: '192.168.1.1',
          ipv6Address: '2001:db8::1',
          loadPercentage: 25,
          latencyMs: 45,
          uptimePercentage: 99.9,
          isQuantumReady: true,
          protocols: [{ name: 'WireGuard', type: 'wireguard', port: 51820, encryption: 'ChaCha20-Poly1305', obfuscation: false, stealthLevel: 1, quantumResistant: true }, { name: 'OpenVPN', type: 'openvpn', port: 1194, encryption: 'AES-256-GCM', obfuscation: false, stealthLevel: 2, quantumResistant: false }],
          bandwidth: { download: 1000000000, upload: 500000000 },
          reputation: { overall: 4.8, reliability: 4.9, security: 5.0, performance: 4.7, community: 4.6, totalReviews: 1250, averageRating: 4.8, penalties: 0, rewards: 15 },
        },
        {
          id: '2',
          name: 'Germany',
          country: 'Germany',
          countryCode: 'DE',
          city: 'Frankfurt',
          ipv4Address: '192.168.1.2',
          ipv6Address: '2001:db8::2',
          loadPercentage: 60,
          latencyMs: 120,
          uptimePercentage: 99.5,
          isQuantumReady: false,
          protocols: [{ name: 'WireGuard', type: 'wireguard', port: 51820, encryption: 'ChaCha20-Poly1305', obfuscation: false, stealthLevel: 1, quantumResistant: true }, { name: 'OpenVPN', type: 'openvpn', port: 1194, encryption: 'AES-256-GCM', obfuscation: false, stealthLevel: 2, quantumResistant: false }, { name: 'Shadowsocks', type: 'shadowsocks', port: 8388, encryption: 'AES-256-GCM', obfuscation: true, stealthLevel: 3, quantumResistant: false }],
          bandwidth: { download: 2000000000, upload: 1000000000 },
          reputation: { overall: 4.6, reliability: 4.8, security: 4.7, performance: 4.5, community: 4.4, totalReviews: 890, averageRating: 4.6, penalties: 2, rewards: 8 },
        },
      ];
      
      dispatch({
        type: 'SET_AVAILABLE_NODES',
        payload: mockNodes,
      });
    } catch (error) {
      dispatch({
        type: 'SET_ERROR',
        payload: error instanceof Error ? error.message : 'Failed to load nodes',
      });
    }
  };

  const clearError = () => {
    dispatch({ type: 'CLEAR_ERROR' });
  };

  return (
    <VPNContext.Provider
      value={{
        state,
        connect,
        disconnect,
        switchNode,
        loadAvailableNodes,
        clearError,
      }}
    >
      {children}
    </VPNContext.Provider>
  );
};

export const useVPNContext = (): VPNContextType => {
  const context = useContext(VPNContext);
  if (context === undefined) {
    throw new Error('useVPNContext must be used within a VPNProvider');
  }
  return context;
};
