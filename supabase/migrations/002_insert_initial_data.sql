-- Insert sample VPN nodes across 50+ countries
INSERT INTO vpn_nodes (id, name, country, country_code, city, latitude, longitude, ipv4_address, protocols, is_online, is_quantum_ready, is_mixnet_capable, load_percentage, latency_ms, uptime_percentage) VALUES
-- North America
(uuid_generate_v4(), 'US-East-1', 'United States', 'US', 'New York', 40.7128, -74.0060, '192.168.1.1', '[{"name":"WireGuard","type":"wireguard","port":51820},{"name":"OpenVPN","type":"openvpn","port":1194},{"name":"TLS-Tunneled","type":"tls-tunneled","port":443}]', true, true, true, 25.5, 45, 99.8),
(uuid_generate_v4(), 'US-West-1', 'United States', 'US', 'Los Angeles', 34.0522, -118.2437, '192.168.1.2', '[{"name":"WireGuard","type":"wireguard","port":51820},{"name":"OpenVPN","type":"openvpn","port":1194},{"name":"Shadowsocks","type":"shadowsocks","port":8388}]', true, true, true, 30.2, 65, 99.7),
(uuid_generate_v4(), 'US-Central-1', 'United States', 'US', 'Chicago', 41.8781, -87.6298, '192.168.1.3', '[{"name":"WireGuard","type":"wireguard","port":51820},{"name":"OpenVPN","type":"openvpn","port":1194}]', true, false, true, 15.8, 35, 99.9),
(uuid_generate_v4(), 'US-Florida-1', 'United States', 'US', 'Miami', 25.7617, -80.1918, '192.168.1.4', '[{"name":"WireGuard","type":"wireguard","port":51820},{"name":"Stealth-TCP","type":"stealth-tcp","port":443}]', true, true, true, 40.1, 55, 99.6),
(uuid_generate_v4(), 'US-Seattle-1', 'United States', 'US', 'Seattle', 47.6062, -122.3321, '192.168.1.5', '[{"name":"WireGuard","type":"wireguard","port":51820},{"name":"OpenVPN","type":"openvpn","port":1194}]', true, true, false, 20.3, 40, 99.8),
(uuid_generate_v4(), 'CA-Toronto-1', 'Canada', 'CA', 'Toronto', 43.6532, -79.3832, '192.168.1.6', '[{"name":"WireGuard","type":"wireguard","port":51820},{"name":"OpenVPN","type":"openvpn","port":1194}]', true, true, true, 18.7, 50, 99.7),
(uuid_generate_v4(), 'CA-Vancouver-1', 'Canada', 'CA', 'Vancouver', 49.2827, -123.1207, '192.168.1.7', '[{"name":"WireGuard","type":"wireguard","port":51820},{"name":"TLS-Tunneled","type":"tls-tunneled","port":443}]', true, false, true, 12.4, 60, 99.9),
(uuid_generate_v4(), 'CA-Montreal-1', 'Canada', 'CA', 'Montreal', 45.5017, -73.5673, '192.168.1.8', '[{"name":"WireGuard","type":"wireguard","port":51820},{"name":"Shadowsocks","type":"shadowsocks","port":8388}]', true, true, false, 22.1, 70, 99.5),

