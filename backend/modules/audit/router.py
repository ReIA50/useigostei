from fastapi import APIRouter, Query

from modules.audit import service

router = APIRouter(prefix="/api/audit", tags=["audit"])


@router.get("")
async def list_audit_logs(
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
    action: str | None = None,
    actor_id: str | None = None,
):
    return await service.list_audit_logs(page, per_page, action, actor_id)
