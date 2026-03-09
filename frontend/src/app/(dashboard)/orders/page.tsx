"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, ShoppingCart, Filter, Loader2, ArrowUpRight } from "lucide-react";
import { backendFetch } from "@/lib/backend-api";

export default function OrdersPage() {
    const [searchTerm, setSearchTerm] = useState("");
    const [orders, setOrders] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        async function fetchOrders() {
            try {
                setIsLoading(true);
                const data = await backendFetch("/api/reports/orders");
                setOrders(data.items || []);
            } catch (err: any) {
                setError(err.message || "Erro ao carregar pedidos");
            } finally {
                setIsLoading(false);
            }
        }
        fetchOrders();
    }, []);

    const filteredOrders = orders.filter(o =>
        o.order_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        o.asin?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        o.tracking_id?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold tracking-tight text-white">Pedidos Processados</h1>
            </div>

            <Card className="border-slate-800 bg-slate-900 shadow-2xl">
                <CardHeader className="pb-3">
                    <div className="flex items-center gap-4">
                        <div className="relative flex-1">
                            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-500" />
                            <Input
                                placeholder="Buscar por Order ID, ASIN ou Tracking ID..."
                                className="pl-9 border-slate-800 bg-slate-950 text-white"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <Button variant="outline" className="border-slate-800 text-slate-300">
                            <Filter className="mr-2 h-4 w-4" /> Filtros
                        </Button>
                    </div>
                </CardHeader>
                <CardContent>
                    {isLoading ? (
                        <div className="flex justify-center py-12">
                            <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
                        </div>
                    ) : error ? (
                        <div className="text-center py-8 text-red-400 font-mono text-xs">{error}</div>
                    ) : (
                        <Table>
                            <TableHeader className="border-slate-800">
                                <TableRow className="border-slate-800 hover:bg-transparent">
                                    <TableHead className="text-slate-400">Order ID</TableHead>
                                    <TableHead className="text-slate-400">Parceiro</TableHead>
                                    <TableHead className="text-slate-400">Produto</TableHead>
                                    <TableHead className="text-slate-400 text-right">Receita</TableHead>
                                    <TableHead className="text-slate-400 text-right">Comissão</TableHead>
                                    <TableHead className="text-slate-400">Status</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredOrders.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={6} className="text-center py-12 text-slate-500">
                                            Nenhum pedido encontrado. Importe um relatório CSV para começar.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    filteredOrders.map((order) => (
                                        <TableRow key={order.id} className="border-slate-800 hover:bg-slate-800/50 group">
                                            <TableCell>
                                                <div className="font-mono text-xs text-slate-300 flex items-center gap-2">
                                                    <ShoppingCart className="h-3 w-3 text-slate-500" />
                                                    {order.order_id}
                                                </div>
                                                <div className="text-[10px] text-slate-500 mt-0.5">TID: {order.tracking_id}</div>
                                            </TableCell>
                                            <TableCell>
                                                {order.partners ? (
                                                    <Badge variant="outline" className="border-blue-900 bg-blue-900/10 text-blue-400 text-[10px]">
                                                        {order.partners.name}
                                                    </Badge>
                                                ) : (
                                                    <Badge variant="outline" className="border-slate-700 bg-slate-800 text-slate-500 text-[10px]">
                                                        Não mapeado
                                                    </Badge>
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                <div className="text-xs text-slate-200 truncate max-w-[200px]">{order.product_name || 'Produto Amazon'}</div>
                                                <div className="text-[9px] text-slate-500 font-mono">ASIN: {order.asin}</div>
                                            </TableCell>
                                            <TableCell className="text-right text-slate-300 font-mono text-xs">
                                                R$ {(order.revenue || 0).toLocaleString()}
                                            </TableCell>
                                            <TableCell className="text-right text-green-400 font-mono text-xs font-bold">
                                                R$ {(order.commission || 0).toLocaleString()}
                                            </TableCell>
                                            <TableCell>
                                                <Badge variant="outline" className="border-green-900 bg-green-900/20 text-green-400 text-[9px] uppercase tracking-widest">
                                                    Shp
                                                </Badge>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
