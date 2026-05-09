import { createHash, randomBytes } from 'crypto';

export interface DeviceFingerprint {
  id: string;
  userId: string;
  deviceId: string;
  fingerprint: string;
  confidence: number;
  components: FingerprintComponents;
  createdAt: Date;
  lastSeen: Date;
  isActive: boolean;
  riskScore: number;
}

export interface FingerprintComponents {
  hardware: HardwareFingerprint;
  software: SoftwareFingerprint;
  network: NetworkFingerprint;
  browser: BrowserFingerprint;
  behavior: BehaviorFingerprint;
}

export interface HardwareFingerprint {
  userAgent: string;
  platform: string;
  hardwareConcurrency: number;
  deviceMemory: number;
  screenResolution: string;
  colorDepth: number;
  pixelRatio: number;
  timezone: string;
  language: string;
  languages: string[];
  canvas: string;
  webgl: string;
  audio: string;
}

export interface SoftwareFingerprint {
  os: string;
  osVersion: string;
  browser: string;
  browserVersion: string;
  plugins: string[];
  fonts: string[];
  cookiesEnabled: boolean;
  localStorage: boolean;
  sessionStorage: boolean;
  indexedDB: boolean;
  webSQL: boolean;
}

export interface NetworkFingerprint {
  ip: string;
  userAgent: string;
  connection: {
    effectiveType: string;
    downlink: number;
    rtt: number;
  };
  dns: string[];
  headers: Record<string, string>;
}

export interface BrowserFingerprint {
  canvas: string;
  webgl: string;
  audio: string;
  fonts: string[];
  plugins: string[];
  screen: {
    width: number;
    height: number;
    colorDepth: number;
    pixelRatio: number;
  };
  timezone: string;
  language: string;
  languages: string[];
  cookiesEnabled: boolean;
  localStorage: boolean;
  sessionStorage: boolean;
}

export interface BehaviorFingerprint {
  typingPattern: {
    speed: number;
    rhythm: number[];
    errors: number;
  };
  mousePattern: {
    speed: number;
    acceleration: number;
    deviation: number;
  };
  scrollPattern: {
    speed: number;
    smoothness: number;
    direction: string;
  };
  touchPattern: {
    pressure: number;
    size: number;
    duration: number;
  };
}

export class DeviceFingerprinting {
  private fingerprints: Map<string, DeviceFingerprint> = new Map();
  private riskThreshold = 0.7;
  private maxFingerprintsPerUser = 5;

  constructor() {
    this.initializeFingerprinting();
  }

  private async initializeFingerprinting(): Promise<void> {
    console.log('Initializing device fingerprinting system...');
  }

  public async generateFingerprint(userId: string): Promise<DeviceFingerprint> {
    try {
      // Collect fingerprint components
      const components = await this.collectFingerprintComponents();
      
      // Generate fingerprint hash
      const fingerprint = this.generateFingerprintHash(components);
      
      // Calculate confidence and risk score
      const confidence = this.calculateConfidence(components);
      const riskScore = this.calculateRiskScore(components);
      
      const deviceFingerprint: DeviceFingerprint = {
        id: `fp_${userId}_${Date.now()}_${randomBytes(8).toString('hex')}`,
        userId,
        deviceId: this.generateDeviceId(components),
        fingerprint,
        confidence,
        components,
        createdAt: new Date(),
        lastSeen: new Date(),
        isActive: true,
        riskScore,
      };

      // Store fingerprint
      this.fingerprints.set(deviceFingerprint.id, deviceFingerprint);
      
      // Limit number of fingerprints per user
      await this.limitUserFingerprints(userId);
      
      console.log(`Generated fingerprint for user ${userId}: ${deviceFingerprint.id}`);
      return deviceFingerprint;
    } catch (error) {
      console.error('Failed to generate fingerprint:', error);
      throw new Error('Fingerprint generation failed');
    }
  }

  private async collectFingerprintComponents(): Promise<FingerprintComponents> {
    const hardware = await this.collectHardwareFingerprint();
    const software = await this.collectSoftwareFingerprint();
    const network = await this.collectNetworkFingerprint();
    const browser = await this.collectBrowserFingerprint();
    const behavior = await this.collectBehaviorFingerprint();

    return {
      hardware,
      software,
      network,
      browser,
      behavior,
    };
  }

  private async collectHardwareFingerprint(): Promise<HardwareFingerprint> {
    // In production, this would collect actual hardware information
    return {
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      platform: 'Win32',
      hardwareConcurrency: 8,
      deviceMemory: 8,
      screenResolution: '1920x1080',
      colorDepth: 24,
      pixelRatio: 1,
      timezone: 'America/New_York',
      language: 'en-US',
      languages: ['en-US', 'en'],
      canvas: this.generateCanvasFingerprint(),
      webgl: this.generateWebGLFingerprint(),
      audio: this.generateAudioFingerprint(),
    };
  }

