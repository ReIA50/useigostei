from fastapi import APIRouter, HTTPException, Request, Query
from pydantic import BaseModel
from modules.payouts import service
from modules.audit.service import log_action

router = APIRouter(prefix="/api/payouts", tags=["payouts"])


class PayPayout(BaseModel):
    transaction_reference: str


@router.get("")
async def list_payouts(
    request: Request,
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
    partner_id: str | None = None,
    status: str | None = None,
):
    return await service.list_payouts(page, per_page, partner_id, status)


@router.get("/{payout_id}")
async def get_payout(payout_id: str):
    payout = await service.get_payout(payout_id)
    if not payout:
        raise HTTPException(status_code=404, detail="Payout not found")
    return payout


@router.post("/generate/{report_id}")
async def generate_payouts(report_id: str, request: Request):
    if request.state.user_role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    payouts = await service.generate_payouts_from_report(report_id)
    return {"generated": len(payouts), "payouts": payouts}


@router.post("/{payout_id}/approve")
async def approve_payout(payout_id: str, request: Request):
    if request.state.user_role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    payout = await service.approve_payout(payout_id)

    await log_action(
        actor_id=request.state.user_id,
        action="payout_approved",
        target_type="payout",
        target_id=payout_id,
        details={"amount": payout.get("payout_amount")},
    )
    return payout


@router.post("/{payout_id}/pay")
async def mark_paid(payout_id: str, payload: PayPayout, request: Request):
    if request.state.user_role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    payout = await service.mark_payout_paid(payout_id, payload.transaction_reference)

    await log_action(
        actor_id=request.state.user_id,
        action="payout_paid",
        target_type="payout",
        target_id=payout_id,
        details={
            "amount": payout.get("payout_amount"),
            "transaction_reference": payload.transaction_reference,
        },
    )
    return payout
