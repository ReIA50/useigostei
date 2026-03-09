"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { SessionData, defaultSession } from "@/lib/session";

interface UserContextType {
    user: SessionData;
    isLoading: boolean;
    refreshUser: () => Promise<void>;
}

const UserContext = createContext<UserContextType>({
    user: defaultSession,
    isLoading: true,
    refreshUser: async () => { },
});

export function UserProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<SessionData>(defaultSession);
    const [isLoading, setIsLoading] = useState(true);

    async function refreshUser() {
        try {
            const res = await fetch("/api/auth/me");
            const data = await res.json();
            setUser(data);
        } catch (error) {
            console.error("Failed to fetch user session", error);
            setUser(defaultSession);
        } finally {
            setIsLoading(false);
        }
    }

    useEffect(() => {
        refreshUser();
    }, []);

    return (
        <UserContext.Provider value={{ user, isLoading, refreshUser }}>
            {children}
        </UserContext.Provider>
    );
}

export const useUser = () => useContext(UserContext);
