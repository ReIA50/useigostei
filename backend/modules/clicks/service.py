from database import supabase
from utils.pagination import build_range, paginate_query


async def list_clicks(
    page: int = 1,
    per_page: int = 20,
    partner_id: str | None = None,
    asin: str | None = None,
) -> dict:
    start, end = build_range(page, per_page)
    query = supabase.table("clicks").select("*, partners(name, slug)", count="exact")

    if partner_id:
        query = query.eq("partner_id", partner_id)
    if asin:
        query = query.eq("asin", asin)

    query = query.order("created_at", desc=True).range(start, end)
    result = query.execute()
    return paginate_query(result.data, result.count or 0, page, per_page)


async def get_click_stats(partner_id: str | None = None) -> dict:
    query = supabase.table("clicks").select("id", count="exact")
    if partner_id:
        query = query.eq("partner_id", partner_id)
    result = query.execute()

    return {
        "total_clicks": result.count or 0,
    }
