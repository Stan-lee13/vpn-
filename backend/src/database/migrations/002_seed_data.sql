-- Insert sample VPN nodes from 50+ countries
INSERT INTO vpn_nodes (name, country, country_code, region, city, latitude, longitude, ipv4_address, protocols, encryption_standards, is_quantum_ready, is_mixnet_capable, bandwidth_upload, bandwidth_download) VALUES
-- North America
('US-West-1', 'United States', 'US', 'California', 'San Francisco', 37.7749, -122.4194, '192.168.1.1', '{wireguard, openvpn}', '{aes-256-gcm, chacha20-poly1305}', true, true, 10000000000, 10000000000),
('US-East-1', 'United States', 'US', 'Virginia', 'Ashburn', 39.0438, -77.4874, '192.168.1.2', '{wireguard, openvpn, tls-tunneled}', '{aes-256-gcm}', false, true, 8000000000, 8000000000),
('Canada-Central', 'Canada', 'CA', 'Ontario', 'Toronto', 43.6532, -79.3832, '192.168.1.3', '{wireguard, shadowsocks}', '{aes-256-gcm, chacha20-poly1305}', true, false, 5000000000, 5000000000),
('Mexico-North', 'Mexico', 'MX', 'Nuevo León', 'Monterrey', 25.6866, -100.3161, '192.168.1.4', '{openvpn, tls-tunneled}', '{aes-256-gcm}', false, true, 3000000000, 3000000000),

-- Europe
('UK-London', 'United Kingdom', 'GB', 'England', 'London', 51.5074, -0.1278, '192.168.1.5', '{wireguard, openvpn, stealth-tcp}', '{aes-256-gcm, chacha20-poly1305}', true, true, 12000000000, 12000000000),
('Germany-Frankfurt', 'Germany', 'DE', 'Hesse', 'Frankfurt', 50.1109, 8.6821, '192.168.1.6', '{wireguard, openvpn}', '{aes-256-gcm}', true, true, 10000000000, 10000000000),
('France-Paris', 'France', 'FR', 'Île-de-France', 'Paris', 48.8566, 2.3522, '192.168.1.7', '{wireguard, shadowsocks}', '{chacha20-poly1305}', false, true, 8000000000, 8000000000),
('Netherlands-Amsterdam', 'Netherlands', 'NL', 'North Holland', 'Amsterdam', 52.3676, 4.9041, '192.168.1.8', '{wireguard, openvpn, tls-tunneled}', '{aes-256-gcm}', true, true, 9000000000, 9000000000),
('Switzerland-Zurich', 'Switzerland', 'CH', 'Zurich', 'Zurich', 47.3769, 8.5417, '192.168.1.9', '{wireguard, stealth-tcp}', '{aes-256-gcm, chacha20-poly1305}', true, false, 6000000000, 6000000000),
('Spain-Madrid', 'Spain', 'ES', 'Madrid', 'Madrid', 40.4168, -3.7038, '192.168.1.10', '{openvpn, shadowsocks}', '{aes-256-gcm}', false, true, 7000000000, 7000000000),
('Italy-Rome', 'Italy', 'IT', 'Lazio', 'Rome', 41.9028, 12.4964, '192.168.1.11', '{wireguard, tls-tunneled}', '{chacha20-poly1305}', false, true, 5000000000, 5000000000),
('Sweden-Stockholm', 'Sweden', 'SE', 'Stockholm', 'Stockholm', 59.3293, 18.0686, '192.168.1.12', '{wireguard, openvpn}', '{aes-256-gcm}', true, true, 8000000000, 8000000000),
('Poland-Warsaw', 'Poland', 'PL', 'Masovian', 'Warsaw', 52.2297, 21.0122, '192.168.1.13', '{wireguard, shadowsocks}', '{aes-256-gcm}', false, true, 6000000000, 6000000000),
('Norway-Oslo', 'Norway', 'NO', 'Oslo', 'Oslo', 59.9139, 10.7522, '192.168.1.14', '{openvpn, tls-tunneled}', '{chacha20-poly1305}', false, true, 4000000000, 4000000000),

