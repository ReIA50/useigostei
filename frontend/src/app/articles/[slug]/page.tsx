import { publicBackendFetch } from "@/lib/backend-api";
import { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  try {
    const product = await publicBackendFetch(`/api/products/slug/${slug}`);
    return {
      title: `${product.title} | UseiGostei`,
      description: product.description || `Confira nossa análise do produto ${product.title}`,
    };
  } catch (error) {
    return {
      title: "Artigo não encontrado | UseiGostei",
    };
  }
}

export default async function ArticlePage({ params }: PageProps) {
  const { slug } = await params;
  let product;

  try {
    product = await publicBackendFetch(`/api/products/slug/${slug}`);
  } catch (error) {
    notFound();
  }

  // Prepara o link de tracking (Next.js Link adiciona o basePath automaticamente)
  const trackingLink = `/go/${product.asin}`;

  return (
    <main className="min-h-screen p-4 md:p-8 max-w-4xl mx-auto">
      {/* Article Header */}
      <div className="relative mb-8 rounded-3xl overflow-hidden bg-slate-900/50 border border-slate-800 backdrop-blur-xl p-8">
        <div className="flex flex-col md:flex-row gap-8 items-center">
          <div className="w-full md:w-1/2 aspect-square relative rounded-2xl overflow-hidden bg-slate-800 flex items-center justify-center">
            {product.image_url ? (
              <Image 
                src={product.image_url} 
                alt={product.title} 
                fill 
                className="object-contain p-4"
              />
            ) : (
               <div className="text-slate-500 text-sm">Sem imagem disponível</div>
            )}
          </div>
          
          <div className="w-full md:w-1/2 space-y-4">
            <div className="inline-block px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-medium uppercase tracking-wider">
              {product.category || "Review"}
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-white leading-tight">
              {product.title}
            </h1>
            <div className="flex items-center gap-2">
               <span className="text-2xl font-bold text-emerald-400">
                {product.price ? `R$ ${product.price.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` : "Preço sob consulta"}
              </span>
            </div>
            
            <Link 
              href={trackingLink}
              className="inline-flex items-center justify-center w-full md:w-auto px-8 py-4 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-2xl transition-all hover:scale-105 active:scale-95 shadow-lg shadow-emerald-500/20"
            >
              Ver na Amazon
            </Link>
          </div>
        </div>
      </div>

      {/* Article Content */}
      <div className="space-y-8">
        <section className="rounded-3xl bg-slate-900/40 border border-slate-800/50 p-8">
          <h2 className="text-xl font-semibold mb-4 text-slate-200">Análise do Especialista</h2>
          <div className="prose prose-invert max-w-none text-slate-400 leading-relaxed">
            {product.description ? (
              <p>{product.description}</p>
            ) : (
              <p>Nossa equipe está preparando uma análise detalhada para este produto. Em breve traremos mais informações sobre custo-benefício, durabilidade e experiência de uso.</p>
            )}
          </div>
        </section>

        {product.specifications && Object.keys(product.specifications).length > 0 && (
          <section className="rounded-3xl bg-slate-900/40 border border-slate-800/50 p-8">
            <h2 className="text-xl font-semibold mb-4 text-slate-200">Especificações Técnicas</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.entries(product.specifications).map(([key, value]) => (
                <div key={key} className="flex justify-between p-3 rounded-xl bg-slate-800/30 border border-slate-700/30">
                  <span className="text-slate-400 capitalize">{key}</span>
                  <span className="text-slate-200 font-medium">{String(value)}</span>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
      
      {/* Footer Disclaimer */}
      <div className="mt-12 text-center text-slate-500 text-xs px-4">
        Ao clicar nos links de compra, podemos receber uma comissão sem custo adicional para você. Isso ajuda a manter nosso trabalho independente.
      </div>
    </main>
  );
}
