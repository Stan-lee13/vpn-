import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { Card } from '../components';

export const StatisticsScreen: React.FC = () => {
  const [sessionStats, setSessionStats] = useState({
    duration: 0,
    bytesTransferred: { upload: 0, download: 0 },
    protocol: 'WireGuard',
    server: 'US-West',
    startTime: new Date(),
  });
  const [globalStats, setGlobalStats] = useState({
    totalConnections: 0,
    totalDataTransferred: 0,
    averageSessionTime: 0,
    favoriteProtocol: 'WireGuard',
    favoriteServer: 'US-West',
  });

  useEffect(() => {
    loadStatistics();
  }, []);

  const loadStatistics = async () => {
    try {
      // Mock statistics - would integrate with actual backend
      setSessionStats({
        duration: 7200, // 2 hours in seconds
        bytesTransferred: { upload: 500000000, download: 1500000000 },
        protocol: 'WireGuard',
        server: 'US-West',
        startTime: new Date(Date.now() - 7200000),
      });

      setGlobalStats({
        totalConnections: 156,
        totalDataTransferred: 50000000000, // 50GB
        averageSessionTime: 5400, // 1.5 hours
        favoriteProtocol: 'WireGuard',
        favoriteServer: 'US-West',
      });
    } catch (error) {
      console.error('Failed to load statistics:', error);
    }
  };

  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDuration = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Connection Statistics</Text>
        <Text style={styles.subtitle}>Monitor your VPN usage and performance</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Current Session</Text>
        
        <Card style={styles.statCard}>
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Connection Time</Text>
            <Text style={styles.statValue}>{formatDuration(sessionStats.duration)}</Text>
          </View>
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Data Downloaded</Text>
            <Text style={styles.statValue}>{formatBytes(sessionStats.bytesTransferred.download)}</Text>
          </View>
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Data Uploaded</Text>
            <Text style={styles.statValue}>{formatBytes(sessionStats.bytesTransferred.upload)}</Text>
          </View>
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Protocol</Text>
            <Text style={styles.statValue}>{sessionStats.protocol}</Text>
          </View>
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Server</Text>
            <Text style={styles.statValue}>{sessionStats.server}</Text>
          </View>
        </Card>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Global Statistics</Text>
        
        <Card style={styles.statCard}>
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Total Connections</Text>
            <Text style={styles.statValue}>{globalStats.totalConnections}</Text>
          </View>
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Total Data Transferred</Text>
            <Text style={styles.statValue}>{formatBytes(globalStats.totalDataTransferred)}</Text>
          </View>
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Average Session Time</Text>
            <Text style={styles.statValue}>{formatDuration(globalStats.averageSessionTime)}</Text>
          </View>
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Favorite Protocol</Text>
            <Text style={styles.statValue}>{globalStats.favoriteProtocol}</Text>
          </View>
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Favorite Server</Text>
            <Text style={styles.statValue}>{globalStats.favoriteServer}</Text>
          </View>
        </Card>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Protocol Usage</Text>
        
        <Card style={styles.protocolCard}>
          <View style={styles.protocolRow}>
            <View style={styles.protocolInfo}>
              <Text style={styles.protocolName}>WireGuard</Text>
              <Text style={styles.protocolStats}>85% of connections</Text>
            </View>
            <View style={styles.protocolBar}>
              <View style={[styles.progressBar, { width: '85%' }]} />
            </View>
          </View>
          
          <View style={styles.protocolRow}>
            <View style={styles.protocolInfo}>
              <Text style={styles.protocolName}>OpenVPN</Text>
              <Text style={styles.protocolStats}>12% of connections</Text>
            </View>
            <View style={styles.protocolBar}>
              <View style={[styles.progressBar, { width: '12%' }]} />
            </View>
          </View>
          
          <View style={styles.protocolRow}>
            <View style={styles.protocolInfo}>
              <Text style={styles.protocolName}>Shadowsocks</Text>
              <Text style={styles.protocolStats}>3% of connections</Text>
            </View>
            <View style={styles.protocolBar}>
              <View style={[styles.progressBar, { width: '3%' }]} />
            </View>
          </View>
        </Card>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Server Usage</Text>
        
        <Card style={styles.serverCard}>
          <View style={styles.serverRow}>
            <Text style={styles.serverName}>US-West</Text>
            <Text style={styles.serverUsage}>45 connections</Text>
          </View>
          <View style={styles.serverRow}>
            <Text style={styles.serverName}>Germany</Text>
            <Text style={styles.serverUsage}>32 connections</Text>
          </View>
          <View style={styles.serverRow}>
            <Text style={styles.serverName}>Japan</Text>
            <Text style={styles.serverUsage}>28 connections</Text>
          </View>
          <View style={styles.serverRow}>
            <Text style={styles.serverName}>UK</Text>
            <Text style={styles.serverUsage}>25 connections</Text>
          </View>
          <View style={styles.serverRow}>
            <Text style={styles.serverName}>Canada</Text>
            <Text style={styles.serverUsage}>26 connections</Text>
          </View>
        </Card>
      </View>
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
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000000',
    marginHorizontal: 16,
    marginBottom: 12,
  },
  statCard: {
    marginHorizontal: 16,
    padding: 16,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  statLabel: {
    fontSize: 16,
    color: '#8E8E93',
  },
  statValue: {
    fontSize: 16,
    fontWeight: '500',
    color: '#000000',
  },
  protocolCard: {
    marginHorizontal: 16,
    padding: 16,
  },
  protocolRow: {
    marginBottom: 16,
  },
  protocolInfo: {
    marginBottom: 4,
  },
  protocolName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#000000',
    marginBottom: 2,
  },
  protocolStats: {
    fontSize: 14,
    color: '#8E8E93',
  },
  protocolBar: {
    height: 8,
    backgroundColor: '#E5E5EA',
    borderRadius: 4,
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#007AFF',
    borderRadius: 4,
  },
  serverCard: {
    marginHorizontal: 16,
    padding: 16,
  },
  serverRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  serverName: {
    fontSize: 16,
    color: '#000000',
  },
  serverUsage: {
    fontSize: 14,
    color: '#8E8E93',
  },
});
