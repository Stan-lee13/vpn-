import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { Card, Button } from '../components';
import { PhantomProtocol } from '../services/PhantomProtocol';
import { SecurityManager } from '../services/security/SecurityManager';
import { MixnetLayer } from '../services/mixnet/MixnetLayer';

export const HomeScreen: React.FC = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<string>('Disconnected');
  const [securityStatus, setSecurityStatus] = useState<string>('Protected');

  useEffect(() => {
    // Initialize services
    const phantomProtocol = new PhantomProtocol();
    const securityManager = new SecurityManager();
    const mixnetLayer = new MixnetLayer();

    // Check initial connection status
    checkConnectionStatus();
  }, []);

  const checkConnectionStatus = async () => {
    try {
      // Check if VPN is connected
      const status = await getConnectionStatus();
      setIsConnected(status.connected);
      setConnectionStatus(status.message);
    } catch (error) {
      console.error('Failed to check connection status:', error);
    }
  };

  const getConnectionStatus = async () => {
    // Mock implementation - would integrate with actual VPN service
    return {
      connected: false,
      message: 'Ready to connect',
      protocol: 'WireGuard',
      server: 'US-West'
    };
  };

  const handleConnect = async () => {
    try {
      setConnectionStatus('Connecting...');
      // Connect to VPN
      await connectToVPN();
      setIsConnected(true);
      setConnectionStatus('Connected');
    } catch (error) {
      console.error('Failed to connect:', error);
      setConnectionStatus('Connection failed');
    }
  };

  const handleDisconnect = async () => {
    try {
      setConnectionStatus('Disconnecting...');
      // Disconnect from VPN
      await disconnectFromVPN();
      setIsConnected(false);
      setConnectionStatus('Disconnected');
    } catch (error) {
      console.error('Failed to disconnect:', error);
      setConnectionStatus('Disconnection failed');
    }
  };

  const connectToVPN = async () => {
    // Mock implementation - would integrate with PhantomProtocol
    return new Promise(resolve => setTimeout(resolve, 2000));
  };

  const disconnectFromVPN = async () => {
    // Mock implementation - would integrate with PhantomProtocol
    return new Promise(resolve => setTimeout(resolve, 1000));
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Phantom VPN</Text>
        <Text style={styles.subtitle}>Secure & Private Browsing</Text>
      </View>

      <Card style={styles.statusCard}>
        <Text style={styles.statusTitle}>Connection Status</Text>
        <Text style={[styles.statusText, { color: isConnected ? '#34C759' : '#FF3B30' }]}>
          {connectionStatus}
        </Text>
        <View style={styles.statusIndicator}>
          <View style={[styles.indicator, { backgroundColor: isConnected ? '#34C759' : '#FF3B30' }]} />
        </View>
      </Card>

      <Card style={styles.securityCard}>
        <Text style={styles.securityTitle}>Security Status</Text>
        <Text style={styles.securityText}>{securityStatus}</Text>
        <View style={styles.securityFeatures}>
          <Text style={styles.feature}>✓ Kill Switch Active</Text>
          <Text style={styles.feature}>✓ DNS Protection</Text>
          <Text style={styles.feature}>✓ Malware Blocking</Text>
        </View>
      </Card>

      <View style={styles.buttonContainer}>
        {!isConnected ? (
          <Button
            title="Connect to VPN"
            onPress={handleConnect}
            variant="primary"
            size="large"
          />
        ) : (
          <Button
            title="Disconnect"
            onPress={handleDisconnect}
            variant="danger"
            size="large"
          />
        )}
      </View>

      <Card style={styles.statsCard}>
        <Text style={styles.statsTitle}>Session Statistics</Text>
        <View style={styles.statsRow}>
          <Text style={styles.statLabel}>Data Transferred:</Text>
          <Text style={styles.statValue}>0 MB</Text>
        </View>
        <View style={styles.statsRow}>
          <Text style={styles.statLabel}>Connection Time:</Text>
          <Text style={styles.statValue}>0:00:00</Text>
        </View>
        <View style={styles.statsRow}>
          <Text style={styles.statLabel}>Current Protocol:</Text>
          <Text style={styles.statValue}>WireGuard</Text>
        </View>
      </Card>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F7',
  },
  header: {
    padding: 20,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: '#8E8E93',
  },
  statusCard: {
    margin: 16,
    alignItems: 'center',
  },
  statusTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 8,
  },
  statusText: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 12,
  },
  statusIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  indicator: {
    width: '100%',
    height: '100%',
    borderRadius: 6,
  },
  securityCard: {
    margin: 16,
  },
  securityTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 8,
  },
  securityText: {
    fontSize: 16,
    color: '#34C759',
    marginBottom: 12,
  },
  securityFeatures: {
    gap: 4,
  },
  feature: {
    fontSize: 14,
    color: '#8E8E93',
  },
  buttonContainer: {
    margin: 16,
  },
  statsCard: {
    margin: 16,
  },
  statsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 12,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  statLabel: {
    fontSize: 14,
    color: '#8E8E93',
  },
  statValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#000000',
  },
});
