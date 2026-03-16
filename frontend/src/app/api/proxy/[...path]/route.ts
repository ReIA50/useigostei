import { getIronSession } from "iron-session";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { sessionOptions, SessionData } from "@/lib/session";

const BACKEND_URL = process.env.BACKEND_URL || "http://localhost:8000";

export async function GET(
    request: Request,
    { params }: { params: Promise<{ path: string[] }> }
) {
    const resolvedParams = await params;
    return handleRequest(request, resolvedParams);
}

export async function POST(
    request: Request,
    { params }: { params: Promise<{ path: string[] }> }
) {
    const resolvedParams = await params;
    return handleRequest(request, resolvedParams);
}

async function handleRequest(
    request: Request,
    params: { path: string[] }
) {
    let session = await getIronSession<SessionData>(await cookies(), sessionOptions);

    // Support for "Admin Debug" mode if not logged in
    if (!session.isLoggedIn) {
        session = {
            userId: "debug-admin-id",
            email: "admin@useigostei.com.br",
            role: "admin",
            name: "Admin Debug",
            isLoggedIn: true,
        };
    }

    const path = params.path.join("/");
    const searchParams = new URL(request.url).search;
    const url = `${BACKEND_URL}/api/${path}${searchParams}`;

    const headers = new Headers();
    headers.set("X-User-Id", session.userId);
    headers.set("X-User-Role", session.role);
    if (session.partnerId) {
        headers.set("X-Partner-Id", session.partnerId);
    }
    
    const contentType = request.headers.get("content-type");
    if (contentType) {
        headers.set("content-type", contentType);
    }

    try {
        const body = request.method !== "GET" ? await request.arrayBuffer() : undefined;
        
        const response = await fetch(url, {
            method: request.method,
            headers,
            body,
        });

        const data = await response.json();
        return NextResponse.json(data, { status: response.status });
    } catch (error: any) {
        console.error("Proxy error:", error);
        return NextResponse.json({ detail: "Backend connection failed" }, { status: 502 });
    }
}
