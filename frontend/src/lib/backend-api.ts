import { getIronSession } from "iron-session";
import { cookies } from "next/headers";
import { sessionOptions, SessionData } from "./session";

const BACKEND_URL = process.env.BACKEND_URL || "http://localhost:8000";

export async function backendFetch(path: string, options: RequestInit = {}) {
    const session = await getIronSession<SessionData>(await cookies(), sessionOptions);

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
}
