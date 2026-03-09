import { SessionOptions } from "iron-session";

export interface SessionData {
    userId: string;
    email: string;
    role: "admin" | "partner";
    partnerId?: string;
    name: string;
    isLoggedIn: boolean;
}

export const defaultSession: SessionData = {
    userId: "",
    email: "",
    role: "partner",
    name: "",
    isLoggedIn: false,
};

export const sessionOptions: SessionOptions = {
    password: process.env.SESSION_PASSWORD || "devpassworddevpassworddevpassword12",
    cookieName: "useigostei_session",
    cookieOptions: {
        secure: process.env.NODE_ENV === "production",
    },
};
