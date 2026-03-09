import { getIronSession } from "iron-session";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { sessionOptions, SessionData } from "@/lib/session";

export async function POST(request: NextRequest) {
    const session = await getIronSession<SessionData>(await cookies(), sessionOptions);
    const { email, password } = await request.json();

    try {
        const backendUrl = process.env.BACKEND_URL || "http://localhost:8000";
        const res = await fetch(`${backendUrl}/api/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password }),
        });

        if (!res.ok) {
            const error = await res.json();
            return NextResponse.json({ message: error.detail || "Invalid credentials" }, { status: 401 });
        }

        const user = await res.json();

        session.userId = user.user_id;
        session.email = user.email;
        session.role = user.role;
        session.partnerId = user.partner_id;
        session.name = user.name;
        session.isLoggedIn = true;
        await session.save();

        return NextResponse.json(user);
    } catch (error) {
        console.error("Login error:", error);
        return NextResponse.json({ message: "Internal server error" }, { status: 500 });
    }
}