-- Europe
(uuid_generate_v4(), 'GB-London-1', 'United Kingdom', 'GB', 'London', 51.5074, -0.1278, '192.168.2.1', '[{"name":"WireGuard","type":"wireguard","port":51820},{"name":"OpenVPN","type":"openvpn","port":1194},{"name":"TLS-Tunneled","type":"tls-tunneled","port":443}]', true, true, true, 35.6, 30, 99.8),
(uuid_generate_v4(), 'GB-Manchester-1', 'United Kingdom', 'GB', 'Manchester', 53.4808, -2.2426, '192.168.2.2', '[{"name":"WireGuard","type":"wireguard","port":51820},{"name":"Stealth-TCP","type":"stealth-tcp","port":443}]', true, true, false, 28.9, 45, 99.7),
(uuid_generate_v4(), 'DE-Frankfurt-1', 'Germany', 'DE', 'Frankfurt', 50.1109, 8.6821, '192.168.2.3', '[{"name":"WireGuard","type":"wireguard","port":51820},{"name":"OpenVPN","type":"openvpn","port":1194},{"name":"Shadowsocks","type":"shadowsocks","port":8388}]', true, true, true, 42.3, 25, 99.9),
(uuid_generate_v4(), 'DE-Berlin-1', 'Germany', 'DE', 'Berlin', 52.5200, 13.4050, '192.168.2.4', '[{"name":"WireGuard","type":"wireguard","port":51820},{"name":"TLS-Tunneled","type":"tls-tunneled","port":443}]', true, false, true, 31.4, 20, 99.8),
(uuid_generate_v4(), 'DE-Munich-1', 'Germany', 'DE', 'Munich', 48.1351, 11.5820, '192.168.2.5', '[{"name":"WireGuard","type":"wireguard","port":51820},{"name":"OpenVPN","type":"openvpn","port":1194}]', true, true, true, 26.8, 35, 99.7),
(uuid_generate_v4(), 'FR-Paris-1', 'France', 'FR', 'Paris', 48.8566, 2.3522, '192.168.2.6', '[{"name":"WireGuard","type":"wireguard","port":51820},{"name":"OpenVPN","type":"openvpn","port":1194},{"name":"Stealth-TCP","type":"stealth-tcp","port":443}]', true, true, true, 38.2, 30, 99.8),
(uuid_generate_v4(), 'NL-Amsterdam-1', 'Netherlands', 'NL', 'Amsterdam', 52.3676, 4.9041, '192.168.2.7', '[{"name":"WireGuard","type":"wireguard","port":51820},{"name":"TLS-Tunneled","type":"tls-tunneled","port":443},{"name":"Shadowsocks","type":"shadowsocks","port":8388}]', true, true, true, 45.7, 25, 99.9),
(uuid_generate_v4(), 'CH-Zurich-1', 'Switzerland', 'CH', 'Zurich', 47.3769, 8.5417, '192.168.2.8', '[{"name":"WireGuard","type":"wireguard","port":51820},{"name":"OpenVPN","type":"openvpn","port":1194}]', true, true, false, 20.1, 40, 99.9),
(uuid_generate_v4(), 'SE-Stockholm-1', 'Sweden', 'SE', 'Stockholm', 59.3293, 18.0686, '192.168.2.9', '[{"name":"WireGuard","type":"wireguard","port":51820},{"name":"TLS-Tunneled","type":"tls-tunneled","port":443}]', true, false, true, 24.5, 50, 99.7),
(uuid_generate_v4(), 'IT-Rome-1', 'Italy', 'IT', 'Rome', 41.9028, 12.4964, '192.168.2.10', '[{"name":"WireGuard","type":"wireguard","port":51820},{"name":"OpenVPN","type":"openvpn","port":1194}]', true, true, false, 33.8, 45, 99.6),
(uuid_generate_v4(), 'ES-Madrid-1', 'Spain', 'ES', 'Madrid', 40.4168, -3.7038, '192.168.2.11', '[{"name":"WireGuard","type":"wireguard","port":51820},{"name":"Shadowsocks","type":"shadowsocks","port":8388}]', true, false, true, 29.3, 55, 99.5),

