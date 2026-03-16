import os
import psycopg2
from dotenv import load_dotenv

# Path to .env in backend
dotenv_path = os.path.join(os.path.dirname(__file__), '.env')
load_dotenv(dotenv_path)

def test_connection():
    db_url = os.getenv("DATABASE_URL")
    if not db_url:
        print("[CRITICAL] DATABASE_URL not found in environment!")
        return

    print(f"Testing connection to: {db_url.split('@')[-1]}")
    try:
        conn = psycopg2.connect(db_url)
        cur = conn.cursor()
        
        tables = [
            "partners", "partner_users", "products", "reviews", 
            "clicks", "amazon_reports", "amazon_orders", "payouts"
        ]
        
        print("\nChecking tables:")
        for table in tables:
            try:
                cur.execute(f"SELECT COUNT(*) FROM {table}")
                count = cur.fetchone()[0]
                print(f"[OK] Table '{table}' exists ({count} rows).")
            except Exception as table_err:
                print(f"[FAIL] Table '{table}' error: {table_err}")
                conn.rollback()
        
        cur.close()
        conn.close()
        print("\nConnection test complete.")
    except Exception as e:
        print(f"\n[CRITICAL] Connection failed: {e}")

if __name__ == "__main__":
    test_connection()
