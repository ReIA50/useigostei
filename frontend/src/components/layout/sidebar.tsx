"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useUser } from "@/context/user-context";
import {
    LayoutDashboard,
    Users,
    Package,
    MousePointerClick,
    ShoppingCart,
    Receipt,
    FileBarChart,
    ArrowRightLeft,
    Megaphone,
    History,
    Link as LinkIcon,
    Settings,
    User as UserIcon,
    Puzzle,
} from "lucide-react";

interface MenuItem {
    title: string;
    href: string;
    icon: any;
    roles: ("admin" | "partner")[];
}

const menuItems: MenuItem[] = [
    { title: "Dashboard", href: "/dashboard", icon: LayoutDashboard, roles: ["admin", "partner"] },
    { title: "Parceiros", href: "/partners", icon: Users, roles: ["admin"] },
    { title: "Produtos", href: "/products", icon: Package, roles: ["admin"] },
    { title: "Cliques", href: "/clicks", icon: MousePointerClick, roles: ["admin"] },
    { title: "Pagamentos", href: "/payouts", icon: Receipt, roles: ["admin"] },
    { title: "Relatórios Amazon", href: "/reports", icon: FileBarChart, roles: ["admin"] },
];

export function Sidebar() {
    const pathname = usePathname();
    const { user } = useUser();

    const filteredItems = menuItems.filter(item => item.roles.includes(user.role));

    return (
        <aside className="fixed left-0 top-0 z-40 h-screen w-64 border-r border-slate-800 bg-slate-900 px-3 py-4">
            <div className="mb-8 px-4">
                <h1 className="text-xl font-bold tracking-tight text-white">UseiGostei</h1>
                <p className="text-xs text-slate-400">Partner Router MVP</p>
            </div>

            <nav className="space-y-1">
                {filteredItems.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={cn(
                                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all hover:bg-slate-800",
                                isActive ? "bg-slate-800 text-blue-400" : "text-slate-400 hover:text-white"
                            )}
                        >
                            <item.icon className={cn("h-4 w-4", isActive ? "text-blue-400" : "")} />
                            {item.title}
                        </Link>
                    );
                })}
            </nav>

            <div className="absolute bottom-4 left-0 w-full px-6">
                <div className="rounded-lg bg-slate-800/50 p-3">
                    <p className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">Role</p>
                    <p className="text-sm font-medium text-blue-400 capitalize">{user.role}</p>
                </div>
            </div>
        </aside>
    );
}
