"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { Check } from "lucide-react";
import { cn } from "@/lib/cn";
import { empresa, equipe, linkWhatsAppPara } from "@/dados/empresa";
import { Simbolo, CurvaMonograma } from "@/componentes/marca/Monograma";
import { PlaceholderProduto } from "@/componentes/catalogo/PlaceholderProduto";
import { useOrcamento, type ItemOrcamento } from "./ContextoOrcamento";
import { ControleQuantidade } from "./ControleQuantidade";
import { ValorTotal } from "./ValorTotal";
import {
  NOTA_SOB_CONSULTA,
  NOTA_TOTAL,
  formatarBRL,
  montarMensagemPedido,
  planejarEnvio,
  subtotal,
  temPreco,
  type PlanoEnvio,
} from "./pedido";

type Consultora = (typeof equipe)[number];

const assinarNada = () => () => {};

/**
 * O servidor não conhece o localStorage: sem esta guarda, a página abriria
 * sempre em "pedido vazio" e piscaria para a lista depois da hidratação.
 */
function useNoCliente() {
  return useSyncExternalStore(assinarNada, () => true, () => false);
}

export function Checkout() {
  const noCliente = useNoCliente();
  const { itens, sobConsulta, limpar, recuperandoPrecos, erroRecuperacao } =
    useOrcamento();
  const [consultora, setConsultora] = useState<Consultora | null>(null);
  const [nomeCliente, setNomeCliente] = useState("");
  const [envio, setEnvio] = useState<(PlanoEnvio & { nome: string }) | null>(null);

  if (!noCliente) {
    return <div aria-busy="true" className="min-h-[40vh]" />;
  }

  if (itens.length === 0) return <PedidoVazio />;

  // Lista antiga ainda sem preço: a mensagem sairia com total errado.
  const precosPendentes = recuperandoPrecos || erroRecuperacao;

  const enviar = () => {
    if (!consultora || precosPendentes) return;
    const plano = planejarEnvio(
      montarMensagemPedido({
        consultora: consultora.nome,
        loja: empresa.nome,
        linhas: itens,
        nomeCliente,
      }),
      (mensagem) => linkWhatsAppPara(consultora.numero, mensagem),
    );
    // Pedido longo não abre direto: primeiro a pessoa copia, depois abre a conversa.
    if (plano.passos === 1) window.open(plano.href, "_blank", "noopener,noreferrer");
    // O carrinho fica: a pessoa pode voltar, ajustar e reenviar.
    setEnvio({ ...plano, nome: consultora.nome });
  };

  return (
    <div className="grid gap-16 lg:grid-cols-12 lg:gap-20">
      <section aria-labelledby="titulo-itens" className="lg:col-span-7">
        <h2
          id="titulo-itens"
          className="font-display text-3xl font-light leading-tight text-marrom-900 md:text-4xl"
        >
          Suas peças
        </h2>

        <ul className="mt-8 divide-y divide-marrom-500/12 border-y border-marrom-500/12">
          {itens.map((item) => (
            <LinhaItem key={item.id} item={item} />
          ))}
        </ul>

        <div className="mt-8 flex items-baseline justify-between gap-6">
          <p className="sobrescrita text-marrom-700">Total estimado</p>
          <ValorTotal className="whitespace-nowrap font-display text-3xl font-light tabular-nums text-marrom-900 sm:text-4xl md:text-5xl" />
        </div>
        <p className="mt-3 text-right text-[0.8125rem] font-light leading-relaxed text-marrom-700">
          {NOTA_TOTAL}
          {sobConsulta && ` ${NOTA_SOB_CONSULTA}`}
        </p>
      </section>

      <section aria-labelledby="titulo-envio" className="lg:col-span-5">
        <div className="relative overflow-hidden border border-marrom-500/12 bg-areia/45 p-6 sm:p-8 lg:sticky lg:top-32">
          <CurvaMonograma className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 text-marrom-500/8" />

          <div className="relative">
            <h2
              id="titulo-envio"
              className="font-display text-3xl font-light leading-tight text-marrom-900"
            >
              Escolha quem vai te atender
            </h2>

            <fieldset className="mt-6">
              <legend className="sr-only">Consultora</legend>
              <div className="grid grid-cols-2 gap-3">
                {equipe.map((pessoa) => {
                  const marcada = consultora?.numero === pessoa.numero;
                  return (
                    <label
                      key={pessoa.numero}
                      className={cn(
                        "relative flex min-h-16 cursor-pointer items-center justify-between gap-3 border px-4 py-4 transition-colors duration-400",
                        "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-marrom-800",
                        marcada
                          ? "border-marrom-600 bg-papel-puro"
                          : "border-marrom-500/25 bg-fundo/70 hover:border-marrom-500/60",
                      )}
                    >
                      <input
                        type="radio"
                        name="consultora"
                        value={pessoa.numero}
                        checked={marcada}
                        onChange={() => {
                          setConsultora(pessoa);
                          setEnvio(null);
                        }}
                        className="sr-only"
                      />
                      <span className="font-sans text-[1rem] text-marrom-900">
                        {pessoa.nome}
                      </span>
                      <span
                        aria-hidden="true"
                        className={cn(
                          "grid size-5 shrink-0 place-items-center rounded-full border transition-colors duration-400",
                          marcada
                            ? "border-marrom-600 bg-marrom-600 text-papel-puro"
                            : "border-marrom-500/40",
                        )}
                      >
                        {marcada && <Check size={11} strokeWidth={2.25} />}
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <div className="mt-8 flex flex-col gap-2.5">
              <label
                htmlFor="nome-cliente"
                className="font-sans text-[0.625rem] uppercase tracking-[0.22em] text-marrom-700"
              >
                Seu nome (opcional)
              </label>
              <input
                id="nome-cliente"
                type="text"
                value={nomeCliente}
                onChange={(evento) => setNomeCliente(evento.target.value)}
                placeholder="Como podemos te chamar"
                autoComplete="given-name"
                className="border-0 border-b border-marrom-500/25 bg-transparent py-3 font-sans text-[0.9375rem] font-light text-marrom-900 placeholder:text-marrom-700/90 focus:border-marrom-500/60 focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={enviar}
              disabled={!consultora || precosPendentes}
              aria-describedby="ajuda-envio"
              className="mt-8 flex min-h-14 w-full items-center justify-center gap-3 bg-marrom-500 px-4 py-4 text-center font-sans text-[0.75rem] uppercase tracking-[0.1em] sm:text-[0.8125rem] sm:tracking-[0.14em] text-papel-puro transition-colors duration-500 hover:bg-marrom-600 disabled:cursor-not-allowed disabled:bg-marrom-500/15 disabled:text-marrom-800"
            >
              <Simbolo className="h-5 w-5 shrink-0" />
              {consultora ? `Enviar pedido para ${consultora.nome}` : "Enviar pedido"}
            </button>

            <p
              id="ajuda-envio"
              className="mt-3 text-[0.8125rem] font-light leading-relaxed text-marrom-700"
            >
              {!consultora
                ? "Escolha uma consultora para liberar o envio."
                : precosPendentes
                  ? "O envio libera assim que os preços do pedido carregarem."
                  : `A mensagem abre no WhatsApp de ${consultora.nome}, com as peças e o total. Você confere tudo antes de enviar.`}
            </p>

            <div role="status" aria-live="polite">
              {envio?.passos === 1 && (
                <div className="mt-6 border-t border-marrom-500/15 pt-5 text-[0.8125rem] font-light leading-relaxed text-marrom-800">
                  <p>
                    Pedido aberto no WhatsApp de {envio.nome}. Sua seleção continua
                    salva aqui, caso queira ajustar.
                  </p>
                  <p className="mt-2">
                    A conversa não abriu?{" "}
                    <a
                      href={envio.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-bronze-600 underline underline-offset-4 hover:text-marrom-900"
                    >
                      Abrir de novo
                    </a>
                  </p>
                  <BotaoEsvaziar aoClicar={limpar} />
                </div>
              )}
              {envio?.passos === 2 && (
                <EnvioEmDoisPassos
                  key={envio.mensagem}
                  nome={envio.nome}
                  href={envio.href}
                  mensagem={envio.mensagem}
                  aoEsvaziar={limpar}
                />
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function BotaoEsvaziar({ aoClicar }: { aoClicar: () => void }) {
  return (
    <button
      type="button"
      onClick={aoClicar}
      className="mt-4 font-sans text-[0.6875rem] uppercase tracking-[0.18em] text-marrom-700 transition-colors duration-400 hover:text-marrom-900"
    >
      Esvaziar lista
    </button>
  );
}

/**
 * Pedido grande demais para caber no link do WhatsApp: em vez de cortar itens,
 * a pessoa copia a mensagem inteira e cola na conversa com a consultora.
 */
function EnvioEmDoisPassos({
  nome,
  href,
  mensagem,
  aoEsvaziar,
}: {
  nome: string;
  href: string;
  mensagem: string;
  aoEsvaziar: () => void;
}) {
  const [copiado, setCopiado] = useState(false);
  // Sem a API da área de transferência, a mensagem aparece selecionada para copiar à mão.
  const [manual, setManual] = useState(false);
  const campo = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!manual || !campo.current) return;
    campo.current.focus();
    campo.current.select();
  }, [manual]);

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(mensagem);
      setCopiado(true);
      return;
    } catch {
      // Contexto sem permissão ou navegador antigo: cai no textarea.
    }
    const alvo = campo.current;
    if (alvo) {
      alvo.focus();
      alvo.select();
      if (document.execCommand("copy")) {
        setCopiado(true);
        return;
      }
    }
    setManual(true);
  };

  return (
    <div className="mt-6 border-t border-marrom-500/15 pt-5 text-[0.8125rem] font-light leading-relaxed text-marrom-800">
      <p className="text-marrom-900">Seu pedido é grande, então vamos em 2 passos.</p>

      <ol className="mt-4 flex flex-col gap-3">
        <li>
          <button
            type="button"
            onClick={copiar}
            className="flex min-h-12 w-full items-center justify-center gap-2 border border-marrom-500/30 px-5 py-3 font-sans text-[0.75rem] uppercase tracking-[0.16em] text-marrom-900 transition-colors duration-500 hover:border-marrom-900"
          >
            {copiado && <Check size={13} strokeWidth={2} aria-hidden="true" />}
            1. Copiar pedido
          </button>
          {copiado && <p className="mt-2 text-marrom-900">Pedido copiado.</p>}
        </li>
        <li>
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-12 w-full items-center justify-center gap-3 bg-marrom-500 px-5 py-3 text-center font-sans text-[0.75rem] uppercase tracking-[0.16em] text-papel-puro transition-colors duration-500 hover:bg-marrom-600"
          >
            <Simbolo className="h-5 w-5 shrink-0" />
            2. Abrir WhatsApp da {nome}
          </a>
          <p className="mt-2">Na conversa, cole a mensagem e envie.</p>
        </li>
      </ol>

      <label className={cn("mt-4 flex flex-col gap-2", !manual && "sr-only")}>
        <span>
          {manual
            ? "Não deu para copiar sozinho. A mensagem está selecionada: copie e cole na conversa."
            : "Mensagem do pedido"}
        </span>
        <textarea
          ref={campo}
          readOnly
          value={mensagem}
          rows={6}
          tabIndex={manual ? 0 : -1}
          className="w-full resize-y border border-marrom-500/25 bg-fundo/70 p-3 font-sans text-[0.75rem] text-marrom-900"
        />
      </label>

      <BotaoEsvaziar aoClicar={aoEsvaziar} />
    </div>
  );
}

function LinhaItem({ item }: { item: ItemOrcamento }) {
  const href = `/produtos/${item.slug}`;

  return (
    <li className="grid grid-cols-[5rem_1fr] gap-4 py-6 sm:grid-cols-[6.5rem_1fr] sm:gap-6">
      <Link
        href={href}
        tabIndex={-1}
        aria-hidden="true"
        className="relative block aspect-[4/5] overflow-hidden border border-marrom-500/10 bg-ladrilho"
      >
        {item.imagem ? (
          <Image
            src={item.imagem}
            alt=""
            fill
            sizes="104px"
            className="object-contain p-2"
          />
        ) : (
          <PlaceholderProduto nome={item.nome} compacto />
        )}
      </Link>

      <div className="min-w-0">
        <Link
          href={href}
          className="block text-[1rem] font-light leading-snug text-marrom-900 transition-colors duration-400 hover:text-bronze-600"
        >
          {item.nome}
        </Link>

        <p className="mt-1.5 font-sans text-[0.75rem] tabular-nums text-marrom-700">
          {item.codigo && <>Cód. {item.codigo} · </>}
          {temPreco(item) ? `${formatarBRL(item.preco)} cada` : "Valor sob consulta"}
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <ControleQuantidade item={item} />
          {temPreco(item) && (
            <p className="font-sans text-[0.9375rem] tabular-nums text-marrom-900">
              <span className="sr-only">Subtotal: </span>
              {formatarBRL(subtotal(item))}
            </p>
          )}
        </div>
      </div>
    </li>
  );
}

function PedidoVazio() {
  return (
    <div className="relative mx-auto flex max-w-xl flex-col items-center overflow-hidden py-16 text-center">
      <CurvaMonograma className="pointer-events-none absolute left-1/2 top-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 text-marrom-500/8" />

      <Simbolo className="relative h-9 w-9 opacity-60" />
      <h2 className="relative mt-8 font-display text-3xl font-light leading-tight text-marrom-900 md:text-4xl">
        Seu pedido ainda está vazio.
      </h2>
      <p className="relative mt-5 text-[0.9375rem] font-light leading-relaxed legivel text-marrom-800">
        Toque no + das peças que te interessam e elas aparecem aqui, com a soma
        pronta para enviar à consultora.
      </p>
      <div className="relative mt-10 flex flex-wrap justify-center gap-4">
        <Link
          href="/novidades"
          className="inline-flex h-12 items-center bg-marrom-900 px-8 font-sans text-[0.75rem] uppercase tracking-[0.18em] text-papel-puro transition-colors duration-500 hover:bg-marrom-800"
        >
          Ver novidades
        </Link>
        <Link
          href="/catalogo"
          className="inline-flex h-12 items-center border border-marrom-500/30 px-8 font-sans text-[0.75rem] uppercase tracking-[0.18em] text-marrom-900 transition-colors duration-500 hover:border-marrom-900"
        >
          Ver catálogo
        </Link>
      </div>
    </div>
  );
}
