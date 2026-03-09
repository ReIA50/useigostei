"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Plus, ArrowRightLeft, Shield, Globe, Megaphone } from "lucide-react";

export default function RouterRulesPage() {
    const rules = [
        { id: 1, type: "default", value: "*", trackingId: "useigostei-20", priority: 0, status: "Ativo" },
        { id: 2, type: "partner", value: "blog-tech-reviews", trackingId: "blogtechrev-20", priority: 10, status: "Ativo" },
        { id: 3, type: "campaign", value: "black-friday-2026", trackingId: "ug-bf2026-20", priority: 5, status: "Ativo" },
    ];

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div className="space-y-1">
                    <h1 className="text-3xl font-bold tracking-tight text-white">Regras de Roteamento</h1>
                    <p className="text-slate-400">Defina como os links /go/{`{asin}`} devem ser redirecionados.</p>
                </div>
                <Button className="bg-blue-600 text-white hover:bg-blue-700">
                    <Plus className="mr-2 h-4 w-4" /> Nova Regra
                </Button>
            </div>

            <Card className="border-slate-800 bg-slate-900">
                <CardHeader>
                    <CardTitle className="text-white">Hierarquia de Resolução</CardTitle>
                    <CardDescription className="text-slate-400">
                        A regra com maior prioridade será aplicada primeiro.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader className="border-slate-800">
                            <TableRow className="border-slate-800 hover:bg-transparent">
                                <TableHead className="text-slate-400">Tipo</TableHead>
                                <TableHead className="text-slate-400">Valor</TableHead>
                                <TableHead className="text-slate-400">Tracking ID</TableHead>
                                <TableHead className="text-slate-400">Prioridade</TableHead>
                                <TableHead className="text-slate-400">Status</TableHead>
                                <TableHead className="w-[100px]"></TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {rules.map((rule) => (
                                <TableRow key={rule.id} className="border-slate-800 hover:bg-slate-800/50">
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            {rule.type === "default" && <Shield className="h-4 w-4 text-slate-500" />}
                                            {rule.type === "partner" && <Globe className="h-4 w-4 text-blue-500" />}
                                            {rule.type === "campaign" && <Megaphone className="h-4 w-4 text-purple-500" />}
                                            <span className="capitalize text-slate-300">{rule.type}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell className="font-mono text-xs text-slate-400">{rule.value}</TableCell>
                                    <TableCell className="font-mono text-xs text-slate-400">{rule.trackingId}</TableCell>
                                    <TableCell className="text-slate-300">{rule.priority}</TableCell>
                                    <TableCell>
                                        <Badge variant="outline" className="border-green-900 bg-green-900/20 text-green-400">
                                            {rule.status}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Button variant="link" className="text-blue-400 px-0">Editar</Button>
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
