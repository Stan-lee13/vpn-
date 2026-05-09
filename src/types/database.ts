export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          email: string;
          username: string;
          password_hash: string;
          salt: string;
          subscription_tier: 'free' | 'premium' | 'enterprise';
          is_active: boolean;
          is_verified: boolean;
          two_factor_enabled: boolean;
          two_factor_secret: string | null;
          recovery_codes: string[] | null;
          created_at: string;
          updated_at: string;
          last_active_at: string;
          last_login_at: string | null;
          failed_login_attempts: number;
          locked_until: string | null;
          security_settings: Record<string, any>;
          preferences: Record<string, any>;
          metadata: Record<string, any>;
        };
        Insert: Omit<Database['public']['Tables']['users']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['users']['Insert']>;
      };
      biometric_templates: {
        Row: {
          id: string;
          user_id: string;
          type: 'fingerprint' | 'face' | 'voice' | 'iris';
          template_hash: string;
          encrypted_data: string;
          encryption_key_id: string | null;
          device_id: string | null;
          is_active: boolean;
          created_at: string;
          last_used_at: string | null;
          expires_at: string | null;
          metadata: Record<string, any>;
        };
        Insert: Omit<Database['public']['Tables']['biometric_templates']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['biometric_templates']['Insert']>;
      };
      vpn_nodes: {
        Row: {
          id: string;
          name: string;
          country: string;
          country_code: string;
          city: string;
          latitude: number;
          longitude: number;
          ipv4_address: string;
          ipv6_address: string | null;
          protocols: Record<string, any>[];
          load_percentage: number;
          bandwidth_upload: number;
          bandwidth_download: number;
          latency_ms: number;
          uptime_percentage: number;
          is_online: boolean;
          is_quantum_ready: boolean;
          is_mixnet_capable: boolean;
          encryption_standards: Record<string, any>[];
          reputation_score: number;
          total_reviews: number;
          created_at: string;
          updated_at: string;
          last_health_check: string;
          metadata: Record<string, any>;
        };
        Insert: Omit<Database['public']['Tables']['vpn_nodes']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['vpn_nodes']['Insert']>;
      };
      vpn_sessions: {
        Row: {
          id: string;
          user_id: string;
          node_id: string;
          protocol_type: 'wireguard' | 'openvpn' | 'tls-tunneled' | 'shadowsocks' | 'stealth-tcp';
          start_time: string;
          end_time: string | null;
          duration_seconds: number;
          bytes_uploaded: number;
          bytes_downloaded: number;
          local_ip_address: string | null;
          remote_ip_address: string | null;
          public_ip_address: string | null;
          encryption_details: Record<string, any>;
          is_active: boolean;
          disconnection_reason: string | null;
          created_at: string;
          updated_at: string;
          metadata: Record<string, any>;
        };
        Insert: Omit<Database['public']['Tables']['vpn_sessions']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['vpn_sessions']['Insert']>;
      };
      security_events: {
        Row: {
          id: string;
          session_id: string | null;
          user_id: string | null;
          node_id: string | null;
          event_type: 'threat_detected' | 'connection_drop' | 'protocol_switch' | 'panic_mode' | 'kill_switch';
          severity: 'low' | 'medium' | 'high' | 'critical';
          title: string;
          description: string;
          is_resolved: boolean;
          mitigation_action: string | null;
          resolution_notes: string | null;
          created_at: string;
          resolved_at: string | null;
          metadata: Record<string, any>;
        };
        Insert: Omit<Database['public']['Tables']['security_events']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['security_events']['Insert']>;
      };
      ai_telemetry: {
        Row: {
          id: string;
          node_id: string | null;
          user_id: string | null;
          session_id: string | null;
          metrics: Record<string, any>;
          is_anonymized: boolean;
          is_processed: boolean;
          collection_timestamp: string;
          created_at: string;
          metadata: Record<string, any>;
        };
        Insert: Omit<Database['public']['Tables']['ai_telemetry']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['ai_telemetry']['Insert']>;
      };
      node_health: {
        Row: {
          id: string;
          node_id: string;
          cpu_usage: number;
          memory_usage: number;
          disk_usage: number;
          network_in: number;
          network_out: number;
          active_connections: number;
          response_time_ms: number;
          error_rate: number;
          is_healthy: boolean;
          check_timestamp: string;
          created_at: string;
          metadata: Record<string, any>;
        };
        Insert: Omit<Database['public']['Tables']['node_health']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['node_health']['Insert']>;
      };
      threat_predictions: {
        Row: {
          id: string;
          user_id: string | null;
          node_id: string | null;
          threat_type: string;
          probability: number;
          confidence: number;
          impact_level: 'low' | 'medium' | 'high' | 'critical';
          timeframe_minutes: number;
          description: string;
          recommendations: Record<string, any>[];
          is_resolved: boolean;
          created_at: string;
          resolved_at: string | null;
          metadata: Record<string, any>;
        };
        Insert: Omit<Database['public']['Tables']['threat_predictions']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['threat_predictions']['Insert']>;
      };
      token_transactions: {
        Row: {
          id: string;
          user_id: string | null;
          from_address: string;
          to_address: string;
          amount: string;
          transaction_type: 'reward' | 'penalty' | 'stake' | 'unstake' | 'transfer';
          blockchain_network: 'ethereum' | 'polygon' | 'bsc';
          block_number: number | null;
          transaction_hash: string;
          gas_used: number | null;
          gas_price: string;
          status: 'pending' | 'confirmed' | 'failed';
          created_at: string;
          confirmed_at: string | null;
          metadata: Record<string, any>;
        };
        Insert: Omit<Database['public']['Tables']['token_transactions']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['token_transactions']['Insert']>;
      };
      quantum_key_exchanges: {
        Row: {
          id: string;
          session_id: string | null;
          user_id: string | null;
          algorithm: 'kyber' | 'dilithium' | 'sphincs+';
          public_key: string;
          encrypted_private_key: string;
          shared_secret_hash: string | null;
          key_size: number;
          security_level: number;
          is_active: boolean;
          created_at: string;
          expires_at: string;
          metadata: Record<string, any>;
        };
        Insert: Omit<Database['public']['Tables']['quantum_key_exchanges']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['quantum_key_exchanges']['Insert']>;
      };
      mixnet_circuits: {
        Row: {
          id: string;
          session_id: string | null;
          user_id: string | null;
          circuit_nodes: Record<string, any>[];
          path: string[];
          encryption_layers: number;
          create_time: string;
          expire_time: string;
          is_active: boolean;
          performance_metrics: Record<string, any>;
          created_at: string;
          metadata: Record<string, any>;
        };
        Insert: Omit<Database['public']['Tables']['mixnet_circuits']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['mixnet_circuits']['Insert']>;
      };
      persona_profiles: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          device_fingerprint: Record<string, any>;
          location_data: Record<string, any>;
          behavior_profile: Record<string, any>;
          browser_profile: Record<string, any>;
          network_profile: Record<string, any>;
          is_active: boolean;
          created_at: string;
          last_used_at: string;
          metadata: Record<string, any>;
        };
        Insert: Omit<Database['public']['Tables']['persona_profiles']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['persona_profiles']['Insert']>;
      };
      split_tunnel_rules: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          rule_type: string;
          targets: Record<string, any>[];
          applications: Record<string, any>[];
          domains: Record<string, any>[];
          ip_ranges: Record<string, any>[];
          is_active: boolean;
          priority: number;
          created_at: string;
          updated_at: string;
          metadata: Record<string, any>;
        };
        Insert: Omit<Database['public']['Tables']['split_tunnel_rules']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['split_tunnel_rules']['Insert']>;
      };
      zero_knowledge_proofs: {
        Row: {
          id: string;
          user_id: string;
          challenge_id: string;
          proof: string;
          public_inputs: Record<string, any>[];
          verification_key: string | null;
          is_verified: boolean;
          created_at: string;
          expires_at: string;
          metadata: Record<string, any>;
        };
        Insert: Omit<Database['public']['Tables']['zero_knowledge_proofs']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['zero_knowledge_proofs']['Insert']>;
      };
      homomorphic_computations: {
        Row: {
          id: string;
          user_id: string | null;
          computation_type: string;
          encrypted_inputs: Record<string, any>[];
          parameters: Record<string, any>;
          encrypted_result: string | null;
          computation_time_ms: number | null;
          is_verified: boolean;
          created_at: string;
          metadata: Record<string, any>;
        };
        Insert: Omit<Database['public']['Tables']['homomorphic_computations']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['homomorphic_computations']['Insert']>;
      };
      mirror_worlds: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          location_data: Record<string, any>;
          cultural_profile: Record<string, any>;
          language_profile: Record<string, any>;
          credibility_score: number;
          is_active: boolean;
          created_at: string;
          last_activated_at: string;
          metadata: Record<string, any>;
        };
        Insert: Omit<Database['public']['Tables']['mirror_worlds']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['mirror_worlds']['Insert']>;
      };
      node_reputation: {
        Row: {
          id: string;
          node_id: string;
          performance_score: number;
          reliability_score: number;
          security_score: number;
          community_score: number;
          overall_score: number;
          total_reviews: number;
          average_rating: number;
          penalties: number;
          rewards: number;
          last_updated: string;
          metadata: Record<string, any>;
        };
        Insert: Omit<Database['public']['Tables']['node_reputation']['Row'], 'id' | 'last_updated'>;
        Update: Partial<Database['public']['Tables']['node_reputation']['Insert']>;
      };
      performance_metrics: {
        Row: {
          id: string;
          session_id: string | null;
          node_id: string | null;
          user_id: string | null;
          metric_type: string;
          metric_value: number;
          unit: string | null;
          timestamp: string;
          created_at: string;
          metadata: Record<string, any>;
        };
        Insert: Omit<Database['public']['Tables']['performance_metrics']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['performance_metrics']['Insert']>;
      };
    };
    Views: {
      user_session_summary: {
        Row: {
          user_id: string;
          username: string;
          total_sessions: number;
          total_duration: number;
          total_bytes: number;
          last_session: string | null;
          avg_session_duration: number | null;
        };
      };
      node_performance_summary: {
        Row: {
          node_id: string;
          name: string;
          country: string;
          load_percentage: number;
          latency_ms: number;
          reputation_score: number | null;
          active_sessions: number;
          avg_session_duration: number | null;
          is_healthy: boolean;
          cpu_usage: number;
          memory_usage: number;
        };
      };
      security_summary: {
        Row: {
          user_id: string;
          username: string;
          total_events: number;
          critical_events: number;
          high_events: number;
          unresolved_events: number;
          last_event: string | null;
        };
      };
    };
    Functions: {
      cleanup_expired_quantum_keys: {
        Args: Record<PropertyKey, never>;
        Returns: void;
      };
      cleanup_expired_zk_proofs: {
        Args: Record<PropertyKey, never>;
        Returns: void;
      };
      cleanup_inactive_mixnet_circuits: {
        Args: Record<PropertyKey, never>;
        Returns: void;
      };
    };
    Enums: {
      subscription_tier: 'free' | 'premium' | 'enterprise';
      vpn_protocol_type: 'wireguard' | 'openvpn' | 'tls-tunneled' | 'shadowsocks' | 'stealth-tcp';
      biometric_type: 'fingerprint' | 'face' | 'voice' | 'iris';
      security_event_type: 'threat_detected' | 'connection_drop' | 'protocol_switch' | 'panic_mode' | 'kill_switch';
      threat_severity: 'low' | 'medium' | 'high' | 'critical';
      transaction_type: 'reward' | 'penalty' | 'stake' | 'unstake' | 'transfer';
      transaction_status: 'pending' | 'confirmed' | 'failed';
      quantum_algorithm: 'kyber' | 'dilithium' | 'sphincs+';
      blockchain_network: 'ethereum' | 'polygon' | 'bsc';
    };
  };
};
