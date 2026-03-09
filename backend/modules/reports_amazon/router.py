from fastapi import APIRouter, HTTPException, Request, UploadFile, File, Query
from modules.reports_amazon import service
from modules.audit.service import log_action

router = APIRouter(prefix="/api/reports", tags=["reports"])


@router.get("")
async def list_reports(page: int = Query(1, ge=1), per_page: int = Query(20, ge=1, le=100)):
    return await service.list_reports(page, per_page)


@router.post("/upload")
async def upload_report(request: Request, file: UploadFile = File(...)):
    if request.state.user_role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")

    if not file.filename or not file.filename.endswith((".csv", ".tsv", ".txt")):
        raise HTTPException(status_code=400, detail="Only CSV/TSV files are accepted")

    content = await file.read()
    result = await service.upload_and_parse_report(content, file.filename, request.state.user_id)

    await log_action(
        actor_id=request.state.user_id,
        action="report_imported",
        target_type="amazon_report",
        target_id=result["report_id"],
        details={
            "filename": file.filename,
            "total_rows": result["total_rows"],
            "matched_rows": result["matched_rows"],
        },
    )

    return result


@router.get("/orders")
async def list_orders(
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
    partner_id: str | None = None,
    report_id: str | None = None,
):
    return await service.list_orders(page, per_page, partner_id, report_id)
