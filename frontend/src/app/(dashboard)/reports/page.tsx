"use client";

import { useState, useEffect, useRef } from "react";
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
import { Badge } from "@/components/ui/badge";
import { Upload, FileText, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { backendFetch } from "@/lib/backend-api";

export default function ReportsPage() {
    const [isUploading, setIsUploading] = useState(false);
    const [reports, setReports] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        fetchReports();
    }, []);

    async function fetchReports() {
        try {
            setIsLoading(true);
            const data = await backendFetch("/api/reports");
            setReports(data.items || []);
        } catch (err: any) {
            setError(err.message || "Erro ao carregar relatórios");
        } finally {
            setIsLoading(false);
        }
    }

    const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setIsUploading(true);
        const formData = new FormData();
        formData.append("file", file);

        try {
            const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8000';
            const res = await fetch(`${backendUrl}/api/reports/upload`, {
                method: 'POST',
                body: formData,
                headers: {
                    'X-User-Id': 'admin-uuid',
                    'X-User-Role': 'admin'
                }
            });

            if (!res.ok) throw new Error("Falha no processamento do CSV");

            alert("Relatório processado com sucesso!");
            fetchReports();
        } catch (err: any) {
            alert(err.message);
        } finally {
            setIsUploading(false);
            if (fileInputRef.current) fileInputRef.current.value = "";
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold tracking-tight text-white">Relatórios Amazon</h1>
                <div className="flex gap-2">
                    <input
                        type="file"
                        accept=".csv"
                        className="hidden"
                        ref={fileInputRef}
                        onChange={handleUpload}
                    />
                    <Button
                        className="bg-blue-600 text-white hover:bg-blue-700"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={isUploading}
                    >
                        {isUploading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Upload className="mr-2 h-4 w-4" />}
                        Importar CSV Amazon
                    </Button>
                </div>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
                <Card className="md:col-span-1 border-slate-800 bg-slate-900 border-dashed border-2">
                    <CardHeader>
                        <CardTitle className="text-white text-base">Instruções de Importação</CardTitle>
                    </CardHeader>
                    <CardContent className="text-slate-400 text-sm space-y-4">
                        <p>1. No Amazon Associates, vá em <strong>Relatórios</strong> {">"} <strong>Ganhos</strong>.</p>
                        <p>2. Selecione o período e clique em <strong>Download Report (CSV)</strong>.</p>
                        <p>3. Certifique-se de que o arquivo contém a coluna <strong>Tracking ID</strong>.</p>
                        <p>4. O sistema irá reconciliar automaticamente os Tracking IDs com seus parceiros.</p>
                    </CardContent>
                </Card>

                <Card className="md:col-span-2 border-slate-800 bg-slate-900">
                    <CardHeader>
                        <CardTitle className="text-white">Relatórios Importados</CardTitle>
                        <CardDescription className="text-slate-500">Histórico de processamento de arquivos.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {isLoading ? (
                            <div className="flex justify-center py-8"><Loader2 className="h-8 w-8 animate-spin text-blue-500" /></div>
                        ) : error ? (
                            <div className="text-center py-8 text-red-400 font-mono text-xs">{error}</div>
                        ) : reports.length === 0 ? (
                            <div className="text-center py-8 text-slate-600">Nenhum relatório importado ainda.</div>
                        ) : (
                            <Table>
                                <TableHeader className="border-slate-800">
                                    <TableRow className="border-slate-800 hover:bg-transparent">
                                        <TableHead className="text-slate-400">Arquivo</TableHead>
                                        <TableHead className="text-slate-400">Data Importação</TableHead>
                                        <TableHead className="text-slate-400">Total Linhas</TableHead>
                                        <TableHead className="text-slate-400">Status</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {reports.map((report) => (
                                        <TableRow key={report.id} className="border-slate-800 hover:bg-slate-800/50">
                                            <TableCell className="font-medium text-slate-200">
                                                <div className="flex items-center gap-2 text-xs">
                                                    <FileText className="h-4 w-4 text-blue-400" />
                                                    <span className="truncate max-w-[150px]">{report.filename}</span>
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-slate-400 text-xs">
                                                {new Date(report.created_at).toLocaleDateString()}
                                            </TableCell>
                                            <TableCell className="text-slate-400 text-xs">{report.row_count} itens</TableCell>
                                            <TableCell>
                                                <Badge variant="outline" className="border-green-900 bg-green-900/20 text-green-400 text-[10px]">
                                                    <CheckCircle2 className="mr-1 h-3 w-3" /> Processado
                                                </Badge>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
