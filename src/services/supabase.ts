import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Database } from '@/types/database';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase: SupabaseClient<Database> = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
  realtime: {
    params: {
      eventsPerSecond: 10,
    },
  },
  global: {
    headers: {
      'x-application-name': 'next-gen-vpn-platform',
    },
  },
});

// Service role client for admin operations
const supabaseServiceUrl = process.env.SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

export const supabaseAdmin: SupabaseClient<Database> = createClient(
  supabaseServiceUrl,
  supabaseServiceKey,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  }
);

// Real-time subscriptions
export const subscribeToUserSessions = (userId: string, callback: (payload: any) => void) => {
  return supabase
    .channel(`user-sessions-${userId}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'vpn_sessions',
        filter: `user_id=eq.${userId}`,
      },
      callback
    )
    .subscribe();
};

export const subscribeToSecurityEvents = (userId: string, callback: (payload: any) => void) => {
  return supabase
    .channel(`security-events-${userId}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'security_events',
        filter: `user_id=eq.${userId}`,
      },
      callback
    )
    .subscribe();
};

export const subscribeToNodeHealth = (callback: (payload: any) => void) => {
  return supabase
    .channel('node-health')
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'node_health',
      },
      callback
    )
    .subscribe();
};

export const subscribeToThreatPredictions = (userId: string, callback: (payload: any) => void) => {
  return supabase
    .channel(`threat-predictions-${userId}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'threat_predictions',
        filter: `user_id=eq.${userId}`,
      },
      callback
    )
    .subscribe();
};

// Database helper functions
export const getOptimalNodes = async (userLocation?: { lat: number; lng: number }) => {
  let query = supabase
    .from('vpn_nodes')
    .select(`
      *,
      node_reputation(*),
      node_health(*)
    `)
    .eq('is_online', true)
    .order('reputation_score', { ascending: false })
    .limit(10);

  if (userLocation) {
    // Add distance calculation if location is available
    query = query.order('load_percentage', { ascending: true });
  }

  const { data, error } = await query;
  return { data, error };
};

export const createVPNSession = async (sessionData: any) => {
  const { data, error } = await supabase
    .from('vpn_sessions')
    .insert(sessionData)
    .select()
    .single();

  return { data, error };
};

export const updateVPNSession = async (sessionId: string, updates: any) => {
  const { data, error } = await supabase
    .from('vpn_sessions')
    .update(updates)
    .eq('id', sessionId)
    .select()
    .single();

  return { data, error };
};

export const createSecurityEvent = async (eventData: any) => {
  const { data, error } = await supabase
    .from('security_events')
    .insert(eventData)
    .select()
    .single();

  return { data, error };
};

export const submitAITelemetry = async (telemetryData: any) => {
  const { data, error } = await supabase
    .from('ai_telemetry')
    .insert(telemetryData)
    .select()
    .single();

  return { data, error };
};

export const getThreatPredictions = async (userId: string) => {
  const { data, error } = await supabase
    .from('threat_predictions')
    .select('*')
    .eq('user_id', userId)
    .eq('is_resolved', false)
    .order('probability', { ascending: false });

  return { data, error };
};

export const createTokenTransaction = async (transactionData: any) => {
  const { data, error } = await supabase
    .from('token_transactions')
    .insert(transactionData)
    .select()
    .single();

  return { data, error };
};

export const createQuantumKeyExchange = async (keyExchangeData: any) => {
  const { data, error } = await supabase
    .from('quantum_key_exchanges')
    .insert(keyExchangeData)
    .select()
    .single();

  return { data, error };
};

export const createMixnetCircuit = async (circuitData: any) => {
  const { data, error } = await supabase
    .from('mixnet_circuits')
    .insert(circuitData)
    .select()
    .single();

  return { data, error };
};

export const createPersonaProfile = async (profileData: any) => {
  const { data, error } = await supabase
    .from('persona_profiles')
    .insert(profileData)
    .select()
    .single();

  return { data, error };
};

export const createZeroKnowledgeProof = async (zkpData: any) => {
  const { data, error } = await supabase
    .from('zero_knowledge_proofs')
    .insert(zkpData)
    .select()
    .single();

  return { data, error };
};

export const createHomomorphicComputation = async (computationData: any) => {
  const { data, error } = await supabase
    .from('homomorphic_computations')
    .insert(computationData)
    .select()
    .single();

  return { data, error };
};

export const createMirrorWorld = async (mirrorWorldData: any) => {
  const { data, error } = await supabase
    .from('mirror_worlds')
    .insert(mirrorWorldData)
    .select()
    .single();

  return { data, error };
};

export const createSplitTunnelRule = async (ruleData: any) => {
  const { data, error } = await supabase
    .from('split_tunnel_rules')
    .insert(ruleData)
    .select()
    .single();

  return { data, error };
};

export default supabase;
