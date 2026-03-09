from fastapi import APIRouter, Request, Query
from modules.clicks import service

router = APIRouter(prefix="/api/clicks", tags=["clicks"])


@router.get("")
async def list_clicks(
    request: Request,
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
    partner_id: str | None = None,
    asin: str | None = None,
):
    if request.state.user_role == "partner":
        # Partners only see their own clicks
        result = (
            __import__("database", fromlist=["supabase"])
            .supabase.table("partner_users")
            .select("partner_id")
            .eq("id", request.state.user_id)
            .limit(1)
            .execute()
        )
        if result.data:
            partner_id = result.data[0]["partner_id"]

    return await service.list_clicks(page, per_page, partner_id, asin)


@router.get("/stats")
async def click_stats(request: Request, partner_id: str | None = None):
    return await service.get_click_stats(partner_id)
