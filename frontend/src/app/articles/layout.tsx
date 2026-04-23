import { headers } from "next/headers";
import Link from "next/link";

export default async function ArticlesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const headersList = await headers();
  // Detecta se a requisição vem de um proxy reverso que injeta este header
  // Ou se é um acesso direto
  const isProxy = headersList.get("x-is-proxy") === "true";

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-emerald-500/30">
      {!isProxy && (
        <header className="border-b border-slate-800 bg-slate-950/50 backdrop-blur-md sticky top-0 z-50">
          <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2 group">
              <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                <span className="text-slate-950 font-bold">UG</span>
              </div>
              <span className="font-bold text-xl tracking-tight text-white">Usei Gostei</span>
            </Link>
            
            <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-400">
              <Link href="/articles" className="hover:text-white transition-colors">Produtos</Link>
              <Link href="/dashboard" className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl transition-colors border border-slate-700">Acesso Parceiro</Link>
            </nav>
          </div>
        </header>
      )}
      
      <div className={isProxy ? "" : "py-8"}>
        {children}
      </div>

      {!isProxy && (
        <footer className="border-t border-slate-800 py-12 mt-20">
          <div className="max-w-6xl mx-auto px-4 text-center space-y-4">
            <p className="text-slate-500 text-sm">© 2024 Usei Gostei. Todos os direitos reservados.</p>
          </div>
        </footer>
      )}
    </div>
  );
}
