from fastapi import APIRouter, Query
from database import supabase
from utils.pagination import build_range, paginate_query

router = APIRouter(prefix="/api/integrations", tags=["integrations"])

# Supported integrations and their default configs
SUPPORTED_INTEGRATIONS = [
    {"key": "amazon_associates", "name": "Amazon Associates", "category": "affiliate", "icon": "ShoppingCart"},
    {"key": "wordpress", "name": "WordPress", "category": "cms", "icon": "Globe"},
    {"key": "ga4", "name": "Google Analytics 4", "category": "analytics", "icon": "BarChart"},
    {"key": "gtm", "name": "Google Tag Manager", "category": "analytics", "icon": "Code"},
    {"key": "n8n", "name": "n8n Automation", "category": "automation", "icon": "Workflow"},
    {"key": "github", "name": "GitHub", "category": "devops", "icon": "Github"},
]


@router.get("")
async def list_integrations():
    """List all available integrations with their connection status."""
    # Try to get saved integration configs
    result = supabase.table("integrations").select("*").execute()
    saved = {item["key"]: item for item in (result.data or [])}

    integrations = []
    for integration in SUPPORTED_INTEGRATIONS:
        saved_data = saved.get(integration["key"], {})
        integrations.append({
            **integration,
            "status": saved_data.get("status", "disconnected"),
            "config": saved_data.get("config", {}),
            "last_sync": saved_data.get("last_sync"),
        })

    return integrations


@router.post("/{key}/connect")
async def connect_integration(key: str, config: dict = {}):
    """Save integration configuration (structural — actual connection is mocked for MVP)."""
    valid_keys = {i["key"] for i in SUPPORTED_INTEGRATIONS}
    if key not in valid_keys:
        from fastapi import HTTPException
        raise HTTPException(status_code=400, detail=f"Unknown integration: {key}")

    existing = supabase.table("integrations").select("id").eq("key", key).limit(1).execute()

    if existing.data:
        result = supabase.table("integrations").update({
            "status": "connected",
            "config": config,
        }).eq("key", key).execute()
    else:
        result = supabase.table("integrations").insert({
            "key": key,
            "status": "connected",
            "config": config,
        }).execute()

    return {"status": "connected", "key": key}


@router.post("/{key}/disconnect")
async def disconnect_integration(key: str):
    supabase.table("integrations").update({"status": "disconnected"}).eq("key", key).execute()
    return {"status": "disconnected", "key": key}
