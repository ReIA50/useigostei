from database import supabase
from utils.pagination import build_range, paginate_query


async def log_action(
    actor_id: str,
    action: str,
    target_type: str,
    target_id: str,
    details: dict | None = None,
    ip_address: str | None = None,
) -> dict:
    data = {
        "actor_id": actor_id,
        "action": action,
        "target_type": target_type,
        "target_id": target_id,
        "details": details or {},
        "ip_address": ip_address,
    }
    result = supabase.table("audit_logs").insert(data).execute()
    return result.data[0] if result.data else {}


async def list_audit_logs(
    page: int = 1,
    per_page: int = 20,
    action: str | None = None,
    actor_id: str | None = None,
) -> dict:
    start, end = build_range(page, per_page)
    query = supabase.table("audit_logs").select("*, partner_users(name, email)", count="exact")

    if action:
        query = query.eq("action", action)
    if actor_id:
        query = query.eq("actor_id", actor_id)

    query = query.order("created_at", desc=True).range(start, end)
    result = query.execute()
    return paginate_query(result.data, result.count or 0, page, per_page)
