-- Create database extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "btree_gist";

-- Create custom types
CREATE TYPE protocol_type AS ENUM (
    'wireguard',
    'openvpn', 
    'tls-tunneled',
    'shadowsocks',
    'stealth-tcp'
);

CREATE TYPE encryption_standard AS ENUM (
    'aes-256-gcm',
    'chacha20-poly1305',
    'aes-128-gcm'
);

CREATE TYPE quantum_algorithm AS ENUM (
    'kyber512',
    'kyber768', 
    'kyber1024',
    'ntru',
    'dilithium2',
    'dilithium3',
    'dilithium5'
);

CREATE TYPE session_status AS ENUM (
    'connecting',
    'connected',
    'disconnecting',
    'disconnected',
    'error'
);

CREATE TYPE security_event_type AS ENUM (
    'connection_drop',
    'protocol_detection',
    'dns_leak',
    'ip_leak',
    'malware',
    'phishing',
    'man_in_middle',
    'kill_switch',
    'panic_mode'
);

CREATE TYPE threat_level AS ENUM (
    'low',
    'medium', 
    'high',
    'critical'
);

CREATE TYPE transaction_type AS ENUM (
    'reward',
    'penalty',
    'stake',
    'unstake',
    'governance'
);

-- Users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    username VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    salt VARCHAR(255) NOT NULL,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    phone VARCHAR(20),
    is_verified BOOLEAN DEFAULT FALSE,
    is_premium BOOLEAN DEFAULT FALSE,
    subscription_plan VARCHAR(50) DEFAULT 'free',
    subscription_expires_at TIMESTAMP,
    two_factor_enabled BOOLEAN DEFAULT FALSE,
    two_factor_secret VARCHAR(255),
    biometric_enabled BOOLEAN DEFAULT FALSE,
    biometric_data JSONB,
    preferences JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login_at TIMESTAMP,
    last_login_ip INET,
    login_count INTEGER DEFAULT 0
);

-- VPN Nodes table
CREATE TABLE vpn_nodes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    country VARCHAR(100) NOT NULL,
    country_code VARCHAR(2) NOT NULL,
    region VARCHAR(100),
    city VARCHAR(100) NOT NULL,
    latitude DECIMAL(10, 8) NOT NULL,
    longitude DECIMAL(11, 8) NOT NULL,
    ipv4_address INET NOT NULL,
    ipv6_address INET,
    protocols protocol_type[] NOT NULL,
    encryption_standards encryption_standard[] NOT NULL,
    is_quantum_ready BOOLEAN DEFAULT FALSE,
    is_mixnet_capable BOOLEAN DEFAULT FALSE,
    is_online BOOLEAN DEFAULT FALSE,
    load_percentage DECIMAL(5, 2) DEFAULT 0,
    bandwidth_upload BIGINT DEFAULT 1000000000,
    bandwidth_download BIGINT DEFAULT 1000000000,
    latency_ms INTEGER DEFAULT 0,
    uptime_percentage DECIMAL(5, 2) DEFAULT 100,
    reputation_score DECIMAL(3, 2) DEFAULT 5.0,
    total_reviews INTEGER DEFAULT 0,
    average_rating DECIMAL(3, 2) DEFAULT 5.0,
    penalties INTEGER DEFAULT 0,
    rewards INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_health_check TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- VPN Sessions table
CREATE TABLE vpn_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    node_id UUID NOT NULL REFERENCES vpn_nodes(id) ON DELETE CASCADE,
    protocol_type protocol_type NOT NULL,
    status session_status DEFAULT 'connecting',
    start_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    end_time TIMESTAMP,
    duration_seconds INTEGER DEFAULT 0,
    bytes_uploaded BIGINT DEFAULT 0,
    bytes_downloaded BIGINT DEFAULT 0,
    encryption_details JSONB,
    is_active BOOLEAN DEFAULT TRUE,
    disconnection_reason TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Security Events table
CREATE TABLE security_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    session_id UUID REFERENCES vpn_sessions(id) ON DELETE SET NULL,
    event_type security_event_type NOT NULL,
    severity threat_level NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    is_resolved BOOLEAN DEFAULT FALSE,
    resolved_at TIMESTAMP,
    resolution_notes TEXT,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Node Health table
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
    is_healthy BOOLEAN DEFAULT TRUE,
    check_timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- AI Telemetry table
