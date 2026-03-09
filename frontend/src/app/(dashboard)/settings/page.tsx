"use client";

import { useState } from "react";
import { useUser } from "@/context/user-context";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Settings, Shield, User, Bell, Globe } from "lucide-react";

export default function SettingsPage() {
    const { user } = useUser();

    return (
        <div className="space-y-6">
            <div className="space-y-1">
                <h1 className="text-3xl font-bold tracking-tight text-white">Configurações</h1>
                <p className="text-slate-400">Gerencie as configurações globais do sistema e do seu perfil.</p>
            </div>

            <Tabs defaultValue="general" className="space-y-4">
                <TabsList className="bg-slate-900 border-slate-800 text-slate-400">
                    <TabsTrigger value="general" className="data-[state=active]:bg-slate-800 data-[state=active]:text-white">
                        <Settings className="mr-2 h-4 w-4" /> Geral
                    </TabsTrigger>
                    <TabsTrigger value="amazon" className="data-[state=active]:bg-slate-800 data-[state=active]:text-white">
                        <Globe className="mr-2 h-4 w-4" /> Amazon Config
                    </TabsTrigger>
                    <TabsTrigger value="security" className="data-[state=active]:bg-slate-800 data-[state=active]:text-white">
                        <Shield className="mr-2 h-4 w-4" /> Segurança
                    </TabsTrigger>
                    <TabsTrigger value="notifications" className="data-[state=active]:bg-slate-800 data-[state=active]:text-white">
                        <Bell className="mr-2 h-4 w-4" /> Notificações
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="general" className="space-y-4">
                    <Card className="border-slate-800 bg-slate-900">
                        <CardHeader>
                            <CardTitle className="text-white text-lg">Informações da Plataforma</CardTitle>
                            <CardDescription className="text-slate-400">Configure os detalhes visíveis para os parceiros.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid gap-2">
                                <Label htmlFor="site_name" className="text-slate-300">Nome do Site</Label>
                                <Input id="site_name" defaultValue="UseiGostei" className="bg-slate-950 border-slate-800 text-white" />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="contact_email" className="text-slate-300">E-mail de Suporte</Label>
                                <Input id="contact_email" defaultValue="suporte@useigostei.com.br" className="bg-slate-950 border-slate-800 text-white" />
                            </div>
                        </CardContent>
                        <CardFooter className="border-t border-slate-800 pt-6">
                            <Button className="bg-blue-600 text-white hover:bg-blue-700">Salvar Alterações</Button>
                        </CardFooter>
                    </Card>
                </TabsContent>

                <TabsContent value="amazon" className="space-y-4">
                    <Card className="border-slate-800 bg-slate-900">
                        <CardHeader>
                            <CardTitle className="text-white text-lg">Configuração Amazon Associates</CardTitle>
                            <CardDescription className="text-slate-400">Configure o Tracking ID padrão e o domínio da Amazon.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid gap-2">
                                <Label htmlFor="default_tid" className="text-slate-300">Tracking ID Padrão (Fallback)</Label>
                                <Input id="default_tid" defaultValue="useigostei-20" className="bg-slate-950 border-slate-800 text-white" />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="amazon_domain" className="text-slate-300">Domínio da Amazon</Label>
                                <Input id="amazon_domain" defaultValue="amazon.com.br" className="bg-slate-950 border-slate-800 text-white" />
                            </div>
                        </CardContent>
                        <CardFooter className="border-t border-slate-800 pt-6">
                            <Button className="bg-blue-600 text-white hover:bg-blue-700">Salvar Amazon Config</Button>
                        </CardFooter>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}
