import { createHash, randomBytes } from 'crypto';

export interface BiometricData {
  fingerprint?: string;
  faceId?: string;
  voicePrint?: string;
  iris?: string;
  timestamp: Date;
  confidence: number;
}

export interface BiometricTemplate {
  id: string;
  userId: string;
  type: 'fingerprint' | 'face' | 'voice' | 'iris';
  template: string;
  salt: string;
  createdAt: Date;
  lastUsed: Date;
  usageCount: number;
}

export interface BiometricResult {
  success: boolean;
  confidence: number;
  userId?: string;
  error?: string;
}

export class BiometricAuth {
  private templates: Map<string, BiometricTemplate> = new Map();
  private failedAttempts: Map<string, number> = new Map();
  private maxAttempts = 3;
  private lockoutDuration = 5 * 60 * 1000; // 5 minutes

  constructor() {
    this.loadTemplates();
  }

  private async loadTemplates(): Promise<void> {
    // Load biometric templates from secure storage
    // In production, this would load from encrypted database or secure enclave
    console.log('Loading biometric templates...');
  }

  public async enrollBiometric(
    userId: string,
    type: BiometricTemplate['type'],
    biometricData: BiometricData
  ): Promise<boolean> {
    try {
      // Check if biometric data is valid
      if (!this.validateBiometricData(biometricData)) {
        throw new Error('Invalid biometric data');
      }

      // Generate template from biometric data
      const template = await this.generateTemplate(biometricData);
      const salt = randomBytes(32).toString('hex');

      // Store encrypted template
      const biometricTemplate: BiometricTemplate = {
        id: `bio_${userId}_${type}_${Date.now()}`,
        userId,
        type,
        template: this.encryptTemplate(template, salt),
        salt,
        createdAt: new Date(),
        lastUsed: new Date(),
        usageCount: 0
      };

      this.templates.set(biometricTemplate.id, biometricTemplate);
      
      console.log(`Biometric template enrolled for user ${userId}, type: ${type}`);
      return true;
    } catch (error) {
      console.error('Failed to enroll biometric:', error);
      return false;
    }
  }

  public async authenticate(
    biometricData: BiometricData,
    userId?: string
  ): Promise<BiometricResult> {
    try {
      // Check if user is locked out
      if (this.isUserLockedOut(userId || 'anonymous')) {
        return {
          success: false,
          confidence: 0,
          error: 'User is temporarily locked out due to failed attempts'
        };
      }

      // Validate biometric data
      if (!this.validateBiometricData(biometricData)) {
        return {
          success: false,
          confidence: 0,
          error: 'Invalid biometric data'
        };
      }

      // Generate template from provided biometric data
      const providedTemplate = await this.generateTemplate(biometricData);

      // Find matching templates
      const candidates = this.findMatchingTemplates(providedTemplate, userId);

      if (candidates.length === 0) {
        this.recordFailedAttempt(userId || 'anonymous');
        return {
          success: false,
          confidence: 0,
          error: 'No matching biometric template found'
        };
      }

      // Find best match
      const bestMatch = this.findBestMatch(providedTemplate, candidates);

      if (bestMatch.confidence < 0.7) {
        this.recordFailedAttempt(userId || 'anonymous');
        return {
          success: false,
          confidence: bestMatch.confidence,
          error: 'Biometric match confidence too low'
        };
      }

      // Update template usage
      this.updateTemplateUsage(bestMatch.template.id);
      this.resetFailedAttempts(userId || 'anonymous');

      return {
        success: true,
        confidence: bestMatch.confidence,
        userId: bestMatch.template.userId
      };
    } catch (error) {
      console.error('Biometric authentication failed:', error);
      return {
        success: false,
        confidence: 0,
        error: 'Authentication process failed'
      };
    }
  }

  private validateBiometricData(data: BiometricData): boolean {
    // Validate biometric data structure and quality
    if (!data.timestamp || data.confidence < 0.5) {
      return false;
    }

    // Check if data is recent (within 5 minutes)
    const now = new Date();
    const dataAge = now.getTime() - data.timestamp.getTime();
    if (dataAge > 5 * 60 * 1000) {
      return false;
    }

    // Check if at least one biometric modality is present
    const hasBiometric = !!(data.fingerprint || data.faceId || data.voicePrint || data.iris);
    return hasBiometric;
  }

  private async generateTemplate(data: BiometricData): Promise<string> {
    // Generate biometric template using feature extraction
    const features: string[] = [];

    if (data.fingerprint) {
      features.push(this.extractFingerprintFeatures(data.fingerprint));
    }

    if (data.faceId) {
      features.push(this.extractFaceFeatures(data.faceId));
    }

    if (data.voicePrint) {
      features.push(this.extractVoiceFeatures(data.voicePrint));
    }

    if (data.iris) {
      features.push(this.extractIrisFeatures(data.iris));
    }

    // Create hash of combined features
    const combinedFeatures = features.join('|');
    return createHash('sha256').update(combinedFeatures).digest('hex');
  }

  private extractFingerprintFeatures(fingerprint: string): string {
    // Extract minutiae points and patterns from fingerprint
    // In production, this would use actual fingerprint processing algorithms
    const features = fingerprint
      .replace(/[^a-f0-9]/gi, '')
      .substring(0, 64);
    return createHash('sha256').update(features).digest('hex').substring(0, 32);
  }

