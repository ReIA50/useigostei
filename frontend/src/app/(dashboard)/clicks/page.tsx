"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow
} from "@/components/ui/table";
import { MousePointerClick, Globe, Smartphone, Tablet, Monitor, Loader2 } from "lucide-react";
import { backendFetch } from "@/lib/backend-api";

export default function ClicksPage() {
    const [clicks, setClicks] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        async function fetchClicks() {
            try {
                setIsLoading(true);
                const data = await backendFetch("/api/clicks?per_page=50");
                setClicks(data.items || []);
            } catch (err: any) {
                setError(err.message || "Erro ao carregar cliques");
            } finally {
                setIsLoading(false);
            }
        }
        fetchClicks();
    }, []);

    const getDeviceIcon = (device: string) => {
        switch (device?.toLowerCase()) {
            case "mobile": return <Smartphone className="h-4 w-4" />;
            case "tablet": return <Tablet className="h-4 w-4" />;
            default: return <Monitor className="h-4 w-4" />;
        }
    };

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold tracking-tight text-white font-mono uppercase">Log de Cliques</h1>

            <Card className="border-slate-800 bg-slate-900 shadow-2xl">
                <CardHeader>
                    <CardTitle className="text-white text-lg">Últimos Cliques Capturados</CardTitle>
                </CardHeader>
                <CardContent>
                    {isLoading ? (
                        <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-blue-500" /></div>
                    ) : error ? (
                        <div className="text-center py-12 text-red-400 font-mono text-xs">{error}</div>
                    ) : clicks.length === 0 ? (
                        <div className="text-center py-12 text-slate-600">Nenhum clique registrado ainda.</div>
                    ) : (
                        <Table>
                            <TableHeader className="border-slate-800 bg-slate-950/20">
                                <TableRow className="border-slate-800 hover:bg-transparent">
                                    <TableHead className="text-slate-400 text-xs font-bold uppercase py-4">ASIN</TableHead>
                                    <TableHead className="text-slate-400 text-xs font-bold uppercase py-4">Parceiro</TableHead>
                                    <TableHead className="text-slate-400 text-xs font-bold uppercase py-4">Dispositivo</TableHead>
                                    <TableHead className="text-slate-400 text-xs font-bold uppercase py-4">Origem</TableHead>
                                    <TableHead className="text-slate-400 text-xs font-bold uppercase py-4">Data/Hora</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {clicks.map((click) => (
                                    <TableRow key={click.id} className="border-slate-800 hover:bg-slate-800/50">
                                        <TableCell className="font-bold text-blue-400 font-mono text-xs">{click.asin}</TableCell>
                                        <TableCell className="text-slate-200 text-sm">
                                            {click.partner_name || <span className="text-slate-500 italic">Nenhum (Direto)</span>}
                                        </TableCell>
                                        <TableCell className="text-slate-400">
                                            <div className="flex items-center gap-2 text-xs">
                                                {getDeviceIcon(click.device_type)}
                                                <span className="capitalize">{click.device_type || 'unknown'}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-slate-400 text-xs">
                                            <div className="flex items-center gap-1">
                                                <Globe className="h-3 w-3 text-slate-500" />
                                                {click.origin_slug || 'indireto'}
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-slate-500 text-[10px] font-mono">
                                            {new Date(click.created_at).toLocaleString()}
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