-- Asia Pacific
('Japan-Tokyo', 'Japan', 'JP', 'Kanto', 'Tokyo', 35.6762, 139.6503, '192.168.1.15', '{wireguard, openvpn, stealth-tcp}', '{aes-256-gcm, chacha20-poly1305}', true, true, 15000000000, 15000000000),
('South-Korea-Seoul', 'South Korea', 'KR', 'Seoul', 'Seoul', 37.5665, 126.9780, '192.168.1.16', '{wireguard, shadowsocks}', '{aes-256-gcm}', true, true, 12000000000, 12000000000),
('Singapore-Singapore', 'Singapore', 'SG', 'Central', 'Singapore', 1.3521, 103.8198, '192.168.1.17', '{wireguard, openvpn, tls-tunneled}', '{aes-256-gcm}', true, true, 10000000000, 10000000000),
('Australia-Sydney', 'Australia', 'AU', 'New South Wales', 'Sydney', -33.8688, 151.2093, '192.168.1.18', '{wireguard, openvpn}', '{chacha20-poly1305}', false, true, 8000000000, 8000000000),
('Hong-Kong-HongKong', 'Hong Kong', 'HK', 'Hong Kong', 'Hong Kong', 22.3193, 114.1694, '192.168.1.19', '{wireguard, shadowsocks}', '{aes-256-gcm}', true, true, 9000000000, 9000000000),
('India-Mumbai', 'India', 'IN', 'Maharashtra', 'Mumbai', 19.0760, 72.8777, '192.168.1.20', '{openvpn, tls-tunneled}', '{aes-256-gcm}', false, true, 6000000000, 6000000000),
('China-Shanghai', 'China', 'CN', 'Shanghai', 'Shanghai', 31.2304, 121.4737, '192.168.1.21', '{wireguard, stealth-tcp}', '{chacha20-poly1305}', true, false, 10000000000, 10000000000),
('Taiwan-Taipei', 'Taiwan', 'TW', 'Taipei', 'Taipei', 25.0330, 121.5654, '192.168.1.22', '{wireguard, openvpn}', '{aes-256-gcm}', true, true, 7000000000, 7000000000),
('Thailand-Bangkok', 'Thailand', 'TH', 'Bangkok', 'Bangkok', 13.7563, 100.5018, '192.168.1.23', '{openvpn, shadowsocks}', '{aes-256-gcm}', false, true, 5000000000, 5000000000),
('Malaysia-KualaLumpur', 'Malaysia', 'MY', 'Kuala Lumpur', 'Kuala Lumpur', 3.1390, 101.6869, '192.168.1.24', '{wireguard, tls-tunneled}', '{chacha20-poly1305}', false, true, 4000000000, 4000000000),

-- South America
('Brazil-SaoPaulo', 'Brazil', 'BR', 'São Paulo', 'São Paulo', -23.5505, -46.6333, '192.168.1.25', '{wireguard, openvpn}', '{aes-256-gcm}', true, true, 8000000000, 8000000000),
('Argentina-BuenosAires', 'Argentina', 'AR', 'Buenos Aires', 'Buenos Aires', -34.6037, -58.3816, '192.168.1.26', '{wireguard, shadowsocks}', '{chacha20-poly1305}', false, true, 6000000000, 6000000000),
('Chile-Santiago', 'Chile', 'CL', 'Santiago', 'Santiago', -33.4489, -70.6693, '192.168.1.27', '{openvpn, tls-tunneled}', '{aes-256-gcm}', false, true, 5000000000, 5000000000),
('Colombia-Bogota', 'Colombia', 'CO', 'Bogotá', 'Bogotá', 4.7110, -74.0721, '192.168.1.28', '{wireguard, stealth-tcp}', '{aes-256-gcm}', true, false, 4000000000, 4000000000),
('Peru-Lima', 'Peru', 'PE', 'Lima', 'Lima', -12.0464, -77.0428, '192.168.1.29', '{wireguard, openvpn}', '{chacha20-poly1305}', false, true, 3000000000, 3000000000),

-- Middle East & Africa
('UAE-Dubai', 'United Arab Emirates', 'AE', 'Dubai', 'Dubai', 25.2048, 55.2708, '192.168.1.30', '{wireguard, shadowsocks}', '{aes-256-gcm}', true, true, 7000000000, 7000000000),
('Israel-TelAviv', 'Israel', 'IL', 'Tel Aviv', 'Tel Aviv', 32.0853, 34.7818, '192.168.1.31', '{wireguard, openvpn}', '{chacha20-poly1305}', true, true, 6000000000, 6000000000),
('South-Africa-Johannesburg', 'South Africa', 'ZA', 'Gauteng', 'Johannesburg', -26.2041, 28.0473, '192.168.1.32', '{wireguard, tls-tunneled}', '{aes-256-gcm}', false, true, 5000000000, 5000000000),
('Egypt-Cairo', 'Egypt', 'EG', 'Cairo', 'Cairo', 30.0444, 31.2357, '192.168.1.33', '{openvpn, stealth-tcp}', '{aes-256-gcm}', false, true, 4000000000, 4000000000),
('Turkey-Istanbul', 'Turkey', 'TR', 'Istanbul', 'Istanbul', 41.0082, 28.9784, '192.168.1.34', '{wireguard, shadowsocks}', '{chacha20-poly1305}', true, true, 8000000000, 8000000000),
('Saudi-Arabia-Riyadh', 'Saudi Arabia', 'SA', 'Riyadh', 'Riyadh', 24.7136, 46.6753, '192.168.1.35', '{wireguard, openvpn}', '{aes-256-gcm}', false, true, 6000000000, 6000000000),

