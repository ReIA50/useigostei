from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from middleware.auth import AuthMiddleware
from config import get_settings

from modules.auth.router import router as auth_router
from modules.partners.router import router as partners_router
from modules.products.router import router as products_router
from modules.router.router import router as go_router
from modules.clicks.router import router as clicks_router
from modules.reports_amazon.router import router as reports_router
from modules.payouts.router import router as payouts_router
from modules.dashboard.router import router as dashboard_router
# from modules.audit.router import router as audit_router
# from modules.integrations.router import router as integrations_router

settings = get_settings()

app = FastAPI(
    title="UseiGostei Partner Router API",
    version="0.1.0",
    description="Affiliate partner management platform for Amazon reviews (MVP)",
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins.split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Auth middleware
app.add_middleware(AuthMiddleware)

# Register routers
app.include_router(auth_router)
app.include_router(partners_router)
app.include_router(products_router)
app.include_router(go_router)
app.include_router(clicks_router)
app.include_router(reports_router)
app.include_router(payouts_router)
app.include_router(dashboard_router)


@app.get("/health")
async def health_check():
    return {"status": "ok", "version": "0.1.0"}