CREATE TABLE ai_telemetry (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    node_id UUID REFERENCES vpn_nodes(id) ON DELETE SET NULL,
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    session_id UUID REFERENCES vpn_sessions(id) ON DELETE SET NULL,
    metrics JSONB NOT NULL,
    predictions JSONB,
    model_version VARCHAR(50),
    processed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Threat Predictions table
CREATE TABLE threat_predictions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    session_id UUID REFERENCES vpn_sessions(id) ON DELETE SET NULL,
    threat_type VARCHAR(100) NOT NULL,
    probability DECIMAL(5, 4) NOT NULL,
    impact_level threat_level NOT NULL,
    confidence DECIMAL(5, 4) NOT NULL,
    prediction_data JSONB NOT NULL,
    is_resolved BOOLEAN DEFAULT FALSE,
    resolved_at TIMESTAMP,
    mitigation_actions TEXT[],
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Mixnet Circuits table
CREATE TABLE mixnet_circuits (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    session_id UUID REFERENCES vpn_sessions(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    circuit_nodes JSONB NOT NULL,
    path TEXT[] NOT NULL,
    encryption_layers INTEGER NOT NULL,
    create_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expire_time TIMESTAMP NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    performance_metrics JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Token Transactions table
CREATE TABLE token_transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    from_address VARCHAR(42) NOT NULL,
    to_address VARCHAR(42) NOT NULL,
    amount DECIMAL(30, 18) NOT NULL,
    transaction_type transaction_type NOT NULL,
    blockchain_network VARCHAR(50) NOT NULL,
    block_number BIGINT,
    transaction_hash VARCHAR(66) UNIQUE,
    gas_used BIGINT,
    gas_price VARCHAR(20),
    status VARCHAR(20) DEFAULT 'pending',
    confirmed_at TIMESTAMP,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Quantum Key Exchanges table
CREATE TABLE quantum_key_exchanges (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    session_id UUID REFERENCES vpn_sessions(id) ON DELETE CASCADE,
    algorithm quantum_algorithm NOT NULL,
    key_size INTEGER NOT NULL,
    public_key TEXT NOT NULL,
    private_key_encrypted TEXT NOT NULL,
    shared_secret_encrypted TEXT NOT NULL,
    exchange_status VARCHAR(20) DEFAULT 'initiated',
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Zero Knowledge Proofs table
CREATE TABLE zero_knowledge_proofs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    proof_type VARCHAR(100) NOT NULL,
    circuit_identifier VARCHAR(255) NOT NULL,
    public_inputs JSONB NOT NULL,
    proof_data JSONB NOT NULL,
    verification_key VARCHAR(255),
    is_verified BOOLEAN DEFAULT FALSE,
    verified_at TIMESTAMP,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Homomorphic Computations table
CREATE TABLE homomorphic_computations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    computation_type VARCHAR(100) NOT NULL,
    encrypted_data JSONB NOT NULL,
    computation_result JSONB,
    algorithm_parameters JSONB,
    computation_status VARCHAR(20) DEFAULT 'pending',
    processing_time_ms INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP
);

-- Mirror Worlds table
CREATE TABLE mirror_worlds (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    persona_name VARCHAR(255) NOT NULL,
    target_location JSONB NOT NULL,
    digital_persona JSONB NOT NULL,
    behavior_patterns JSONB,
    is_active BOOLEAN DEFAULT TRUE,
    last_activity TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Persona Profiles table
CREATE TABLE persona_profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    device_fingerprint JSONB NOT NULL,
    location_data JSONB NOT NULL,
    behavior_profile JSONB NOT NULL,
    browser_profile JSONB NOT NULL,
    network_profile JSONB NOT NULL,
    is_active BOOLEAN DEFAULT FALSE,
    last_used_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Split Tunnel Rules table
CREATE TABLE split_tunnel_rules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    rule_type VARCHAR(20) NOT NULL,
    targets TEXT[] NOT NULL,
    applications TEXT[] DEFAULT '{}',
    domains TEXT[] DEFAULT '{}',
    ip_ranges TEXT[] DEFAULT '{}',
    is_active BOOLEAN DEFAULT TRUE,
    priority INTEGER DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Node Reputation table
CREATE TABLE node_reputation (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    node_id UUID NOT NULL REFERENCES vpn_nodes(id) ON DELETE CASCADE,
    performance_score DECIMAL(3, 2) DEFAULT 5.0,
    reliability_score DECIMAL(3, 2) DEFAULT 5.0,
    security_score DECIMAL(3, 2) DEFAULT 5.0,
    community_score DECIMAL(3, 2) DEFAULT 5.0,
    overall_score DECIMAL(3, 2) DEFAULT 5.0,
    total_reviews INTEGER DEFAULT 0,
    average_rating DECIMAL(3, 2) DEFAULT 5.0,
    penalties INTEGER DEFAULT 0,
    rewards INTEGER DEFAULT 0,
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Performance Metrics table
CREATE TABLE performance_metrics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    node_id UUID REFERENCES vpn_nodes(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    session_id UUID REFERENCES vpn_sessions(id) ON DELETE CASCADE,
    latency_ms INTEGER,
    throughput_mbps DECIMAL(10, 2),
    packet_loss_rate DECIMAL(5, 4),
    jitter_ms INTEGER,
    connection_time_ms INTEGER,
    encryption_overhead_ms INTEGER,
    recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_vpn_nodes_country ON vpn_nodes(country);
CREATE INDEX idx_vpn_nodes_online ON vpn_nodes(is_online);
CREATE INDEX idx_vpn_sessions_user_id ON vpn_sessions(user_id);
CREATE INDEX idx_vpn_sessions_active ON vpn_sessions(is_active);
CREATE INDEX idx_security_events_user_id ON security_events(user_id);
CREATE INDEX idx_security_events_resolved ON security_events(is_resolved);
CREATE INDEX idx_node_health_node_id ON node_health(node_id);
CREATE INDEX idx_node_health_healthy ON node_health(is_healthy);
CREATE INDEX idx_ai_telemetry_user_id ON ai_telemetry(user_id);
CREATE INDEX idx_ai_telemetry_node_id ON ai_telemetry(node_id);
CREATE INDEX idx_threat_predictions_user_id ON threat_predictions(user_id);
CREATE INDEX idx_threat_predictions_resolved ON threat_predictions(is_resolved);
CREATE INDEX idx_mixnet_circuits_user_id ON mixnet_circuits(user_id);
CREATE INDEX idx_mixnet_circuits_active ON mixnet_circuits(is_active);
CREATE INDEX idx_token_transactions_user_from ON token_transactions(from_address);
CREATE INDEX idx_token_transactions_user_to ON token_transactions(to_address);
CREATE INDEX idx_token_transactions_status ON token_transactions(status);
CREATE INDEX idx_quantum_key_exchanges_user_id ON quantum_key_exchanges(user_id);
CREATE INDEX idx_zero_knowledge_proofs_user_id ON zero_knowledge_proofs(user_id);
CREATE INDEX idx_homomorphic_computations_user_id ON homomorphic_computations(user_id);
CREATE INDEX idx_mirror_worlds_user_id ON mirror_worlds(user_id);
CREATE INDEX idx_persona_profiles_user_id ON persona_profiles(user_id);
CREATE INDEX idx_persona_profiles_active ON persona_profiles(is_active);
CREATE INDEX idx_split_tunnel_rules_user_id ON split_tunnel_rules(user_id);
CREATE INDEX idx_node_reputation_node_id ON node_reputation(node_id);
CREATE INDEX idx_performance_metrics_session_id ON performance_metrics(session_id);

-- Create triggers for updated_at timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_vpn_nodes_updated_at BEFORE UPDATE ON vpn_nodes
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_vpn_sessions_updated_at BEFORE UPDATE ON vpn_sessions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_security_events_updated_at BEFORE UPDATE ON security_events
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_threat_predictions_updated_at BEFORE UPDATE ON threat_predictions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_mixnet_circuits_updated_at BEFORE UPDATE ON mixnet_circuits
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_token_transactions_updated_at BEFORE UPDATE ON token_transactions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_quantum_key_exchanges_updated_at BEFORE UPDATE ON quantum_key_exchanges
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_persona_profiles_updated_at BEFORE UPDATE ON persona_profiles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_split_tunnel_rules_updated_at BEFORE UPDATE ON split_tunnel_rules
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Create views for common queries
CREATE VIEW active_sessions AS
SELECT 
    s.*,
    u.username,
    u.email,
    n.name as node_name,
    n.country as node_country,
    n.city as node_city
FROM vpn_sessions s
JOIN users u ON s.user_id = u.id
JOIN vpn_nodes n ON s.node_id = n.id
WHERE s.is_active = TRUE;

CREATE VIEW node_statistics AS
SELECT 
    n.*,
    r.overall_score as reputation_score,
    h.cpu_usage,
    h.memory_usage,
    h.response_time_ms,
    h.is_healthy as health_status
FROM vpn_nodes n
LEFT JOIN node_reputation r ON n.id = r.node_id
LEFT JOIN node_health h ON n.id = h.node_id
WHERE h.check_timestamp = (
    SELECT MAX(check_timestamp) 
    FROM node_health h2 
    WHERE h2.node_id = n.id
);

CREATE VIEW user_activity AS
SELECT 
    u.id as user_id,
    u.username,
    u.email,
    COUNT(s.id) as total_sessions,
    SUM(s.duration_seconds) as total_connection_time,
    SUM(s.bytes_uploaded + s.bytes_downloaded) as total_data_transferred,
    MAX(s.start_time) as last_session_start,
    COUNT(DISTINCT s.node_id) as unique_nodes_used
FROM users u
LEFT JOIN vpn_sessions s ON u.id = s.user_id
WHERE s.start_time >= CURRENT_DATE - INTERVAL '30 days'
GROUP BY u.id, u.username, u.email;