-- Additional European nodes
('Ireland-Dublin', 'Ireland', 'IE', 'Leinster', 'Dublin', 53.3498, -6.2603, '192.168.1.36', '{wireguard, tls-tunneled}', '{aes-256-gcm}', true, true, 9000000000, 9000000000),
('Denmark-Copenhagen', 'Denmark', 'DK', 'Copenhagen', 'Copenhagen', 55.6761, 12.5683, '192.168.1.37', '{wireguard, shadowsocks}', '{chacha20-poly1305}', false, true, 7000000000, 7000000000),
('Finland-Helsinki', 'Finland', 'FI', 'Uusimaa', 'Helsinki', 60.1699, 24.9384, '192.168.1.38', '{openvpn, stealth-tcp}', '{aes-256-gcm}', false, true, 6000000000, 6000000000),
('Austria-Vienna', 'Austria', 'AT', 'Vienna', 'Vienna', 48.2082, 16.3738, '192.168.1.39', '{wireguard, openvpn}', '{aes-256-gcm}', true, true, 8000000000, 8000000000),
('Belgium-Brussels', 'Belgium', 'BE', 'Brussels', 'Brussels', 50.8503, 4.3517, '192.168.1.40', '{wireguard, tls-tunneled}', '{chacha20-poly1305}', false, true, 7000000000, 7000000000),
('Czech-Prague', 'Czech Republic', 'CZ', 'Prague', 'Prague', 50.0755, 14.4378, '192.168.1.41', '{wireguard, shadowsocks}', '{aes-256-gcm}', false, true, 6000000000, 6000000000),
('Greece-Athens', 'Greece', 'GR', 'Attica', 'Athens', 37.9838, 23.7275, '192.168.1.42', '{openvpn, stealth-tcp}', '{aes-256-gcm}', false, true, 5000000000, 5000000000),
('Portugal-Lisbon', 'Portugal', 'PT', 'Lisbon', 'Lisbon', 38.7223, -9.1393, '192.168.1.43', '{wireguard, openvpn}', '{chacha20-poly1305}', true, true, 7000000000, 7000000000),
('Hungary-Budapest', 'Hungary', 'HU', 'Budapest', 'Budapest', 47.4979, 19.0402, '192.168.1.44', '{wireguard, tls-tunneled}', '{aes-256-gcm}', false, true, 6000000000, 6000000000),
('Romania-Bucharest', 'Romania', 'RO', 'Bucharest', 'Bucharest', 44.4268, 26.1025, '192.168.1.45', '{wireguard, shadowsocks}', '{aes-256-gcm}', false, true, 5000000000, 5000000000),

-- Additional Asian nodes
('Indonesia-Jakarta', 'Indonesia', 'ID', 'Jakarta', 'Jakarta', -6.2088, 106.8456, '192.168.1.46', '{wireguard, openvpn}', '{chacha20-poly1305}', false, true, 6000000000, 6000000000),
('Philippines-Manila', 'Philippines', 'PH', 'Manila', 'Manila', 14.5995, 120.9842, '192.168.1.47', '{wireguard, stealth-tcp}', '{aes-256-gcm}', true, false, 5000000000, 5000000000),
('Vietnam-Hanoi', 'Vietnam', 'VN', 'Hanoi', 'Hanoi', 21.0285, 105.8542, '192.168.1.48', '{openvpn, tls-tunneled}', '{aes-256-gcm}', false, true, 4000000000, 4000000000),
('Bangladesh-Dhaka', 'Bangladesh', 'BD', 'Dhaka', 'Dhaka', 23.8103, 90.4125, '192.168.1.49', '{wireguard, shadowsocks}', '{chacha20-poly1305}', false, true, 3000000000, 3000000000),
('Pakistan-Karachi', 'Pakistan', 'PK', 'Karachi', 'Karachi', 24.8607, 67.0011, '192.168.1.50', '{wireguard, openvpn}', '{aes-256-gcm}', false, true, 4000000000, 4000000000),

