import os
from supabase import create_client, Client
from dotenv import load_dotenv

dotenv_path = os.path.join(os.path.dirname(__file__), '.env')
load_dotenv(dotenv_path)

def check_cols():
    url = os.getenv("SUPABASE_URL")
    key = os.getenv("SUPABASE_SERVICE_KEY")
    supabase: Client = create_client(url, key)
    
    print("Checking 'clicks' table data:")
    try:
        res = supabase.table("clicks").select("*").limit(1).execute()
        if res.data:
            print(f"Sample data: {res.data[0]}")
            print(f"Columns: {res.data[0].keys()}")
        else:
            print("No data in 'clicks' to check columns.")
    except Exception as e:
        print(f"Error checking clicks: {e}")

    print("\nChecking 'products' table data:")
    try:
        res = supabase.table("products").select("*").limit(1).execute()
        if res.data:
            print(f"Sample data: {res.data[0]}")
            print(f"Columns: {res.data[0].keys()}")
        else:
            print("No data in 'products' to check columns.")
    except Exception as e:
        print(f"Error checking products: {e}")

if __name__ == "__main__":
    check_cols()
