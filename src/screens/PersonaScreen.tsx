import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { Card, Button } from '../components';
import { PersonaManager } from '../services/PersonaManager';
import { PersonaProfile } from '../types';

export const PersonaScreen: React.FC = () => {
  const [personas, setPersonas] = useState<PersonaProfile[]>([]);
  const [activePersona, setActivePersona] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPersonas();
  }, []);

  const loadPersonas = async () => {
    try {
      setLoading(true);
      const personaManager = new PersonaManager();
      const loadedPersonas = await personaManager.getAllPersonas();
      setPersonas(loadedPersonas);
      
      // Get active persona
      const active = await personaManager.getActivePersona();
      setActivePersona(active?.id || null);
    } catch (error) {
      console.error('Failed to load personas:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePersonaSelect = async (personaId: string) => {
    try {
      const personaManager = new PersonaManager();
      await personaManager.activatePersona(personaId);
      setActivePersona(personaId);
    } catch (error) {
      console.error('Failed to activate persona:', error);
    }
  };

  const handleCreatePersona = () => {
    // Navigate to persona creation screen
    console.log('Create new persona');
  };

  const getPersonaIcon = (type: string): string => {
    const icons: Record<string, string> = {
      'professional': '👔',
      'casual': '👕',
      'privacy': '🔒',
      'gaming': '🎮',
      'streaming': '📺',
      'developer': '💻',
    };
    return icons[type] || '👤';
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Loading personas...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Persona Management</Text>
        <Text style={styles.subtitle}>Create and manage your digital identities</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Active Persona</Text>
        {activePersona ? (
          <Card style={styles.activePersonaCard}>
            <View style={styles.activePersonaContent}>
              <Text style={styles.activePersonaName}>
                {personas.find(p => p.id === activePersona)?.name || 'Unknown'}
              </Text>
              <Text style={styles.activePersonaType}>
                {personas.find(p => p.id === activePersona)?.type || 'Unknown'}
              </Text>
            </View>
          </Card>
        ) : (
          <Card style={styles.noPersonaCard}>
            <Text style={styles.noPersonaText}>No active persona</Text>
            <Button
              title="Create Persona"
              onPress={handleCreatePersona}
              variant="primary"
            />
          </Card>
        )}
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Available Personas</Text>
          <Button
            title="Create New"
            onPress={handleCreatePersona}
            variant="secondary"
          />
        </View>

        {personas.map((persona) => (
          <Card
            key={persona.id}
            style={[
              styles.personaCard,
              activePersona === persona.id && styles.selectedPersonaCard
            ]}
            onPress={() => handlePersonaSelect(persona.id)}
          >
            <View style={styles.personaHeader}>
              <View style={styles.personaIcon}>
                <Text style={styles.iconText}>
                  {getPersonaIcon(persona.type)}
                </Text>
              </View>
              <View style={styles.personaInfo}>
                <Text style={styles.personaName}>{persona.name}</Text>
                <Text style={styles.personaType}>{persona.type}</Text>
              </View>
              {activePersona === persona.id && (
                <View style={styles.activeIndicator}>
                  <Text style={styles.activeText}>Active</Text>
                </View>
              )}
            </View>

            <View style={styles.personaDetails}>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Location:</Text>
                <Text style={styles.detailValue}>
                  {persona.location?.city}, {persona.location?.country}
                </Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Browser:</Text>
                <Text style={styles.detailValue}>
                  {persona.browser?.userAgent?.split(' ')[0]}
                </Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Language:</Text>
                <Text style={styles.detailValue}>
                  {persona.browser?.language}
                </Text>
              </View>
            </View>

            <View style={styles.personaFeatures}>
              {persona.splitTunnelRules && persona.splitTunnelRules.length > 0 && (
                <View style={styles.featureBadge}>
                  <Text style={styles.featureText}>Split Tunnel</Text>
                </View>
              )}
              {persona.spoofing?.canvas && (
                <View style={styles.featureBadge}>
                  <Text style={styles.featureText}>Canvas Spoof</Text>
                </View>
              )}
              {persona.spoofing?.webgl && (
                <View style={styles.featureBadge}>
                  <Text style={styles.featureText}>WebGL Spoof</Text>
                </View>
              )}
            </View>
          </Card>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Persona Templates</Text>
        
        <Card style={styles.templateCard}>
          <View style={styles.templateHeader}>
            <Text style={styles.templateName}>Privacy Focus</Text>
            <Text style={styles.templateDescription}>Maximum privacy protection</Text>
          </View>
          <Button
            title="Use Template"
            onPress={() => console.log('Use privacy template')}
            variant="secondary"
          />
        </Card>

        <Card style={styles.templateCard}>
          <View style={styles.templateHeader}>
            <Text style={styles.templateName}>Professional</Text>
            <Text style={styles.templateDescription}>Business-oriented identity</Text>
          </View>
          <Button
            title="Use Template"
            onPress={() => console.log('Use professional template')}
            variant="secondary"
          />
        </Card>

        <Card style={styles.templateCard}>
          <View style={styles.templateHeader}>
            <Text style={styles.templateName}>Gaming</Text>
            <Text style={styles.templateDescription}>Optimized for gaming</Text>
          </View>
          <Button
            title="Use Template"
            onPress={() => console.log('Use gaming template')}
            variant="secondary"
          />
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
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: 16,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000000',
  },
  activePersonaCard: {
    marginHorizontal: 16,
    padding: 16,
    backgroundColor: '#E8F5E8',
    borderWidth: 1,
    borderColor: '#34C759',
  },
  activePersonaContent: {
    alignItems: 'center',
  },
  activePersonaName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 4,
  },
  activePersonaType: {
    fontSize: 14,
    color: '#8E8E93',
  },
  noPersonaCard: {
    marginHorizontal: 16,
    padding: 16,
    alignItems: 'center',
  },
  noPersonaText: {
    fontSize: 16,
    color: '#8E8E93',
    marginBottom: 16,
  },
  personaCard: {
    marginHorizontal: 16,
    marginBottom: 8,
  },
  selectedPersonaCard: {
    borderWidth: 2,
    borderColor: '#007AFF',
  },
  personaHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  personaIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E5E5EA',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  iconText: {
    fontSize: 20,
  },
  personaInfo: {
    flex: 1,
  },
  personaName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 2,
  },
  personaType: {
    fontSize: 14,
    color: '#8E8E93',
  },
  activeIndicator: {
    backgroundColor: '#34C759',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  activeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  personaDetails: {
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  detailLabel: {
    fontSize: 14,
    color: '#8E8E93',
  },
  detailValue: {
    fontSize: 14,
    color: '#000000',
  },
  personaFeatures: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  featureBadge: {
    backgroundColor: '#E5E5EA',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  featureText: {
    fontSize: 10,
    fontWeight: '500',
    color: '#000000',
  },
  templateCard: {
    marginHorizontal: 16,
    marginBottom: 8,
    padding: 16,
  },
  templateHeader: {
    marginBottom: 12,
  },
  templateName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 2,
  },
  templateDescription: {
    fontSize: 14,
    color: '#8E8E93',
  },
});
