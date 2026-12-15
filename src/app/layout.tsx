import type { Metadata } from "next";
import localFont from "next/font/local";
import { Suspense, type ReactNode } from "react";
import { TopNavigationLoader } from "@/components/loaders/top-navigation-loader";
import "./globals.css";

const fuenteTitulos = localFont({
  src: [
    {
      path: "./fonts/cormorant-garamond-500-latin.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "./fonts/cormorant-garamond-600-latin.woff2",
      weight: "600",
      style: "normal",
    },
    {
      path: "./fonts/cormorant-garamond-700-latin.woff2",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-titulos",
  display: "swap",
});

const fuenteTexto = localFont({
  src: [
    {
      path: "./fonts/source-sans-3-400-latin.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "./fonts/source-sans-3-500-latin.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "./fonts/source-sans-3-600-latin.woff2",
      weight: "600",
      style: "normal",
    },
    {
      path: "./fonts/source-sans-3-700-latin.woff2",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-texto",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Raíz y Forma — Portal de expedientes",
  description:
    "Portal de captura de datos y documentos para expedientes de pólizas jurídicas.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="es"
      className={`${fuenteTitulos.variable} ${fuenteTexto.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <Suspense fallback={null}>
          <TopNavigationLoader />
        </Suspense>
        {children}
      </body>
    </html>
  );
}
