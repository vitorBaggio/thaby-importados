"use client";

import { Check, Plus } from "lucide-react";
import { cn } from "@/lib/cn";
import { useOrcamento } from "@/componentes/orcamento/ContextoOrcamento";
import { Simbolo } from "@/componentes/marca/Monograma";
import type { Produto } from "@/dados/catalogo";
import { empresa } from "@/dados/empresa";

export function AcoesProduto({ produto }: { produto: Produto }) {
  const { contem, alternar, abrir } = useOrcamento();
  const selecionado = contem(produto.id);

  const mensagem = `Olá! Vim pelo site e tenho interesse em: ${produto.nome}. Pode me passar disponibilidade e valor?`;
  const href = `https://wa.me/${empresa.whatsapp.numero}?text=${encodeURIComponent(mensagem)}`;

  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex h-14 items-center justify-center gap-3 whitespace-nowrap bg-marrom-500 px-6 sm:flex-1 font-sans text-[0.8125rem] uppercase tracking-[0.12em] text-papel-puro transition-colors duration-500 hover:bg-marrom-600"
      >
        <Simbolo className="h-5 w-5" />
        Consultar no WhatsApp
      </a>

      <button
        type="button"
        onClick={() => {
          if (selecionado) {
            abrir();
            return;
          }
          alternar(produto);
        }}
        className={cn(
          "inline-flex h-14 items-center justify-center gap-2.5 whitespace-nowrap border px-6 font-sans text-[0.8125rem] uppercase tracking-[0.12em] transition-colors duration-500",
          selecionado
            ? "border-marrom-900/70 text-marrom-900"
            : "border-marrom-500/28 text-marrom-900 hover:border-marrom-600/60",
        )}
      >
        {selecionado ? (
          <>
            <Check size={15} strokeWidth={1.75} />
            Na lista
          </>
        ) : (
          <>
            <Plus size={15} strokeWidth={1.5} />
            Adicionar à lista
          </>
        )}
      </button>
    </div>
  );
}
