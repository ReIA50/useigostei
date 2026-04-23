import { LucideIcon } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2 } from "lucide-react";

interface KpiCardProps {
    title: string;
    value: string | number;
    icon: LucideIcon;
    iconColor?: string;
    subLabel?: string;
    isLoading?: boolean;
}

export function KpiCard({
    title,
    value,
    icon: Icon,
    iconColor = "text-blue-500",
    subLabel = "Últimos 30 dias",
    isLoading = false,
}: KpiCardProps) {
    return (
        <Card className="border-slate-800 bg-slate-900 shadow-xl shadow-black/20">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-slate-400">
                    {title}
                </CardTitle>
                <Icon className={`h-4 w-4 ${iconColor}`} />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold text-white font-mono min-h-[2rem] flex items-center">
                    {isLoading ? (
                        <Loader2 className="h-5 w-5 animate-spin text-slate-500" />
                    ) : (
                        value
                    )}
                </div>
                <p className="text-[10px] text-slate-500 mt-1 uppercase tracking-tight">
                    {subLabel}
                </p>
            </CardContent>
        </Card>
    );
}
