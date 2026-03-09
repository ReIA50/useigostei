"use client";

import { useState, useEffect } from "react";
import { useUser } from "@/context/user-context";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Copy, Link as LinkIcon, ExternalLink, Loader2, Package } from "lucide-react";
import { backendFetch } from "@/lib/backend-api";

export default function MyLinksPage() {
    const { user } = useUser();
    const [products, setProducts] = useState<any[]>([]);
    const [partner, setPartner] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const appUrl = typeof window !== 'undefined' ? window.location.origin : (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000");

    useEffect(() => {
        async function fetchData() {
            try {
                setIsLoading(true);
                const [productsData, partnerData] = await Promise.all([
                    backendFetch("/api/products?per_page=10"),
                    user.partnerId ? backendFetch(`/api/partners/${user.partnerId}`) : Promise.resolve(null)
                ]);
                setProducts(productsData.items || []);
                setPartner(partnerData);
            } catch (err) {
                console.error(err);
            } finally {
                setIsLoading(false);
            }
        }
        fetchData();
    }, [user]);

    const partnerSlug = partner?.slug || "parceiro";

    const copyLink = (asin: string) => {
        const link = `${appUrl}/go/${asin}?ref=${partnerSlug}`;
        navigator.clipboard.writeText(link);
        alert("Link de afiliado copiado!");
    };

    return (
        <div className="space-y-6">
            <div className="space-y-1">
                <h1 className="text-3xl font-bold tracking-tight text-white line-clamp-1">Meus Links</h1>
                <p className="text-slate-400">Gere links de afiliado com seu identificador único.</p>
            </div>

            {partner && (
                <Card className="border-slate-800 bg-blue-900/10 border-blue-900/20">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-white text-lg flex items-center gap-2">
                            <LinkIcon className="h-5 w-5 text-blue-400" />
                            Identificador Ativo: <span className="text-blue-400 font-mono">?ref={partnerSlug}</span>
                        </CardTitle>
                        <CardDescription className="text-slate-300">
                            Sua comissão é garantida pelo Tracking ID <strong className="text-white font-mono">{partner.tracking_id}</strong>.
                        </CardDescription>
                    </CardHeader>
                </Card>
            )}

            <div className="grid gap-4">
                {isLoading ? (
                    <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-blue-500" /></div>
                ) : products.length === 0 ? (
                    <div className="text-center py-12 text-slate-600">Nenhum produto disponível para promoção.</div>
                ) : (
                    products.map((product) => (
                        <Card key={product.asin} className="border-slate-800 bg-slate-900 overflow-hidden group">
                            <CardContent className="flex flex-col md:flex-row items-start md:items-center justify-between p-0">
                                <div className="flex items-center gap-4 p-4">
                                    <div className="h-12 w-12 rounded bg-slate-800 flex items-center justify-center overflow-hidden flex-shrink-0">
                                        {product.image_url ? (
                                            <img src={product.image_url} alt={product.title} className="h-full w-full object-cover" />
                                        ) : (
                                            <Package className="h-6 w-6 text-slate-600" />
                                        )}
                                    </div>
                                    <div className="space-y-0.5 min-w-0">
                                        <p className="font-medium text-white truncate max-w-[300px]">{product.title}</p>
                                        <p className="text-[10px] text-slate-500 font-mono uppercase tracking-widest">ASIN: {product.asin}</p>
                                    </div>
                                </div>

                                <div className="flex flex-col md:flex-row items-stretch md:items-center gap-2 p-4 pt-0 md:pt-4 w-full md:w-auto">
                                    <div className="hidden lg:block relative group-hover:scale-[1.01] transition-transform">
                                        <Input
                                            readOnly
                                            value={`${appUrl}/go/${product.asin}?ref=${partnerSlug}`}
                                            className="w-80 h-9 text-[10px] bg-slate-950 border-slate-800 text-slate-500 pr-10"
                                        />
                                        <LinkIcon className="absolute right-3 top-2.5 h-4 w-4 text-slate-700" />
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Button size="sm" variant="secondary" className="flex-1 md:flex-none h-9 text-xs font-semibold" onClick={() => copyLink(product.asin)}>
                                            <Copy className="mr-2 h-3.5 w-3.5" /> Copiar Link
                                        </Button>
                                        <Button size="sm" variant="ghost" className="h-9 text-xs text-blue-500 hover:bg-blue-900/20" asChild>
                                            <a href={`${appUrl}/go/${product.asin}?ref=${partnerSlug}`} target="_blank">
                                                <ExternalLink className="h-4 w-4" />
                                            </a>
                                        </Button>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))
                )}
            </div>
        </div>
    );
}
