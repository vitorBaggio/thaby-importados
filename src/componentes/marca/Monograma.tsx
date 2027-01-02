"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { cn } from "@/lib/cn";
import { QUADRO_MONOGRAMA, TRACO_C, TRACO_T } from "./tracos";

/*
  Motivos da marca, todos derivados do monograma CT: o símbolo inteiro, a curva
  do C como marca d'água e o filete que carrega o símbolo entre duas seções.
  Herdam `currentColor`, então a cor vem sempre de quem usa.
*/

/** Monograma CT em uma cor só, para ícones e detalhes. */
export function Simbolo({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox={QUADRO_MONOGRAMA}
      fill="currentColor"
      className={cn("h-7 w-7", className)}
    >
      <path d={TRACO_C} />
      <path d={TRACO_T} />
    </svg>
  );
}

/** A curva do C, sozinha e ampliada: marca d'água atrás de blocos de conteúdo. */
export function CurvaMonograma({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox={QUADRO_MONOGRAMA}
      fill="currentColor"
      className={cn("h-full w-full", className)}
    >
      <path d={TRACO_C} />
    </svg>
  );
}

/**
 * Respiro entre seções: um filete que se abre a partir do símbolo no ritmo do
 * scroll. Com movimento reduzido aparece já aberto.
 */
export function FileteMonograma({ className }: { className?: string }) {
  const referencia = useRef<HTMLDivElement>(null);
  const semMovimento = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: referencia,
    offset: ["start end", "center center"],
  });
  const progresso = useSpring(scrollYProgress, {
    stiffness: 55,
    damping: 22,
    restDelta: 0.001,
  });
  const abertura = useTransform(progresso, [0.1, 1], [0, 1]);
  const escala = semMovimento ? 1 : abertura;

  return (
    <div ref={referencia} aria-hidden className={cn("pointer-events-none w-full", className)}>
      <div className="area flex items-center gap-6 py-6 text-marrom-500 md:gap-10 md:py-10">
        <motion.span
          style={{ scaleX: escala }}
          className="h-px flex-1 origin-right bg-gradient-to-l from-marrom-500/60 to-transparent"
        />
        <Simbolo className="h-12 w-12 md:h-16 md:w-16" />
        <motion.span
          style={{ scaleX: escala }}
          className="h-px flex-1 origin-left bg-gradient-to-r from-marrom-500/60 to-transparent"
        />
      </div>
    </div>
  );
}
