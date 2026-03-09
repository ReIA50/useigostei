"use client";

import { useUser } from "@/context/user-context";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { User, Mail, Shield, Building } from "lucide-react";

export default function AccountPage() {
    const { user } = useUser();

    return (
        <div className="space-y-6">
            <div className="space-y-1">
                <h1 className="text-3xl font-bold tracking-tight text-white">Minha Conta</h1>
                <p className="text-slate-400">Gerencie suas informações pessoais e credenciais de acesso.</p>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
                <Card className="md:col-span-1 border-slate-800 bg-slate-900 border-t-4 border-t-blue-600">
                    <CardHeader className="text-center">
                        <Avatar className="h-20 w-20 mx-auto border-2 border-slate-800">
                            <AvatarFallback className="bg-slate-800 text-xl font-bold text-white">
                                {user.name?.substring(0, 2).toUpperCase() || "US"}
                            </AvatarFallback>
                        </Avatar>
                        <CardTitle className="text-white mt-4">{user.name}</CardTitle>
                        <CardDescription className="text-blue-400 capitalize font-medium">{user.role}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center gap-3 text-sm text-slate-300 px-2 py-1 bg-slate-950/50 rounded-md">
                            <Mail className="h-4 w-4 text-slate-500" />
                            {user.email}
                        </div>
                        {user.partnerId && (
                            <div className="flex items-center gap-3 text-sm text-slate-300 px-2 py-1 bg-slate-950/50 rounded-md">
                                <Building className="h-4 w-4 text-slate-500" />
                                ID Parceiro: {user.partnerId.substring(0, 8)}...
                            </div>
                        )}
                    </CardContent>
                </Card>

                <Card className="md:col-span-2 border-slate-800 bg-slate-900">
                    <CardHeader>
                        <CardTitle className="text-white text-lg flex items-center gap-2">
                            <User className="h-5 w-5 text-blue-500" /> Alterar Dados
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid gap-4 md:grid-cols-2">
                            <div className="space-y-2">
                                <Label htmlFor="name" className="text-slate-300">Nome Completo</Label>
                                <Input id="name" defaultValue={user.name} className="bg-slate-950 border-slate-800 text-white" />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="email" className="text-slate-300">E-mail</Label>
                                <Input id="email" defaultValue={user.email} className="bg-slate-950 border-slate-800 text-white" disabled />
                            </div>
                        </div>

                        <div className="pt-4 space-y-4 border-t border-slate-800">
                            <CardTitle className="text-white text-base flex items-center gap-2">
                                <Shield className="h-5 w-5 text-red-500" /> Alterar Senha
                            </CardTitle>
                            <div className="grid gap-4 md:grid-cols-2">
                                <div className="space-y-2">
                                    <Label htmlFor="current_password" className="text-slate-300">Senha Atual</Label>
                                    <Input id="current_password" type="password" className="bg-slate-950 border-slate-800 text-white" />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="new_password" className="text-slate-300">Nova Senha</Label>
                                    <Input id="new_password" type="password" className="bg-slate-950 border-slate-800 text-white" />
                                </div>
                            </div>
                        </div>
                    </CardContent>
                    <CardFooter className="border-t border-slate-800 pt-6">
                        <Button className="bg-blue-600 text-white hover:bg-blue-700">Atualizar Perfil</Button>
                    </CardFooter>
                </Card>
            </div>
        </div>
    );
}
