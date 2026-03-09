"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, Search, Filter, MoreHorizontal, Loader2 } from "lucide-react";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
    DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { backendFetch } from "@/lib/backend-api";

export default function PartnersPage() {
    const [searchTerm, setSearchTerm] = useState("");
    const [partners, setPartners] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        async function fetchPartners() {
            try {
                setIsLoading(true);
                const data = await backendFetch("/api/partners");
                setPartners(data.items || []);
            } catch (err: any) {
                setError(err.message || "Erro ao carregar parceiros");
            } finally {
                setIsLoading(false);
            }
        }
        fetchPartners();
    }, []);

    const filteredPartners = partners.filter(p =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.slug.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.tracking_id.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [newPartner, setNewPartner] = useState({ name: "", slug: "", tracking_id: "", commission_rate: "0.10" });
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleCreatePartner = async () => {
        try {
            setIsSubmitting(true);
            await backendFetch("/api/partners", {
                method: 'POST',
                body: JSON.stringify({
                    ...newPartner,
                    commission_rate: parseFloat(newPartner.commission_rate)
                })
            });
            setIsCreateOpen(false);
            setNewPartner({ name: "", slug: "", tracking_id: "", commission_rate: "0.10" });
            // Refresh list
            const data = await backendFetch("/api/partners");
            setPartners(data.items || []);
        } catch (err: any) {
            alert(err.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold tracking-tight text-white">Parceiros</h1>
                <Button className="bg-blue-600 text-white hover:bg-blue-700" onClick={() => setIsCreateOpen(true)}>
                    <Plus className="mr-2 h-4 w-4" /> Novo Parceiro
                </Button>
            </div>

            {/* Dialog for Creating Partner */}
            <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
                <DialogContent className="bg-slate-900 border-slate-800 text-white">
                    <DialogHeader>
                        <DialogTitle>Novo Parceiro</DialogTitle>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid gap-2">
                            <Label className="text-slate-400">Nome do Parceiro</Label>
                            <Input
                                placeholder="Ex: Blog Tech Reviews"
                                className="bg-slate-950 border-slate-800"
                                value={newPartner.name}
                                onChange={(e) => {
                                    const val = e.target.value;
                                    setNewPartner({
                                        ...newPartner,
                                        name: val,
                                        slug: val.toLowerCase().replace(/ /g, "-").replace(/[^\w-]/g, "")
                                    });
                                }}
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label className="text-slate-400">Slug (URL)</Label>
                            <Input
                                placeholder="blog-tech-reviews"
                                className="bg-slate-950 border-slate-800 font-mono text-xs"
                                value={newPartner.slug}
                                onChange={(e) => setNewPartner({ ...newPartner, slug: e.target.value })}
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label className="text-slate-400">Amazon Tracking ID</Label>
                            <Input
                                placeholder="ex: techrev-20"
                                className="bg-slate-950 border-slate-800 font-mono text-xs"
                                value={newPartner.tracking_id}
                                onChange={(e) => setNewPartner({ ...newPartner, tracking_id: e.target.value })}
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label className="text-slate-400">Taxa de Comissão (0.0 a 1.0)</Label>
                            <Input
                                type="number"
                                step="0.01"
                                className="bg-slate-950 border-slate-800"
                                value={newPartner.commission_rate}
                                onChange={(e) => setNewPartner({ ...newPartner, commission_rate: e.target.value })}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="ghost" className="text-slate-400" onClick={() => setIsCreateOpen(false)}>Cancelar</Button>
                        <Button
                            className="bg-blue-600 hover:bg-blue-700 text-white"
                            onClick={handleCreatePartner}
                            disabled={isSubmitting || !newPartner.name || !newPartner.tracking_id}
                        >
                            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Criar Parceiro
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Card className="border-slate-800 bg-slate-900 border-2 border-dashed/20">
                <CardHeader className="pb-3">
                    <div className="flex items-center gap-4">
                        <div className="relative flex-1">
                            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-500" />
                            <Input
                                placeholder="Buscar parceiro por nome, slug ou tracking_id..."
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
                        <div className="flex justify-center py-8">
                            <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
                        </div>
                    ) : error ? (
                        <div className="text-center py-8 text-red-400 font-medium font-mono text-sm">
                            {error}
                        </div>
                    ) : (
                        <Table>
                            <TableHeader className="border-slate-800">
                                <TableRow className="border-slate-800 hover:bg-transparent">
                                    <TableHead className="text-slate-400">Nome</TableHead>
                                    <TableHead className="text-slate-400">Slug</TableHead>
                                    <TableHead className="text-slate-400">Tracking ID</TableHead>
                                    <TableHead className="text-slate-400 text-right">Cliques</TableHead>
                                    <TableHead className="text-slate-400 text-right">Faturamento</TableHead>
                                    <TableHead className="text-slate-400">Status</TableHead>
                                    <TableHead className="w-[50px]"></TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredPartners.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={7} className="text-center py-8 text-slate-500">
                                            Nenhum parceiro encontrado.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    filteredPartners.map((partner) => (
                                        <TableRow key={partner.id} className="border-slate-800 hover:bg-slate-800/50">
                                            <TableCell className="font-medium text-slate-200">{partner.name}</TableCell>
                                            <TableCell className="text-slate-400 font-mono text-xs">{partner.slug}</TableCell>
                                            <TableCell className="text-slate-400 font-mono text-xs">{partner.tracking_id}</TableCell>
                                            <TableCell className="text-right text-slate-300">{partner.total_clicks || 0}</TableCell>
                                            <TableCell className="text-right text-slate-300">R$ {(partner.total_revenue || 0).toLocaleString()}</TableCell>
                                            <TableCell>
                                                <Badge
                                                    variant="outline"
                                                    className={partner.is_active
                                                        ? "border-green-900 bg-green-900/20 text-green-400"
                                                        : "border-slate-700 bg-slate-800 text-slate-400"
                                                    }
                                                >
                                                    {partner.is_active ? "Ativo" : "Inativo"}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button variant="ghost" className="h-8 w-8 p-0 hover:bg-slate-700">
                                                            <MoreHorizontal className="h-4 w-4 text-slate-400" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end" className="border-slate-800 bg-slate-900 text-slate-100">
                                                        <DropdownMenuItem className="focus:bg-slate-800 cursor-pointer">Editar Parceiro</DropdownMenuItem>
                                                        <DropdownMenuItem className="focus:bg-slate-800 cursor-pointer">Ver Relatórios</DropdownMenuItem>
                                                        <DropdownMenuSeparator className="bg-slate-800" />
                                                        <DropdownMenuItem className="text-red-400 focus:bg-red-900/20 cursor-pointer">Deletar</DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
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
