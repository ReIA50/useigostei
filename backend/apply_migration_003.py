import psycopg2
import os
from dotenv import load_dotenv

load_dotenv()

db_url = os.getenv("DATABASE_URL")

migration_sql = """
-- Migration 003: Public Article Support
ALTER TABLE products
ADD COLUMN IF NOT EXISTS slug VARCHAR(255) UNIQUE,
ADD COLUMN IF NOT EXISTS description TEXT,
ADD COLUMN IF NOT EXISTS specifications JSONB DEFAULT '{}'::jsonb;

-- Populate slug from ASIN if empty
UPDATE products SET slug = asin WHERE slug IS NULL;
"""

def apply():
    conn = None
    try:
        print(f"Connecting to database...")
        conn = psycopg2.connect(db_url)
        cur = conn.cursor()
        
        print("Applying migration 003...")
        cur.execute(migration_sql)
        
        conn.commit()
        print("Migration 003 applied successfully!")
        cur.close()
    except Exception as e:
        print(f"Error applying migration: {e}")
    finally:
        if conn:
            conn.close()

if __name__ == "__main__":
    apply()
