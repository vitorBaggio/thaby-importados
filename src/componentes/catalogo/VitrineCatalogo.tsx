"use client";

import { Suspense, useDeferredValue, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "motion/react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { casaBusca, indiceDeBusca, partesDaBusca } from "@/lib/busca";
import { CartaoProduto } from "./CartaoProduto";
import { BotaoLink } from "@/componentes/ui/Botao";
import { linkWhatsApp } from "@/dados/empresa";
import type { ProdutoResumo, SuperResumo } from "@/dados/catalogo";

type Ordenacao = "curadoria" | "az" | "za" | "preco-asc" | "preco-desc";

const ordenacoes: { valor: Ordenacao; rotulo: string }[] = [
  { valor: "curadoria", rotulo: "Curadoria" },
  { valor: "az", rotulo: "A–Z" },
  { valor: "preco-asc", rotulo: "Menor preço" },
  { valor: "preco-desc", rotulo: "Maior preço" },
];

const LOTE = 48;

export function VitrineCatalogo({
  produtos,
  supercategorias,
  mapaSuper,
}: {
  produtos: ProdutoResumo[];
  supercategorias: SuperResumo[];
  /** subcategoriaId → supercategoriaId */
  mapaSuper: Record<number, number>;
}) {
  const [termo, setTermo] = useState("");
  const [superAtiva, setSuperAtiva] = useState<number | null>(null);
  const [ordenacao, setOrdenacao] = useState<Ordenacao>("curadoria");
  const [visiveis, setVisiveis] = useState(LOTE);
  // No mobile a barra fixa ficava alta demais; ordenação + categorias colapsam
  // atrás de "Filtrar". No desktop tudo aparece sempre (lg:flex).
  const [painelAberto, setPainelAberto] = useState(false);

  // Assinatura do filtro atual. Se mudar entre renders, a paginação volta ao
  // início durante o próprio render — sem efeito, sem cascata (padrão React 19).
  const [assinatura, setAssinatura] = useState("");

  const termoAdiado = useDeferredValue(termo);
  const assinaturaAtual = `${superAtiva}|${termoAdiado}|${ordenacao}`;
  if (assinaturaAtual !== assinatura) {
    setAssinatura(assinaturaAtual);
    setVisiveis(LOTE);
  }

  // Texto de busca normalizado uma vez por peça, não a cada letra digitada.
  const indices = useMemo(() => new Map(produtos.map((p) => [p.id, indiceDeBusca(p)])), [produtos]);

  const resultado = useMemo(() => {
    let lista = produtos;

    if (superAtiva !== null) {
      lista = lista.filter((p) => mapaSuper[p.categoriaId] === superAtiva);
    }

    const partes = partesDaBusca(termoAdiado);
    if (partes.length) {
      lista = lista.filter((p) => casaBusca(indices.get(p.id) ?? "", partes));
    }

    if (ordenacao === "curadoria") return lista;

    const ordenada = [...lista];
    switch (ordenacao) {
      case "az":
        ordenada.sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
        break;
      case "za":
        ordenada.sort((a, b) => b.nome.localeCompare(a.nome, "pt-BR"));
        break;
      case "preco-asc":
        ordenada.sort((a, b) => (a.preco ?? Infinity) - (b.preco ?? Infinity));
        break;
      case "preco-desc":
        ordenada.sort((a, b) => (b.preco ?? -1) - (a.preco ?? -1));
        break;
    }
    return ordenada;
  }, [produtos, indices, superAtiva, termoAdiado, ordenacao, mapaSuper]);

  const mostrados = resultado.slice(0, visiveis);
  const restam = resultado.length - mostrados.length;
  const comFiltro = Boolean(termo) || superAtiva !== null;

  return (
    <div>
      {/* Só este pedaço lê a URL: a vitrine continua pré-renderizada no export estático. */}
      <Suspense fallback={null}>
        <BuscaDaUrl aoLer={setTermo} />
      </Suspense>

      <div className="sticky top-[4.5rem] z-30 -mx-6 border-b border-marrom-500/10 bg-fundo/85 px-6 py-5 backdrop-blur-xl md:-mx-10 md:px-10 lg:top-[5rem]">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex w-full items-center gap-3 lg:max-w-md">
            <label className="group relative flex flex-1 items-center">
              <Search
                size={16}
                strokeWidth={1.4}
                className="pointer-events-none absolute left-0 text-marrom-700/90 transition-colors duration-400 group-focus-within:text-bronze-500"
              />
              <input
                type="search"
                value={termo}
                onChange={(e) => setTermo(e.target.value)}
                placeholder="Buscar por peça ou marca"
                aria-label="Buscar no catálogo"
                className="w-full text-ellipsis border-0 border-b border-marrom-500/18 bg-transparent py-2.5 pl-6 pr-0 font-sans tracking-tight sm:tracking-normal not-placeholder-shown:pr-6 text-[0.8125rem] sm:pl-7 sm:pr-8 sm:text-[0.875rem] font-light text-marrom-900 placeholder:text-marrom-700/90 focus:border-marrom-500/50 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
              />
              {termo && (
                <button
                  type="button"
                  onClick={() => setTermo("")}
                  aria-label="Limpar busca"
                  className="absolute right-0 text-marrom-700/90 transition-colors duration-400 hover:text-marrom-900"
                >
                  <X size={15} strokeWidth={1.5} />
                </button>
              )}
            </label>

            {/* Abre ordenação + categorias no mobile. Some no desktop. */}
            <button
              type="button"
              onClick={() => setPainelAberto((v) => !v)}
              aria-expanded={painelAberto}
              className={cn(
                "flex shrink-0 items-center gap-2 border px-3 py-2 font-sans text-[0.6875rem] uppercase tracking-[0.08em] transition-colors duration-400 lg:hidden",
                painelAberto || comFiltro
                  ? "border-marrom-900 text-marrom-900"
                  : "border-marrom-500/25 text-marrom-700/90",
              )}
            >
              <SlidersHorizontal size={13} strokeWidth={1.5} />
              Filtrar
              {superAtiva !== null && (
                <span className="size-1.5 rounded-full bg-marrom-500" />
              )}
            </button>
          </div>

          <div className={cn("flex-wrap items-center gap-1", painelAberto ? "flex" : "hidden", "lg:flex")}>
            {ordenacoes.map((opcao) => (
              <button
                key={opcao.valor}
                type="button"
                onClick={() => setOrdenacao(opcao.valor)}
                aria-pressed={ordenacao === opcao.valor}
                className={cn(
                  "px-3 py-1.5 font-sans text-[0.6875rem] uppercase tracking-[0.12em] transition-colors duration-400",
                  ordenacao === opcao.valor
                    ? "text-marrom-900"
                    : "text-marrom-700/90 hover:text-marrom-900",
                )}
              >
                {opcao.rotulo}
              </button>
            ))}
          </div>
        </div>

        <div
          className={cn(
            "-mx-6 mt-5 gap-2 overflow-x-auto px-6 pb-1 [scrollbar-width:none] md:-mx-10 md:px-10 [&::-webkit-scrollbar]:hidden",
            painelAberto ? "flex" : "hidden",
            "lg:flex",
          )}
        >
          <Chip ativo={superAtiva === null} onClick={() => setSuperAtiva(null)}>
            Tudo
          </Chip>
          {supercategorias.map((s) => (
            <Chip
              key={s.id}
              ativo={superAtiva === s.id}
              onClick={() => setSuperAtiva(s.id)}
            >
              {s.nome}
            </Chip>
          ))}
        </div>
      </div>

      <div className="mt-10 flex items-center justify-between gap-6">
        <p className="font-sans text-[0.6875rem] uppercase tracking-[0.18em] text-marrom-700/90">
          {resultado.length === 0
            ? "Nenhuma peça encontrada"
            : `${resultado.length.toLocaleString("pt-BR")} ${resultado.length === 1 ? "peça" : "peças"}`}
        </p>

        {comFiltro && (
          <button
            type="button"
            onClick={() => {
              setTermo("");
              setSuperAtiva(null);
            }}
            className="font-sans text-[0.6875rem] uppercase tracking-[0.18em] text-bronze-600 transition-colors duration-400 hover:text-marrom-900"
          >
            Limpar filtros
          </button>
        )}
      </div>

      {resultado.length > 0 ? (
        <>
          <div className="mt-10 grid grid-cols-2 gap-x-6 gap-y-14 md:gap-x-8 lg:grid-cols-3 xl:grid-cols-4">
            {mostrados.map((produto, indice) => (
              <CartaoProduto
                key={produto.id}
                produto={produto}
                atraso={(indice % 8) * 0.04}
                prioridade={indice < 4}
              />
            ))}
          </div>

          {restam > 0 && (
            <div className="mt-16 flex flex-col items-center gap-4">
              <p className="font-sans text-[0.6875rem] uppercase tracking-[0.18em] text-marrom-700/90">
                Mostrando {mostrados.length.toLocaleString("pt-BR")} de{" "}
                {resultado.length.toLocaleString("pt-BR")}
              </p>
              <button
                type="button"
                onClick={() => setVisiveis((v) => v + LOTE * 2)}
                className="inline-flex items-center border border-marrom-500/28 px-9 py-3.5 font-sans text-[0.8125rem] uppercase tracking-[0.16em] text-marrom-900 transition-colors duration-500 hover:border-marrom-900 hover:bg-marrom-900 hover:text-papel-puro"
              >
                Ver mais
              </button>
            </div>
          )}
        </>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="mt-16 flex flex-col items-center gap-7 border border-dashed border-marrom-500/18 px-8 py-20 text-center"
        >
          <p className="max-w-md text-fluid-lg font-light leading-snug equilibrio text-marrom-900/80">
            Nada por aqui com esse filtro.
          </p>
          <p className="max-w-md text-[0.9375rem] font-light leading-relaxed legivel text-marrom-800/85">
            O acervo é grande e gira rápido. Se você já sabe o que procura, é
            mais rápido perguntar direto.
          </p>
          <BotaoLink
            href={linkWhatsApp(
              termo
                ? `Olá! Vim pelo site e estou procurando por "${termo}". Vocês têm?`
                : "Olá! Vim pelo site e gostaria de ver o catálogo completo.",
            )}
            variante="marca"
            externo
          >
            Perguntar no WhatsApp
          </BotaoLink>
        </motion.div>
      )}
    </div>
  );
}

/** `/catalogo?busca=termo` (vindo da lupa do cabeçalho) preenche o campo de busca. */
function BuscaDaUrl({ aoLer }: { aoLer: (termo: string) => void }) {
  const busca = useSearchParams().get("busca");
  useEffect(() => {
    if (busca != null) aoLer(busca);
  }, [busca, aoLer]);
  return null;
}

function Chip({
  children,
  ativo,
  onClick,
}: {
  children: React.ReactNode;
  ativo: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={ativo}
      className={cn(
        "shrink-0 whitespace-nowrap border px-4 py-2 font-sans text-[0.6875rem] uppercase tracking-[0.14em] transition-colors duration-400",
        ativo
          ? "border-marrom-900 bg-marrom-900 text-papel-puro"
          : "border-marrom-500/18 text-marrom-800/85 hover:border-marrom-500/40 hover:text-marrom-900",
      )}
    >
      {children}
    </button>
  );
}
