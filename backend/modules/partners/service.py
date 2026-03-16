import hashlib
from database import supabase
from modules.partners.schemas import PartnerCreate, PartnerUpdate
from utils.pagination import build_range, paginate_query


def _map_partner_from_db(partner: dict) -> dict:
    if not partner: return {}
    return {
        **partner,
        "slug": partner.get("slug") or "pending-slug",
        "contact_email": partner.get("contact_email") or "pending@example.com",
        "website": partner.get("website"),
        "commission_rate": float(partner.get("commission_percent") or 0),
        "status": partner.get("status") or "active",
    }


async def list_partners(page: int = 1, per_page: int = 20, search: str | None = None) -> dict:
    start, end = build_range(page, per_page)

    query = supabase.table("partners").select("*", count="exact")

    if search:
        query = query.ilike("name", f"%{search}%")

    query = query.order("created_at", desc=True).range(start, end)
    result = query.execute()

    mapped_data = [_map_partner_from_db(p) for p in result.data]
    return paginate_query(mapped_data, result.count or 0, page, per_page)


async def get_partner(partner_id: str) -> dict | None:
    result = supabase.table("partners").select("*").eq("id", partner_id).limit(1).execute()
    return _map_partner_from_db(result.data[0]) if result.data else None


async def get_partner_by_slug(slug: str) -> dict | None:
    result = supabase.table("partners").select("*").eq("slug", slug).eq("status", "active").limit(1).execute()
    return _map_partner_from_db(result.data[0]) if result.data else None


async def get_partner_by_tracking_id(tracking_id: str) -> dict | None:
    result = supabase.table("partners").select("*").eq("tracking_id", tracking_id).eq("status", "active").limit(1).execute()
    return _map_partner_from_db(result.data[0]) if result.data else None


async def create_partner(data: PartnerCreate) -> dict:
    dump = data.model_dump()
    db_data = {
        "name": dump.get("name"),
        "slug": dump.get("slug"),
        "tracking_id": dump.get("tracking_id"),
        "contact_email": dump.get("contact_email"),
        "website": dump.get("website"),
        "commission_percent": dump.get("commission_rate") or 0.05,
        "status": "active",
    }
    result = supabase.table("partners").insert(db_data).execute()
    if not result.data:
        raise Exception("Failed to create partner")
    return _map_partner_from_db(result.data[0])


async def update_partner(partner_id: str, data: PartnerUpdate) -> dict:
    dump = {k: v for k, v in data.model_dump().items() if v is not None}
    
    db_data = {}
    if "name" in dump: db_data["name"] = dump["name"]
    if "tracking_id" in dump: db_data["tracking_id"] = dump["tracking_id"]
    if "website" in dump: db_data["website"] = dump["website"]
    if "commission_rate" in dump: db_data["commission_percent"] = dump["commission_rate"]
    if "status" in dump: db_data["status"] = dump["status"]
    if "contact_email" in dump: db_data["contact_email"] = dump["contact_email"]

    result = supabase.table("partners").update(db_data).eq("id", partner_id).execute()
    return _map_partner_from_db(result.data[0]) if result.data else {}


async def create_partner_user(name: str, email: str, password: str, role: str, partner_id: str | None) -> dict:
    password_hash = hashlib.sha256(password.encode()).hexdigest()
    data = {
        "name": name,
        "email": email,
        "password_hash": password_hash,
        "role": role,
        "partner_id": partner_id,
        "is_active": True,
    }
    result = supabase.table("partner_users").insert(data).execute()
    return result.data[0]
