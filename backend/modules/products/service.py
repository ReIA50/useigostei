from database import supabase
from modules.products.schemas import ProductCreate, ProductUpdate
from utils.pagination import build_range, paginate_query


def _map_product_from_db(product: dict) -> dict:
    if not product: return {}
    return {
        **product,
        "status": "active" if product.get("is_active") else "inactive",
    }


async def list_products(page: int = 1, per_page: int = 20, search: str | None = None) -> dict:
    start, end = build_range(page, per_page)
    query = supabase.table("products").select("*", count="exact")
    if search:
        query = query.ilike("title", f"%{search}%")
    query = query.order("created_at", desc=True).range(start, end)
    result = query.execute()
    mapped_data = [_map_product_from_db(p) for p in result.data]
    return paginate_query(mapped_data, result.count or 0, page, per_page)


async def get_product(product_id: str) -> dict | None:
    result = supabase.table("products").select("*").eq("id", product_id).limit(1).execute()
    return _map_product_from_db(result.data[0]) if result.data else None


async def get_product_by_asin(asin: str) -> dict | None:
    result = supabase.table("products").select("*").eq("asin", asin).limit(1).execute()
    return _map_product_from_db(result.data[0]) if result.data else None


async def get_product_by_slug(slug: str) -> dict | None:
    result = supabase.table("products").select("*").eq("slug", slug).limit(1).execute()
    return _map_product_from_db(result.data[0]) if result.data else None


async def create_product(data: ProductCreate) -> dict:
    dump = data.model_dump()
    db_data = {k: v for k, v in dump.items() if k != "status"}
    if "status" in dump:
        db_data["is_active"] = True if dump["status"] == "active" else False
        
    result = supabase.table("products").insert(db_data).execute()
    return _map_product_from_db(result.data[0])


async def update_product(product_id: str, data: ProductUpdate) -> dict:
    dump = {k: v for k, v in data.model_dump().items() if v is not None}
    db_data = {k: v for k, v in dump.items() if k != "status"}
    if "status" in dump:
        db_data["is_active"] = True if dump["status"] == "active" else False
        
    result = supabase.table("products").update(db_data).eq("id", product_id).execute()
    return _map_product_from_db(result.data[0]) if result.data else {}


async def list_detected_products(page: int = 1, per_page: int = 20) -> dict:
    start, end = build_range(page, per_page)
    query = supabase.table("products").select("*", count="exact").eq("source", "detected")
    query = query.order("created_at", desc=True).range(start, end)
    result = query.execute()
    mapped_data = [_map_product_from_db(p) for p in result.data]
    return paginate_query(mapped_data, result.count or 0, page, per_page)