  private async collectSoftwareFingerprint(): Promise<SoftwareFingerprint> {
    // In production, this would collect actual software information
    return {
      os: 'Windows',
      osVersion: '10.0',
      browser: 'Chrome',
      browserVersion: '91.0.4472.124',
      plugins: ['PDF Viewer', 'Chrome PDF Viewer'],
      fonts: ['Arial', 'Times New Roman', 'Courier New'],
      cookiesEnabled: true,
      localStorage: true,
      sessionStorage: true,
      indexedDB: true,
      webSQL: false,
    };
  }

  private async collectNetworkFingerprint(): Promise<NetworkFingerprint> {
    // In production, this would collect actual network information
    return {
      ip: '192.168.1.100',
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      connection: {
        effectiveType: '4g',
        downlink: 10,
        rtt: 50,
      },
      dns: ['8.8.8.8', '8.8.4.4'],
      headers: {
        'accept-language': 'en-US,en;q=0.9',
        'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
    };
  }

  private async collectBrowserFingerprint(): Promise<BrowserFingerprint> {
    // In production, this would collect actual browser information
    return {
      canvas: this.generateCanvasFingerprint(),
      webgl: this.generateWebGLFingerprint(),
      audio: this.generateAudioFingerprint(),
      fonts: ['Arial', 'Times New Roman', 'Courier New'],
      plugins: ['PDF Viewer', 'Chrome PDF Viewer'],
      screen: {
        width: 1920,
        height: 1080,
        colorDepth: 24,
        pixelRatio: 1,
      },
      timezone: 'America/New_York',
      language: 'en-US',
      languages: ['en-US', 'en'],
      cookiesEnabled: true,
      localStorage: true,
      sessionStorage: true,
    };
  }

  private async collectBehaviorFingerprint(): Promise<BehaviorFingerprint> {
    // In production, this would collect actual user behavior patterns
    return {
      typingPattern: {
        speed: 200, // words per minute
        rhythm: [100, 150, 120, 180, 140], // keystroke intervals
        errors: 2, // typos per 100 keystrokes
      },
      mousePattern: {
        speed: 500, // pixels per second
        acceleration: 0.8,
        deviation: 15, // pixels from straight line
      },
      scrollPattern: {
        speed: 300, // pixels per second
        smoothness: 0.9,
        direction: 'vertical',
      },
      touchPattern: {
        pressure: 0.7,
        size: 12, // mm
        duration: 150, // milliseconds
      },
    };
  }

  private generateCanvasFingerprint(): string {
    // Generate canvas fingerprint
    const canvas = 'canvas_fingerprint_' + randomBytes(16).toString('hex');
    return createHash('sha256').update(canvas).digest('hex');
  }

  private generateWebGLFingerprint(): string {
    // Generate WebGL fingerprint
    const webgl = 'webgl_fingerprint_' + randomBytes(16).toString('hex');
    return createHash('sha256').update(webgl).digest('hex');
  }

  private generateAudioFingerprint(): string {
    // Generate audio fingerprint
    const audio = 'audio_fingerprint_' + randomBytes(16).toString('hex');
    return createHash('sha256').update(audio).digest('hex');
  }

  private generateFingerprintHash(components: FingerprintComponents): string {
    const combined = JSON.stringify(components);
    return createHash('sha256').update(combined).digest('hex');
  }

  private generateDeviceId(components: FingerprintComponents): string {
    const hardware = components.hardware;
    const software = components.software;
    
    const combined = `${hardware.platform}-${hardware.hardwareConcurrency}-${software.os}-${software.browser}`;
    return createHash('sha256').update(combined).digest('hex').substring(0, 16);
  }

  private calculateConfidence(components: FingerprintComponents): number {
    let confidence = 0;
    let factors = 0;

    // Hardware factors
    if (components.hardware.userAgent) {
      confidence += 0.2;
      factors++;
    }
    if (components.hardware.screenResolution) {
      confidence += 0.15;
      factors++;
    }
    if (components.hardware.canvas) {
      confidence += 0.15;
      factors++;
    }

    // Software factors
    if (components.software.os && components.software.browser) {
      confidence += 0.2;
      factors++;
    }
    if (components.software.fonts.length > 0) {
      confidence += 0.1;
      factors++;
    }

    // Network factors
    if (components.network.ip) {
      confidence += 0.1;
      factors++;
    }

    // Behavior factors
    if (components.behavior.typingPattern.speed > 0) {
      confidence += 0.1;
      factors++;
    }

    return factors > 0 ? confidence / factors : 0;
  }

  private calculateRiskScore(components: FingerprintComponents): number {
    let riskScore = 0;

    // Check for suspicious patterns
    if (components.hardware.userAgent.includes('bot')) {
      riskScore += 0.3;
    }
    if (components.hardware.hardwareConcurrency > 32) {
      riskScore += 0.1;
    }
    if (components.behavior.typingPattern.speed > 1000) {
      riskScore += 0.2;
    }
    if (components.behavior.mousePattern.speed > 2000) {
      riskScore += 0.1;
    }
    if (components.network.ip.startsWith('10.') || components.network.ip.startsWith('192.168.')) {
      riskScore += 0.1;
    }

    return Math.min(1, riskScore);
  }

  private async limitUserFingerprints(userId: string): Promise<void> {
    const userFingerprints = Array.from(this.fingerprints.values())
      .filter(fp => fp.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

    if (userFingerprints.length > this.maxFingerprintsPerUser) {
      // Remove oldest fingerprints
      const toRemove = userFingerprints.slice(this.maxFingerprintsPerUser);
      toRemove.forEach(fp => {
        this.fingerprints.delete(fp.id);
      });
    }
  }

  public async verifyFingerprint(userId: string, fingerprintId: string): Promise<boolean> {
    try {
      const fingerprint = this.fingerprints.get(fingerprintId);
      if (!fingerprint || fingerprint.userId !== userId) {
        return false;
      }

      // Check if fingerprint is still valid
      const now = new Date();
      const age = now.getTime() - fingerprint.lastSeen.getTime();
      const maxAge = 30 * 24 * 60 * 60 * 1000; // 30 days

      if (age > maxAge) {
        fingerprint.isActive = false;
        return false;
      }

      // Update last seen
      fingerprint.lastSeen = now;
      this.fingerprints.set(fingerprintId, fingerprint);

      return true;
    } catch (error) {
      console.error('Failed to verify fingerprint:', error);
      return false;
    }
  }

  public async compareFingerprints(fp1Id: string, fp2Id: string): Promise<number> {
    const fp1 = this.fingerprints.get(fp1Id);
    const fp2 = this.fingerprints.get(fp2Id);

    if (!fp1 || !fp2) {
      return 0;
    }

    // Compare fingerprint hashes
    const hash1 = fp1.fingerprint;
    const hash2 = fp2.fingerprint;

    let matches = 0;
    for (let i = 0; i < Math.min(hash1.length, hash2.length); i++) {
      if (hash1[i] === hash2[i]) {
        matches++;
      }
    }

    return matches / Math.max(hash1.length, hash2.length);
  }

  public async detectAnomalies(userId: string, currentFp: DeviceFingerprint): Promise<string[]> {
    const userFingerprints = Array.from(this.fingerprints.values())
      .filter(fp => fp.userId === userId && fp.id !== currentFp.id);

    const anomalies: string[] = [];

    for (const existingFp of userFingerprints) {
      const similarity = await this.compareFingerprints(existingFp.id, currentFp.id);
      
      if (similarity < 0.8) {
        anomalies.push('Low fingerprint similarity');
      }

      if (Math.abs(existingFp.confidence - currentFp.confidence) > 0.3) {
        anomalies.push('Significant confidence change');
      }

      if (Math.abs(existingFp.riskScore - currentFp.riskScore) > 0.4) {
        anomalies.push('Significant risk score change');
      }
    }

    return anomalies;
  }

  public getUserFingerprints(userId: string): DeviceFingerprint[] {
    return Array.from(this.fingerprints.values())
      .filter(fp => fp.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  public getHighRiskFingerprints(): DeviceFingerprint[] {
    return Array.from(this.fingerprints.values())
      .filter(fp => fp.riskScore > this.riskThreshold)
      .sort((a, b) => b.riskScore - a.riskScore);
  }

  public async deleteFingerprint(fingerprintId: string): Promise<boolean> {
    const deleted = this.fingerprints.delete(fingerprintId);
    if (deleted) {
      console.log(`Fingerprint deleted: ${fingerprintId}`);
    }
    return deleted;
  }

  public async cleanup(): Promise<void> {
    const now = new Date();
    const maxAge = 90 * 24 * 60 * 60 * 1000; // 90 days

    for (const [id, fingerprint] of this.fingerprints) {
      const age = now.getTime() - fingerprint.lastSeen.getTime();
      if (age > maxAge) {
        this.fingerprints.delete(id);
      }
    }

    console.log('Device fingerprinting cleanup completed');
  }
}
