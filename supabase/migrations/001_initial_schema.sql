-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "btree_gist";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- Create custom types
CREATE TYPE subscription_tier AS ENUM ('free', 'premium', 'enterprise');
CREATE TYPE vpn_protocol_type AS ENUM ('wireguard', 'openvpn', 'tls-tunneled', 'shadowsocks', 'stealth-tcp');
CREATE TYPE biometric_type AS ENUM ('fingerprint', 'face', 'voice', 'iris');
CREATE TYPE security_event_type AS ENUM ('threat_detected', 'connection_drop', 'protocol_switch', 'panic_mode', 'kill_switch');
CREATE TYPE threat_severity AS ENUM ('low', 'medium', 'high', 'critical');
CREATE TYPE transaction_type AS ENUM ('reward', 'party', 'stake', 'unstake', 'transfer');
CREATE TYPE transaction_status AS ENUM ('pending', 'confirmed', 'failed');
CREATE TYPE quantum_algorithm AS ENUM ('kyber', 'dilithium', 'sphincs+');
CREATE TYPE blockchain_network AS ENUM ('ethereum', 'polygon', 'bsc');

-- Users table with comprehensive security features
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    username VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    salt VARCHAR(255) NOT NULL,
    subscription_tier subscription_tier DEFAULT 'free',
    is_active BOOLEAN DEFAULT true,
    is_verified BOOLEAN DEFAULT false,
    two_factor_enabled BOOLEAN DEFAULT false,
    two_factor_secret VARCHAR(255),
    recovery_codes TEXT[],
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_active_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_login_at TIMESTAMP WITH TIME ZONE,
    failed_login_attempts INTEGER DEFAULT 0,
    locked_until TIMESTAMP WITH TIME ZONE,
    security_settings JSONB DEFAULT '{}',
    preferences JSONB DEFAULT '{}',
    metadata JSONB DEFAULT '{}'
);

-- Biometric templates with encryption
CREATE TABLE biometric_templates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type biometric_type NOT NULL,
    template_hash VARCHAR(255) NOT NULL,
    encrypted_data TEXT NOT NULL,
    encryption_key_id VARCHAR(255),
    device_id VARCHAR(255),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_used_at TIMESTAMP WITH TIME ZONE,
    expires_at TIMESTAMP WITH TIME ZONE,
    metadata JSONB DEFAULT '{}',
    UNIQUE(user_id, type, device_id)
);

-- VPN nodes with comprehensive monitoring
CREATE TABLE vpn_nodes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    country VARCHAR(100) NOT NULL,
    country_code VARCHAR(2) NOT NULL,
    city VARCHAR(100) NOT NULL,
    latitude DECIMAL(10, 8) NOT NULL,
    longitude DECIMAL(11, 8) NOT NULL,
    ipv4_address INET NOT NULL,
    ipv6_address INET,
    protocols JSONB NOT NULL DEFAULT '[]',
    load_percentage DECIMAL(5, 2) DEFAULT 0,
    bandwidth_upload BIGINT DEFAULT 0,
    bandwidth_download BIGINT DEFAULT 0,
    latency_ms INTEGER DEFAULT 0,
    uptime_percentage DECIMAL(5, 2) DEFAULT 100,
    is_online BOOLEAN DEFAULT false,
    is_quantum_ready BOOLEAN DEFAULT false,
    is_mixnet_capable BOOLEAN DEFAULT false,
    encryption_standards JSONB DEFAULT '[]',
    reputation_score DECIMAL(5, 2) DEFAULT 5.0,
    total_reviews INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_health_check TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    metadata JSONB DEFAULT '{}'
);