-- Asia
(uuid_generate_v4(), 'JP-Tokyo-1', 'Japan', 'JP', 'Tokyo', 35.6762, 139.6503, '192.168.3.1', '[{"name":"WireGuard","type":"wireguard","port":51820},{"name":"OpenVPN","type":"openvpn","port":1194},{"name":"TLS-Tunneled","type":"tls-tunneled","port":443}]', true, true, true, 48.9, 80, 99.8),
(uuid_generate_v4(), 'JP-Osaka-1', 'Japan', 'JP', 'Osaka', 34.6937, 135.5023, '192.168.3.2', '[{"name":"WireGuard","type":"wireguard","port":51820},{"name":"Stealth-TCP","type":"stealth-tcp","port":443}]', true, true, false, 35.2, 90, 99.7),
(uuid_generate_v4(), 'KR-Seoul-1', 'South Korea', 'KR', 'Seoul', 37.5665, 126.9780, '192.168.3.3', '[{"name":"WireGuard","type":"wireguard","port":51820},{"name":"OpenVPN","type":"openvpn","port":1194}]', true, true, true, 41.7, 70, 99.8),
(uuid_generate_v4(), 'SG-Singapore-1', 'Singapore', 'SG', 'Singapore', 1.3521, 103.8198, '192.168.3.4', '[{"name":"WireGuard","type":"wireguard","port":51820},{"name":"TLS-Tunneled","type":"tls-tunneled","port":443},{"name":"Shadowsocks","type":"shadowsocks","port":8388}]', true, true, true, 52.3, 60, 99.9),
(uuid_generate_v4(), 'HK-HongKong-1', 'Hong Kong', 'HK', 'Hong Kong', 22.3193, 114.1694, '192.168.3.5', '[{"name":"WireGuard","type":"wireguard","port":51820},{"name":"OpenVPN","type":"openvpn","port":1194}]', true, false, true, 38.6, 50, 99.7),
(uuid_generate_v4(), 'IN-Mumbai-1', 'India', 'IN', 'Mumbai', 19.0760, 72.8777, '192.168.3.6', '[{"name":"WireGuard","type":"wireguard","port":51820},{"name":"Stealth-TCP","type":"stealth-tcp","port":443}]', true, true, false, 44.1, 120, 99.5),
(uuid_generate_v4(), 'IN-Bangalore-1', 'India', 'IN', 'Bangalore', 12.9716, 77.5946, '192.168.3.7', '[{"name":"WireGuard","type":"wireguard","port":51820},{"name":"OpenVPN","type":"openvpn","port":1194}]', true, false, true, 36.8, 110, 99.4),
(uuid_generate_v4(), 'TH-Bangkok-1', 'Thailand', 'TH', 'Bangkok', 13.7563, 100.5018, '192.168.3.8', '[{"name":"WireGuard","type":"wireguard","port":51820},{"name":"Shadowsocks","type":"shadowsocks","port":8388}]', true, true, false, 32.4, 100, 99.6),

-- Oceania
(uuid_generate_v4(), 'AU-Sydney-1', 'Australia', 'AU', 'Sydney', -33.8688, 151.2093, '192.168.4.1', '[{"name":"WireGuard","type":"wireguard","port":51820},{"name":"OpenVPN","type":"openvpn","port":1194},{"name":"TLS-Tunneled","type":"tls-tunneled","port":443}]', true, true, true, 40.2, 150, 99.7),
(uuid_generate_v4(), 'AU-Melbourne-1', 'Australia', 'AU', 'Melbourne', -37.8136, 144.9631, '192.168.4.2', '[{"name":"WireGuard","type":"wireguard","port":51820},{"name":"Stealth-TCP","type":"stealth-tcp","port":443}]', true, false, true, 28.7, 160, 99.6),
(uuid_generate_v4(), 'AU-Perth-1', 'Australia', 'AU', 'Perth', -31.9505, 115.8605, '192.168.4.3', '[{"name":"WireGuard","type":"wireguard","port":51820},{"name":"OpenVPN","type":"openvpn","port":1194}]', true, true, false, 22.3, 180, 99.5),
(uuid_generate_v4(), 'NZ-Auckland-1', 'New Zealand', 'NZ', 'Auckland', -36.8485, 174.7633, '192.168.4.4', '[{"name":"WireGuard","type":"wireguard","port":51820},{"name":"Shadowsocks","type":"shadowsocks","port":8388}]', true, false, true, 18.9, 200, 99.4),

