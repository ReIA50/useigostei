import psycopg2

def migrate():
    try:
        conn = psycopg2.connect("postgresql://postgres:postgres@localhost:54322/postgres")
        cur = conn.cursor()
        
        print("Adding columns slug and contact_email to partners table...")
        cur.execute("ALTER TABLE partners ADD COLUMN IF NOT EXISTS slug VARCHAR(100) UNIQUE;")
        cur.execute("ALTER TABLE partners ADD COLUMN IF NOT EXISTS contact_email VARCHAR(255);")
        
        conn.commit()
        print("Migration successful.")
        cur.close()
        conn.close()
    except Exception as e:
        print("Error during migration:", e)

if __name__ == "__main__":
    migrate()
