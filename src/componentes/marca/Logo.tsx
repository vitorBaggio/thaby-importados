import Image from "next/image";
import { cn } from "@/lib/cn";
import { asset } from "@/lib/asset";
import { empresa } from "@/dados/empresa";

type Props = {
  /** `cor` é o degradê da marca; `claro` é o logo chapado para fundo marrom. */
  variante?: "cor" | "claro";
  /** Defina a altura aqui (`h-10`); a largura acompanha a proporção da arte. */
  className?: string;
  prioridade?: boolean;
};

/*
  As artes são SVGs estáticos gerados por `scripts/prepare-assets.mjs`. Carregar
  como imagem, e não embutir no HTML, tem dois motivos: o arquivo fica em cache
  entre as páginas e o id do degradê vive isolado dentro de cada arquivo, então
  vários logos na mesma página nunca disputam o mesmo id.
*/
function arte(nome: string, largura: number, altura: number) {
  return function Arte({ variante = "cor", className, prioridade = false }: Props) {
    return (
      <Image
        src={asset(`/marca/${nome}${variante === "claro" ? "-claro" : ""}.svg`)}
        alt={empresa.nome}
        width={largura}
        height={altura}
        priority={prioridade}
        unoptimized
        className={cn("w-auto max-w-none select-none", className)}
      />
    );
  };
}

/** Logo completo: símbolo, nome em caixa alta e a frase da marca. */
export const Logo = arte("logo", 898, 585);

/** Assinatura horizontal: símbolo e nome lado a lado, legível em pouca altura. */
export const Assinatura = arte("assinatura", 495, 100);
