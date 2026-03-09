import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { ShieldAlert } from "lucide-react";

export default function AccessDeniedPage() {
    return (
        <div className="flex min-h-screen items-center justify-center bg-slate-950 p-4">
            <Card className="w-full max-w-md border-slate-800 bg-slate-900 text-slate-100">
                <CardHeader className="text-center">
                    <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-900/20 text-red-500">
                        <ShieldAlert className="h-6 w-6" />
                    </div>
                    <CardTitle className="text-2xl font-bold tracking-tight text-white">
                        Acesso Negado
                    </CardTitle>
                    <CardDescription className="text-slate-400">
                        Você não tem permissão para acessar esta página.
                    </CardDescription>
                </CardHeader>
                <CardContent className="text-center text-sm text-slate-400">
                    Esta área é restrita a administradores do UseiGostei. Se você acredita que isso é um erro, entre em contato com o suporte.
                </CardContent>
                <CardFooter className="flex justify-center border-t border-slate-800 pt-6">
                    <Button asChild className="bg-blue-600 text-white hover:bg-blue-700">
                        <Link href="/">Voltar ao Dashboard</Link>
                    </Button>
                </CardFooter>
            </Card>
        </div>
    );
}