-- Node reputation system
CREATE TABLE node_reputation (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    node_id UUID NOT NULL REFERENCES vpn_nodes(id) ON DELETE CASCADE,
    performance_score DECIMAL(5, 2) DEFAULT 5.0,
    reliability_score DECIMAL(5, 2) DEFAULT 5.0,
    security_score DECIMAL(5, 2) DEFAULT 5.0,
    community_score DECIMAL(5, 2) DEFAULT 5.0,
    overall_score DECIMAL(5, 2) DEFAULT 5.0,
    total_reviews INTEGER DEFAULT 0,
    average_rating DECIMAL(3, 2) DEFAULT 5.0,
    penalties INTEGER DEFAULT 0,
    rewards INTEGER DEFAULT 0,
    last_updated TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    metadata JSONB DEFAULT '{}'
);

-- VPN sessions with detailed tracking
CREATE TABLE vpn_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    node_id UUID NOT NULL REFERENCES vpn_nodes(id) ON DELETE CASCADE,
    protocol_type vpn_protocol_type NOT NULL,
    start_time TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    end_time TIMESTAMP WITH TIME ZONE,
    duration_seconds BIGINT DEFAULT 0,
    bytes_uploaded BIGINT DEFAULT 0,
    bytes_downloaded BIGINT DEFAULT 0,
    local_ip_address INET,
    remote_ip_address INET,
    public_ip_address INET,
    encryption_details JSONB DEFAULT '{}',
    is_active BOOLEAN DEFAULT true,
    disconnection_reason TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    metadata JSONB DEFAULT '{}'
);

-- Security events and threats
CREATE TABLE security_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    session_id UUID REFERENCES vpn_sessions(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    node_id UUID REFERENCES vpn_nodes(id) ON DELETE CASCADE,
    event_type security_event_type NOT NULL,
    severity threat_severity NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    is_resolved BOOLEAN DEFAULT false,
    mitigation_action TEXT,
    resolution_notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    resolved_at TIMESTAMP WITH TIME ZONE,
    metadata JSONB DEFAULT '{}'
);

-- AI telemetry collection
CREATE TABLE ai_telemetry (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    node_id UUID REFERENCES vpn_nodes(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    session_id UUID REFERENCES vpn_sessions(id) ON DELETE CASCADE,
    metrics JSONB NOT NULL DEFAULT '{}',
    is_anonymized BOOLEAN DEFAULT true,
    is_processed BOOLEAN DEFAULT false,
    collection_timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    metadata JSONB DEFAULT '{}'
);

-- Persona profiles for device fingerprinting
CREATE TABLE persona_profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    device_fingerprint JSONB NOT NULL DEFAULT '{}',
    location_data JSONB NOT NULL DEFAULT '{}',
    behavior_profile JSONB DEFAULT '{}',
    browser_profile JSONB DEFAULT '{}',
    network_profile JSONB DEFAULT '{}',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_used_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    metadata JSONB DEFAULT '{}'
);

-- Split tunneling rules
CREATE TABLE split_tunnel_rules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    rule_type VARCHAR(20) NOT NULL CHECK (rule_type IN ('allow', 'block', 'bypass')),
    targets JSONB NOT NULL DEFAULT '[]',
    applications JSONB DEFAULT '[]',
    domains JSONB DEFAULT '[]',
    ip_ranges JSONB DEFAULT '[]',
    is_active BOOLEAN DEFAULT true,
    priority INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    metadata JSONB DEFAULT '{}'
);

-- Mixnet circuits for onion routing
CREATE TABLE mixnet_circuits (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    session_id UUID REFERENCES vpn_sessions(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    circuit_nodes JSONB NOT NULL DEFAULT '[]',
    path JSONB NOT NULL DEFAULT '[]',
    encryption_layers INTEGER DEFAULT 3,
    create_time TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    expire_time TIMESTAMP WITH TIME ZONE DEFAULT (NOW() + INTERVAL '10 minutes'),
    is_active BOOLEAN DEFAULT true,
    performance_metrics JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    metadata JSONB DEFAULT '{}'
);

-- Blockchain transactions and token economics
CREATE TABLE token_transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    from_address VARCHAR(255) NOT NULL,
    to_address VARCHAR(255) NOT NULL,
    amount DECIMAL(36, 18) NOT NULL,
    transaction_type transaction_type NOT NULL,
    blockchain_network blockchain_network NOT NULL,
    block_number BIGINT,
    transaction_hash VARCHAR(255),
    gas_used BIGINT,
    gas_price DECIMAL(36, 18),
    status transaction_status DEFAULT 'pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    confirmed_at TIMESTAMP WITH TIME ZONE,
    metadata JSONB DEFAULT '{}'
);

