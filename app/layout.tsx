import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Veil of Eyes",
  description:
    "Uma experiência visual interativa revelada pelo movimento do cursor.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
