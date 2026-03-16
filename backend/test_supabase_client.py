import os
from supabase import create_client, Client
from dotenv import load_dotenv

dotenv_path = os.path.join(os.path.dirname(__file__), '.env')
load_dotenv(dotenv_path)

def test_supabase_client():
    url = os.getenv("SUPABASE_URL")
    key = os.getenv("SUPABASE_SERVICE_KEY")
    
    if not url or not key:
        print("[CRITICAL] SUPABASE_URL or SUPABASE_SERVICE_KEY not found!")
        return

    print(f"Testing Supabase Client connection to: {url}")
    try:
        supabase: Client = create_client(url, key)
        
        tables = [
            "partners", "partner_users", "products", "reviews", 
            "clicks", "amazon_reports", "amazon_orders", "payouts"
        ]
        
        print("\nChecking tables via Supabase Client:")
        for table in tables:
            try:
                res = supabase.table(table).select("*", count="exact").limit(1).execute()
                count = res.count if res.count is not None else len(res.data)
                print(f"[OK] Table '{table}' accessible ({count} total rows).")
            except Exception as table_err:
                print(f"[FAIL] Table '{table}' error: {table_err}")
                
        print("\nSupabase Client test complete.")
    except Exception as e:
        print(f"\n[CRITICAL] Client connection failed: {e}")

if __name__ == "__main__":
    test_supabase_client()