-- Quantum key exchange records
CREATE TABLE quantum_key_exchanges (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    session_id UUID REFERENCES vpn_sessions(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    algorithm quantum_algorithm NOT NULL,
    public_key TEXT NOT NULL,
    encrypted_private_key TEXT NOT NULL,
    shared_secret_hash VARCHAR(255),
    key_size INTEGER NOT NULL,
    security_level INTEGER NOT NULL,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    expires_at TIMESTAMP WITH TIME ZONE DEFAULT (NOW() + INTERVAL '1 hour'),
    metadata JSONB DEFAULT '{}'
);

-- Zero-knowledge proofs
CREATE TABLE zero_knowledge_proofs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    challenge_id UUID NOT NULL,
    proof TEXT NOT NULL,
    public_inputs JSONB DEFAULT '[]',
    verification_key VARCHAR(255),
    is_verified BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    expires_at TIMESTAMP WITH TIME ZONE DEFAULT (NOW() + INTERVAL '5 minutes'),
    metadata JSONB DEFAULT '{}'
);

-- Homomorphic computations
CREATE TABLE homomorphic_computations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    computation_type VARCHAR(50) NOT NULL,
    encrypted_inputs JSONB NOT NULL DEFAULT '[]',
    parameters JSONB DEFAULT '{}',
    encrypted_result TEXT,
    computation_time_ms INTEGER,
    is_verified BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    metadata JSONB DEFAULT '{}'
);

-- Mirror world emulation profiles
CREATE TABLE mirror_worlds (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    location_data JSONB NOT NULL DEFAULT '{}',
    cultural_profile JSONB DEFAULT '{}',
    language_profile JSONB DEFAULT '{}',
    credibility_score DECIMAL(5, 2) DEFAULT 0.0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_activated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    metadata JSONB DEFAULT '{}'
);

-- AI threat predictions
CREATE TABLE threat_predictions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    node_id UUID REFERENCES vpn_nodes(id) ON DELETE CASCADE,
    threat_type VARCHAR(50) NOT NULL,
    probability DECIMAL(5, 4) NOT NULL,
    confidence DECIMAL(5, 4) NOT NULL,
    impact_level threat_severity NOT NULL,
    timeframe_minutes INTEGER NOT NULL,
    description TEXT NOT NULL,
    recommendations JSONB DEFAULT '[]',
    is_resolved BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    resolved_at TIMESTAMP WITH TIME ZONE,
    metadata JSONB DEFAULT '{}'
);

-- Node health monitoring
CREATE TABLE node_health (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    node_id UUID NOT NULL REFERENCES vpn_nodes(id) ON DELETE CASCADE,
    cpu_usage DECIMAL(5, 2) DEFAULT 0,
    memory_usage DECIMAL(5, 2) DEFAULT 0,
    disk_usage DECIMAL(5, 2) DEFAULT 0,
    network_in BIGINT DEFAULT 0,
    network_out BIGINT DEFAULT 0,
    active_connections INTEGER DEFAULT 0,
    response_time_ms INTEGER DEFAULT 0,
    error_rate DECIMAL(5, 2) DEFAULT 0,
    is_healthy BOOLEAN DEFAULT true,
    check_timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    metadata JSONB DEFAULT '{}'
);

-- Performance metrics
CREATE TABLE performance_metrics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    session_id UUID REFERENCES vpn_sessions(id) ON DELETE CASCADE,
    node_id UUID REFERENCES vpn_nodes(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    metric_type VARCHAR(50) NOT NULL,
    metric_value DECIMAL(15, 6) NOT NULL,
    unit VARCHAR(20),
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    metadata JSONB DEFAULT '{}'
);