-- South America
(uuid_generate_v4(), 'BR-SaoPaulo-1', 'Brazil', 'BR', 'São Paulo', -23.5505, -46.6333, '192.168.5.1', '[{"name":"WireGuard","type":"wireguard","port":51820},{"name":"OpenVPN","type":"openvpn","port":1194},{"name":"TLS-Tunneled","type":"tls-tunneled","port":443}]', true, true, true, 45.8, 140, 99.6),
(uuid_generate_v4(), 'BR-RioJaneiro-1', 'Brazil', 'BR', 'Rio de Janeiro', -22.9068, -43.1729, '192.168.5.2', '[{"name":"WireGuard","type":"wireguard","port":51820},{"name":"Stealth-TCP","type":"stealth-tcp","port":443}]', true, false, true, 33.5, 160, 99.5),
(uuid_generate_v4(), 'AR-BuenosAires-1', 'Argentina', 'AR', 'Buenos Aires', -34.6037, -58.3816, '192.168.5.3', '[{"name":"WireGuard","type":"wireguard","port":51820},{"name":"OpenVPN","type":"openvpn","port":1194}]', true, true, false, 29.1, 180, 99.4),
(uuid_generate_v4(), 'CL-Santiago-1', 'Chile', 'CL', 'Santiago', -33.4489, -70.6693, '192.168.5.4', '[{"name":"WireGuard","type":"wireguard","port":51820},{"name":"Shadowsocks","type":"shadowsocks","port":8388}]', true, false, true, 24.6, 200, 99.3),

-- Africa
(uuid_generate_v4(), 'ZA-Johannesburg-1', 'South Africa', 'ZA', 'Johannesburg', -26.2041, 28.0473, '192.168.6.1', '[{"name":"WireGuard","type":"wireguard","port":51820},{"name":"OpenVPN","type":"openvpn","port":1194},{"name":"TLS-Tunneled","type":"tls-tunneled","port":443}]', true, true, true, 38.4, 220, 99.5),
(uuid_generate_v4(), 'ZA-CapeTown-1', 'South Africa', 'ZA', 'Cape Town', -33.9249, 18.4241, '192.168.6.2', '[{"name":"WireGuard","type":"wireguard","port":51820},{"name":"Stealth-TCP","type":"stealth-tcp","port":443}]', true, false, true, 26.7, 240, 99.4),
(uuid_generate_v4(), 'EG-Cairo-1', 'Egypt', 'EG', 'Cairo', 30.0444, 31.2357, '192.168.6.3', '[{"name":"WireGuard","type":"wireguard","port":51820},{"name":"OpenVPN","type":"openvpn","port":1194}]', true, true, false, 32.8, 180, 99.3),
(uuid_generate_v4(), 'NG-Lagos-1', 'Nigeria', 'NG', 'Lagos', 6.5244, 3.3792, '192.168.6.4', '[{"name":"WireGuard","type":"wireguard","port":51820},{"name":"Shadowsocks","type":"shadowsocks","port":8388}]', true, false, true, 41.2, 200, 99.2),
(uuid_generate_v4(), 'KE-Nairobi-1', 'Kenya', 'KE', 'Nairobi', -1.2921, 36.8219, '192.168.6.5', '[{"name":"WireGuard","type":"wireguard","port":51820},{"name":"TLS-Tunneled","type":"tls-tunneled","port":443}]', true, true, false, 28.9, 210, 99.4),

-- Middle East
(uuid_generate_v4(), 'IL-TelAviv-1', 'Israel', 'IL', 'Tel Aviv', 32.0853, 34.7818, '192.168.7.1', '[{"name":"WireGuard","type":"wireguard","port":51820},{"name":"OpenVPN","type":"openvpn","port":1194},{"name":"Stealth-TCP","type":"stealth-tcp","port":443}]', true, true, true, 35.6, 120, 99.7),
(uuid_generate_v4(), 'AE-Dubai-1', 'United Arab Emirates', 'AE', 'Dubai', 25.2048, 55.2708, '192.168.7.2', '[{"name":"WireGuard","type":"wireguard","port":51820},{"name":"TLS-Tunneled","type":"tls-tunneled","port":443}]', true, false, true, 42.1, 100, 99.5),
(uuid_generate_v4(), 'SA-Riyadh-1', 'Saudi Arabia', 'SA', 'Riyadh', 24.7136, 46.6753, '192.168.7.3', '[{"name":"WireGuard","type":"wireguard","port":51820},{"name":"OpenVPN","type":"openvpn","port":1194}]', true, true, false, 30.8, 130, 99.4),

