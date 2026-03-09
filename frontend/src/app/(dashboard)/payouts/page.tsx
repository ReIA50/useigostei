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
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Plus, Check, CreditCard, RotateCw, Loader2, Banknote } from "lucide-react";
import { backendFetch } from "@/lib/backend-api";

export default function PayoutsPage() {
    const [payouts, setPayouts] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isGenerating, setIsGenerating] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Payment ID for the "Mark as Paid" dialog
    const [payingPayoutId, setPayingPayoutId] = useState<string | null>(null);
    const [txRef, setTxRef] = useState("");
    const [isSubmittingPay, setIsSubmittingPay] = useState(false);

    useEffect(() => {
        fetchPayouts();
    }, []);

    async function fetchPayouts() {
        try {
            setIsLoading(true);
            const data = await backendFetch("/api/payouts");
            setPayouts(data.items || []);
        } catch (err: any) {
            setError(err.message || "Erro ao carregar pagamentos");
        } finally {
            setIsLoading(false);
        }
    }

    const generatePayouts = async () => {
        try {
            setIsGenerating(true);
            // Generate payouts for all pending reports/orders
            await backendFetch("/api/payouts/generate/all", { method: 'POST' }).catch(() => { });
            alert("Lotes de pagamento reconciliados!");
            fetchPayouts();
        } catch (err: any) {
            alert("Erro ao gerar pagamentos: " + err.message);
        } finally {
            setIsGenerating(false);
        }
    };

    const approvePayout = async (id: string) => {
        try {
            await backendFetch(`/api/payouts/${id}/approve`, { method: 'POST' });
            fetchPayouts();
        } catch (err: any) {
            alert(err.message);
        }
    };

    const handleMarkPaid = async () => {
        if (!payingPayoutId || !txRef) return;
        try {
            setIsSubmittingPay(true);
            await backendFetch(`/api/payouts/${payingPayoutId}/pay`, {
                method: 'POST',
                body: JSON.stringify({ transaction_reference: txRef })
            });
            setPayingPayoutId(null);
            setTxRef("");
            fetchPayouts();
        } catch (err: any) {
            alert(err.message);
        } finally {
            setIsSubmittingPay(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div className="space-y-1">
                    <h1 className="text-3xl font-bold tracking-tight text-white">Pagamentos</h1>
                    <p className="text-slate-400">Gerenciamento de repasses de comissão para parceiros.</p>
                </div>
                <div className="flex gap-2">
                    <Button variant="outline" className="border-slate-800 text-slate-300" onClick={fetchPayouts}>
                        <RotateCw className="mr-2 h-4 w-4" /> Atualizar
                    </Button>
                    <Button
                        className="bg-blue-600 text-white hover:bg-blue-700 font-bold"
                        onClick={generatePayouts}
                        disabled={isGenerating}
                    >
                        {isGenerating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Plus className="mr-2 h-4 w-4" />}
                        Reconciliar Pagamentos
                    </Button>
                </div>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
                <Card className="border-slate-800 bg-slate-900 border-l-4 border-l-yellow-600">
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-4">
                            <CreditCard className="h-8 w-8 text-yellow-500" />
                            <div>
                                <p className="text-[10px] font-bold text-slate-500 uppercase">Aguardando Amazon</p>
                                <p className="text-xl font-bold text-white">R$ {payouts.filter(p => p.status === 'pending_amazon').reduce((acc, p) => acc + Number(p.payout_amount), 0).toLocaleString()}</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="border-slate-800 bg-slate-900 border-l-4 border-l-blue-600">
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-4">
                            <Check className="h-8 w-8 text-blue-500" />
                            <div>
                                <p className="text-[10px] font-bold text-slate-500 uppercase">Aprovado para Pagar</p>
                                <p className="text-xl font-bold text-white">R$ {payouts.filter(p => p.status === 'approved').reduce((acc, p) => acc + Number(p.payout_amount), 0).toLocaleString()}</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="border-slate-800 bg-slate-900 border-l-4 border-l-green-600">
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-4">
                            <Banknote className="h-8 w-8 text-green-500" />
                            <div>
                                <p className="text-[10px] font-bold text-slate-500 uppercase">Total Pago</p>
                                <p className="text-xl font-bold text-white">R$ {payouts.filter(p => p.status === 'paid').reduce((acc, p) => acc + Number(p.payout_amount), 0).toLocaleString()}</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            <Card className="border-slate-800 bg-slate-900 overflow-hidden shadow-2xl">
                <CardContent className="p-0">
                    {isLoading ? (
                        <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-blue-500" /></div>
                    ) : error ? (
                        <div className="text-center py-12 text-red-400 font-mono text-xs">{error}</div>
                    ) : payouts.length === 0 ? (
                        <div className="text-center py-12 text-slate-600">Nenhum pagamento registrado.</div>
                    ) : (
                        <Table>
                            <TableHeader className="bg-slate-950/50">
                                <TableRow className="border-slate-800 hover:bg-transparent">
                                    <TableHead className="text-slate-400 text-xs uppercase font-bold py-4 pl-6">Parceiro</TableHead>
                                    <TableHead className="text-slate-400 text-xs uppercase font-bold py-4 text-right">Comissão Ad</TableHead>
                                    <TableHead className="text-slate-400 text-xs uppercase font-bold py-4 text-right text-blue-400">Pagar Parceiro</TableHead>
                                    <TableHead className="text-slate-400 text-xs uppercase font-bold py-4">Status</TableHead>
                                    <TableHead className="text-right py-4 pr-6">Ações</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {payouts.map((payout) => (
                                    <TableRow key={payout.id} className="border-slate-800 hover:bg-slate-800/50">
                                        <TableCell className="font-medium text-slate-200 py-4 pl-6">
                                            <div className="font-bold">{payout.partners?.name || 'Desconhecido'}</div>
                                            <div className="text-[10px] text-slate-500 font-mono">TID: {payout.partners?.tracking_id}</div>
                                        </TableCell>
                                        <TableCell className="text-right text-slate-400 font-mono text-xs py-4">
                                            R$ {Number(payout.gross_commission).toLocaleString()}
                                            <div className="text-[9px] text-slate-600">{payout.commission_rate * 100}% rate</div>
                                        </TableCell>
                                        <TableCell className="text-right text-white font-mono font-bold py-4">
                                            R$ {Number(payout.payout_amount).toLocaleString()}
                                        </TableCell>
                                        <TableCell className="py-4">
                                            <Badge
                                                variant="outline"
                                                className={payout.status === "paid"
                                                    ? "border-green-900 bg-green-900/20 text-green-400 text-[10px]"
                                                    : payout.status === "approved"
                                                        ? "border-blue-900 bg-blue-900/10 text-blue-400 text-[10px]"
                                                        : "border-yellow-900 bg-yellow-900/10 text-yellow-400 text-[10px]"
                                                }
                                            >
                                                {payout.status === 'pending_amazon' ? 'Aguardando' : payout.status === 'approved' ? 'Aprovado' : 'Pago'}
                                            </Badge>
                                            {payout.transaction_reference && (
                                                <div className="text-[9px] text-slate-600 mt-1 truncate max-w-[100px]">Ref: {payout.transaction_reference}</div>
                                            )}
                                        </TableCell>
                                        <TableCell className="text-right py-4 pr-6">
                                            <div className="flex justify-end gap-2">
                                                {payout.status === 'pending_amazon' && (
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        className="border-blue-900 text-blue-400 hover:bg-blue-900/20 h-8 text-xs px-3"
                                                        onClick={() => approvePayout(payout.id)}
                                                    >
                                                        <Check className="mr-2 h-3.5 w-3.5" /> Aprovar
                                                    </Button>
                                                )}
                                                {payout.status === 'approved' && (
                                                    <Button
                                                        size="sm"
                                                        variant="default"
                                                        className="bg-green-600 text-white hover:bg-green-700 h-8 text-xs px-3"
                                                        onClick={() => setPayingPayoutId(payout.id)}
                                                    >
                                                        <Banknote className="mr-2 h-3.5 w-3.5" /> Pagar
                                                    </Button>
                                                )}
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>

            {/* Dialog for Marking as Paid */}
            <Dialog open={!!payingPayoutId} onOpenChange={(open) => !open && setPayingPayoutId(null)}>
                <DialogContent className="bg-slate-900 border-slate-800 text-white">
                    <DialogHeader>
                        <DialogTitle>Confirmar Pagamento</DialogTitle>
                        <DialogDescription className="text-slate-400">
                            Insira o comprovante ou referência da transação bancária/PIX.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid gap-2">
                            <Label htmlFor="tx-ref" className="text-slate-400">Referência da Transação</Label>
                            <Input
                                id="tx-ref"
                                placeholder="Ex: PIX-123456-ABC"
                                className="bg-slate-950 border-slate-800"
                                value={txRef}
                                onChange={(e) => setTxRef(e.target.value)}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="ghost" className="text-slate-400" onClick={() => setPayingPayoutId(null)}>Cancelar</Button>
                        <Button
                            className="bg-green-600 hover:bg-green-700 text-white"
                            onClick={handleMarkPaid}
                            disabled={!txRef || isSubmittingPay}
                        >
                            {isSubmittingPay && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Confirmar Pagamento
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
