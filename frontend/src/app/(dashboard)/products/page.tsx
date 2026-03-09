"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Search, Plus, ExternalLink, Package, Loader2 } from "lucide-react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { backendFetch } from "@/lib/backend-api";

export default function ProductsPage() {
    const [searchTerm, setSearchTerm] = useState("");
    const [products, setProducts] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [newAsin, setNewAsin] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        fetchProducts();
    }, []);

    async function fetchProducts() {
        try {
            setIsLoading(true);
            const data = await backendFetch("/api/products");
            setProducts(data.items || []);
        } catch (err: any) {
            setError(err.message || "Erro ao carregar produtos");
        } finally {
            setIsLoading(false);
        }
    }

    const handleAddProduct = async () => {
        try {
            setIsSubmitting(true);
            await backendFetch("/api/products", {
                method: 'POST',
                body: JSON.stringify({ asin: newAsin })
            });
            setIsCreateOpen(false);
            setNewAsin("");
            fetchProducts();
        } catch (err: any) {
            alert(err.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    const filteredProducts = products.filter(p =>
        p.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.asin.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold tracking-tight text-white font-mono uppercase">Produtos</h1>
                <Button className="bg-blue-600 text-white hover:bg-blue-700 font-bold" onClick={() => setIsCreateOpen(true)}>
                    <Plus className="mr-2 h-4 w-4" /> Adicionar ASIN
                </Button>
            </div>

            {/* Dialog for Adding Product */}
            <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
                <DialogContent className="bg-slate-900 border-slate-800 text-white">
                    <DialogHeader>
                        <DialogTitle>Monitorar Novo Produto</DialogTitle>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid gap-2">
                            <Label className="text-slate-400">Código ASIN (Amazon)</Label>
                            <Input
                                placeholder="Ex: B0CXVPV98Z"
                                className="bg-slate-950 border-slate-800 font-mono"
                                value={newAsin}
                                onChange={(e) => setNewAsin(e.target.value.toUpperCase().trim())}
                            />
                            <p className="text-[10px] text-slate-500">O sistema irá buscar os metadados (título, preço, imagem) automaticamente.</p>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="ghost" className="text-slate-400" onClick={() => setIsCreateOpen(false)}>Cancelar</Button>
                        <Button
                            className="bg-blue-600 hover:bg-blue-700 text-white"
                            onClick={handleAddProduct}
                            disabled={isSubmitting || !newAsin}
                        >
                            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Adicionar Produto
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Card className="border-slate-800 bg-slate-900 shadow-xl">
                <CardHeader className="pb-3">
                    <div className="flex items-center gap-4">
                        <div className="relative flex-1">
                            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-500" />
                            <Input
                                placeholder="Buscar por ASIN ou título..."
                                className="pl-9 border-slate-800 bg-slate-950 text-white"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    {isLoading ? (
                        <div className="flex justify-center py-8">
                            <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
                        </div>
                    ) : error ? (
                        <div className="text-center py-8 text-red-400 font-medium text-sm font-mono">
                            {error}
                        </div>
                    ) : (
                        <Table>
                            <TableHeader className="border-slate-800">
                                <TableRow className="border-slate-800 hover:bg-transparent">
                                    <TableHead className="text-slate-400">Produto</TableHead>
                                    <TableHead className="text-slate-400">ASIN</TableHead>
                                    <TableHead className="text-slate-400">Categoria</TableHead>
                                    <TableHead className="text-slate-400 text-right">Preço</TableHead>
                                    <TableHead className="text-slate-400">Status</TableHead>
                                    <TableHead className="text-right">Link</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredProducts.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={6} className="text-center py-8 text-slate-500">
                                            Nenhum produto cadastrado.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    filteredProducts.map((product) => (
                                        <TableRow key={product.asin} className="border-slate-800 hover:bg-slate-800/50">
                                            <TableCell className="font-medium text-slate-200">
                                                <div className="flex items-center gap-3">
                                                    <div className="h-10 w-10 flex-shrink-0 overflow-hidden rounded bg-slate-800">
                                                        {product.image_url ? (
                                                            <img src={product.image_url} alt={product.title} className="h-full w-full object-cover" />
                                                        ) : (
                                                            <div className="flex h-full w-full items-center justify-center">
                                                                <Package className="h-5 w-5 text-slate-500" />
                                                            </div>
                                                        )}
                                                    </div>
                                                    <span className="line-clamp-1">{product.title}</span>
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-slate-400 font-mono text-xs">{product.asin}</TableCell>
                                            <TableCell className="text-slate-400 text-xs">{product.category || "N/A"}</TableCell>
                                            <TableCell className="text-right text-slate-200">
                                                {product.price ? `R$ ${parseFloat(product.price).toFixed(2)}` : "-"}
                                            </TableCell>
                                            <TableCell>
                                                <Badge
                                                    variant="outline"
                                                    className={product.is_active
                                                        ? "border-green-900 bg-green-900/20 text-green-400"
                                                        : "border-red-900 bg-red-900/20 text-red-400"
                                                    }
                                                >
                                                    {product.is_active ? "Ativo" : "Inativo"}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-8 w-8 text-slate-500 hover:text-blue-400"
                                                    onClick={() => window.open(`https://www.amazon.com.br/dp/${product.asin}`, "_blank")}
                                                >
                                                    <ExternalLink className="h-4 w-4" />
                                                </Button>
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
