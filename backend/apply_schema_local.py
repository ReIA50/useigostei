import psycopg2
import hashlib
import os
from dotenv import load_dotenv

load_dotenv()

# Use DATABASE_URL from .env
db_url = os.getenv("DATABASE_URL")

sql_schema = """
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS partners (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(100) NOT NULL UNIQUE,
    tracking_id VARCHAR(100) NOT NULL UNIQUE,
    commission_rate DECIMAL(5,4) NOT NULL DEFAULT 0.0500,
    contact_email VARCHAR(255) NOT NULL,
    website_url TEXT,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS partner_users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    partner_id UUID REFERENCES partners(id) ON DELETE SET NULL,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'partner' CHECK (role IN ('admin', 'partner')),
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
"""

def create_renata():
    email = "renata@renata.com"
    password = "renata" # The screenshot shows 6 dots
    password_hash = hashlib.sha256(password.encode()).hexdigest()
    
    conn = None
    try:
        print(f"Connecting to {db_url}...")
        conn = psycopg2.connect(db_url)
        cur = conn.cursor()
        
        print("Applying schema...")
        cur.execute(sql_schema)
        
        print(f"Upserting user {email}...")
        # Check if user exists
        cur.execute("SELECT id FROM partner_users WHERE email = %s", (email,))
        row = cur.fetchone()
        if row:
            cur.execute("UPDATE partner_users SET password_hash = %s WHERE email = %s", (password_hash, email))
        else:
            cur.execute("INSERT INTO partner_users (name, email, password_hash, role) VALUES (%s, %s, %s, %s)", ("Renata", email, password_hash, "admin"))
        
        conn.commit()
        print("Done!")
        cur.close()
    except Exception as e:
        print(f"Error: {e}")
    finally:
        if conn:
            conn.close()

if __name__ == "__main__":
    create_renata()
