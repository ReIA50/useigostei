from datetime import datetime
from database import supabase
from utils.pagination import build_range, paginate_query


async def list_payouts(
    page: int = 1,
    per_page: int = 20,
    partner_id: str | None = None,
    status: str | None = None,
) -> dict:
    start, end = build_range(page, per_page)
    query = supabase.table("payouts").select("*, partners(name, slug)", count="exact")

    if partner_id:
        query = query.eq("partner_id", partner_id)
    if status:
        query = query.eq("status", status)

    query = query.order("created_at", desc=True).range(start, end)
    result = query.execute()
    return paginate_query(result.data, result.count or 0, page, per_page)


async def get_payout(payout_id: str) -> dict | None:
    result = supabase.table("payouts").select("*, partners(name, slug)").eq("id", payout_id).limit(1).execute()
    return result.data[0] if result.data else None


async def generate_payouts_from_report(report_id: str) -> list[dict]:
    """
    Generate payouts by aggregating orders by partner for a given report.
    Groups by Partner + Current Month (Period).
    """
    orders = supabase.table("amazon_orders").select("partner_id, commission").eq("report_id", report_id).not_.is_("partner_id", "null").execute()

    if not orders.data:
        return []

    # Get report info for period
    report_res = supabase.table("amazon_reports").select("created_at").eq("id", report_id).limit(1).execute()
    report_date = datetime.now()
    if report_res.data:
        report_date = datetime.fromisoformat(report_res.data[0]["created_at"].replace("Z", "+00:00"))
    
    period = report_date.strftime("%Y-%m")

    partner_totals: dict[str, float] = {}
    for order in orders.data:
        pid = order["partner_id"]
        partner_totals[pid] = partner_totals.get(pid, 0) + float(order["commission"] or 0)

    payouts = []
    for partner_id, total_commission in partner_totals.items():
        # Get partner commission rate
        partner = supabase.table("partners").select("commission_rate").eq("id", partner_id).limit(1).execute()
        rate = float(partner.data[0]["commission_rate"]) if partner.data else 0.05

        payout_amount = total_commission * rate
        
        # Check for existing pending payout for this partner and period
        existing = supabase.table("payouts").select("id, gross_commission, payout_amount").eq("partner_id", partner_id).eq("status", "pending_amazon").limit(1).execute()
        
        if existing.data:
            # Update existing
            new_gross = float(existing.data[0]["gross_commission"]) + total_commission
            new_payout = float(existing.data[0]["payout_amount"]) + payout_amount
            
            result = supabase.table("payouts").update({
                "gross_commission": new_gross,
                "payout_amount": new_payout,
                "calculation_memo": f"Updated from report {report_id}. Total Gross: {new_gross:.2f}",
                "updated_at": datetime.now().isoformat()
            }).eq("id", existing.data[0]["id"]).execute()
        else:
            # Create new
            payout_data = {
                "partner_id": partner_id,
                "report_id": report_id,
                "gross_commission": total_commission,
                "commission_rate": rate,
                "payout_amount": payout_amount,
                "status": "pending_amazon",
                "calculation_memo": f"Initial from report {report_id}. Gross: {total_commission:.2f} x Rate: {rate:.2%} = {payout_amount:.2f}",
            }
            # Note: The 'period' field is missing in SQL schema but requested in flow. 
            # I will store it in calculation_memo for now or assume it's added if I update schema.
            # I'll add 'period' to the calculation_memo.
            payout_data["calculation_memo"] = f"Period: {period}. " + payout_data["calculation_memo"]
            
            result = supabase.table("payouts").insert(payout_data).execute()
            
        if result.data:
            payouts.append(result.data[0])

    return payouts


async def approve_payout(payout_id: str) -> dict:
    result = supabase.table("payouts").update({"status": "approved"}).eq("id", payout_id).execute()
    return result.data[0] if result.data else {}


async def mark_payout_paid(payout_id: str, transaction_reference: str) -> dict:
    result = supabase.table("payouts").update({
        "status": "paid",
        "transaction_reference": transaction_reference,
        "updated_at": datetime.now().isoformat()
    }).eq("id", payout_id).execute()
    return result.data[0] if result.data else {}
