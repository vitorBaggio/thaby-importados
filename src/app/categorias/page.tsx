import type { Metadata } from "next";
import { CabecalhoPagina } from "@/componentes/layout/CabecalhoPagina";
import { CartaoCategoria } from "@/componentes/catalogo/CartaoCategoria";
import { Migalhas } from "@/componentes/seo/DadosEstruturados";
import { FileteMonograma } from "@/componentes/marca/Monograma";
import { categorias, totais } from "@/dados/catalogo";

export const metadata: Metadata = {
  title: "Curadoria",
  description:
    "As frentes de curadoria da Casa Thaby: beleza, moda, acessórios, alimentação, infantil, papelaria, tecnologia e mais.",
  alternates: { canonical: "/categorias" },
};

const trilha = [
  { nome: "Início", caminho: "/" },
  { nome: "Curadoria", caminho: "/categorias" },
];

export default function PaginaCategorias() {
  return (
    <>
      <Migalhas trilha={trilha} />

      <CabecalhoPagina
        trilha={trilha}
        sobrescrita={`${totais.supercategorias} frentes · ${totais.subcategorias} categorias`}
        titulo="Curadoria."
        apoio="Encontre seus produtos favoritos por categoria: acessórios e moda, beleza, bem estar e estilo de vida, infantil e muito mais."
      />

      <div className="area pb-28 pt-20 md:pb-36 md:pt-24">
        <div className="grid gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
          {categorias.map((categoria, indice) => (
            <CartaoCategoria
              key={categoria.id}
              categoria={categoria}
              atraso={(indice % 3) * 0.07}
            />
          ))}
        </div>
      </div>

      <FileteMonograma className="pb-20 opacity-60" />
    </>
  );
}
