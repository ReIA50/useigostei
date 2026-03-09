from fastapi import APIRouter
from modules.auth.schemas import LoginRequest, LoginResponse
from modules.auth.service import authenticate_user
from fastapi import HTTPException

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/login", response_model=LoginResponse)
async def login(payload: LoginRequest):
    user = await authenticate_user(payload.email, payload.password)
    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    return user