-- Eastern Europe
(uuid_generate_v4(), 'RU-Moscow-1', 'Russia', 'RU', 'Moscow', 55.7558, 37.6173, '192.168.8.1', '[{"name":"WireGuard","type":"wireguard","port":51820},{"name":"Shadowsocks","type":"shadowsocks","port":8388}]', true, false, true, 44.7, 150, 99.3),
(uuid_generate_v4(), 'PL-Warsaw-1', 'Poland', 'PL', 'Warsaw', 52.2297, 21.0122, '192.168.8.2', '[{"name":"WireGuard","type":"wireguard","port":51820},{"name":"OpenVPN","type":"openvpn","port":1194},{"name":"TLS-Tunneled","type":"tls-tunneled","port":443}]', true, true, true, 37.2, 80, 99.6),
(uuid_generate_v4(), 'CZ-Prague-1', 'Czech Republic', 'CZ', 'Prague', 50.0755, 14.4378, '192.168.8.3', '[{"name":"WireGuard","type":"wireguard","port":51820},{"name":"Stealth-TCP","type":"stealth-tcp","port":443}]', true, false, true, 31.5, 90, 99.5),
(uuid_generate_v4(), 'HU-Budapest-1', 'Hungary', 'HU', 'Budapest', 47.4979, 19.0402, '192.168.8.4', '[{"name":"WireGuard","type":"wireguard","port":51820},{"name":"OpenVPN","type":"openvpn","port":1194}]', true, true, false, 28.3, 95, 99.4),
(uuid_generate_v4(), 'RO-Bucharest-1', 'Romania', 'RO', 'Bucharest', 44.4268, 26.1025, '192.168.8.5', '[{"name":"WireGuard","type":"wireguard","port":51820},{"name":"Shadowsocks","type":"shadowsocks","port":8388}]', true, false, true, 34.8, 110, 99.3),

-- Nordic Countries
(uuid_generate_v4(), 'NO-Oslo-1', 'Norway', 'NO', 'Oslo', 59.9139, 10.7522, '192.168.9.1', '[{"name":"WireGuard","type":"wireguard","port":51820},{"name":"TLS-Tunneled","type":"tls-tunneled","port":443}]', true, true, false, 22.6, 70, 99.7),
(uuid_generate_v4(), 'FI-Helsinki-1', 'Finland', 'FI', 'Helsinki', 60.1699, 24.9384, '192.168.9.2', '[{"name":"WireGuard","type":"wireguard","port":51820},{"name":"OpenVPN","type":"openvpn","port":1194}]', true, false, true, 26.1, 75, 99.6),
(uuid_generate_v4(), 'DK-Copenhagen-1', 'Denmark', 'DK', 'Copenhagen', 55.6761, 12.5683, '192.168.9.3', '[{"name":"WireGuard","type":"wireguard","port":51820},{"name":"Stealth-TCP","type":"stealth-tcp","port":443}]', true, true, false, 24.8, 65, 99.7),

-- Baltic States
(uuid_generate_v4(), 'EE-Tallinn-1', 'Estonia', 'EE', 'Tallinn', 59.4370, 24.7536, '192.168.10.1', '[{"name":"WireGuard","type":"wireguard","port":51820},{"name":"OpenVPN","type":"openvpn","port":1194}]', true, true, false, 20.4, 85, 99.6),
(uuid_generate_v4(), 'LV-Riga-1', 'Latvia', 'LV', 'Riga', 56.9496, 24.1052, '192.168.10.2', '[{"name":"WireGuard","type":"wireguard","port":51820},{"name":"Shadowsocks","type":"shadowsocks","port":8388}]', true, false, true, 18.7, 90, 99.5),
(uuid_generate_v4(), 'LT-Vilnius-1', 'Lithuania', 'LT', 'Vilnius', 54.6872, 25.2797, '192.168.10.3', '[{"name":"WireGuard","type":"wireguard","port":51820},{"name":"TLS-Tunneled","type":"tls-tunneled","port":443}]', true, true, false, 23.2, 95, 99.4);

