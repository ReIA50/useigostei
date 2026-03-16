import psycopg2
import os
from dotenv import load_dotenv

load_dotenv()

db_url = os.getenv("DATABASE_URL")

migration_sql = """
-- Migration 002: Amazon Associates Alignment

-- 1. Extend partners table
ALTER TABLE partners 
ADD COLUMN IF NOT EXISTS pix_key VARCHAR(255),
ADD COLUMN IF NOT EXISTS pix_type VARCHAR(50),
ADD COLUMN IF NOT EXISTS cpf_cnpj VARCHAR(20),
ADD COLUMN IF NOT EXISTS legal_name VARCHAR(255),
ADD COLUMN IF NOT EXISTS address TEXT,
ADD COLUMN IF NOT EXISTS payment_terms TEXT;

-- 2. Extend products table
ALTER TABLE products
ADD COLUMN IF NOT EXISTS first_seen TIMESTAMPTZ DEFAULT now(),
ADD COLUMN IF NOT EXISTS total_orders INTEGER DEFAULT 0;

-- 3. Adjust amazon_orders table
DO $$ 
BEGIN 
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='amazon_orders' AND column_name='commission') THEN
        ALTER TABLE amazon_orders RENAME COLUMN commission TO amazon_commission;
    END IF;
END $$;

ALTER TABLE amazon_orders
ADD COLUMN IF NOT EXISTS partner_commission DECIMAL(10,2) DEFAULT 0.00,
ADD COLUMN IF NOT EXISTS status VARCHAR(50) DEFAULT 'processed';

-- 4. Enhance payouts table
DO $$ 
BEGIN 
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='payouts' AND column_name='payout_amount') THEN
        ALTER TABLE payouts RENAME COLUMN payout_amount TO amount;
    END IF;
END $$;

ALTER TABLE payouts
ADD COLUMN IF NOT EXISTS payment_method VARCHAR(50),
ADD COLUMN IF NOT EXISTS pix_key VARCHAR(255),
ADD COLUMN IF NOT EXISTS invoice_url TEXT,
ADD COLUMN IF NOT EXISTS paid_at TIMESTAMPTZ;
"""

def apply():
    conn = None
    try:
        print(f"Connecting to database...")
        conn = psycopg2.connect(db_url)
        cur = conn.cursor()
        
        print("Applying migration 002...")
        cur.execute(migration_sql)
        
        conn.commit()
        print("Migration 002 applied successfully!")
        cur.close()
    except Exception as e:
        print(f"Error applying migration: {e}")
    finally:
        if conn:
            conn.close()

if __name__ == "__main__":
    apply()
