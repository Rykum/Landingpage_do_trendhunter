import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Trend Hunter — Pare de correr atrás da informação",
  description:
    "IA que vasculha a internet 24 horas por dia, filtra pelo seu critério e te avisa com a análise pronta. Conteúdo viral, preços, notícias e automação em um só alerta.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body>
        <link
          rel="preload"
          href="/fonts/inter-latin-wght-normal.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        {children}
      </body>
    </html>
  );
}
