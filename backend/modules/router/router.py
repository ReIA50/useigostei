import hashlib
from datetime import datetime
from fastapi import APIRouter, Request, Response, Query
from fastapi.responses import RedirectResponse
from database import supabase
from config import get_settings
from modules.partners.service import get_partner_by_slug, get_partner_by_tracking_id

router = APIRouter(tags=["router"])

COOKIE_NAME = "ug_partner"
COOKIE_MAX_AGE = 30 * 24 * 60 * 60  # 30 days


def hash_ip(ip: str) -> str:
    return hashlib.sha256(ip.encode()).hexdigest()[:16]


def detect_device(user_agent: str) -> str:
    ua_lower = user_agent.lower()
    if "mobile" in ua_lower or "android" in ua_lower or "iphone" in ua_lower:
        return "mobile"
    if "tablet" in ua_lower or "ipad" in ua_lower:
        return "tablet"
    return "desktop"


@router.get("/go/{asin}")
async def redirect_to_amazon(
    asin: str,
    request: Request,
    ref: str | None = Query(None),
):
    settings = get_settings()
    partner_id = None
    tracking_id = settings.default_tracking_id
    source = "default"

    # 0. Check for X-Partner-Id header (common in Reverse Proxy integrations)
    header_partner_id = request.headers.get("x-partner-id")
    if header_partner_id:
        # We assume this is the partner's internal ID or tracking ID
        result = supabase.table("partners").select("id, tracking_id").or_(f"id.eq.{header_partner_id},tracking_id.eq.{header_partner_id}").eq("status", "active").limit(1).execute()
        if result.data:
            partner_id = result.data[0]["id"]
            tracking_id = result.data[0]["tracking_id"]
            source = "proxy_header"
            print(f"[LOG][PartnerLookup] Resolved by Proxy Header: {tracking_id}")

    # 1. Resolve partner by tracking_id (ref param)
    if not partner_id and ref:
        partner = await get_partner_by_tracking_id(ref)
        if partner:
            partner_id = partner["id"]
            tracking_id = partner["tracking_id"]
            source = "ref_param"
            print(f"[LOG][PartnerLookup] Resolved by trackingID: {tracking_id}")
        else:
            print(f"[LOG][PartnerLookup] TrackingID not found: {ref} (using default)")

    # 2. Check cookie if no partner from param
    if not partner_id:
        cookie_partner_id = request.cookies.get(COOKIE_NAME)
        if cookie_partner_id:
            result = supabase.table("partners").select("id, tracking_id").eq("id", cookie_partner_id).eq("status", "active").limit(1).execute()
            if result.data:
                partner_id = result.data[0]["id"]
                tracking_id = result.data[0]["tracking_id"]
                source = "cookie"
                print(f"[LOG][PartnerLookup] Resolved by cookieID: {partner_id}")

    # Record click
    user_agent = request.headers.get("user-agent", "")
    client_ip = request.client.host if request.client else "unknown"

    click_data = {
        "partner_id": partner_id,
        "asin": asin,
        "tracking_id": tracking_id,
        "device": detect_device(user_agent),
        "ip_hash": hash_ip(client_ip),
        "source": source,
        "created_at": datetime.utcnow().isoformat()
    }

    try:
        supabase.table("clicks").insert(click_data).execute()
        print(f"[LOG][ClickRecord] SUCCESS: partner_id={partner_id}, asin={asin}, tracking_id={tracking_id}, source={source}")
    except Exception as e:
        print(f"[LOG][ClickRecord] ERROR: {e}")

    # Build redirect URL
    amazon_url = f"https://www.amazon.com.br/dp/{asin}?tag={tracking_id}"
    print(f"[LOG][Redirect] Executing redirect to: {amazon_url}")

    response = RedirectResponse(url=amazon_url, status_code=302)
    
    # Set/refresh partner cookie
    if partner_id:
        response.set_cookie(
            key=COOKIE_NAME,
            value=partner_id,
            max_age=COOKIE_MAX_AGE,
            httponly=True,
            samesite="lax",
            secure=False,
        )

    return response
