import hashlib
import os
from supabase import create_client, Client
from dotenv import load_dotenv

load_dotenv()

url = os.environ.get("SUPABASE_URL")
key = os.environ.get("SUPABASE_SERVICE_KEY")
supabase: Client = create_client(url, key)

def create_user(email, password, name="Test User", role="admin"):
    password_hash = hashlib.sha256(password.encode()).hexdigest()
    data = {
        "name": name,
        "email": email,
        "password_hash": password_hash,
        "role": role,
        "is_active": True
    }
    try:
        print(f"Attempting to insert user {email}...")
        result = supabase.table("partner_users").insert(data).execute()
        print("Success!")
        print(result.data)
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    # Try to list users first
    try:
        print("Listing users...")
        res = supabase.table("partner_users").select("*").execute()
        print(f"Current users: {res.data}")
    except Exception as e:
        print(f"Error listing users: {e}")
        print("Table might be missing. Attempting to create user anyway...")
    
    create_user("renata@renata.com", "renata123", "Renata", "admin")
