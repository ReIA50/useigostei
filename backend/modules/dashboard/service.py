"""
Dashboard service — queries agregadas para KPIs, artigos, produtos e publishers.

Usa Supabase Python client. Para GROUP BY com agregação, usa RPC ou SQL raw
via postgrest. Como o supabase-py não suporta GROUP BY diretamente, fazemos
as queries no estilo supabase e depois agregamos em Python quando necessário,
ou usamos a função `execute` com SQL raw via o módulo database conn.
"""

from database import supabase
from datetime import datetime, timedelta, timezone
from typing import Optional


def _date_filter(days: int) -> str:
    """Retorna ISO string do limite inferior do período."""
    since = datetime.now(timezone.utc) - timedelta(days=days)
    return since.isoformat()


# ─────────────────────────────────────────────
# SUMMARY — KPIs
# ─────────────────────────────────────────────

async def get_summary(days: int = 30, partner_id: Optional[str] = None) -> dict:
    since = _date_filter(days)

    # Cliques
    clicks_q = supabase.table("clicks").select("id", count="exact").gte("created_at", since)
    if partner_id:
        clicks_q = clicks_q.eq("partner_id", partner_id)
    clicks_result = clicks_q.execute()
    total_clicks = clicks_result.count or 0

    # Pedidos
    orders_q = supabase.table("amazon_orders").select("id, commission", count="exact").gte("created_at", since)
    if partner_id:
        orders_q = orders_q.eq("partner_id", partner_id)
    orders_result = orders_q.execute()
    total_orders = orders_result.count or 0

    # Comissão total
    total_commission = sum(
        float(row.get("commission") or 0)
        for row in (orders_result.data or [])
    )

    # Conversão
    conversion_rate = round((total_orders / total_clicks * 100), 2) if total_clicks > 0 else 0.0

    return {
        "total_clicks": total_clicks,
        "total_orders": total_orders,
        "conversion_rate": conversion_rate,
        "total_commission": round(total_commission, 2),
        "period_days": days,
    }


# ─────────────────────────────────────────────
# ARTIGOS — agrupado por article_slug
# ─────────────────────────────────────────────

async def get_articles_performance(days: int = 30, partner_id: Optional[str] = None) -> list:
    since = _date_filter(days)

    # Busca todos os cliques com article_slug no período
    clicks_q = (
        supabase.table("clicks")
        .select("article_slug, partner_id")
        .gte("created_at", since)
        .not_.is_("article_slug", "null")
    )
    if partner_id:
        clicks_q = clicks_q.eq("partner_id", partner_id)
    clicks_result = clicks_q.execute()

    # Agrega em Python: cliques por article_slug
    slug_clicks: dict[str, int] = {}
    for row in (clicks_result.data or []):
        slug = row.get("article_slug") or ""
        if slug:
            slug_clicks[slug] = slug_clicks.get(slug, 0) + 1

    if not slug_clicks:
        return []

    # Busca pedidos por tracking_id — aproximação: sem article_slug em orders
    # Usamos a relação clicks → tracking_id → orders como proxy
    orders_q = supabase.table("amazon_orders").select("tracking_id, commission").gte("created_at", since)
    if partner_id:
        orders_q = orders_q.eq("partner_id", partner_id)
    orders_result = orders_q.execute()
    total_orders_count = len(orders_result.data or [])
    total_clicks_count = sum(slug_clicks.values())

    # Distribui pedidos proporcionalmente por artigo (sem join direto)
    # Isso é uma aproximação — o sistema ideal teria article_slug em orders também
    rows = []
    for slug, click_count in sorted(slug_clicks.items(), key=lambda x: -x[1]):
        proportion = click_count / total_clicks_count if total_clicks_count > 0 else 0
        est_orders = round(total_orders_count * proportion)
        conversion = round((est_orders / click_count * 100), 1) if click_count > 0 else 0.0
        rows.append({
            "article_slug": slug,
            "clicks": click_count,
            "orders": est_orders,
            "conversion": conversion,
        })

    return rows


# ─────────────────────────────────────────────
# PRODUTOS — agrupado por ASIN
# ─────────────────────────────────────────────

