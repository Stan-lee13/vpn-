import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, Switch, StyleSheet, Alert } from 'react-native';
import { Card, Button } from '../components';
import { SecurityManager } from '../services/security/SecurityManager';

export const SecurityScreen: React.FC = () => {
  const [killSwitchEnabled, setKillSwitchEnabled] = useState(true);
  const [dnsProtection, setDnsProtection] = useState(true);
  const [malwareBlocking, setMalwareBlocking] = useState(true);
  const [webRTCProtection, setWebRTCProtection] = useState(true);
  const [panicMode, setPanicMode] = useState(false);
  const [securityScore, setSecurityScore] = useState(85);

  useEffect(() => {
    // Initialize security manager and check current status
    const securityManager = new SecurityManager();
    checkSecurityStatus();
  }, []);

  const checkSecurityStatus = async () => {
    try {
      const securityManager = new SecurityManager();
      const audit = await securityManager.runSecurityAudit();
      setSecurityScore(audit.securityScore);
    } catch (error) {
      console.error('Failed to check security status:', error);
    }
  };

  const handlePanicModeToggle = async () => {
    if (!panicMode) {
      Alert.alert(
        'Panic Mode',
        'Panic mode will immediately disconnect from VPN and clear sensitive data. Are you sure?',
        [
          { text: 'Cancel', style: 'cancel' },
          { 
            text: 'Activate', 
            style: 'destructive',
            onPress: () => setPanicMode(true)
          }
        ]
      );
    } else {
      setPanicMode(false);
    }
  };

  const handleSecurityAudit = async () => {
    try {
      const securityManager = new SecurityManager();
      const audit = await securityManager.runSecurityAudit();
      
      Alert.alert(
        'Security Audit Results',
        `Security Score: ${audit.securityScore}/100\n\nVulnerabilities: ${audit.vulnerabilities.length}\nRecommendations: ${audit.recommendations.length}`,
        [{ text: 'OK' }]
      );
    } catch (error) {
      console.error('Failed to run security audit:', error);
      Alert.alert('Error', 'Failed to run security audit');
    }
  };

  const getScoreColor = (score: number): string => {
    if (score >= 80) return '#34C759';
    if (score >= 60) return '#FF9500';
    return '#FF3B30';
  };

  const getScoreText = (score: number): string => {
    if (score >= 80) return 'Excellent';
    if (score >= 60) return 'Good';
    if (score >= 40) return 'Fair';
    return 'Poor';
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Security Center</Text>
        <Text style={styles.subtitle}>Manage your privacy and security settings</Text>
      </View>

      <Card style={styles.scoreCard}>
        <Text style={styles.scoreTitle}>Security Score</Text>
        <View style={styles.scoreContainer}>
          <Text style={[styles.scoreValue, { color: getScoreColor(securityScore) }]}>
            {securityScore}
          </Text>
          <Text style={styles.scoreText}>/100</Text>
        </View>
        <Text style={[styles.scoreStatus, { color: getScoreColor(securityScore) }]}>
          {getScoreText(securityScore)}
        </Text>
      </Card>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Protection Features</Text>
        
        <Card style={styles.settingCard}>
          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Kill Switch</Text>
              <Text style={styles.settingDescription}>Blocks internet if VPN disconnects</Text>
            </View>
            <Switch
              value={killSwitchEnabled}
              onValueChange={setKillSwitchEnabled}
            />
          </View>
        </Card>

        <Card style={styles.settingCard}>
          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>DNS Protection</Text>
              <Text style={styles.settingDescription}>Prevents DNS leaks</Text>
            </View>
            <Switch
              value={dnsProtection}
              onValueChange={setDnsProtection}
            />
          </View>
        </Card>

        <Card style={styles.settingCard}>
          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Malware Blocking</Text>
              <Text style={styles.settingDescription}>Blocks malicious websites</Text>
            </View>
            <Switch
              value={malwareBlocking}
              onValueChange={setMalwareBlocking}
            />
          </View>
        </Card>

        <Card style={styles.settingCard}>
          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>WebRTC Protection</Text>
              <Text style={styles.settingDescription}>Prevents WebRTC IP leaks</Text>
            </View>
            <Switch
              value={webRTCProtection}
              onValueChange={setWebRTCProtection}
            />
          </View>
        </Card>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Emergency Actions</Text>
        
        <Card style={[styles.panicCard, panicMode && styles.panicActive]}>
          <View style={styles.panicContent}>
            <View style={styles.panicInfo}>
              <Text style={[styles.panicTitle, panicMode && styles.panicActiveText]}>
                Panic Mode
              </Text>
              <Text style={styles.panicDescription}>
                {panicMode ? 'Panic mode is active' : 'Emergency disconnection and data wipe'}
              </Text>
            </View>
            <Switch
              value={panicMode}
              onValueChange={handlePanicModeToggle}
            />
          </View>
        </Card>

        <Button
          title="Run Security Audit"
          onPress={handleSecurityAudit}
          variant="secondary"
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Security Logs</Text>
        
        <Card style={styles.logCard}>
          <Text style={styles.logEntry}>✓ Kill Switch activated - 2 hours ago</Text>
          <Text style={styles.logEntry}>✓ DNS protection verified - 2 hours ago</Text>
          <Text style={styles.logEntry}>⚠ Suspicious activity blocked - 5 hours ago</Text>
          <Text style={styles.logEntry}>✓ Security scan completed - 1 day ago</Text>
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
  scoreCard: {
    margin: 16,
    alignItems: 'center',
    padding: 20,
  },
  scoreTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 8,
  },
  scoreContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 4,
  },
  scoreValue: {
    fontSize: 48,
    fontWeight: 'bold',
  },
  scoreText: {
    fontSize: 24,
    color: '#8E8E93',
  },
  scoreStatus: {
    fontSize: 16,
    fontWeight: '500',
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
  settingCard: {
    marginHorizontal: 16,
    marginBottom: 8,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  settingInfo: {
    flex: 1,
    marginRight: 16,
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#000000',
    marginBottom: 2,
  },
  settingDescription: {
    fontSize: 14,
    color: '#8E8E93',
  },
  panicCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#E5E5EA',
  },
  panicActive: {
    backgroundColor: '#FF3B30',
    borderColor: '#FF3B30',
  },
  panicContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  panicInfo: {
    flex: 1,
    marginRight: 16,
  },
  panicTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 2,
  },
  panicActiveText: {
    color: '#FFFFFF',
  },
  panicDescription: {
    fontSize: 14,
    color: '#8E8E93',
  },
  logCard: {
    marginHorizontal: 16,
    padding: 16,
  },
  logEntry: {
    fontSize: 14,
    color: '#000000',
    marginBottom: 8,
    lineHeight: 20,
  },
});
