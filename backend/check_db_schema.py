import os
import psycopg2
from dotenv import load_dotenv

dotenv_path = os.path.join(os.path.dirname(__file__), '.env')
load_dotenv(dotenv_path)

def check_schema():
    db_url = os.getenv("DATABASE_URL")
    print(f"Checking schema via: {db_url.split('@')[-1]}")
    try:
        conn = psycopg2.connect(db_url)
        cur = conn.cursor()
        
        tables = ["partners", "products", "clicks"]
        for table in tables:
            print(f"\nColumns for table '{table}':")
            cur.execute(f"SELECT column_name, data_type FROM information_schema.columns WHERE table_name = '{table}'")
            cols = cur.fetchall()
            for col in cols:
                print(f" - {col[0]} ({col[1]})")
        
        cur.close()
        conn.close()
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    check_schema()
