const BACKEND_URL = process.env.BACKEND_URL || "http://localhost:8000";

export async function backendFetch(path: string, options: RequestInit = {}) {
    const isServer = typeof window === "undefined";

    if (isServer) {
        // SERVER SIDE: Direct call to backend with session headers
        const { getIronSession } = await import("iron-session");
        const { cookies } = await import("next/headers");
        const { sessionOptions } = await import("./session");

        const session = await getIronSession<any>(await cookies(), sessionOptions);

        if (!session.isLoggedIn) {
            throw new Error("Unauthorized");
        }

        const headers = new Headers(options.headers);
        headers.set("X-User-Id", session.userId);
        headers.set("X-User-Role", session.role);
        if (session.partnerId) {
            headers.set("X-Partner-Id", session.partnerId);
        }

        const url = `${BACKEND_URL}${path.startsWith("/") ? "" : "/"}${path}`;
        const response = await fetch(url, {
            ...options,
            headers,
        });

        if (!response.ok) {
            const errorBody = await response.json().catch(() => ({}));
            const error = new Error(errorBody.detail || `Backend error: ${response.status}`);
            (error as any).status = response.status;
            throw error;
        }

        return response.json();
    } else {
        // CLIENT SIDE: Call via Next.js proxy to include cookies and skip server-only imports
        // Mapping /api/* to /api/proxy/*
        const proxyPath = path.startsWith("/api/") 
            ? path.replace("/api/", "/api/proxy/") 
            : `/api/proxy${path.startsWith("/") ? "" : "/"}${path}`;
        
        const response = await fetch(proxyPath, {
            ...options,
        });

        if (!response.ok) {
            const errorBody = await response.json().catch(() => ({}));
            const error = new Error(errorBody.detail || `Proxy error: ${response.status}`);
            (error as any).status = response.status;
            throw error;
        }

        return response.json();
    }
}
export async function publicBackendFetch(path: string, options: RequestInit = {}) {
    const isServer = typeof window === "undefined";

    if (isServer) {
        const url = `${BACKEND_URL}${path.startsWith("/") ? "" : "/"}${path}`;
        const response = await fetch(url, {
            ...options,
        });

        if (!response.ok) {
            const errorBody = await response.json().catch(() => ({}));
            const error = new Error(errorBody.detail || `Backend error: ${response.status}`);
            (error as any).status = response.status;
            throw error;
        }

        return response.json();
    } else {
        // CLIENT SIDE: Call via Next.js proxy
        const proxyPath = path.startsWith("/api/") 
            ? path.replace("/api/", "/api/proxy/") 
            : `/api/proxy${path.startsWith("/") ? "" : "/"}${path}`;
        
        const response = await fetch(proxyPath, {
            ...options,
        });

        if (!response.ok) {
            const errorBody = await response.json().catch(() => ({}));
            const error = new Error(errorBody.detail || `Proxy error: ${response.status}`);
            (error as any).status = response.status;
            throw error;
        }

        return response.json();
    }
}
