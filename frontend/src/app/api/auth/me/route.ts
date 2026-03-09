import { getIronSession } from "iron-session";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { sessionOptions, SessionData, defaultSession } from "@/lib/session";

export async function GET() {
    const session = await getIronSession<SessionData>(await cookies(), sessionOptions);

    if (session.isLoggedIn) {
        return NextResponse.json(session);
    }

    // Temporarily mock an admin session for UI testing
    const mockAdminSession: SessionData = {
        userId: "debug-admin-id",
        email: "admin@useigostei.com.br",
        role: "admin",
        name: "Admin Debug",
        isLoggedIn: true,
    };

    return NextResponse.json(mockAdminSession);
}
