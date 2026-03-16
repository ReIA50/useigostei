---
description: Autonomous validation workflow for the UseiGostei Partner Router system
---

# Autonomous Validation Workflow

This workflow ensures the entire affiliate tracking system is operational by testing backend connectivity, API functionality, redirect logic, and database persistence.

## Steps

1. **Verify Backend**
   - Confirm server is up at `http://localhost:8001`.
   - Start if necessary: `uvicorn main:app --port 8001 --reload`.

2. **Verify API Endpoints**
   - Check `http://localhost:8001/docs`.
   - Ensure `/api/partners`, `/api/products`, `/api/clicks`, `/api/reports`, `/api/payouts`, and `/go/{asin}` are present.

3. **Create Test Partner**
   - POST to `/api/partners`:
     ```json
     {
       "name": "UseiGostei Blog",
       "slug": "useigostei",
       "tracking_id": "useigostei-20",
       "commission_rate": 0.05,
       "contact_email": "admin@useigostei.com"
     }
     ```
   - Verify persistence in Supabase `partners` table.

4. **Create Test Product**
   - POST to `/api/products`:
     ```json
     {
       "asin": "B0DGTKZ2S1",
       "title": "Test Product",
       "category": "test"
     }
     ```

5. **Test Router Redirect**
   - GET `http://localhost:8001/go/B0DGTKZ2S1?ref=useigostei`.
   - Expect redirect to `https://www.amazon.com.br/dp/B0DGTKZ2S1?tag=useigostei-20`.

6. **Validate Click Tracking**
   - Check Supabase `clicks` table for the matching ASIN and partner ID.

7. **Frontend Validation**
   - Ensure frontend is running at `http://localhost:3000`.
   - Start if necessary: `npm run dev` in `frontend/`.

8. **Generate Report**
   - Summarize all validation results.
