"use client";

import { useState, useEffect } from "react";
import { useUser } from "@/context/user-context";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
    MousePointerClick,
    ShoppingCart,
    TrendingUp,
    DollarSign,
    Loader2,
    AlertCircle
} from "lucide-react";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { backendFetch } from "@/lib/backend-api";

export default function DashboardPage() {
    const { user } = useUser();
    const [stats, setStats] = useState<any>(null);
    const [orders, setOrders] = useState<any[]>([]);
    const [topPartners, setTopPartners] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        async function fetchDashboardData() {
            try {
                setIsLoading(true);
                // In a real app we might have a single /dashboard-stats endpoint
                // For MVP, we fetch from multiple
                const [clicksData, ordersData, partnersData] = await Promise.all([
                    backendFetch("/api/clicks/stats" + (user.role === 'partner' ? `?partner_id=${user.partnerId}` : "")),
                    backendFetch("/api/reports/orders?per_page=5" + (user.role === 'partner' ? `&partner_id=${user.partnerId}` : "")),
                    user.role === 'admin' ? backendFetch("/api/partners?per_page=4") : Promise.resolve({ items: [] })
                ]);

                setStats({
                    clicks: clicksData.total_clicks || 0,
                    orders: ordersData.total || 0,
                    conversion: clicksData.total_clicks > 0 ? ((ordersData.total / clicksData.total_clicks) * 100).toFixed(1) : "0",
                    revenue: ordersData.items?.reduce((acc: number, o: any) => acc + (o.commission || 0), 0) || 0
                });

                setOrders(ordersData.items || []);
                setTopPartners(partnersData.items || []);
            } catch (err: any) {
                console.error(err);
                // Ignore stats errors for now if not implemented fully
            } finally {
                setIsLoading(false);
            }
        }
        fetchDashboardData();
    }, [user]);

    const cards = [
        { title: "Cliques Totais", value: stats?.clicks || 0, icon: MousePointerClick, color: "text-blue-500" },
        { title: "Pedidos (Mês)", value: stats?.orders || 0, icon: ShoppingCart, color: "text-green-500" },
        { title: "Taxa de Conversão", value: `${stats?.conversion || 0}%`, icon: TrendingUp, color: "text-purple-500" },
        { title: "Comissões Totais", value: `R$ ${(stats?.revenue || 0).toFixed(2)}`, icon: DollarSign, color: "text-yellow-500" },
    ];

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div className="space-y-1">
                    <h1 className="text-3xl font-bold tracking-tight text-white line-clamp-1">
                        Olá, {user.name}!
                    </h1>
                    <p className="text-slate-400">Aqui está o resumo do que aconteceu hoje.</p>
                </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {cards.map((stat) => (
                    <Card key={stat.title} className="border-slate-800 bg-slate-900 shadow-xl shadow-black/20">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-slate-400">
                                {stat.title}
                            </CardTitle>
                            <stat.icon className={`h-4 w-4 ${stat.color}`} />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-white font-mono">
                                {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : stat.value}
                            </div>
                            <p className="text-[10px] text-slate-500 mt-1 uppercase tracking-tight">Visto nos últimos 30 dias</p>
                        </CardContent>
                    </Card>
                ))}
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
                <Card className="lg:col-span-4 border-slate-800 bg-slate-900 shadow-xl shadow-black/20">
                    <CardHeader>
                        <CardTitle className="text-white text-lg">Últimos Pedidos Reconciliados</CardTitle>
                        <CardDescription className="text-slate-500 text-xs">Vendas confirmadas via importação de CSV.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {isLoading ? (
                            <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-blue-500" /></div>
                        ) : orders.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-12 text-slate-600 gap-2">
                                <ShoppingCart className="h-8 w-8" />
                                <p className="text-sm">Nenhum pedido encontrado.</p>
                            </div>
                        ) : (
                            <Table>
                                <TableHeader className="border-slate-800">
                                    <TableRow className="border-slate-800 hover:bg-transparent">
                                        <TableHead className="text-slate-400 text-xs">ID Pedido</TableHead>
                                        <TableHead className="text-slate-400 text-xs text-nowrap">Produto (ASIN)</TableHead>
                                        <TableHead className="text-slate-400 text-xs">Comissão</TableHead>
                                        <TableHead className="text-slate-400 text-xs">Status</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {orders.map((order, idx) => (
                                        <TableRow key={order.id || idx} className="border-slate-800 hover:bg-slate-800/50">
                                            <TableCell className="font-medium text-slate-300 text-xs">#{order.order_id?.substring(0, 10)}...</TableCell>
                                            <TableCell className="text-slate-400 text-xs">
                                                <Badge variant="outline" className="border-slate-700 bg-slate-800 text-slate-300 font-mono">
                                                    {order.asin}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-green-400 font-mono font-bold text-xs">R$ {(order.commission || 0).toFixed(2)}</TableCell>
                                            <TableCell>
                                                <Badge className="bg-green-900/40 text-green-400 border-green-900/50 text-[10px] h-5">
                                                    Conciliado
                                                </Badge>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        )}
                    </CardContent>
                </Card>

                {user.role === 'admin' && (
                    <Card className="lg:col-span-3 border-slate-800 bg-slate-900 shadow-xl shadow-black/20">
                        <CardHeader>
                            <CardTitle className="text-white text-lg">Performance de Parceiros</CardTitle>
                            <CardDescription className="text-slate-500 text-xs">Parceiros com maior volume de tráfego.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            {isLoading ? (
                                <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-blue-500" /></div>
                            ) : topPartners.length === 0 ? (
                                <div className="text-center py-12 text-slate-600 text-sm">Sem dados de parceiros.</div>
                            ) : (
                                <div className="space-y-4">
                                    {topPartners.map((partner, idx) => (
                                        <div key={partner.id || idx} className="flex items-center gap-4 group">
                                            <div className="h-10 w-10 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-xs font-bold text-blue-400 group-hover:bg-blue-900/20 transition-colors">
                                                {partner.name?.substring(0, 2).toUpperCase()}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-medium text-slate-200 truncate">
                                                    {partner.name}
                                                </p>
                                                <div className="flex items-center gap-2 mt-0.5">
                                                    <span className="text-[10px] text-slate-500 bg-slate-800 px-1 rounded uppercase tracking-tighter">
                                                        {partner.total_clicks || 0} CLICKS
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="text-sm font-bold text-slate-300 font-mono">
                                                R$ {(partner.total_revenue || 0).toFixed(0)}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                )}
            </div>
        </div>
    );
}
