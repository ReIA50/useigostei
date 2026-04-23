"use client";

import { useState, useEffect, useCallback } from "react";
import { useUser } from "@/context/user-context";
import {
    MousePointerClick,
    ShoppingCart,
    TrendingUp,
    DollarSign,
    FileText,
    Package,
    Users,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { backendFetch } from "@/lib/backend-api";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { PerfTable, Column } from "@/components/dashboard/perf-table";
import { PeriodFilter } from "@/components/dashboard/period-filter";

// ─── Tipos ────────────────────────────────────────────────

interface Summary {
    total_clicks: number;
    total_orders: number;
    conversion_rate: number;
    total_commission: number;
    period_days: number;
}

interface Partner {
    id: string;
    name: string;
    slug: string;
}

// ─── Colunas das tabelas ───────────────────────────────────

const ARTICLE_COLUMNS: Column[] = [
    { key: "article_slug", label: "Artigo" },
    { key: "clicks", label: "Cliques", align: "right" },
    { key: "orders", label: "Pedidos", align: "right" },
    {
        key: "conversion",
        label: "Conversão",
        align: "right",
        format: (val) => `${val ?? 0}%`,
    },
];

const PRODUCT_COLUMNS: Column[] = [
    { key: "asin", label: "ASIN", format: (val) => <span className="font-mono text-[11px] text-blue-400">{val}</span> },
    { key: "clicks", label: "Cliques", align: "right" },
    { key: "orders", label: "Pedidos", align: "right" },
    {
        key: "commission",
        label: "Comissão",
        align: "right",
        format: (val) => (
            <span className="text-green-400 font-mono font-semibold">
                R$ {Number(val ?? 0).toFixed(2)}
            </span>
        ),
    },
];

const PUBLISHER_COLUMNS: Column[] = [
    { key: "publisher", label: "Publisher" },
    { key: "clicks", label: "Cliques", align: "right" },
    { key: "orders", label: "Pedidos", align: "right" },
    {
        key: "commission",
        label: "Comissão",
        align: "right",
        format: (val) => (
            <span className="text-green-400 font-mono font-semibold">
                R$ {Number(val ?? 0).toFixed(2)}
            </span>
        ),
    },
];

// ─── Componente principal ─────────────────────────────────

export default function DashboardPage() {
    const { user } = useUser();

    // Filtros
    const [days, setDays] = useState(30);
    const [selectedPartnerId, setSelectedPartnerId] = useState<string>("all");
    const [partners, setPartners] = useState<Partner[]>([]);

    // Dados
    const [summary, setSummary] = useState<Summary | null>(null);
    const [articles, setArticles] = useState<any[]>([]);
    const [products, setProducts] = useState<any[]>([]);
    const [publishers, setPublishers] = useState<any[]>([]);

    // Loading states separados para UX progressivo
    const [loadingSummary, setLoadingSummary] = useState(true);
    const [loadingTables, setLoadingTables] = useState(true);

    // ── Carrega lista de partners para o filtro (admin only) ──
    useEffect(() => {
        if (user?.role !== "admin") return;
        backendFetch("/api/partners?per_page=100")
            .then((res) => setPartners(res.items || []))
            .catch(() => {});
    }, [user?.role]);

    // ── Query params calculados ───────────────────────────────
    const buildQuery = useCallback(() => {
        const params = new URLSearchParams();
        params.set("days", String(days));
        if (selectedPartnerId && selectedPartnerId !== "all") {
            params.set("partner_id", selectedPartnerId);
        }
        return params.toString();
    }, [days, selectedPartnerId]);

    // ── Busca dados do dashboard ──────────────────────────────
    useEffect(() => {
        const qs = buildQuery();

        setLoadingSummary(true);
        setLoadingTables(true);

        // KPIs — prioridade
        backendFetch(`/api/dashboard/summary?${qs}`)
            .then((data) => setSummary(data))
            .catch(() => setSummary(null))
            .finally(() => setLoadingSummary(false));

        // Tabelas em paralelo
        Promise.all([
            backendFetch(`/api/dashboard/articles?${qs}`).catch(() => ({ items: [] })),
            backendFetch(`/api/dashboard/products?${qs}`).catch(() => ({ items: [] })),
            backendFetch(`/api/dashboard/publishers?${qs}`).catch(() => ({ items: [] })),
        ])
            .then(([arts, prods, pubs]) => {
                setArticles(arts.items || []);
                setProducts(prods.items || []);
                setPublishers(pubs.items || []);
            })
            .finally(() => setLoadingTables(false));
    }, [buildQuery]);

    // ── Labels de período ─────────────────────────────────────
    const periodLabel = days === 1 ? "Hoje" : `Últimos ${days} dias`;

    return (
        <div className="space-y-6">
            {/* Topo */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-white">
                        UseiGostei Dashboard
                    </h1>
                    <p className="text-sm text-slate-400 mt-0.5">
                        Performance de afiliados — cliques, pedidos e comissão
                    </p>
                </div>

                {/* Filtros */}
                <div className="flex flex-wrap items-center gap-3">
                    {/* Filtro de publisher (só admin) */}
                    {user?.role === "admin" && (
                        <Select value={selectedPartnerId} onValueChange={setSelectedPartnerId}>
                            <SelectTrigger className="w-44 bg-slate-800 border-slate-700 text-slate-200 text-xs h-9">
                                <SelectValue placeholder="Todos os publishers" />
                            </SelectTrigger>
                            <SelectContent className="bg-slate-800 border-slate-700">
                                <SelectItem value="all" className="text-slate-200 text-xs focus:bg-slate-700">
                                    Todos os publishers
                                </SelectItem>
                                {partners.map((p) => (
                                    <SelectItem key={p.id} value={p.id} className="text-slate-200 text-xs focus:bg-slate-700">
                                        {p.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    )}

                    {/* Filtro de período */}
                    <PeriodFilter value={days} onChange={setDays} />
                </div>
            </div>

            {/* KPI Cards */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <KpiCard
                    title="Cliques Totais"
                    value={(summary?.total_clicks ?? 0).toLocaleString("pt-BR")}
                    icon={MousePointerClick}
                    iconColor="text-blue-400"
                    subLabel={periodLabel}
                    isLoading={loadingSummary}
                />
                <KpiCard
                    title="Pedidos (Amazon)"
                    value={(summary?.total_orders ?? 0).toLocaleString("pt-BR")}
                    icon={ShoppingCart}
                    iconColor="text-green-400"
                    subLabel={periodLabel}
                    isLoading={loadingSummary}
                />
                <KpiCard
                    title="Conversão"
                    value={`${summary?.conversion_rate ?? 0}%`}
                    icon={TrendingUp}
                    iconColor="text-purple-400"
                    subLabel="Cliques → Pedidos"
                    isLoading={loadingSummary}
                />
                <KpiCard
                    title="Comissão Total"
                    value={`R$ ${(summary?.total_commission ?? 0).toFixed(2)}`}
                    icon={DollarSign}
                    iconColor="text-yellow-400"
                    subLabel={periodLabel}
                    isLoading={loadingSummary}
                />
            </div>

            {/* Tabelas de performance */}
            <div className="grid gap-4 lg:grid-cols-2">
                {/* Por artigo */}
                <Card className="border-slate-800 bg-slate-900 shadow-xl shadow-black/20">
                    <CardHeader className="pb-3">
                        <CardTitle className="text-white text-sm font-semibold flex items-center gap-2">
                            <FileText className="h-4 w-4 text-blue-400" />
                            Performance por Artigo
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-0">
                        <PerfTable
                            columns={ARTICLE_COLUMNS}
                            rows={articles}
                            isLoading={loadingTables}
                            emptyMessage="Nenhum artigo com cliques no período."
                        />
                    </CardContent>
                </Card>

                {/* Por publisher */}
                <Card className="border-slate-800 bg-slate-900 shadow-xl shadow-black/20">
                    <CardHeader className="pb-3">
                        <CardTitle className="text-white text-sm font-semibold flex items-center gap-2">
                            <Users className="h-4 w-4 text-purple-400" />
                            Performance por Publisher
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-0">
                        <PerfTable
                            columns={PUBLISHER_COLUMNS}
                            rows={publishers}
                            isLoading={loadingTables}
                            emptyMessage="Nenhum publisher com atividade no período."
                        />
                    </CardContent>
                </Card>
            </div>

            {/* Por produto — largura total */}
            <Card className="border-slate-800 bg-slate-900 shadow-xl shadow-black/20">
                <CardHeader className="pb-3">
                    <CardTitle className="text-white text-sm font-semibold flex items-center gap-2">
                        <Package className="h-4 w-4 text-yellow-400" />
                        Performance por Produto (ASIN)
                    </CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                    <PerfTable
                        columns={PRODUCT_COLUMNS}
                        rows={products}
                        isLoading={loadingTables}
                        emptyMessage="Nenhum produto com atividade no período."
                    />
                </CardContent>
            </Card>
        </div>
    );
}
