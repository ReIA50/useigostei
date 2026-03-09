from pydantic import BaseModel
from typing import Optional


class ProductCreate(BaseModel):
    asin: str
    title: str
    category: Optional[str] = None
    price: Optional[float] = None
    image_url: Optional[str] = None
    review_url: Optional[str] = None
    status: str = "active"


class ProductUpdate(BaseModel):
    title: Optional[str] = None
    category: Optional[str] = None
    price: Optional[float] = None
    image_url: Optional[str] = None
    review_url: Optional[str] = None
    status: Optional[str] = "active"
