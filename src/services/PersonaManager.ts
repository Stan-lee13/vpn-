import { PersonaProfile, SplitTunnelRule, DeviceFingerprint, GeoLocation, BehaviorProfile, BrowserProfile, NetworkProfile } from '@/types';
import { supabase, createPersonaProfile, createSplitTunnelRule } from '@/services/supabase';

export interface FingerprintingResult {
  deviceId: string;
  fingerprint: DeviceFingerprint;
  confidence: number;
  uniqueness: number;
  trackingResistance: number;
}

export interface PersonaTemplate {
  id: string;
  name: string;
  description: string;
  category: 'business' | 'casual' | 'privacy' | 'stealth' | 'gaming';
  location: GeoLocation;
  deviceProfile: Partial<DeviceFingerprint>;
  behaviorPatterns: Partial<BehaviorProfile>;
  browserSettings: Partial<BrowserProfile>;
  networkPreferences: Partial<NetworkProfile>;
  credibilityScore: number;
}

export class PersonaManager {
  private activePersonas: Map<string, PersonaProfile> = new Map();
  private deviceFingerprints: Map<string, DeviceFingerprint> = new Map();
  private splitTunnelRules: Map<string, SplitTunnelRule[]> = new Map();
  private personaTemplates: PersonaTemplate[] = [];
  private fingerprintingEnabled = true;
  private autoSwitchingEnabled = false;

  constructor() {
    this.initializePersonaTemplates();
    this.loadUserPersonas();
    this.loadSplitTunnelRules();
  }

