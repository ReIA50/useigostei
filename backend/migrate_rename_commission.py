import psycopg2
import os
from dotenv import load_dotenv

load_dotenv()

db_url = os.getenv("DATABASE_URL")

migration_sql = """
-- Rename commission_percent to commission_rate in partners table
ALTER TABLE partners RENAME COLUMN commission_percent TO commission_rate;
"""

def apply():
    conn = None
    try:
        print(f"Connecting to database...")
        conn = psycopg2.connect(db_url)
        cur = conn.cursor()
        
        print("Applying migration to rename column...")
        cur.execute(migration_sql)
        
        conn.commit()
        print("Migration applied successfully!")
        cur.close()
    except Exception as e:
        print(f"Error applying migration: {e}")
    finally:
        if conn:
            conn.close()

if __name__ == "__main__":
    apply()
