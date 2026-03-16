import os
import psycopg2
from dotenv import load_dotenv

dotenv_path = os.path.join(os.path.dirname(__file__), '.env')
load_dotenv(dotenv_path)

def test_p():
    project_ref = "kohunsfadlonsyptibya"
    host = f"db.{project_ref}.supabase.co"
    passwords = ["postgres", "password", "kohunsfadlonsyptibya"]
    
    for p in passwords:
        url = f"postgresql://postgres:{p}@{host}:5432/postgres"
        print(f"Testing password: {p}")
        try:
            conn = psycopg2.connect(url)
            print("SUCCESS!")
            conn.close()
            return p
        except Exception as e:
            print(f"Failed: {e}")
    return None

if __name__ == "__main__":
    pw = test_p()
    if pw:
        print(f"\nCorrect password found: {pw}")
    else:
        print("\nCould not find correct password.")