-- Additional nodes for redundancy
('US-Central-1', 'United States', 'US', 'Texas', 'Dallas', 32.7767, -96.7970, '192.168.1.51', '{wireguard, shadowsocks}', '{aes-256-gcm, chacha20-poly1305}', true, true, 11000000000, 11000000000),
('US-Mountain-1', 'United States', 'US', 'Colorado', 'Denver', 39.7392, -104.9903, '192.168.1.52', '{openvpn, tls-tunneled}', '{aes-256-gcm}', false, true, 9000000000, 90000000000),
('Canada-Vancouver', 'Canada', 'CA', 'British Columbia', 'Vancouver', 49.2827, -123.1207, '192.168.1.53', '{wireguard, stealth-tcp}', '{chacha20-poly1305}', true, false, 7000000000, 7000000000),
('Germany-Berlin', 'Germany', 'DE', 'Berlin', 'Berlin', 52.5200, 13.4050, '192.168.1.54', '{wireguard, openvpn, tls-tunneled}', '{aes-256-gcm}', true, true, 13000000000, 13000000000),
('Japan-Osaka', 'Japan', 'JP', 'Osaka', 'Osaka', 34.6937, 135.5023, '192.168.1.55', '{wireguard, shadowsocks}', '{aes-256-gcm, chacha20-poly1305}', true, true, 11000000000, 11000000000),
('Australia-Melbourne', 'Australia', 'AU', 'Victoria', 'Melbourne', -37.8136, 144.9631, '192.168.1.56', '{wireguard, openvpn}', '{aes-256-gcm}', false, true, 9000000000, 9000000000),
('Brazil-Rio', 'Brazil', 'BR', 'Rio de Janeiro', 'Rio de Janeiro', -22.9068, -43.1729, '192.168.1.57', '{wireguard, stealth-tcp}', '{chacha20-poly1305}', true, false, 7000000000, 7000000000),
('South-Africa-CapeTown', 'South Africa', 'ZA', 'Cape Town', 'Cape Town', -33.9249, 18.4241, '192.168.1.58', '{openvpn, tls-tunneled}', '{aes-256-gcm}', false, true, 6000000000, 6000000000),
('New-Zealand-Auckland', 'New Zealand', 'NZ', 'Auckland', 'Auckland', -36.8485, 174.7633, '192.168.1.59', '{wireguard, shadowsocks}', '{aes-256-gcm, chacha20-poly1305}', true, true, 8000000000, 8000000000),
('Russia-Moscow', 'Russia', 'RU', 'Moscow', 'Moscow', 55.7558, 37.6173, '192.168.1.60', '{wireguard, stealth-tcp}', '{aes-256-gcm}', true, false, 10000000000, 10000000000);

-- Insert node reputation records
INSERT INTO node_reputation (node_id, performance_score, reliability_score, security_score, community_score, overall_score, total_reviews, average_rating)
SELECT 
    id,
    4.5 + (random() * 1.0), -- performance_score
    4.2 + (random() * 1.3), -- reliability_score  
    4.7 + (random() * 0.6), -- security_score
    4.0 + (random() * 1.5), -- community_score
    4.35 + (random() * 1.3), -- overall_score
    floor(random() * 1000) + 50, -- total_reviews
    4.2 + (random() * 1.3) -- average_rating
FROM vpn_nodes;

-- Insert sample node health data
INSERT INTO node_health (node_id, cpu_usage, memory_usage, disk_usage, network_in, network_out, active_connections, response_time_ms, error_rate, is_healthy)
SELECT 
    id,
    random() * 60, -- cpu_usage (0-60%)
    random() * 70, -- memory_usage (0-70%)
    random() * 40, -- disk_usage (0-40%)
    random() * 1000000000, -- network_in
    random() * 1000000000, -- network_out
    floor(random() * 500), -- active_connections
    floor(random() * 100) + 20, -- response_time_ms (20-120ms)
    random() * 5, -- error_rate (0-5%)
    random() > 0.1 -- is_healthy (90% chance)
FROM vpn_nodes;

