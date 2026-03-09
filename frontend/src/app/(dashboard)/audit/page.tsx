"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { History, Shield, User as UserIcon, Settings } from "lucide-react";

export default function AuditPage() {
    const logs = [
        { id: 1, actor: "Admin UseiGostei", action: "payout_approved", target: "payout_#88", date: "06/03/2026 15:45", ip: "127.0.0.1" },
        { id: 2, actor: "Admin UseiGostei", action: "partner_created", target: "Blog Tech Reviews", date: "06/03/2026 15:30", ip: "127.0.0.1" },
        { id: 3, actor: "João Silva", action: "login", target: "session", date: "06/03/2026 14:00", ip: "10.0.0.45" },
        { id: 4, actor: "Admin UseiGostei", action: "settings_updated", target: "amazon_config", date: "05/03/2026 18:20", ip: "127.0.0.1" },
    ];

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold tracking-tight text-white">Audit Log</h1>

            <Card className="border-slate-800 bg-slate-900">
                <CardHeader>
                    <CardTitle className="text-white">Rastreadilidade do Sistema</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader className="border-slate-800">
                            <TableRow className="border-slate-800 hover:bg-transparent">
                                <TableHead className="text-slate-400">Ator</TableHead>
                                <TableHead className="text-slate-400">Ação</TableHead>
                                <TableHead className="text-slate-400">Alvo</TableHead>
                                <TableHead className="text-slate-400">IP</TableHead>
                                <TableHead className="text-slate-400">Data/Hora</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {logs.map((log) => (
                                <TableRow key={log.id} className="border-slate-800 hover:bg-slate-800/50 text-xs">
                                    <TableCell className="font-medium text-slate-300">
                                        <div className="flex items-center gap-2">
                                            <UserIcon className="h-3 w-3 text-slate-500" />
                                            {log.actor}
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant="outline" className="border-slate-700 bg-slate-800 text-blue-400 text-[10px]">
                                            {log.action}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-slate-400">{log.target}</TableCell>
                                    <TableCell className="text-slate-500 font-mono italic">{log.ip}</TableCell>
                                    <TableCell className="text-slate-400">{log.date}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
