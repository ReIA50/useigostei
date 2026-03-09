from pydantic import BaseModel
from typing import Optional


class RouterRuleCreate(BaseModel):
    rule_type: str  # partner, campaign, default
    rule_value: str
    tracking_id: str
    priority: int = 0
    is_active: bool = True


class RouterRuleUpdate(BaseModel):
    rule_type: Optional[str] = None
    rule_value: Optional[str] = None
    tracking_id: Optional[str] = None
    priority: Optional[int] = None
    is_active: Optional[bool] = None
