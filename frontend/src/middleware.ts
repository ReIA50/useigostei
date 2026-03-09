import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getIronSession } from "iron-session";
import { sessionOptions, SessionData } from "@/lib/session";
import { cookies } from "next/headers";

const ADMIN_ONLY_ROUTES = [
    "/partners",
    "/products",
    "/clicks",
    "/orders",
    "/payouts",
    "/reports",
    "/router-rules",
    "/campaigns",
    "/audit",
    "/integrations",
    "/settings",
];

const PUBLIC_ROUTES = [
    "/login",
    "/forgot-password",
    "/access-denied",
    "/session-expired",
];

export async function middleware(request: NextRequest) {
    // Auth disabled temporarily in development for UI stability
    return NextResponse.next();
}

export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - api (API routes)
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         */
        "/((?!api|_next/static|_next/image|favicon.ico).*)",
    ],
};