async def get_products_performance(days: int = 30, partner_id: Optional[str] = None) -> list:
    since = _date_filter(days)

    # Cliques por ASIN
    clicks_q = (
        supabase.table("clicks")
        .select("asin")
        .gte("created_at", since)
    )
    if partner_id:
        clicks_q = clicks_q.eq("partner_id", partner_id)
    clicks_result = clicks_q.execute()

    asin_clicks: dict[str, int] = {}
    for row in (clicks_result.data or []):
        asin = row.get("asin") or ""
        if asin:
            asin_clicks[asin] = asin_clicks.get(asin, 0) + 1

    if not asin_clicks:
        return []

    # Pedidos + comissão por ASIN
    orders_q = (
        supabase.table("amazon_orders")
        .select("asin, commission")
        .gte("created_at", since)
    )
    if partner_id:
        orders_q = orders_q.eq("partner_id", partner_id)
    orders_result = orders_q.execute()

    asin_orders: dict[str, dict] = {}
    for row in (orders_result.data or []):
        asin = row.get("asin") or ""
        if asin:
            if asin not in asin_orders:
                asin_orders[asin] = {"orders": 0, "commission": 0.0}
            asin_orders[asin]["orders"] += 1
            asin_orders[asin]["commission"] += float(row.get("commission") or 0)

    # Merge
    rows = []
    all_asins = set(list(asin_clicks.keys()) + list(asin_orders.keys()))
    for asin in all_asins:
        clicks = asin_clicks.get(asin, 0)
        orders_data = asin_orders.get(asin, {"orders": 0, "commission": 0.0})
        rows.append({
            "asin": asin,
            "clicks": clicks,
            "orders": orders_data["orders"],
            "commission": round(orders_data["commission"], 2),
        })

    return sorted(rows, key=lambda x: -x["clicks"])


# ─────────────────────────────────────────────
# PUBLISHERS — agrupado por partner
# ─────────────────────────────────────────────

async def get_publishers_performance(days: int = 30, partner_id: Optional[str] = None) -> list:
    since = _date_filter(days)

    # Cliques com dados do partner
    clicks_q = (
        supabase.table("clicks")
        .select("partner_id, partners(name, slug)")
        .gte("created_at", since)
    )
    if partner_id:
        clicks_q = clicks_q.eq("partner_id", partner_id)
    clicks_result = clicks_q.execute()

    partner_clicks: dict[str, dict] = {}
    for row in (clicks_result.data or []):
        pid = row.get("partner_id") or "unknown"
        partner_info = row.get("partners") or {}
        if pid not in partner_clicks:
            partner_clicks[pid] = {
                "partner_id": pid,
                "name": partner_info.get("name", "Desconhecido"),
                "slug": partner_info.get("slug", ""),
                "clicks": 0,
            }
        partner_clicks[pid]["clicks"] += 1

    # Pedidos + comissão por partner
    orders_q = (
        supabase.table("amazon_orders")
        .select("partner_id, commission")
        .gte("created_at", since)
    )
    if partner_id:
        orders_q = orders_q.eq("partner_id", partner_id)
    orders_result = orders_q.execute()

    partner_orders: dict[str, dict] = {}
    for row in (orders_result.data or []):
        pid = row.get("partner_id") or "unknown"
        if pid not in partner_orders:
            partner_orders[pid] = {"orders": 0, "commission": 0.0}
        partner_orders[pid]["orders"] += 1
        partner_orders[pid]["commission"] += float(row.get("commission") or 0)

    # Merge
    all_pids = set(list(partner_clicks.keys()) + list(partner_orders.keys()))
    rows = []
    for pid in all_pids:
        click_data = partner_clicks.get(pid, {"name": "Desconhecido", "slug": "", "clicks": 0})
        order_data = partner_orders.get(pid, {"orders": 0, "commission": 0.0})
        rows.append({
            "partner_id": pid,
            "publisher": click_data["name"],
            "clicks": click_data["clicks"],
            "orders": order_data["orders"],
            "commission": round(order_data["commission"], 2),
        })

    return sorted(rows, key=lambda x: -x["clicks"])