  private initializePersonaTemplates(): void {
    this.personaTemplates = [
      {
        id: 'business_tokyo',
        name: 'Tokyo Business Professional',
        description: 'High-trust business persona for corporate environments',
        category: 'business',
        location: {
          country: 'Japan',
          countryCode: 'JP',
          region: 'Kanto',
          city: 'Tokyo',
          coordinates: { lat: 35.6762, lng: 139.6503 },
          timezone: 'Asia/Tokyo',
          timezoneOffset: 540,
          isp: 'NTT Communications',
          asn: 'AS4713'
        },
        deviceProfile: {
          userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          screenResolution: '1920x1080',
          timezone: 'Asia/Tokyo',
          language: 'ja-JP',
          platform: 'Win32'
        },
        behaviorPatterns: {
          browsingPatterns: ['business', 'finance', 'technology', 'news'],
          activeHours: [9, 10, 11, 14, 15, 16, 17],
          interests: ['business', 'technology', 'finance', 'professional development']
        },
        credibilityScore: 0.95
      },
      {
        id: 'privacy_berlin',
        name: 'Berlin Privacy Advocate',
        description: 'Privacy-focused persona with enhanced security',
        category: 'privacy',
        location: {
          country: 'Germany',
          countryCode: 'DE',
          region: 'Berlin',
          city: 'Berlin',
          coordinates: { lat: 52.5200, lng: 13.4050 },
          timezone: 'Europe/Berlin',
          timezoneOffset: 60,
          isp: 'Deutsche Telekom',
          asn: 'AS3320'
        },
        deviceProfile: {
          userAgent: 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          screenResolution: '2560x1440',
          timezone: 'Europe/Berlin',
          language: 'de-DE',
          platform: 'Linux x86_64'
        },
        behaviorPatterns: {
          browsingPatterns: ['privacy', 'security', 'technology', 'activism'],
          activeHours: [20, 21, 22, 23, 0, 1],
          interests: ['privacy', 'security', 'encryption', 'digital rights']
        },
        credibilityScore: 0.88
      },
      {
        id: 'casual_sydney',
        name: 'Sydney Casual User',
        description: 'Everyday casual browsing persona',
        category: 'casual',
        location: {
          country: 'Australia',
          countryCode: 'AU',
          region: 'New South Wales',
          city: 'Sydney',
          coordinates: { lat: -33.8688, lng: 151.2093 },
          timezone: 'Australia/Sydney',
          timezoneOffset: 600,
          isp: 'Telstra',
          asn: 'AS1221'
        },
        deviceProfile: {
          userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.1 Safari/605.1.15',
          screenResolution: '1440x900',
          timezone: 'Australia/Sydney',
          language: 'en-AU',
          platform: 'MacIntel'
        },
        behaviorPatterns: {
          browsingPatterns: ['social', 'entertainment', 'shopping', 'news'],
          activeHours: [18, 19, 20, 21, 22],
          interests: ['entertainment', 'social media', 'shopping', 'sports']
        },
        credibilityScore: 0.82
      },
      {
        id: 'stealth_moscow',
        name: 'Moscow Stealth Operative',
        description: 'High-anonymity persona for sensitive operations',
        category: 'stealth',
        location: {
          country: 'Russia',
          countryCode: 'RU',
          region: 'Moscow',
          city: 'Moscow',
          coordinates: { lat: 55.7558, lng: 37.6173 },
          timezone: 'Europe/Moscow',
          timezoneOffset: 180,
          isp: 'Rostelecom',
          asn: 'AS12389'
        },
        deviceProfile: {
          userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:121.0) Gecko/20100101 Firefox/121.0',
          screenResolution: '1366x768',
          timezone: 'Europe/Moscow',
          language: 'ru-RU',
          platform: 'Win32'
        },
        behaviorPatterns: {
          browsingPatterns: ['technology', 'security', 'research', 'anonymous'],
          activeHours: [2, 3, 4, 5, 6],
          interests: ['security', 'anonymity', 'technology', 'research']
        },
        credibilityScore: 0.91
      },
      {
        id: 'gaming_seoul',
        name: 'Seoul Gamer',
        description: 'Gaming-optimized persona for low-latency activities',
        category: 'gaming',
        location: {
          country: 'South Korea',
          countryCode: 'KR',
          region: 'Seoul',
          city: 'Seoul',
          coordinates: { lat: 37.5665, lng: 126.9780 },
          timezone: 'Asia/Seoul',
          timezoneOffset: 540,
          isp: 'KT Corporation',
          asn: 'AS4766'
        },
        deviceProfile: {
          userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          screenResolution: '1920x1080',
          timezone: 'Asia/Seoul',
          language: 'ko-KR',
          platform: 'Win32'
        },
        behaviorPatterns: {
          browsingPatterns: ['gaming', 'entertainment', 'technology', 'streams'],
          activeHours: [19, 20, 21, 22, 23, 0, 1],
          interests: ['gaming', 'esports', 'technology', 'streaming']
        },
        credibilityScore: 0.85
      }
    ];
  }

  public async generateDeviceFingerprint(): Promise<FingerprintingResult> {
    if (!this.fingerprintingEnabled) {
      throw new Error('Fingerprinting is disabled');
    }

    try {
      const fingerprint = await this.collectFingerprintData();
      const deviceId = this.generateDeviceId(fingerprint);
      const confidence = this.calculateFingerprintConfidence(fingerprint);
      const uniqueness = this.calculateUniquenessScore(fingerprint);
      const trackingResistance = this.calculateTrackingResistance(fingerprint);

      // Store fingerprint
      this.deviceFingerprints.set(deviceId, fingerprint);

      return {
        deviceId,
        fingerprint,
        confidence,
        uniqueness,
        trackingResistance
      };
    } catch (error) {
      console.error('Failed to generate device fingerprint:', error);
      throw error;
    }
  }

  private async collectFingerprintData(): Promise<DeviceFingerprint> {
    // Simulate fingerprint collection
    const canvasFingerprint = await this.generateCanvasFingerprint();
    const webglFingerprint = await this.generateWebGLFingerprint();
    const audioFingerprint = await this.generateAudioFingerprint();

    return {
      userAgent: navigator.userAgent || 'Unknown',
      screenResolution: `${screen.width}x${screen.height}`,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      language: navigator.language || 'en-US',
      platform: navigator.platform || 'Unknown',
      hardware: {
        cpuCores: navigator.hardwareConcurrency || 4,
        memory: this.estimateMemory(),
        gpu: webglFingerprint.renderer || 'Unknown'
      },
      canvasFingerprint,
      webglFingerprint,
      audioFingerprint
    };
  }

  private async generateCanvasFingerprint(): Promise<string> {
    // Simulate canvas fingerprint generation
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return 'canvas-unavailable';

    // Draw a complex pattern
    ctx.textBaseline = 'top';
    ctx.font = '14px Arial';
    ctx.fillText('Canvas fingerprint 🌍🔒', 2, 2);
    
    // Add some geometric shapes
    ctx.fillStyle = '#f00';
    ctx.fillRect(20, 20, 50, 50);
    ctx.fillStyle = '#0f0';
    ctx.beginPath();
    ctx.arc(100, 100, 25, 0, Math.PI * 2);
    ctx.fill();

    return canvas.toDataURL();
  }

  private async generateWebGLFingerprint(): Promise<{ renderer: string; vendor: string }> {
    // Simulate WebGL fingerprint
    return {
      renderer: 'ANGLE (Intel(R) HD Graphics 630)',
      vendor: 'Intel Inc.'
    };
  }

  private async generateAudioFingerprint(): Promise<string> {
    // Simulate audio fingerprint
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const analyser = audioContext.createAnalyser();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(analyser);
    analyser.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.start(0);
    oscillator.stop(0.01);
    
    return 'audio-fingerprint-' + Math.random().toString(36).substr(2, 9);
  }

  private generateDeviceId(fingerprint: DeviceFingerprint): string {
    const components = [
      fingerprint.userAgent,
      fingerprint.screenResolution,
      fingerprint.timezone,
      fingerprint.language,
      fingerprint.platform,
      fingerprint.canvasFingerprint,
      fingerprint.webglFingerprint.renderer,
      fingerprint.audioFingerprint
    ];
    
    const combined = components.join('|');
    return btoa(combined).replace(/[+/=]/g, '').substr(0, 32);
  }

  private calculateFingerprintConfidence(fingerprint: DeviceFingerprint): number {
    let confidence = 0;
    let totalChecks = 0;

    // Check for unique components
    if (fingerprint.userAgent !== 'Unknown') confidence += 0.2;
    totalChecks++;

    if (fingerprint.canvasFingerprint && fingerprint.canvasFingerprint.length > 100) confidence += 0.3;
    totalChecks++;

    if (fingerprint.webglFingerprint.renderer && fingerprint.webglFingerprint.renderer !== 'Unknown') confidence += 0.2;
    totalChecks++;

    if (fingerprint.audioFingerprint && fingerprint.audioFingerprint !== 'audio-unavailable') confidence += 0.2;
    totalChecks++;

    if (fingerprint.hardware.cpuCores > 0) confidence += 0.1;
    totalChecks++;

    return totalChecks > 0 ? confidence / totalChecks : 0;
  }

  private calculateUniquenessScore(fingerprint: DeviceFingerprint): number {
    // Calculate how unique this fingerprint is compared to common configurations
    let uniqueness = 0.5; // Base uniqueness

    // Rare screen resolutions increase uniqueness
    const rareResolutions = ['2560x1440', '3440x1440', '3840x2160'];
    if (rareResolutions.includes(fingerprint.screenResolution)) {
      uniqueness += 0.2;
    }

    // Uncommon user agents increase uniqueness
    if (fingerprint.userAgent.includes('Linux') || fingerprint.userAgent.includes('Firefox')) {
      uniqueness += 0.1;
    }

    // Non-English languages increase uniqueness
    if (!fingerprint.language.startsWith('en')) {
      uniqueness += 0.1;
    }

    // Complex hardware fingerprint increases uniqueness
    if (fingerprint.hardware.gpu && fingerprint.hardware.gpu !== 'Unknown') {
      uniqueness += 0.1;
    }

    return Math.min(1.0, uniqueness);
  }

  private calculateTrackingResistance(fingerprint: DeviceFingerprint): number {
    let resistance = 0;

    // Privacy-focused browsers increase resistance
    if (fingerprint.userAgent.includes('Firefox') || fingerprint.userAgent.includes('Brave')) {
      resistance += 0.3;
    }

    // Linux systems typically have better privacy
    if (fingerprint.platform.includes('Linux')) {
      resistance += 0.2;
    }

    // Non-standard configurations increase resistance
    if (!['1920x1080', '1366x768'].includes(fingerprint.screenResolution)) {
      resistance += 0.1;
    }

    return Math.min(1.0, resistance);
  }

  private estimateMemory(): number {
    // Estimate device memory based on screen resolution and other factors
    const resolution = screen.width * screen.height;
    if (resolution >= 3840 * 2160) return 16384; // 4K = 16GB
    if (resolution >= 2560 * 1440) return 8192; // 1440p = 8GB
    if (resolution >= 1920 * 1080) return 4096; // 1080p = 4GB
    return 2048; // Lower resolutions = 2GB
  }

  public async createPersona(
    userId: string,
    name: string,
    templateId?: string,
    customProfile?: Partial<PersonaProfile>
  ): Promise<PersonaProfile> {
    try {
      let profile: PersonaProfile;

      if (templateId) {
        const template = this.personaTemplates.find(t => t.id === templateId);
        if (!template) {
          throw new Error(`Template ${templateId} not found`);
        }

        profile = await this.createPersonaFromTemplate(userId, name, template);
      } else if (customProfile) {
        profile = await this.createCustomPersona(userId, name, customProfile);
      } else {
        throw new Error('Either templateId or customProfile must be provided');
      }

      // Save to database
      const dbProfile = await this.savePersonaToDatabase(profile);
      
      // Cache locally
      this.activePersonas.set(profile.id, profile);

      console.log(`Created persona: ${name}`);
      return dbProfile;
    } catch (error) {
      console.error('Failed to create persona:', error);
      throw error;
    }
  }

  private async createPersonaFromTemplate(
    userId: string,
    name: string,
    template: PersonaTemplate
  ): Promise<PersonaProfile> {
    const fingerprint = await this.generateDeviceFingerprint();

    return {
      id: `persona_${userId}_${Date.now()}`,
      userId,
      name,
      deviceFingerprint: {
        ...fingerprint.fingerprint,
        ...template.deviceProfile
      },
      locationData: template.location,
      behaviorProfile: {
        browsingPatterns: template.behaviorPatterns.browsingPatterns || [],
        clickPatterns: [],
        typingPatterns: [],
        mouseMovements: [],
        sessionDuration: 1800, // 30 minutes
        activeHours: template.behaviorPatterns.activeHours || [],
        interests: template.behaviorPatterns.interests || []
      },
      browserProfile: {
        cookies: [],
        localStorage: '',
        sessionStorage: '',
        indexedDB: '',
        history: [],
        bookmarks: [],
        extensions: []
      },
      networkProfile: {
        dnsQueries: [],
        connectionTypes: ['wifi'],
        bandwidthUsage: 0,
        latencyPatterns: [],
        protocolUsage: {}
      },
      isActive: false,
      createdAt: new Date(),
      lastUsed: new Date()
    };
  }

  private async createCustomPersona(
    userId: string,
    name: string,
    customProfile: Partial<PersonaProfile>
  ): Promise<PersonaProfile> {
    const fingerprint = await this.generateDeviceFingerprint();

    return {
      id: `persona_${userId}_${Date.now()}`,
      userId,
      name,
      deviceFingerprint: customProfile.deviceFingerprint || fingerprint.fingerprint,
      locationData: customProfile.locationData || {
        country: 'United States',
        countryCode: 'US',
        region: 'California',
        city: 'San Francisco',
        coordinates: { lat: 37.7749, lng: -122.4194 },
        timezone: 'America/Los_Angeles',
        timezoneOffset: -480,
        isp: 'Comcast Cable',
        asn: 'AS7922'
      },
      behaviorProfile: customProfile.behaviorProfile || {
        browsingPatterns: [],
        clickPatterns: [],
        typingPatterns: [],
        mouseMovements: [],
        sessionDuration: 1800,
        activeHours: [],
        interests: []
      },
      browserProfile: customProfile.browserProfile || {
        cookies: [],
        localStorage: '',
        sessionStorage: '',
        indexedDB: '',
        history: [],
        bookmarks: [],
        extensions: []
      },
      networkProfile: customProfile.networkProfile || {
        dnsQueries: [],
        connectionTypes: ['wifi'],
        bandwidthUsage: 0,
        latencyPatterns: [],
        protocolUsage: {}
      },
      isActive: false,
      createdAt: new Date(),
      lastUsed: new Date()
    };
  }

  private async savePersonaToDatabase(profile: PersonaProfile): Promise<PersonaProfile> {
    const { data, error } = await createPersonaProfile({
      user_id: profile.userId,
      name: profile.name,
      device_fingerprint: profile.deviceFingerprint,
      location_data: profile.locationData,
      behavior_profile: profile.behaviorProfile,
      browser_profile: profile.browserProfile,
      network_profile: profile.networkProfile,
      is_active: profile.isActive,
      last_used_at: profile.lastUsed.toISOString(),
      metadata: {
        created_at: profile.createdAt.toISOString()
      }
    });

    if (error || !data) {
      throw new Error(error?.message || 'Failed to save persona');
    }

    return this.mapDatabasePersona(data);
  }

  private mapDatabasePersona(dbProfile: any): PersonaProfile {
    return {
      id: dbProfile.id,
      userId: dbProfile.user_id,
      name: dbProfile.name,
      deviceFingerprint: dbProfile.device_fingerprint,
      locationData: dbProfile.location_data,
      behaviorProfile: dbProfile.behavior_profile,
      browserProfile: dbProfile.browser_profile,
      networkProfile: dbProfile.network_profile,
      isActive: dbProfile.is_active,
      createdAt: new Date(dbProfile.created_at),
      lastUsed: new Date(dbProfile.last_used_at)
    };
  }

  public async activatePersona(personaId: string): Promise<void> {
    const persona = this.activePersonas.get(personaId);
    if (!persona) {
      throw new Error(`Persona ${personaId} not found`);
    }

    try {
      // Deactivate all other personas for this user
      await this.deactivateAllPersonas(persona.userId);

      // Activate this persona
      persona.isActive = true;
      persona.lastUsed = new Date();

      // Update database
      await this.updatePersonaInDatabase(persona);

      // Apply persona settings
      await this.applyPersonaSettings(persona);

      console.log(`Activated persona: ${persona.name}`);
    } catch (error) {
      console.error('Failed to activate persona:', error);
      throw error;
    }
  }

  private async deactivateAllPersonas(userId: string): Promise<void> {
    const userPersonas = Array.from(this.activePersonas.values())
      .filter(p => p.userId === userId);

    for (const persona of userPersonas) {
      persona.isActive = false;
      await this.updatePersonaInDatabase(persona);
    }
  }

  private async updatePersonaInDatabase(persona: PersonaProfile): Promise<void> {
    const { error } = await supabase
      .from('persona_profiles')
      .update({
        is_active: persona.isActive,
        last_used_at: persona.lastUsed.toISOString()
      })
      .eq('id', persona.id);

    if (error) throw error;
  }

  private async applyPersonaSettings(persona: PersonaProfile): Promise<void> {
    // Apply device fingerprint spoofing
    await this.applyDeviceFingerprint(persona.deviceFingerprint);

    // Apply location spoofing
    await this.applyLocationSpoofing(persona.locationData);

    // Apply browser profile
    await this.applyBrowserProfile(persona.browserProfile);

    // Apply network profile
    await this.applyNetworkProfile(persona.networkProfile);
  }

  private async applyDeviceFingerprint(fingerprint: DeviceFingerprint): Promise<void> {
    // In a real implementation, this would modify browser APIs
    console.log('Applying device fingerprint spoofing');
  }

  private async applyLocationSpoofing(location: GeoLocation): Promise<void> {
    // In a real implementation, this would modify geolocation APIs
    console.log(`Applying location spoofing: ${location.city}, ${location.country}`);
  }

  private async applyBrowserProfile(profile: BrowserProfile): Promise<void> {
    // In a real implementation, this would modify browser storage and settings
    console.log('Applying browser profile settings');
  }

  private async applyNetworkProfile(profile: NetworkProfile): Promise<void> {
    // In a real implementation, this would modify network behavior
    console.log('Applying network profile settings');
  }

  public async createSplitTunnelRule(
    userId: string,
    name: string,
    type: 'allow' | 'block' | 'bypass',
    targets: string[],
    applications?: string[],
    domains?: string[],
    ipRanges?: string[]
  ): Promise<SplitTunnelRule> {
    try {
      const rule: SplitTunnelRule = {
        id: `rule_${userId}_${Date.now()}`,
        userId,
        name,
        type,
        targets,
        applications: applications || [],
        domains: domains || [],
        ipRanges: ipRanges || [],
        isActive: true,
        priority: this.calculateRulePriority(userId),
        createdAt: new Date()
      };

      // Save to database
      const { data, error } = await createSplitTunnelRule({
        user_id: userId,
        name: rule.name,
        rule_type: rule.type,
        targets: rule.targets,
        applications: rule.applications,
        domains: rule.domains,
        ip_ranges: rule.ipRanges,
        is_active: rule.isActive,
        priority: rule.priority
      });

      if (error || !data) {
        throw new Error(error?.message || 'Failed to create split tunnel rule');
      }

      const dbRule = this.mapDatabaseRule(data);
      
      // Cache locally
      if (!this.splitTunnelRules.has(userId)) {
        this.splitTunnelRules.set(userId, []);
      }
      this.splitTunnelRules.get(userId)!.push(dbRule);

      console.log(`Created split tunnel rule: ${name}`);
      return dbRule;
    } catch (error) {
      console.error('Failed to create split tunnel rule:', error);
      throw error;
    }
  }

  private calculateRulePriority(userId: string): number {
    const userRules = this.splitTunnelRules.get(userId) || [];
    return userRules.length > 0 ? Math.max(...userRules.map(r => r.priority)) + 1 : 1;
  }

  private mapDatabaseRule(dbRule: any): SplitTunnelRule {
    return {
      id: dbRule.id,
      userId: dbRule.user_id,
      name: dbRule.name,
      type: dbRule.rule_type,
      targets: dbRule.targets,
      applications: dbRule.applications,
      domains: dbRule.domains,
      ipRanges: dbRule.ip_ranges,
      isActive: dbRule.is_active,
      priority: dbRule.priority,
      createdAt: new Date(dbRule.created_at)
    };
  }

  public getPersonaTemplates(): PersonaTemplate[] {
    return this.personaTemplates;
  }

  public getUserPersonas(userId: string): PersonaProfile[] {
    return Array.from(this.activePersonas.values())
      .filter(p => p.userId === userId);
  }

  public getActivePersona(userId: string): PersonaProfile | null {
    return Array.from(this.activePersonas.values())
      .find(p => p.userId === userId && p.isActive) || null;
  }

  public getSplitTunnelRules(userId: string): SplitTunnelRule[] {
    return this.splitTunnelRules.get(userId) || [];
  }

  private async loadUserPersonas(): Promise<void> {
    // In a real implementation, this would load from database
    console.log('Loading user personas from database');
  }

  private async loadSplitTunnelRules(): Promise<void> {
    // In a real implementation, this would load from database
    console.log('Loading split tunnel rules from database');
  }

  public setFingerprintingEnabled(enabled: boolean): void {
    this.fingerprintingEnabled = enabled;
  }

  public setAutoSwitchingEnabled(enabled: boolean): void {
    this.autoSwitchingEnabled = enabled;
  }

  public cleanup(): void {
    this.activePersonas.clear();
    this.deviceFingerprints.clear();
    this.splitTunnelRules.clear();
  }
}

export const personaManager = new PersonaManager();
