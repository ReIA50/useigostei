from fastapi import APIRouter, HTTPException, Request, Query
from modules.partners.schemas import PartnerCreate, PartnerUpdate, PartnerUserCreate
from modules.partners import service
from modules.audit.service import log_action

router = APIRouter(prefix="/api/partners", tags=["partners"])


@router.get("")
async def list_partners(
    request: Request,
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
    search: str | None = None,
):
    if request.state.user_role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    return await service.list_partners(page, per_page, search)


@router.get("/{partner_id}")
async def get_partner(partner_id: str, request: Request):
    if request.state.user_role != "admin" and request.state.user_id != partner_id:
        raise HTTPException(status_code=403, detail="Access denied")
    partner = await service.get_partner(partner_id)
    if not partner:
        raise HTTPException(status_code=404, detail="Partner not found")
    return partner


@router.post("")
async def create_partner(payload: PartnerCreate, request: Request):
    if request.state.user_role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    partner = await service.create_partner(payload)
    print(f"[partners] created partner: {partner.get('slug')} with tracking_id: {partner.get('tracking_id')}")
    # await log_action(
    #     actor_id=request.state.user_id,
    #     action="partner_created",
    #     target_type="partner",
    #     target_id=partner["id"],
    #     details={"name": payload.name, "tracking_id": payload.tracking_id},
    # )
    return partner


@router.patch("/{partner_id}")
async def update_partner(partner_id: str, payload: PartnerUpdate, request: Request):
    if request.state.user_role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")

    existing = await service.get_partner(partner_id)
    if not existing:
        raise HTTPException(status_code=404, detail="Partner not found")

    changes = {k: v for k, v in payload.model_dump().items() if v is not None}
    partner = await service.update_partner(partner_id, payload)

    if "tracking_id" in changes:
        pass
        # await log_action(
        #     actor_id=request.state.user_id,
        #     action="tracking_id_changed",
        #     target_type="partner",
        #     target_id=partner_id,
        #     details={"old": existing["tracking_id"], "new": changes["tracking_id"]},
        # )

    if "commission_percent" in changes:
        pass
        # await log_action(
        #     actor_id=request.state.user_id,
        #     action="commission_changed",
        #     target_type="partner",
        #     target_id=partner_id,
        #     details={"old": existing["commission_percent"], "new": changes["commission_percent"]},
        # )

    return partner


@router.post("/{partner_id}/users")
async def create_user_for_partner(partner_id: str, payload: PartnerUserCreate, request: Request):
    if request.state.user_role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    user = await service.create_partner_user(
        name=payload.name,
        email=payload.email,
        password=payload.password,
        role="partner",
        partner_id=partner_id,
    )
    return {"id": user["id"], "email": user["email"]}
