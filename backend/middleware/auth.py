from fastapi import Request, HTTPException
from starlette.middleware.base import BaseHTTPMiddleware


class AuthMiddleware(BaseHTTPMiddleware):
    UNPROTECTED_PATHS = {
        "/health",
        "/docs",
        "/openapi.json",
        "/redoc",
    }

    UNPROTECTED_PREFIXES = (
        "/go/",
        "/api/auth/",
        "/api/partners",  # permite usar Swagger sem header
        "/api/products",
    )

    async def dispatch(self, request: Request, call_next):
        from config import get_settings
        settings = get_settings()
        
        # Initialize request state
        request.state.user_id = None
        request.state.user_role = None

        path = request.url.path

        # Allow testing without headers if DEBUG=true (prioritized)
        if settings.debug:
            request.state.user_id = "debug-admin"
            request.state.user_role = "admin"
            return await call_next(request)

        if path in self.UNPROTECTED_PATHS:
            return await call_next(request)

        for prefix in self.UNPROTECTED_PREFIXES:
            if path.startswith(prefix):
                return await call_next(request)

        user_id = request.headers.get("X-User-Id")
        user_role = request.headers.get("X-User-Role")

        if not user_id:
            raise HTTPException(status_code=401, detail="Missing X-User-Id header")

        request.state.user_id = user_id
        request.state.user_role = user_role or "partner"

        return await call_next(request)
