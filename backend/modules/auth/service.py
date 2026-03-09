import hashlib
from database import supabase
from modules.auth.schemas import LoginResponse


async def authenticate_user(email: str, password: str) -> LoginResponse | None:
    password_hash = hashlib.sha256(password.encode()).hexdigest()

    result = (
        supabase.table("partner_users")
        .select("id, email, role, partner_id, name, password_hash")
        .eq("email", email)
        .eq("is_active", True)
        .limit(1)
        .execute()
    )

    if not result.data:
        return None

    user = result.data[0]

    if user["password_hash"] != password_hash:
        return None

    return LoginResponse(
        user_id=user["id"],
        email=user["email"],
        role=user["role"],
        partner_id=user.get("partner_id"),
        name=user["name"],
    )


async def get_user_by_id(user_id: str) -> dict | None:
    result = (
        supabase.table("partner_users")
        .select("id, email, role, partner_id, name, is_active")
        .eq("id", user_id)
        .limit(1)
        .execute()
    )

    if not result.data:
        return None

    return result.data[0]
