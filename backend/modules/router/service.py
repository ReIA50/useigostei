from database import supabase
from utils.pagination import build_range, paginate_query


async def list_router_rules(page: int = 1, per_page: int = 20) -> dict:
    start, end = build_range(page, per_page)
    query = supabase.table("router_rules").select("*", count="exact").order("created_at", desc=True).range(start, end)
    result = query.execute()
    return paginate_query(result.data, result.count or 0, page, per_page)


async def create_router_rule(data: dict) -> dict:
    result = supabase.table("router_rules").insert(data).execute()
    return result.data[0]


async def update_router_rule(rule_id: str, data: dict) -> dict:
    result = supabase.table("router_rules").update(data).eq("id", rule_id).execute()
    return result.data[0] if result.data else {}


async def delete_router_rule(rule_id: str) -> bool:
    supabase.table("router_rules").delete().eq("id", rule_id).execute()
    return True
