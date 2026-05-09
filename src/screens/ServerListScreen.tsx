import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { Card, Button } from '../components';
import { VPNNode } from '../types';

export const ServerListScreen: React.FC = () => {
  const [servers, setServers] = useState<VPNNode[]>([]);
  const [selectedServer, setSelectedServer] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadServers();
  }, []);

  const loadServers = async () => {
    try {
      setLoading(true);
      // Mock server data - would integrate with actual backend
      const mockServers: VPNNode[] = [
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
          protocols: ['wireguard', 'openvpn'],
          bandwidth: { download: 1000000000, upload: 500000000 },
          reputation: { overall: 4.8, reliability: 4.9, speed: 4.7, security: 5.0 },
          location: { latitude: 37.7749, longitude: -122.4194 },
          isActive: true,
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
          protocols: ['wireguard', 'openvpn', 'shadowsocks'],
          bandwidth: { download: 2000000000, upload: 1000000000 },
          reputation: { overall: 4.6, reliability: 4.8, speed: 4.5, security: 4.7 },
          location: { latitude: 50.1109, longitude: 8.6821 },
          isActive: true,
        },
        {
          id: '3',
          name: 'Japan',
          country: 'Japan',
          countryCode: 'JP',
          city: 'Tokyo',
          ipv4Address: '192.168.1.3',
          ipv6Address: '2001:db8::3',
          loadPercentage: 80,
          latencyMs: 200,
          uptimePercentage: 98.5,
          isQuantumReady: true,
          protocols: ['wireguard', 'openvpn'],
          bandwidth: { download: 500000000, upload: 250000000 },
          reputation: { overall: 4.4, reliability: 4.3, speed: 4.6, security: 4.5 },
          location: { latitude: 35.6762, longitude: 139.6503 },
          isActive: true,
        },
      ];
      setServers(mockServers);
    } catch (error) {
      console.error('Failed to load servers:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleServerSelect = (serverId: string) => {
    setSelectedServer(serverId);
  };

  const handleConnect = async () => {
    if (!selectedServer) return;
    
    try {
      const server = servers.find(s => s.id === selectedServer);
      if (server) {
        // Connect to selected server
        console.log('Connecting to server:', server.name);
        // Would integrate with PhantomProtocol here
      }
    } catch (error) {
      console.error('Failed to connect to server:', error);
    }
  };

  const getLoadColor = (load: number): string => {
    if (load < 30) return '#34C759';
    if (load < 70) return '#FF9500';
    return '#FF3B30';
  };

  const getLatencyColor = (latency: number): string => {
    if (latency < 50) return '#34C759';
    if (latency < 150) return '#FF9500';
    return '#FF3B30';
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Loading servers...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Select Server</Text>
        <Text style={styles.subtitle}>Choose your preferred VPN server</Text>
      </View>

      {servers.map((server) => (
        <Card
          key={server.id}
          style={[
            styles.serverCard,
            selectedServer === server.id && styles.selectedCard
          ]}
          onPress={() => handleServerSelect(server.id)}
        >
          <View style={styles.serverHeader}>
            <View style={styles.serverInfo}>
              <Text style={styles.serverName}>{server.name}</Text>
              <Text style={styles.serverLocation}>{server.city}, {server.country}</Text>
            </View>
            <View style={styles.serverFlags}>
              {server.isQuantumReady && (
                <View style={styles.quantumBadge}>
                  <Text style={styles.badgeText}>Q</Text>
                </View>
              )}
            </View>
          </View>

          <View style={styles.serverMetrics}>
            <View style={styles.metric}>
              <Text style={styles.metricLabel}>Load</Text>
              <Text style={[styles.metricValue, { color: getLoadColor(server.loadPercentage) }]}>
                {server.loadPercentage}%
              </Text>
            </View>
            <View style={styles.metric}>
              <Text style={styles.metricLabel}>Latency</Text>
              <Text style={[styles.metricValue, { color: getLatencyColor(server.latencyMs) }]}>
                {server.latencyMs}ms
              </Text>
            </View>
            <View style={styles.metric}>
              <Text style={styles.metricLabel}>Uptime</Text>
              <Text style={styles.metricValue}>{server.uptimePercentage}%</Text>
            </View>
          </View>

          <View style={styles.protocolBadges}>
            {server.protocols.map((protocol) => (
              <View key={protocol} style={styles.protocolBadge}>
                <Text style={styles.protocolText}>{protocol.toUpperCase()}</Text>
              </View>
            ))}
          </View>
        </Card>
      ))}

      <View style={styles.buttonContainer}>
        <Button
          title="Connect to Selected Server"
          onPress={handleConnect}
          variant="primary"
          size="large"
          disabled={!selectedServer}
        />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F7',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    padding: 20,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: '#8E8E93',
  },
  serverCard: {
    margin: 16,
    marginBottom: 8,
  },
  selectedCard: {
    borderWidth: 2,
    borderColor: '#007AFF',
  },
  serverHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  serverInfo: {
    flex: 1,
  },
  serverName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 2,
  },
  serverLocation: {
    fontSize: 14,
    color: '#8E8E93',
  },
  serverFlags: {
    flexDirection: 'row',
  },
  quantumBadge: {
    backgroundColor: '#007AFF',
    borderRadius: 12,
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  serverMetrics: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  metric: {
    alignItems: 'center',
  },
  metricLabel: {
    fontSize: 12,
    color: '#8E8E93',
    marginBottom: 2,
  },
  metricValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
  },
  protocolBadges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  protocolBadge: {
    backgroundColor: '#E5E5EA',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  protocolText: {
    fontSize: 10,
    fontWeight: '500',
    color: '#000000',
  },
  buttonContainer: {
    margin: 16,
    marginBottom: 32,
  },
});
