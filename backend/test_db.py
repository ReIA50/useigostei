import asyncio
from database import supabase
from modules.partners.schemas import PartnerCreate

async def test():
    # If there's any data, we can see the keys
    res = supabase.table("partners").select("*").limit(1).execute()
    if res.data:
        print("Columns found from data:", res.data[0].keys())
    else:
        print("No data in partners table to infer columns.")
        # Try a few more potential names
        for col in ["id", "created_at", "email", "url", "active", "enabled"]:
            try:
                supabase.table("partners").select(col).limit(1).execute()
                print(f"Column '{col}' exists.")
            except:
                pass

if __name__ == "__main__":
    asyncio.run(test())

if __name__ == "__main__":
    asyncio.run(test())

if __name__ == "__main__":
    asyncio.run(test())
