"use client";

import { useState, useEffect } from "react";
import { useUser } from "@/context/user-context";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Wallet, DollarSign, Loader2, Calendar } from "lucide-react";
import { backendFetch } from "@/lib/backend-api";

export default function MyCommissionsPage() {
    const { user } = useUser();
    const [payouts, setPayouts] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        async function fetchPayouts() {
            if (!user.partnerId) return;
            try {
                setIsLoading(true);
                // Fetch payouts only for this partner
                const data = await backendFetch(`/api/payouts?partner_id=${user.partnerId}`);
                setPayouts(data || []);
            } catch (err) {
                console.error(err);
            } finally {
                setIsLoading(false);
            }
        }
        fetchPayouts();
    }, [user]);

    const approvedAmount = payouts
        .filter(p => p.status === 'approved')
        .reduce((acc, p) => acc + p.amount, 0);

    const totalPaid = payouts
        .filter(p => p.status === 'paid')
        .reduce((acc, p) => acc + p.amount, 0);

    return (
        <div className="space-y-6">
            <div className="space-y-1">
                <h1 className="text-3xl font-bold tracking-tight text-white">Minhas Comissões</h1>
                <p className="text-slate-400">Acompanhe seus rendimentos e histórico de pagamentos.</p>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
                <Card className="border-slate-800 bg-green-900/10 border-green-900/20 shadow-xl shadow-black/20">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-slate-300 uppercase tracking-tighter">Saldo Aprovado</CardTitle>
                        <Wallet className="h-4 w-4 text-green-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold text-white font-mono">
                            {isLoading ? <Loader2 className="h-6 w-6 animate-spin" /> : `R$ ${approvedAmount.toLocaleString()}`}
                        </div>
                        <p className="text-[10px] text-slate-500 mt-1">VALOR DISPONÍVEL PARA PRÓXIMO LOTE</p>
                    </CardContent>
                </Card>

                <Card className="border-slate-800 bg-slate-900 shadow-xl shadow-black/20">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-slate-300 uppercase tracking-tighter">Total Recebido</CardTitle>
                        <DollarSign className="h-4 w-4 text-blue-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold text-white font-mono">
                            {isLoading ? <Loader2 className="h-6 w-6 animate-spin" /> : `R$ ${totalPaid.toLocaleString()}`}
                        </div>
                        <p className="text-[10px] text-slate-500 mt-1">HISTÓRICO TOTAL DE PAGAMENTOS</p>
                    </CardContent>
                </Card>
            </div>

            <Card className="border-slate-800 bg-slate-900">
                <CardHeader>
                    <CardTitle className="text-white text-lg">Histórico de Pagamentos</CardTitle>
                    <CardDescription className="text-slate-500 text-xs">Todos os repasses processados para sua conta.</CardDescription>
                </CardHeader>
                <CardContent>
                    {isLoading ? (
                        <div className="flex justify-center py-8"><Loader2 className="h-8 w-8 animate-spin text-blue-500" /></div>
                    ) : payouts.length === 0 ? (
                        <div className="text-center py-8 text-slate-600">Nenhum pagamento registrado.</div>
                    ) : (
                        <Table>
                            <TableHeader className="border-slate-800">
                                <TableRow className="border-slate-800 hover:bg-transparent">
                                    <TableHead className="text-slate-400 text-xs">Mês de Referência</TableHead>
                                    <TableHead className="text-slate-400 text-xs text-right">Valor</TableHead>
                                    <TableHead className="text-slate-400 text-xs">Status</TableHead>
                                    <TableHead className="text-slate-400 text-xs text-right">Data</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {payouts.map((p) => (
                                    <TableRow key={p.id} className="border-slate-800 hover:bg-slate-800/50">
                                        <TableCell className="font-medium text-slate-300">
                                            <div className="flex items-center gap-2">
                                                <Calendar className="h-3.5 w-3.5 text-slate-600" />
                                                {p.period}
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-right text-white font-mono font-bold text-sm">R$ {p.amount.toLocaleString()}</TableCell>
                                        <TableCell>
                                            <Badge
                                                variant="outline"
                                                className={p.status === "paid"
                                                    ? "border-green-900 bg-green-900/20 text-green-400 h-5 text-[10px]"
                                                    : p.status === "approved"
                                                        ? "border-blue-900 bg-blue-900/20 text-blue-400 h-5 text-[10px]"
                                                        : "border-yellow-900 bg-yellow-900/20 text-yellow-400 h-5 text-[10px]"
                                                }
                                            >
                                                {p.status === 'paid' ? 'Pago' : p.status === 'approved' ? 'Aprovado' : 'Pendente'}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right text-slate-500 text-[10px]">
                                            {p.paid_at ? new Date(p.paid_at).toLocaleDateString() : '-'}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
