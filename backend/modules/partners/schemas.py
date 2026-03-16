from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class PartnerCreate(BaseModel):
    name: str
    slug: str
    tracking_id: str
    commission_rate: float = 0.05
    contact_email: str
    website: Optional[str] = None


class PartnerUpdate(BaseModel):
    name: Optional[str] = None
    tracking_id: Optional[str] = None
    commission_rate: Optional[float] = None
    contact_email: Optional[str] = None
    website: Optional[str] = None
    status: Optional[str] = "active"


class PartnerResponse(BaseModel):
    id: str
    name: str
    slug: str
    tracking_id: str
    commission_rate: float
    contact_email: str
    website: Optional[str]
    status: str = "active"
    total_clicks: int = 0
    total_revenue: float = 0.0
    created_at: str


class PartnerUserCreate(BaseModel):
    name: str
    email: str
    password: str
    role: str = "partner"
    partner_id: Optional[str] = None
