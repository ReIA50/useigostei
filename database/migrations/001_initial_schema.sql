-- UseiGostei Partner Router — Initial Schema
-- Run this in Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- PARTNERS
-- ============================================================
CREATE TABLE partners (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(100) NOT NULL UNIQUE,
    tracking_id VARCHAR(100) NOT NULL UNIQUE,
    commission_rate DECIMAL(5,4) NOT NULL DEFAULT 0.0500,
    contact_email VARCHAR(255) NOT NULL,
    website_url TEXT,
    is_active BOOLEAN NOT NULL DEFAULT true,
    total_clicks INTEGER NOT NULL DEFAULT 0,
    total_revenue DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_partners_slug ON partners(slug);
CREATE INDEX idx_partners_tracking_id ON partners(tracking_id);
CREATE INDEX idx_partners_is_active ON partners(is_active);

-- ============================================================
-- PARTNER USERS (login accounts)
-- ============================================================
CREATE TABLE partner_users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    partner_id UUID REFERENCES partners(id) ON DELETE SET NULL,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'partner' CHECK (role IN ('admin', 'partner')),
    is_active BOOLEAN NOT NULL DEFAULT true,
    last_login_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_partner_users_email ON partner_users(email);
CREATE INDEX idx_partner_users_partner_id ON partner_users(partner_id);

-- ============================================================
-- PRODUCTS
-- ============================================================
CREATE TABLE products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    asin VARCHAR(20) NOT NULL UNIQUE,
    title VARCHAR(500) NOT NULL,
    category VARCHAR(255),
    price DECIMAL(10,2),
    image_url TEXT,
    review_url TEXT,
    source VARCHAR(50) NOT NULL DEFAULT 'manual',
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_products_asin ON products(asin);
CREATE INDEX idx_products_category ON products(category);

-- ============================================================
-- REVIEWS
-- ============================================================
CREATE TABLE reviews (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    url TEXT NOT NULL,
    title VARCHAR(500),
    status VARCHAR(50) NOT NULL DEFAULT 'draft',
    published_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_reviews_product_id ON reviews(product_id);

-- ============================================================
-- CLICKS
-- ============================================================
CREATE TABLE clicks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    partner_id UUID REFERENCES partners(id) ON DELETE SET NULL,
    asin VARCHAR(20) NOT NULL,
    tracking_id VARCHAR(100),
    origin_page TEXT,
    referrer_url TEXT,
    device VARCHAR(20),
    user_agent VARCHAR(500),
    ip_hash VARCHAR(16),
    source VARCHAR(50) DEFAULT 'default',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_clicks_partner_id ON clicks(partner_id);
CREATE INDEX idx_clicks_asin ON clicks(asin);
CREATE INDEX idx_clicks_created_at ON clicks(created_at);
CREATE INDEX idx_clicks_tracking_id ON clicks(tracking_id);

-- ============================================================
-- AMAZON REPORTS
-- ============================================================
CREATE TABLE amazon_reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    filename VARCHAR(500) NOT NULL,
    uploaded_by UUID REFERENCES partner_users(id),
    status VARCHAR(50) NOT NULL DEFAULT 'processing',
    total_rows INTEGER NOT NULL DEFAULT 0,
    matched_rows INTEGER NOT NULL DEFAULT 0,
    unmatched_rows INTEGER NOT NULL DEFAULT 0,
    error_message TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================
-- AMAZON ORDERS (parsed from reports)
-- ============================================================
CREATE TABLE amazon_orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    report_id UUID NOT NULL REFERENCES amazon_reports(id) ON DELETE CASCADE,
    order_id VARCHAR(100),
    tracking_id VARCHAR(100),
    partner_id UUID REFERENCES partners(id) ON DELETE SET NULL,
    asin VARCHAR(20),
    product_name VARCHAR(500),
    quantity INTEGER NOT NULL DEFAULT 0,
    revenue DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    commission DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_amazon_orders_report_id ON amazon_orders(report_id);
CREATE INDEX idx_amazon_orders_partner_id ON amazon_orders(partner_id);
CREATE INDEX idx_amazon_orders_tracking_id ON amazon_orders(tracking_id);

-- ============================================================
-- PAYOUTS
-- ============================================================
CREATE TABLE payouts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    partner_id UUID NOT NULL REFERENCES partners(id) ON DELETE CASCADE,
    report_id UUID REFERENCES amazon_reports(id),
    gross_commission DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    commission_rate DECIMAL(5,4) NOT NULL DEFAULT 0.0500,
    payout_amount DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    status VARCHAR(50) NOT NULL DEFAULT 'pending_amazon' CHECK (status IN ('pending_amazon', 'approved', 'paid')),
    transaction_reference VARCHAR(255),
    calculation_memo TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_payouts_partner_id ON payouts(partner_id);
CREATE INDEX idx_payouts_status ON payouts(status);

-- ============================================================
-- AUDIT LOGS
-- ============================================================
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    actor_id UUID REFERENCES partner_users(id),
    action VARCHAR(100) NOT NULL,
    target_type VARCHAR(100),
    target_id VARCHAR(255),
    details JSONB DEFAULT '{}',
    ip_address VARCHAR(50),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_audit_logs_actor_id ON audit_logs(actor_id);
CREATE INDEX idx_audit_logs_action ON audit_logs(action);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at);

-- ============================================================
-- ROUTER RULES
-- ============================================================
CREATE TABLE router_rules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    rule_type VARCHAR(50) NOT NULL CHECK (rule_type IN ('partner', 'campaign', 'default')),
    rule_value VARCHAR(255) NOT NULL,
    tracking_id VARCHAR(100) NOT NULL,
    priority INTEGER NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_router_rules_type_value ON router_rules(rule_type, rule_value);

-- ============================================================
-- INTEGRATIONS
-- ============================================================
CREATE TABLE integrations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    key VARCHAR(100) NOT NULL UNIQUE,
    status VARCHAR(50) NOT NULL DEFAULT 'disconnected',
    config JSONB DEFAULT '{}',
    last_sync TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================
-- CAMPAIGNS (for traffic routing)
-- ============================================================
CREATE TABLE campaigns (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(100) NOT NULL UNIQUE,
    tracking_id VARCHAR(100) NOT NULL,
    partner_id UUID REFERENCES partners(id),
    is_active BOOLEAN NOT NULL DEFAULT true,
    start_date DATE,
    end_date DATE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_campaigns_slug ON campaigns(slug);

-- ============================================================
-- UPDATED_AT TRIGGER
-- ============================================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply to all tables with updated_at
CREATE TRIGGER update_partners_updated_at BEFORE UPDATE ON partners FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_partner_users_updated_at BEFORE UPDATE ON partner_users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON products FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_reviews_updated_at BEFORE UPDATE ON reviews FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_amazon_reports_updated_at BEFORE UPDATE ON amazon_reports FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_payouts_updated_at BEFORE UPDATE ON payouts FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_router_rules_updated_at BEFORE UPDATE ON router_rules FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_integrations_updated_at BEFORE UPDATE ON integrations FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_campaigns_updated_at BEFORE UPDATE ON campaigns FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================
-- RLS POLICIES
-- ============================================================

-- Enable RLS on all tables
ALTER TABLE partners ENABLE ROW LEVEL SECURITY;
ALTER TABLE partner_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE clicks ENABLE ROW LEVEL SECURITY;
ALTER TABLE amazon_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE amazon_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE payouts ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE router_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE integrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE campaigns ENABLE ROW LEVEL SECURITY;

-- Service role bypass (backend uses service key)
-- RLS policies for anon/authenticated access are below

-- Partners: service role has full access, anon can read active
CREATE POLICY "Service role full access on partners" ON partners FOR ALL USING (true) WITH CHECK (true);

-- Partner Users: service role full access
CREATE POLICY "Service role full access on partner_users" ON partner_users FOR ALL USING (true) WITH CHECK (true);

-- Products: service role full access
CREATE POLICY "Service role full access on products" ON products FOR ALL USING (true) WITH CHECK (true);

-- Reviews: service role full access
CREATE POLICY "Service role full access on reviews" ON reviews FOR ALL USING (true) WITH CHECK (true);

-- Clicks: service role full access
CREATE POLICY "Service role full access on clicks" ON clicks FOR ALL USING (true) WITH CHECK (true);

-- Amazon Reports: service role full access
CREATE POLICY "Service role full access on amazon_reports" ON amazon_reports FOR ALL USING (true) WITH CHECK (true);

-- Amazon Orders: service role full access
CREATE POLICY "Service role full access on amazon_orders" ON amazon_orders FOR ALL USING (true) WITH CHECK (true);

-- Payouts: service role full access
CREATE POLICY "Service role full access on payouts" ON payouts FOR ALL USING (true) WITH CHECK (true);

-- Audit Logs: service role full access
CREATE POLICY "Service role full access on audit_logs" ON audit_logs FOR ALL USING (true) WITH CHECK (true);

-- Router Rules: service role full access
CREATE POLICY "Service role full access on router_rules" ON router_rules FOR ALL USING (true) WITH CHECK (true);

-- Integrations: service role full access
CREATE POLICY "Service role full access on integrations" ON integrations FOR ALL USING (true) WITH CHECK (true);

-- Campaigns: service role full access
CREATE POLICY "Service role full access on campaigns"
ON campaigns
FOR ALL
USING (true)
WITH CHECK (true);