-- Insert sample threat predictions
INSERT INTO threat_predictions (user_id, threat_type, probability, impact_level, confidence, prediction_data, is_resolved)
SELECT 
    (SELECT id FROM users ORDER BY random() LIMIT 1),
    CASE floor(random() * 5)
        WHEN 0 THEN 'connection_drop'
        WHEN 1 THEN 'protocol_detection'
        WHEN 2 THEN 'dns_leak'
        WHEN 3 THEN 'ip_leak'
        ELSE 'malware'
    END,
    random() * 0.8 + 0.2, -- probability (0.2-1.0)
    CASE floor(random() * 4)
        WHEN 0 THEN 'low'
        WHEN 1 THEN 'medium'
        WHEN 2 THEN 'high'
        ELSE 'critical'
    END,
    random() * 0.4 + 0.6, -- confidence (0.6-1.0)
    jsonb_build_object(
        'source', 'ai_model',
        'features', jsonb_build_array(
            random(), random(), random(), random(), random()
        ),
        'model_version', '1.0.0'
    ),
    random() > 0.7 -- is_resolved (30% chance resolved)
FROM generate_series(1, 50);

-- Insert sample token transactions
INSERT INTO token_transactions (from_address, to_address, amount, transaction_type, blockchain_network, status, metadata)
SELECT 
    '0x' || encode(gen_random_bytes(20), 'hex'),
    '0x' || encode(gen_random_bytes(20), 'hex'),
    (random() * 1000)::decimal(30, 18),
    CASE floor(random() * 5)
        WHEN 0 THEN 'reward'
        WHEN 1 THEN 'penalty'
        WHEN 2 THEN 'stake'
        WHEN 3 THEN 'unstake'
        ELSE 'governance'
    END,
    CASE floor(random() * 2)
        WHEN 0 THEN 'ethereum'
        ELSE 'polygon'
    END,
    CASE floor(random() * 3)
        WHEN 0 THEN 'pending'
        WHEN 1 THEN 'confirmed'
        ELSE 'failed'
    END,
    jsonb_build_object(
        'gas_used', floor(random() * 100000) + 21000,
        'block_number', floor(random() * 1000000) + 15000000,
        'timestamp', now() - (random() * 86400 * 30) * interval '1 second'
    )
FROM generate_series(1, 100);

-- Insert sample quantum key exchanges
INSERT INTO quantum_key_exchanges (user_id, algorithm, key_size, public_key, private_key_encrypted, shared_secret_encrypted, exchange_status, expires_at)
SELECT 
    (SELECT id FROM users ORDER BY random() LIMIT 1),
    CASE floor(random() * 4)
        WHEN 0 THEN 'kyber512'
        WHEN 1 THEN 'kyber768'
        WHEN 2 THEN 'kyber1024'
        ELSE 'dilithium2'
    END,
    CASE floor(random() * 3)
        WHEN 0 THEN 512
        WHEN 1 THEN 768
        ELSE 1024
    END,
    encode(gen_random_bytes(32), 'hex'),
    encode(gen_random_bytes(64), 'hex'),
    encode(gen_random_bytes(32), 'hex'),
    CASE floor(random() * 3)
        WHEN 0 THEN 'initiated'
        WHEN 1 THEN 'completed'
        ELSE 'failed'
    END,
    now() + (random() * 3600 + 1800) * interval '1 second'
FROM generate_series(1, 25);

-- Update all nodes to be online initially
UPDATE vpn_nodes SET is_online = true, last_health_check = CURRENT_TIMESTAMP;

-- Create sample admin user
INSERT INTO users (email, username, password_hash, salt, first_name, last_name, is_verified, is_premium, subscription_plan)
VALUES (
    'admin@nextgenvpn.com',
    'admin',
    '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj6ukx.LrUpm', -- password: admin123
    'random_salt_123',
    'Admin',
    'User',
    true,
    true,
    'enterprise'
);

-- Create sample premium user
INSERT INTO users (email, username, password_hash, salt, first_name, last_name, is_verified, is_premium, subscription_plan, subscription_expires_at)
VALUES (
    'premium@nextgenvpn.com',
    'premium_user',
    '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj6ukx.LrUpm', -- password: user123
    'random_salt_456',
    'Premium',
    'User',
    true,
    true,
    'premium',
    CURRENT_TIMESTAMP + INTERVAL '1 year'
);

-- Create sample free user
INSERT INTO users (email, username, password_hash, salt, first_name, last_name, is_verified, is_premium, subscription_plan)
VALUES (
    'free@nextgenvpn.com',
    'free_user',
    '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj6ukx.LrUpm', -- password: user123
    'random_salt_789',
    'Free',
    'User',
    true,
    false,
    'free'
);