-- Create indexes for performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_users_active ON users(is_active);
CREATE INDEX idx_users_last_active ON users(last_active_at);

CREATE INDEX idx_biometric_templates_user_id ON biometric_templates(user_id);
CREATE INDEX idx_biometric_templates_type ON biometric_templates(type);
CREATE INDEX idx_biometric_templates_active ON biometric_templates(is_active);

CREATE INDEX idx_vpn_nodes_country ON vpn_nodes(country);
CREATE INDEX idx_vpn_nodes_online ON vpn_nodes(is_online);
CREATE INDEX idx_vpn_nodes_quantum ON vpn_nodes(is_quantum_ready);
CREATE INDEX idx_vpn_nodes_mixnet ON vpn_nodes(is_mixnet_capable);
CREATE INDEX idx_vpn_nodes_reputation ON vpn_nodes(reputation_score DESC);

CREATE INDEX idx_vpn_sessions_user_id ON vpn_sessions(user_id);
CREATE INDEX idx_vpn_sessions_node_id ON vpn_sessions(node_id);
CREATE INDEX idx_vpn_sessions_active ON vpn_sessions(is_active);
CREATE INDEX idx_vpn_sessions_start_time ON vpn_sessions(start_time);

CREATE INDEX idx_security_events_session_id ON security_events(session_id);
CREATE INDEX idx_security_events_user_id ON security_events(user_id);
CREATE INDEX idx_security_events_severity ON security_events(severity);
CREATE INDEX idx_security_events_resolved ON security_events(is_resolved);

CREATE INDEX idx_ai_telemetry_node_id ON ai_telemetry(node_id);
CREATE INDEX idx_ai_telemetry_processed ON ai_telemetry(is_processed);
CREATE INDEX idx_ai_telemetry_timestamp ON ai_telemetry(collection_timestamp);

CREATE INDEX idx_persona_profiles_user_id ON persona_profiles(user_id);
CREATE INDEX idx_persona_profiles_active ON persona_profiles(is_active);

CREATE INDEX idx_split_tunnel_rules_user_id ON split_tunnel_rules(user_id);
CREATE INDEX idx_split_tunnel_rules_active ON split_tunnel_rules(is_active);

CREATE INDEX idx_mixnet_circuits_session_id ON mixnet_circuits(session_id);
CREATE INDEX idx_mixnet_circuits_active ON mixnet_circuits(is_active);

CREATE INDEX idx_token_transactions_user_id ON token_transactions(user_id);
CREATE INDEX idx_token_transactions_status ON token_transactions(status);
CREATE INDEX idx_token_transactions_type ON token_transactions(transaction_type);

CREATE INDEX idx_quantum_key_exchanges_session_id ON quantum_key_exchanges(session_id);
CREATE INDEX idx_quantum_key_exchanges_active ON quantum_key_exchanges(is_active);

CREATE INDEX idx_zero_knowledge_proofs_user_id ON zero_knowledge_proofs(user_id);
CREATE INDEX idx_zero_knowledge_proofs_verified ON zero_knowledge_proofs(is_verified);

CREATE INDEX idx_threat_predictions_user_id ON threat_predictions(user_id);
CREATE INDEX idx_threat_predictions_resolved ON threat_predictions(is_resolved);
CREATE INDEX idx_threat_predictions_probability ON threat_predictions(probability DESC);

CREATE INDEX idx_node_health_node_id ON node_health(node_id);
CREATE INDEX idx_node_health_healthy ON node_health(is_healthy);
CREATE INDEX idx_node_health_timestamp ON node_health(check_timestamp);

