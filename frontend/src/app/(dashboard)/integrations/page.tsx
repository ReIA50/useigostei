"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ShoppingCart, Globe, BarChart, Code, Workflow, Github } from "lucide-react";

export default function IntegrationsPage() {
    const integrations = [
        { key: "amazon", name: "Amazon Associates", desc: "Sincronização de vendas e comissões.", icon: ShoppingCart, status: "Conectado", color: "text-yellow-500" },
        { key: "wordpress", name: "WordPress", desc: "Publicação automática de reviews.", icon: Globe, status: "Desconectado", color: "text-blue-500" },
        { key: "ga4", name: "Google Analytics 4", desc: "Métricas avançadas de tráfego.", icon: BarChart, status: "Conectado", color: "text-orange-500" },
        { key: "gtm", name: "Google Tag Manager", desc: "Gestão de scripts e pixels.", icon: Code, status: "Conectado", color: "text-blue-400" },
        { key: "n8n", name: "n8n Automation", desc: "Workflows de automação personalizados.", icon: Workflow, status: "Desconectado", color: "text-red-500" },
        { key: "github", name: "GitHub", desc: "Deploy e controle de versão.", icon: Github, status: "Conectado", color: "text-slate-300" },
    ];

    return (
        <div className="space-y-6">
            <div className="space-y-1">
                <h1 className="text-3xl font-bold tracking-tight text-white">Integrações</h1>
                <p className="text-slate-400">Conecte o UseiGostei às suas ferramentas favoritas.</p>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {integrations.map((item) => (
                    <Card key={item.key} className="border-slate-800 bg-slate-900 hover:bg-slate-800/50 transition-colors">
                        <CardHeader className="flex flex-row items-center gap-4 pb-2">
                            <div className={`h-10 w-10 rounded-lg bg-slate-800 flex items-center justify-center ${item.color}`}>
                                <item.icon className="h-6 w-6" />
                            </div>
                            <div className="flex-1">
                                <CardTitle className="text-white text-base">{item.name}</CardTitle>
                                <div className="flex items-center gap-2 mt-1">
                                    <Badge
                                        variant="outline"
                                        className={item.status === "Conectado"
                                            ? "border-green-900 bg-green-900/20 text-green-400 text-[10px]"
                                            : "border-slate-700 bg-slate-800 text-slate-500 text-[10px]"
                                        }
                                    >
                                        {item.status}
                                    </Badge>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <CardDescription className="text-slate-400 text-xs mb-4">
                                {item.desc}
                            </CardDescription>
                            <Button variant="outline" className="w-full border-slate-700 text-slate-300 h-8 text-xs hover:bg-slate-700">
                                {item.status === "Conectado" ? "Configurar" : "Conectar"}
                            </Button>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    );
}