  private extractFaceFeatures(faceId: string): string {
    // Extract facial landmarks and features
    // In production, this would use actual face recognition algorithms
    const features = faceId
      .replace(/[^a-f0-9]/gi, '')
      .substring(0, 64);
    return createHash('sha256').update(features).digest('hex').substring(0, 32);
  }

  private extractVoiceFeatures(voicePrint: string): string {
    // Extract vocal characteristics and patterns
    // In production, this would use actual voice recognition algorithms
    const features = voicePrint
      .replace(/[^a-f0-9]/gi, '')
      .substring(0, 64);
    return createHash('sha256').update(features).digest('hex').substring(0, 32);
  }

  private extractIrisFeatures(iris: string): string {
    // Extract iris patterns and characteristics
    // In production, this would use actual iris recognition algorithms
    const features = iris
      .replace(/[^a-f0-9]/gi, '')
      .substring(0, 64);
    return createHash('sha256').update(features).digest('hex').substring(0, 32);
  }

  private encryptTemplate(template: string, salt: string): string {
    // Encrypt template using salt
    // In production, this would use proper encryption
    const combined = template + salt;
    return createHash('sha256').update(combined).digest('hex');
  }

  private findMatchingTemplates(providedTemplate: string, userId?: string): Array<{ template: BiometricTemplate; confidence: number }> {
    const matches: Array<{ template: BiometricTemplate; confidence: number }> = [];

    for (const template of this.templates.values()) {
      if (userId && template.userId !== userId) {
        continue;
      }

      const confidence = this.calculateMatchConfidence(providedTemplate, template);
      if (confidence > 0.5) {
        matches.push({ template, confidence });
      }
    }

    return matches.sort((a, b) => b.confidence - a.confidence);
  }

  private calculateMatchConfidence(providedTemplate: string, storedTemplate: BiometricTemplate): number {
    // Calculate similarity between provided and stored templates
    const decryptedStored = this.decryptTemplate(storedTemplate.template, storedTemplate.salt);
    
    // Use Hamming distance for binary comparison
    const distance = this.hammingDistance(providedTemplate, decryptedStored);
    const maxLength = Math.max(providedTemplate.length, decryptedStored.length);
    const similarity = 1 - (distance / maxLength);
    
    return Math.max(0, Math.min(1, similarity));
  }

  private decryptTemplate(encryptedTemplate: string, salt: string): string {
    // Decrypt template using salt
    // In production, this would use proper decryption
    return createHash('sha256').update(encryptedTemplate + salt).digest('hex');
  }

  private hammingDistance(str1: string, str2: string): number {
    let distance = 0;
    const maxLength = Math.max(str1.length, str2.length);
    
    for (let i = 0; i < maxLength; i++) {
      const char1 = str1[i] || '0';
      const char2 = str2[i] || '0';
      if (char1 !== char2) {
        distance++;
      }
    }
    
    return distance;
  }

  private findBestMatch(providedTemplate: string, candidates: Array<{ template: BiometricTemplate; confidence: number }>): { template: BiometricTemplate; confidence: number } {
    return candidates.reduce((best, current) => 
      current.confidence > best.confidence ? current : best
    );
  }

  private updateTemplateUsage(templateId: string): void {
    const template = this.templates.get(templateId);
    if (template) {
      template.lastUsed = new Date();
      template.usageCount++;
      this.templates.set(templateId, template);
    }
  }

  private recordFailedAttempt(userId: string): void {
    const currentAttempts = this.failedAttempts.get(userId) || 0;
    this.failedAttempts.set(userId, currentAttempts + 1);
  }

  private resetFailedAttempts(userId: string): void {
    this.failedAttempts.delete(userId);
  }

  private isUserLockedOut(userId: string): boolean {
    const attempts = this.failedAttempts.get(userId) || 0;
    return attempts >= this.maxAttempts;
  }

  public async removeBiometricTemplate(templateId: string): Promise<boolean> {
    try {
      const deleted = this.templates.delete(templateId);
      if (deleted) {
        console.log(`Biometric template ${templateId} removed`);
      }
      return deleted;
    } catch (error) {
      console.error('Failed to remove biometric template:', error);
      return false;
    }
  }

  public getBiometricTemplates(userId: string): BiometricTemplate[] {
    return Array.from(this.templates.values()).filter(template => template.userId === userId);
  }

  public async updateBiometricTemplate(templateId: string, biometricData: BiometricData): Promise<boolean> {
    try {
      const existingTemplate = this.templates.get(templateId);
      if (!existingTemplate) {
        return false;
      }

      const newTemplate = await this.generateTemplate(biometricData);
      const encryptedTemplate = this.encryptTemplate(newTemplate, existingTemplate.salt);

      existingTemplate.template = encryptedTemplate;
      existingTemplate.lastUsed = new Date();
      this.templates.set(templateId, existingTemplate);

      console.log(`Biometric template ${templateId} updated`);
      return true;
    } catch (error) {
      console.error('Failed to update biometric template:', error);
      return false;
    }
  }
}
