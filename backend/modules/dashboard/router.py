from fastapi import APIRouter, Request, Query
from typing import Optional
from modules.dashboard import service

router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])


def _resolve_partner_id(request: Request, query_partner_id: Optional[str]) -> Optional[str]:
    """
    Se o usuário for partner, força o partner_id do header X-Partner-Id.
    Se for admin, usa o query param livremente.
    """
    if request.state.user_role == "partner":
        return request.headers.get("X-Partner-Id") or query_partner_id
    return query_partner_id


@router.get("/summary")
async def dashboard_summary(
    request: Request,
    days: int = Query(30, ge=1, le=365, description="Período em dias (1=hoje, 7, 30)"),
    partner_id: Optional[str] = Query(None, description="Filtrar por partner UUID"),
):
    """
    KPIs principais do dashboard:
    - total_clicks
    - total_orders
    - conversion_rate (%)
    - total_commission (R$)
    """
    effective_partner_id = _resolve_partner_id(request, partner_id)
    return await service.get_summary(days=days, partner_id=effective_partner_id)


@router.get("/articles")
async def dashboard_articles(
    request: Request,
    days: int = Query(30, ge=1, le=365),
    partner_id: Optional[str] = Query(None),
):
    """Performance agrupada por article_slug."""
    effective_partner_id = _resolve_partner_id(request, partner_id)
    data = await service.get_articles_performance(days=days, partner_id=effective_partner_id)
    return {"items": data, "total": len(data)}


@router.get("/products")
async def dashboard_products(
    request: Request,
    days: int = Query(30, ge=1, le=365),
    partner_id: Optional[str] = Query(None),
):
    """Performance agrupada por ASIN."""
    effective_partner_id = _resolve_partner_id(request, partner_id)
    data = await service.get_products_performance(days=days, partner_id=effective_partner_id)
    return {"items": data, "total": len(data)}


@router.get("/publishers")
async def dashboard_publishers(
    request: Request,
    days: int = Query(30, ge=1, le=365),
    partner_id: Optional[str] = Query(None),
):
    """Performance agrupada por publisher (partner)."""
    effective_partner_id = _resolve_partner_id(request, partner_id)
    data = await service.get_publishers_performance(days=days, partner_id=effective_partner_id)
    return {"items": data, "total": len(data)}