CREATE INDEX idx_performance_metrics_session_id ON performance_metrics(session_id);
CREATE INDEX idx_performance_metrics_type ON performance_metrics(metric_type);
CREATE INDEX idx_performance_metrics_timestamp ON performance_metrics(timestamp);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at columns
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_vpn_nodes_updated_at BEFORE UPDATE ON vpn_nodes FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_vpn_sessions_updated_at BEFORE UPDATE ON vpn_sessions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_split_tunnel_rules_updated_at BEFORE UPDATE ON split_tunnel_rules FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_node_reputation_updated_at BEFORE UPDATE ON node_reputation FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Row Level Security (RLS) Policies
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE biometric_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE vpn_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE security_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_telemetry ENABLE ROW LEVEL SECURITY;
ALTER TABLE persona_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE split_tunnel_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE mixnet_circuits ENABLE ROW LEVEL SECURITY;
ALTER TABLE token_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE quantum_key_exchanges ENABLE ROW LEVEL SECURITY;
ALTER TABLE zero_knowledge_proofs ENABLE ROW LEVEL SECURITY;
ALTER TABLE homomorphic_computations ENABLE ROW LEVEL SECURITY;
ALTER TABLE mirror_worlds ENABLE ROW LEVEL SECURITY;
ALTER TABLE threat_predictions ENABLE ROW LEVEL SECURITY;

-- RLS Policies for Users
CREATE POLICY "Users can view own profile" ON users FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON users FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Service role full access" ON users FOR ALL USING (auth.jwt() ->> 'role' = 'service_role');

-- RLS Policies for Biometric Templates
CREATE POLICY "Users can view own biometric templates" ON biometric_templates FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own biometric templates" ON biometric_templates FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Service role full access" ON biometric_templates FOR ALL USING (auth.jwt() ->> 'role' = 'service_role');

-- RLS Policies for VPN Sessions
CREATE POLICY "Users can view own sessions" ON vpn_sessions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create own sessions" ON vpn_sessions FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Service role full access" ON vpn_sessions FOR ALL USING (auth.jwt() ->> 'role' = 'service_role');

-- Similar policies for other tables...
CREATE POLICY "Users can view own security events" ON security_events FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Service role full access" ON security_events FOR ALL USING (auth.jwt() ->> 'role' = 'service_role');

CREATE POLICY "Users can view own persona profiles" ON persona_profiles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own persona profiles" ON persona_profiles FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Service role full access" ON persona_profiles FOR ALL USING (auth.jwt() ->> 'role' = 'service_role');

CREATE POLICY "Users can view own split tunnel rules" ON split_tunnel_rules FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own split tunnel rules" ON split_tunnel_rules FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Service role full access" ON split_tunnel_rules FOR ALL USING (auth.jwt() ->> 'role' = 'service_role');

CREATE POLICY "Users can view own mixnet circuits" ON mixnet_circuits FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Service role full access" ON mixnet_circuits FOR ALL USING (auth.jwt() ->> 'role' = 'service_role');

CREATE POLICY "Users can view own token transactions" ON token_transactions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Service role full access" ON token_transactions FOR ALL USING (auth.jwt() ->> 'role' = 'service_role');

CREATE POLICY "Users can view own quantum key exchanges" ON quantum_key_exchanges FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Service role full access" ON quantum_key_exchanges FOR ALL USING (auth.jwt() ->> 'role' = 'service_role');

CREATE POLICY "Users can view own zero knowledge proofs" ON zero_knowledge_proofs FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own zero knowledge proofs" ON zero_knowledge_proofs FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Service role full access" ON zero_knowledge_proofs FOR ALL USING (auth.jwt() ->> 'role' = 'service_role');

CREATE POLICY "Users can view own homomorphic computations" ON homomorphic_computations FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Service role full access" ON homomorphic_computations FOR ALL USING (auth.jwt() ->> 'role' = 'service_role');

CREATE POLICY "Users can view own mirror worlds" ON mirror_worlds FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own mirror worlds" ON mirror_worlds FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Service role full access" ON mirror_worlds FOR ALL USING (auth.jwt() ->> 'role' = 'service_role');

CREATE POLICY "Users can view own threat predictions" ON threat_predictions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Service role full access" ON threat_predictions FOR ALL USING (auth.jwt() ->> 'role' = 'service_role');

