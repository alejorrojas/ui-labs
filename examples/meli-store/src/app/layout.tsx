import type { Metadata } from "next";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import AnalyticsProvider from "@/components/analytics/AnalyticsProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mercado Libre Argentina - Envíos Gratis en el día",
  description:
    "Comprá productos con Envío Gratis en el día en Mercado Libre Argentina. Encontrá miles de marcas y productos a precios increíbles.",
  icons: {
    icon: "https://http2.mlstatic.com/frontend-assets/ml-web-navigation/ui-navigation/5.21.22/mercadolibre/favicon.svg",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-AR">
      <head>
        <link rel="preconnect" href="https://http2.mlstatic.com" crossOrigin="" />
        {/* eslint-disable @next/next/no-css-tags */}
        <link rel="stylesheet" href="/meli/home-inline.css" />
        <link rel="stylesheet" href="/meli/home.desktop.css" />
        <link rel="stylesheet" href="/meli/recommendations.css" />
        {/* eslint-enable @next/next/no-css-tags */}
      </head>
      <body data-site="ML" data-country="AR">
        <AnalyticsProvider />
        <Header />
        {children}
        <Footer />
      </body>
    </html>
  );
}
