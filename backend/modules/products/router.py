from fastapi import APIRouter, HTTPException, Request, Query
from modules.products.schemas import ProductCreate, ProductUpdate
from modules.products import service

router = APIRouter(prefix="/api/products", tags=["products"])


@router.get("")
async def list_products(page: int = Query(1, ge=1), per_page: int = Query(20, ge=1, le=100), search: str | None = None):
    return await service.list_products(page, per_page, search)


@router.get("/detected")
async def list_detected(page: int = Query(1, ge=1), per_page: int = Query(20, ge=1, le=100)):
    return await service.list_detected_products(page, per_page)


@router.get("/{product_id}")
async def get_product(product_id: str):
    product = await service.get_product(product_id)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product


@router.get("/slug/{slug}")
async def get_product_by_slug(slug: str):
    product = await service.get_product_by_slug(slug)
    if not product:
        raise HTTPException(status_code=404, detail="Article not found")
    return product


@router.post("")
async def create_product(payload: ProductCreate, request: Request):
    if request.state.user_role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    return await service.create_product(payload)


@router.patch("/{product_id}")
async def update_product(product_id: str, payload: ProductUpdate, request: Request):
    if request.state.user_role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    return await service.update_product(product_id, payload)
