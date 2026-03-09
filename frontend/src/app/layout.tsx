"use client";

import { UserProvider } from "@/context/user-context";
import "./globals.css";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" className="dark">
      <body className="antialiased bg-slate-950 text-slate-100">
        <UserProvider>
          {children}
        </UserProvider>
      </body>
    </html>
  );
}