-- Public access for VPN nodes (read-only)
CREATE POLICY "Anyone can view VPN nodes" ON vpn_nodes FOR SELECT USING (true);
CREATE POLICY "Service role full access" ON vpn_nodes FOR ALL USING (auth.jwt() ->> 'role' = 'service_role');

-- Public access for node reputation (read-only)
CREATE POLICY "Anyone can view node reputation" ON node_reputation FOR SELECT USING (true);
CREATE POLICY "Service role full access" ON node_reputation FOR ALL USING (auth.jwt() ->> 'role' = 'service_role');

-- Public access for node health (read-only)
CREATE POLICY "Anyone can view node health" ON node_health FOR SELECT USING (true);
CREATE POLICY "Service role full access" ON node_health FOR ALL USING (auth.jwt() ->> 'role' = 'service_role');

-- Create functions for data cleanup and maintenance
CREATE OR REPLACE FUNCTION cleanup_expired_quantum_keys()
RETURNS void AS $$
BEGIN
    DELETE FROM quantum_key_exchanges WHERE expires_at < NOW();
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION cleanup_expired_zk_proofs()
RETURNS void AS $$
BEGIN
    DELETE FROM zero_knowledge_proofs WHERE expires_at < NOW();
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION cleanup_inactive_mixnet_circuits()
RETURNS void AS $$
BEGIN
    DELETE FROM mixnet_circuits WHERE expire_time < NOW() OR is_active = false;
END;
$$ LANGUAGE plpgsql;

-- Create scheduled jobs (requires pg_cron extension)
-- SELECT cron.schedule('cleanup-expired-keys', '0 */6 * * *', 'SELECT cleanup_expired_quantum_keys();');
-- SELECT cron.schedule('cleanup-expired-proofs', '0 */12 * * *', 'SELECT cleanup_expired_zk_proofs();');
-- SELECT cron.schedule('cleanup-inactive-circuits', '0 */2 * * *', 'SELECT cleanup_inactive_mixnet_circuits();');

-- Create views for common queries
CREATE VIEW user_session_summary AS
SELECT 
    u.id as user_id,
    u.username,
    COUNT(vs.id) as total_sessions,
    SUM(vs.duration_seconds) as total_duration,
    SUM(vs.bytes_uploaded + vs.bytes_downloaded) as total_bytes,
    MAX(vs.start_time) as last_session,
    AVG(vs.duration_seconds) as avg_session_duration
FROM users u
LEFT JOIN vpn_sessions vs ON u.id = vs.user_id
GROUP BY u.id, u.username;

CREATE VIEW node_performance_summary AS
SELECT 
    vn.id as node_id,
    vn.name,
    vn.country,
    vn.load_percentage,
    vn.latency_ms,
    nr.overall_score as reputation_score,
    COUNT(vs.id) as active_sessions,
    AVG(vs.duration_seconds) as avg_session_duration,
    nh.is_healthy,
    nh.cpu_usage,
    nh.memory_usage
FROM vpn_nodes vn
LEFT JOIN node_reputation nr ON vn.id = nr.node_id
LEFT JOIN vpn_sessions vs ON vn.id = vs.node_id AND vs.is_active = true
LEFT JOIN node_health nh ON vn.id = nh.node_id
GROUP BY vn.id, vn.name, vn.country, vn.load_percentage, vn.latency_ms, nr.overall_score, nh.is_healthy, nh.cpu_usage, nh.memory_usage;

CREATE VIEW security_summary AS
SELECT 
    u.id as user_id,
    u.username,
    COUNT(se.id) as total_events,
    COUNT(CASE WHEN se.severity = 'critical' THEN 1 END) as critical_events,
    COUNT(CASE WHEN se.severity = 'high' THEN 1 END) as high_events,
    COUNT(CASE WHEN se.is_resolved = false THEN 1 END) as unresolved_events,
    MAX(se.created_at) as last_event
FROM users u
LEFT JOIN security_events se ON u.id = se.user_id
GROUP BY u.id, u.username;

-- Insert initial data for VPN nodes (50+ countries)
-- This would be populated with actual server data
-- For now, we'll create a sample structure

COMMIT;
