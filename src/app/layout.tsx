import type { Metadata, Viewport } from "next";
import { Gilda_Display, Montserrat } from "next/font/google";

import "./globals.css";

import { Cabecalho } from "@/componentes/layout/Cabecalho";
import { Rodape } from "@/componentes/layout/Rodape";
import { BotaoFlutuante } from "@/componentes/layout/BotaoFlutuante";
import { ScrollSuave } from "@/componentes/ui/ScrollSuave";
import { AberturaMarca } from "@/componentes/marca/AberturaMarca";
import { ProvedorOrcamento } from "@/componentes/orcamento/ContextoOrcamento";
import { GavetaOrcamento } from "@/componentes/orcamento/GavetaOrcamento";
import { empresa } from "@/dados/empresa";
import { urlBase } from "@/lib/site";

/** Serifada larga e contrastada, a mais próxima do nome no logo (The Seasons). */
const display = Gilda_Display({
  variable: "--fonte-display",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

/** A mesma sem serifa da frase do logo, para toda a interface. */
const sans = Montserrat({
  variable: "--fonte-sans",
  subsets: ["latin"],
  display: "swap",
});

/** Marca primeiro, depois o que vende: é o que aparece na busca e na aba. */
const tituloSite = `${empresa.nome} · Importados de beleza, perfumaria e moda`;

export const metadata: Metadata = {
  metadataBase: new URL(urlBase),
  title: {
    default: tituloSite,
    template: `%s · ${empresa.nome}`,
  },
  description:
    "Beleza, perfumaria, moda e acessórios importados, selecionados peça a peça. Curadoria própria e atendimento direto no WhatsApp, para todo o Brasil.",
  applicationName: empresa.nome,
  keywords: [
    "produtos importados",
    "skincare coreano",
    "perfume importado",
    "Bath and Body Works Brasil",
    "Medicube",
    empresa.nome,
  ],
  authors: [{ name: empresa.nome }],
  creator: empresa.nome,
  publisher: empresa.nome,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: urlBase,
    siteName: empresa.nome,
    title: tituloSite,
    description:
      "Curadoria de importados de beleza, perfumaria, moda e acessórios. Para todo o Brasil.",
  },
  twitter: {
    card: "summary_large_image",
    title: tituloSite,
    description:
      "Curadoria de importados de beleza, perfumaria, moda e acessórios.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: empresa.cores.fundo,
  colorScheme: "light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      className={`${display.variable} ${sans.variable} h-full antialiased`}
    >
      <head>
        {/*
          As entradas de scroll começam em opacity 0, e os títulos fora da máscara. Sem JS
          elas nunca animariam e o site ficaria em branco — inclusive para
          rastreadores que não executam script. Este bloco devolve tudo.
        */}
        <noscript>
          <style>{`[style*="opacity:0"],[style*="opacity: 0"]{opacity:1!important;transform:none!important}[style*="translateY("]{transform:none!important}`}</style>
        </noscript>
      </head>

      <body className="flex min-h-full flex-col bg-fundo">
        {/* Fora do ScrollSuave: a cortina não deve participar do scroll. */}
        <AberturaMarca />

        <ProvedorOrcamento>
          <ScrollSuave>
            <Cabecalho />
            <main className="flex-1">{children}</main>
            <Rodape />
          </ScrollSuave>

          <GavetaOrcamento />
          <BotaoFlutuante />
        </ProvedorOrcamento>
      </body>
    </html>
  );
}
