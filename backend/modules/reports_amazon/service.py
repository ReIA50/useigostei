import csv
import io
import re
from datetime import datetime
from database import supabase
from utils.pagination import build_range, paginate_query
from modules.partners.service import get_partner_by_tracking_id


async def list_reports(page: int = 1, per_page: int = 20) -> dict:
    start, end = build_range(page, per_page)
    query = supabase.table("amazon_reports").select("*", count="exact").order("created_at", desc=True).range(start, end)
    result = query.execute()
    return paginate_query(result.data, result.count or 0, page, per_page)


async def upload_and_parse_report(file_content: bytes, filename: str, uploaded_by: str) -> dict:
    """
    Parses Amazon Associates CSV/TSV and normalizes into amazon_orders.
    Handles field mappings for various Amazon report types.
    """
    # Create report record
    report_data = {
        "filename": filename,
        "uploaded_by": uploaded_by,
        "status": "processing",
        "total_rows": 0,
        "matched_rows": 0,
        "unmatched_rows": 0,
    }
    report_result = supabase.table("amazon_reports").insert(report_data).execute()
    if not report_result.data:
        raise Exception("Failed to create report record")
        
    report = report_result.data[0]
    report_id = report["id"]

    try:
        content = file_content.decode("utf-8")
        # Detect delimiter (comma or tab)
        dialect = csv.Sniffer().sniff(content[:1024]) if content else None
        delimiter = dialect.delimiter if dialect else ","
        
        # Fallback to common delimiters if sniffer fails
        if "\t" in content[:100] and "," not in content[:100]:
            delimiter = "\t"

        reader = csv.DictReader(io.StringIO(content), delimiter=delimiter)

        total_rows = 0
        matched_rows = 0
        unmatched_rows = 0
        orders_to_insert = []
        
        # Field mapping (robust to variations)
        MAPPINGS = {
            "tracking_id": ["Tracking ID", "tracking_id", "Tag", "TID"],
            "asin": ["ASIN", "asin", "Product ASIN"],
            "order_id": ["Order ID", "order_id", "external_id"],
            "product_name": ["Product Name", "product_name", "Title", "Item Name"],
            "quantity": ["Quantity", "quantity", "Items Shipped", "Ordered Items", "Shipped Items"],
            "revenue": ["Revenue", "revenue", "Price", "Amount"],
            "commission": ["Ad Fees", "commission", "Earnings", "Advertising Fee"],
            "date": ["Date", "date", "created_at"]
        }

        def get_field(row, key):
            for field in MAPPINGS[key]:
                if field in row:
                    return row[field]
            return ""

        for row in reader:
            if not any(row.values()): continue # skip empty
            
            total_rows += 1

            tracking_id = get_field(row, "tracking_id").strip()
            order_id = get_field(row, "order_id").strip()
            asin = get_field(row, "asin").strip()
            product_name = get_field(row, "product_name").strip()
            
            # Clean numeric fields
            def clean_num(val):
                if not val: return 0.0
                return float(re.sub(r'[^\d.]', '', str(val).replace(',', '.')))

            quantity = int(clean_num(get_field(row, "quantity")))
            revenue = clean_num(get_field(row, "revenue"))
            commission = clean_num(get_field(row, "commission"))

            # Find partner
            partner = await get_partner_by_tracking_id(tracking_id) if tracking_id else None
            partner_id = partner["id"] if partner else None

            if partner_id:
                matched_rows += 1
            else:
                unmatched_rows += 1

            orders_to_insert.append({
                "report_id": report_id,
                "order_id": order_id or f"GEN-{datetime.now().timestamp()}-{total_rows}",
                "tracking_id": tracking_id,
                "partner_id": partner_id,
                "asin": asin,
                "product_name": product_name[:500],
                "quantity": quantity,
                "revenue": revenue,
                "commission": commission,
            })

        # Batch insert orders (max 500 per call for stability)
        for i in range(0, len(orders_to_insert), 500):
            chunk = orders_to_insert[i:i + 500]
            if chunk:
                supabase.table("amazon_orders").insert(chunk).execute()

        # Update report status
        supabase.table("amazon_reports").update({
            "status": "completed",
            "total_rows": total_rows,
            "matched_rows": matched_rows,
            "unmatched_rows": unmatched_rows,
        }).eq("id", report_id).execute()

        # Auto-generate payouts after processing
        from modules.payouts.service import generate_payouts_from_report
        await generate_payouts_from_report(report_id)

        return {
            "report_id": report_id,
            "total_rows": total_rows,
            "matched_rows": matched_rows,
            "unmatched_rows": unmatched_rows,
            "status": "completed",
        }

    except Exception as exc:
        supabase.table("amazon_reports").update({
            "status": "failed",
            "error_message": str(exc),
        }).eq("id", report_id).execute()
        raise


async def list_orders(
    page: int = 1,
    per_page: int = 20,
    partner_id: str | None = None,
    report_id: str | None = None,
) -> dict:
    start, end = build_range(page, per_page)
    query = supabase.table("amazon_orders").select("*, partners(name, slug)", count="exact")

    if partner_id:
        query = query.eq("partner_id", partner_id)
    if report_id:
        query = query.eq("report_id", report_id)

    query = query.order("created_at", desc=True).range(start, end)
    result = query.execute()
    return paginate_query(result.data, result.count or 0, page, per_page)
