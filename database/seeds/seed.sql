-- UseiGostei Partner Router — Seed Data
-- Run after migrations

-- Admin user (password: admin123)
-- SHA-256 of 'admin123' = 240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9
INSERT INTO partner_users (id, name, email, password_hash, role, is_active)
VALUES (
    'a0000000-0000-0000-0000-000000000001',
    'Admin UseiGostei',
    'admin@useigostei.com.br',
    '240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9',
    'admin',
    true
);

-- Partner 1
INSERT INTO partners (id, name, slug, tracking_id, commission_rate, contact_email, website_url, is_active)
VALUES (
    'b0000000-0000-0000-0000-000000000001',
    'Blog Tech Reviews',
    'blog-tech-reviews',
    'blogtechrev-20',
    0.0500,
    'contato@blogtechreviews.com.br',
    'https://blogtechreviews.com.br',
    true
);

-- Partner user (password: partner123)
-- SHA-256 of 'partner123' = ef92b778bafe771e89245b89ecbc08a44a4e166c06659911881f383d4473e94f
INSERT INTO partner_users (id, name, email, password_hash, role, partner_id, is_active)
VALUES (
    'a0000000-0000-0000-0000-000000000002',
    'João Silva',
    'joao@blogtechreviews.com.br',
    'ef92b778bafe771e89245b89ecbc08a44a4e166c06659911881f383d4473e94f',
    'partner',
    'b0000000-0000-0000-0000-000000000001',
    true
);

-- Products
INSERT INTO products (asin, title, category, price, image_url, is_active) VALUES
('B09V3KXJPB', 'Echo Dot 5ª Geração', 'Smart Home', 349.00, 'https://m.media-amazon.com/images/I/71xoR4A6q-L._AC_SL1000_.jpg', true),
('B0BDHWDR12', 'Kindle 11ª Geração', 'eReaders', 499.00, 'https://m.media-amazon.com/images/I/61SUj2aKoEL._AC_SL1000_.jpg', true),
('B09JQMJHXY', 'Fire TV Stick 4K', 'Streaming', 399.00, 'https://m.media-amazon.com/images/I/51CjKaMLYzL._AC_SL1000_.jpg', true),
('B08N5WRWNW', 'Echo Show 8 2ª Geração', 'Smart Home', 999.00, 'https://m.media-amazon.com/images/I/61RnXfWJP-L._AC_SL1000_.jpg', true),
('B0C1H26C46', 'Ring Video Doorbell', 'Security', 549.00, 'https://m.media-amazon.com/images/I/51Hb+5VjaYL._AC_SL1000_.jpg', true);

-- Router Rules
INSERT INTO router_rules (rule_type, rule_value, tracking_id, priority, is_active) VALUES
('default', '*', 'useigostei-20', 0, true),
('partner', 'blog-tech-reviews', 'blogtechrev-20', 10, true),
('campaign', 'black-friday-2026', 'ug-bf2026-20', 5, true);

-- Campaigns
INSERT INTO campaigns (name, slug, tracking_id, is_active) VALUES
('Black Friday 2026', 'black-friday-2026', 'ug-bf2026-20', true),
('Dia das Mães 2026', 'dia-das-maes-2026', 'ug-maes2026-20', false);
