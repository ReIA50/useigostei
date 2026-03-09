import os
from supabase import create_client
from dotenv import load_dotenv

load_dotenv()

def check_users():
    url = os.environ.get("SUPABASE_URL")
    key = os.environ.get("SUPABASE_SERVICE_KEY")
    supabase = create_client(url, key)
    
    try:
        res = supabase.table("partner_users").select("*").execute()
        print(f"Users found: {res.data}")
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    check_users()