-- Insert corresponding node reputation data
INSERT INTO node_reputation (node_id, performance_score, reliability_score, security_score, community_score, overall_score, total_reviews, average_rating)
SELECT 
    id,
    random() * 2 + 3.5 as performance_score, -- 3.5 to 5.5
    random() * 2 + 3.8 as reliability_score, -- 3.8 to 5.8
    random() * 1.5 + 4.0 as security_score, -- 4.0 to 5.5
    random() * 2.5 + 3.0 as community_score, -- 3.0 to 5.5
    random() * 1.5 + 4.0 as overall_score, -- 4.0 to 5.5
    floor(random() * 500 + 100) as total_reviews, -- 100 to 600
    round(random() * 0.8 + 4.2, 2) as average_rating -- 4.2 to 5.0
FROM vpn_nodes;

-- Insert sample node health data
INSERT INTO node_health (node_id, cpu_usage, memory_usage, disk_usage, network_in, network_out, active_connections, response_time_ms, error_rate, is_healthy)
SELECT 
    id,
    random() * 40 + 10 as cpu_usage, -- 10% to 50%
    random() * 30 + 20 as memory_usage, -- 20% to 50%
    random() * 20 + 10 as disk_usage, -- 10% to 30%
    random() * 1000000000 + 100000000 as network_in, -- 100MB to 1.1GB
    random() * 1000000000 + 100000000 as network_out, -- 100MB to 1.1GB
    floor(random() * 200 + 50) as active_connections, -- 50 to 250
    floor(random() * 50 + 10) as response_time_ms, -- 10ms to 60ms
    round(random() * 0.02, 4) as error_rate, -- 0% to 2%
    true as is_healthy
FROM vpn_nodes;

-- Insert sample threat predictions
INSERT INTO threat_predictions (user_id, node_id, threat_type, probability, confidence, impact_level, timeframe_minutes, description, recommendations)
SELECT 
    (SELECT id FROM users ORDER BY RANDOM() LIMIT 1),
    id,
    CASE floor(random() * 5)
        WHEN 0 THEN 'ddos'
        WHEN 1 THEN 'mitm'
        WHEN 2 THEN 'censorship'
        WHEN 3 THEN 'surveillance'
        ELSE 'malware'
    END as threat_type,
    round(random() * 0.4 + 0.3, 4) as probability, -- 0.3 to 0.7
    round(random() * 0.3 + 0.6, 4) as confidence, -- 0.6 to 0.9
    CASE floor(random() * 4)
        WHEN 0 THEN 'low'
        WHEN 1 THEN 'medium'
        WHEN 2 THEN 'high'
        ELSE 'critical'
    END as impact_level,
    floor(random() * 120 + 30) as timeframe_minutes, -- 30 to 150 minutes
    'AI-detected potential threat based on network patterns and historical data.',
    ARRAY['Enable additional encryption layers', 'Switch to quantum-resistant protocols', 'Activate mixnet routing']
FROM vpn_nodes
WHERE random() < 0.1; -- Only 10% of nodes have current threats

-- Create blockchain contract addresses placeholder
INSERT INTO token_transactions (user_id, from_address, to_address, amount, transaction_type, blockchain_network, status, transaction_hash)
SELECT 
    (SELECT id FROM users ORDER BY RANDOM() LIMIT 1),
    '0x' || encode(gen_random_bytes(20), 'hex'),
    '0x' || encode(gen_random_bytes(20), 'hex'),
    round(random() * 1000 + 100, 6) as amount,
    CASE floor(random() * 5)
        WHEN 0 THEN 'reward'
        WHEN 1 THEN 'penalty'
        WHEN 2 THEN 'stake'
        WHEN 3 THEN 'unstake'
        ELSE 'transfer'
    END as transaction_type,
    CASE floor(random() * 3)
        WHEN 0 THEN 'ethereum'
        WHEN 1 THEN 'polygon'
        ELSE 'bsc'
    END as blockchain_network,
    CASE floor(random() * 3)
        WHEN 0 THEN 'pending'
        WHEN 1 THEN 'confirmed'
        ELSE 'failed'
    END as status,
    '0x' || encode(gen_random_bytes(32), 'hex') as transaction_hash
FROM generate_series(1, 50); -- 50 sample transactions

COMMIT;
