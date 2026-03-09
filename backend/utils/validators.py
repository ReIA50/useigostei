import re
from fastapi import HTTPException


def validate_asin(asin: str) -> str:
    pattern = r"^[A-Z0-9]{10}$"
    if not re.match(pattern, asin):
        raise HTTPException(status_code=400, detail=f"Invalid ASIN format: {asin}")
    return asin


def validate_tracking_id(tracking_id: str) -> str:
    pattern = r"^[a-zA-Z0-9_-]{3,50}$"
    if not re.match(pattern, tracking_id):
        raise HTTPException(status_code=400, detail=f"Invalid tracking_id format: {tracking_id}")
    return tracking_id


def validate_slug(slug: str) -> str:
    pattern = r"^[a-z0-9][a-z0-9-]{1,48}[a-z0-9]$"
    if not re.match(pattern, slug):
        raise HTTPException(status_code=400, detail=f"Invalid slug format: {slug}")
    return slug


def validate_email(email: str) -> str:
    pattern = r"^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$"
    if not re.match(pattern, email):
        raise HTTPException(status_code=400, detail=f"Invalid email format: {email}")
    return email
