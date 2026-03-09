"use client";

import { useState } from "react";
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
import { Plus, Megaphone, Calendar, MousePointerClick, TrendingUp } from "lucide-react";
import { Input } from "@/components/ui/input";

export default function CampaignsPage() {
    const [searchTerm, setSearchTerm] = useState("");

    const campaigns = [
        { id: 1, name: "Black Friday 2026", slug: "black-friday-2026", trackingId: "ug-bf2026-20", clicks: 2540, status: "Ativa", start: "20/11/2026", end: "30/11/2026" },
        { id: 2, name: "Natal 2025", slug: "natal-2025", trackingId: "ug-natal25-20", clicks: 12000, status: "Encerrada", start: "01/12/2025", end: "25/12/2025" },
        { id: 3, name: "Dia das Mães 2026", slug: "dia-das-maes-2026", trackingId: "ug-maes26-20", clicks: 0, status: "Programada", start: "01/05/2026", end: "12/05/2026" },
    ];

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div className="space-y-1">
                    <h1 className="text-3xl font-bold tracking-tight text-white">Campanhas</h1>
                    <p className="text-slate-400">Gerencie campanhas temporárias com Tracking IDs específicos.</p>
                </div>
                <Button className="bg-blue-600 text-white hover:bg-blue-700">
                    <Plus className="mr-2 h-4 w-4" /> Nova Campanha
                </Button>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                <Card className="border-slate-800 bg-slate-900">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-slate-400">Total de Campanhas</CardTitle>
                        <Megaphone className="h-4 w-4 text-blue-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-white">12</div>
                    </CardContent>
                </Card>
                <Card className="border-slate-800 bg-slate-900">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-slate-400">Cliques em Campanhas</CardTitle>
                        <MousePointerClick className="h-4 w-4 text-purple-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-white">45.2K</div>
                    </CardContent>
                </Card>
                <Card className="border-slate-800 bg-slate-900">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-slate-400">Conversão Média</CardTitle>
                        <TrendingUp className="h-4 w-4 text-green-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-white">3.2%</div>
                    </CardContent>
                </Card>
            </div>

            <Card className="border-slate-800 bg-slate-900">
                <CardContent className="pt-6">
                    <div className="flex items-center gap-4 mb-6">
                        <Input
                            placeholder="Buscar campanha..."
                            className="bg-slate-950 border-slate-800 text-white"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <Table>
                        <TableHeader className="border-slate-800">
                            <TableRow className="border-slate-800 hover:bg-transparent">
                                <TableHead className="text-slate-400">Nome</TableHead>
                                <TableHead className="text-slate-400">Slug / Parâmetro</TableHead>
                                <TableHead className="text-slate-400">Tracking ID</TableHead>
                                <TableHead className="text-slate-400">Período</TableHead>
                                <TableHead className="text-slate-400 text-right">Cliques</TableHead>
                                <TableHead className="text-slate-400">Status</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {campaigns.map((camp) => (
                                <TableRow key={camp.id} className="border-slate-800 hover:bg-slate-800/50">
                                    <TableCell className="font-medium text-slate-200">{camp.name}</TableCell>
                                    <TableCell className="text-slate-400 font-mono text-xs">?campaign={camp.slug}</TableCell>
                                    <TableCell className="text-slate-400 font-mono text-xs">{camp.trackingId}</TableCell>
                                    <TableCell className="text-slate-400 text-xs text-nowrap">
                                        <div className="flex items-center gap-1">
                                            <Calendar className="h-3 w-3" /> {camp.start} - {camp.end}
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-right text-slate-300">{camp.clicks.toLocaleString()}</TableCell>
                                    <TableCell>
                                        <Badge
                                            variant="outline"
                                            className={camp.status === "Ativa"
                                                ? "border-green-900 bg-green-900/20 text-green-400"
                                                : camp.status === "Programada"
                                                    ? "border-blue-900 bg-blue-900/20 text-blue-400"
                                                    : "border-slate-700 bg-slate-800 text-slate-500"
                                            }
                                        >
                                            {camp.status}
                                        </Badge>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
