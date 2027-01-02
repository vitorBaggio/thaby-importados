"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { QUADRO_MONOGRAMA, TRACO_C, TRACO_T } from "./tracos";

/**
 * Abertura da marca.
 *
 * O C do monograma se desenha no sentido do traço, o T assenta dentro dele e a
 * cortina sobe. É o próprio símbolo da marca, não um carregador genérico.
 *
 * Vive no layout de propósito: monta uma vez por carregamento de página e
 * sobrevive à navegação client-side, então nunca repete durante a sessão.
 *
 * `prefers-reduced-motion` é tratado em CSS (`.abertura` some), o que evita o
 * flash que existiria se a decisão dependesse de JavaScript.
 */

/**
 * Quando a cortina começa a subir.
 *
 * O valor é curto de propósito: a entrada do hero roda por baixo, com os mesmos
 * ~1,1s de duração, então o conteúdo já aparece em movimento conforme a cortina
 * sobe. Uma cortina mais longa esconderia essa entrada inteira e o usuário
 * receberia uma página estática — que é justamente o oposto do efeito.
 */
const DURACAO_TOTAL = 1150;

const curva = [0.16, 1, 0.3, 1] as const;

export function AberturaMarca() {
  const [ativo, setAtivo] = useState(true);

  useEffect(() => {
    const reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const anterior = document.body.style.overflow;

    /*
      A trava do scroll é desfeita aqui dentro, e não só na limpeza do efeito:
      este componente mora no layout e nunca desmonta, então uma limpeza no
      retorno jamais rodaria e o site ficaria sem scroll para sempre.
    */
    const destravar = () => {
      document.body.style.overflow = anterior;
    };

    const encerrar = () => {
      setAtivo(false);
      destravar();
    };

    // Com movimento reduzido a cortina já está escondida por CSS; só desmonta.
    const relogio = window.setTimeout(encerrar, reduzido ? 0 : DURACAO_TOTAL);
    if (reduzido) return () => window.clearTimeout(relogio);

    document.body.style.overflow = "hidden";

    // Quem já conhece o site não deve ser obrigado a assistir de novo.
    window.addEventListener("pointerdown", encerrar, { once: true });
    window.addEventListener("keydown", encerrar, { once: true });
    window.addEventListener("wheel", encerrar, { once: true, passive: true });

    return () => {
      window.clearTimeout(relogio);
      window.removeEventListener("pointerdown", encerrar);
      window.removeEventListener("keydown", encerrar);
      window.removeEventListener("wheel", encerrar);
      destravar();
    };
  }, []);

  return (
    <AnimatePresence>
      {ativo && (
        <motion.div
          aria-hidden
          // `pointer-events-none`: a cortina não precisa receber clique (pular é
          // via listener no window) e assim jamais bloqueia a página, mesmo que
          // a animação de saída falhe.
          className="abertura grao grao-inverso pointer-events-none fixed inset-0 z-[100] grid place-items-center bg-marrom-500 text-papel"
          // Cortina de teatro: a borda de baixo sobe e o palco aparece por baixo.
          initial={{ clipPath: "inset(0% 0% 0% 0%)" }}
          animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
          exit={{ clipPath: "inset(0% 0% 100% 0%)" }}
          transition={{ duration: 0.75, ease: curva }}
        >
          <svg viewBox={QUADRO_MONOGRAMA} fill="currentColor" className="w-[min(38vw,11rem)]">
            <defs>
              {/* Arco grosso que acompanha o C e o descobre da ponta de cima à de baixo. */}
              <mask id="abertura-curva" maskUnits="userSpaceOnUse" x="-20" y="-20" width="335" height="362">
                <motion.path
                  d="M 262 62 A 140 144 0 1 0 296 150"
                  fill="none"
                  stroke="#fff"
                  strokeWidth={110}
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.75, ease: "easeInOut" }}
                />
              </mask>
            </defs>

            <path d={TRACO_C} mask="url(#abertura-curva)" />

            <motion.path
              d={TRACO_T}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.45, ease: curva }}
            />
          </svg>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
