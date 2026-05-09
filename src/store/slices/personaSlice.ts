import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { PersonaProfile } from '../../types';

export interface PersonaState {
  personas: PersonaProfile[];
  activePersona: string | null;
  isCreating: boolean;
  templates: Array<{
    id: string;
    name: string;
    description: string;
    type: string;
    features: string[];
  }>;
}

const initialState: PersonaState = {
  personas: [],
  activePersona: null,
  isCreating: false,
  templates: [
    {
      id: 'privacy',
      name: 'Privacy Focus',
      description: 'Maximum privacy protection',
      type: 'privacy',
      features: ['Split Tunnel', 'Canvas Spoof', 'WebGL Spoof'],
    },
    {
      id: 'professional',
      name: 'Professional',
      description: 'Business-oriented identity',
      type: 'professional',
      features: ['Corporate Browser', 'Office Apps', 'VPN Only'],
    },
    {
      id: 'gaming',
      name: 'Gaming',
      description: 'Optimized for gaming',
      type: 'gaming',
      features: ['Low Latency', 'Game Optimizer', 'Discord Integration'],
    },
  ],
};

export const personaSlice = createSlice({
  name: 'persona',
  initialState,
  reducers: {
    setPersonas: (state, action: PayloadAction<PersonaProfile[]>) => {
      state.personas = action.payload;
    },
    addPersona: (state, action: PayloadAction<PersonaProfile>) => {
      state.personas.push(action.payload);
    },
    updatePersona: (state, action: PayloadAction<{ id: string; updates: Partial<PersonaProfile> }>) => {
      const persona = state.personas.find(p => p.id === action.payload.id);
      if (persona) {
        Object.assign(persona, action.payload.updates);
      }
    },
    deletePersona: (state, action: PayloadAction<string>) => {
      state.personas = state.personas.filter(p => p.id !== action.payload);
      if (state.activePersona === action.payload) {
        state.activePersona = null;
      }
    },
    setActivePersona: (state, action: PayloadAction<string | null>) => {
      state.activePersona = action.payload;
    },
    setCreating: (state, action: PayloadAction<boolean>) => {
      state.isCreating = action.payload;
    },
    createFromTemplate: (state, action: PayloadAction<{ templateId: string; name: string }>) => {
      const template = state.templates.find(t => t.id === action.payload.templateId);
      if (template) {
        const newPersona: PersonaProfile = {
          id: `persona_${Date.now()}`,
          name: action.payload.name,
          type: template.type as any,
          isActive: false,
          createdAt: new Date(),
          lastUsed: new Date(),
          usageCount: 0,
          // Mock implementation - would fill with actual persona data
          location: { city: 'New York', country: 'United States', timezone: 'America/New_York' },
          browser: {
            userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            language: 'en-US',
            screenResolution: '1920x1080',
            timezone: 'America/New_York',
          },
          spoofing: {
            canvas: template.features.includes('Canvas Spoof'),
            webgl: template.features.includes('WebGL Spoof'),
            audio: false,
            fonts: true,
            timezone: true,
          },
          splitTunnelRules: template.features.includes('Split Tunnel') ? [
            { domain: '*.google.com', action: 'bypass' },
            { domain: '*.facebook.com', action: 'proxy' },
          ] : [],
        };
        state.personas.push(newPersona);
      }
    },
  },
});

export const {
  setPersonas,
  addPersona,
  updatePersona,
  deletePersona,
  setActivePersona,
  setCreating,
  createFromTemplate,
} = personaSlice.actions;
