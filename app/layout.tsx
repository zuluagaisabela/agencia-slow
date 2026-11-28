import type { Metadata, Viewport } from "next";
import { Poppins, Playfair_Display, JetBrains_Mono } from "next/font/google";
import Sidebar from "@/components/Sidebar";
import { conexiones } from "@/lib/conexiones";
import "./globals.css";

const sans = Poppins({ subsets: ["latin"], weight: ["300", "400", "500", "600"], variable: "--f-sans" });
const serif = Playfair_Display({ subsets: ["latin"], style: ["normal", "italic"], variable: "--f-serif" });
const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--f-mono" });

export const metadata: Metadata = {
  title: "Agencia SLOW",
  description: "Cinco agentes de marketing para SLOW: pauta, Instagram, nicho, medios y contenido. Propuesta académica, Marketing Digital EAFIT.",
};

export const viewport: Viewport = { themeColor: "#efede7", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-CO" className={`${sans.variable} ${serif.variable} ${mono.variable}`}>
      <body>
        <div className="app">
          <Sidebar igConectado={conexiones().instagram} />
          <main className="contenido">
            {children}
            <footer className="pie">
              Propuesta académica del equipo Idea Creativa · Marketing Digital EAFIT · Reto 16. No es un sitio oficial de SLOW.
              Datos: archivos entregados por SLOW (corte 12-nov-2026) y slowreciclaje.com.
            </footer>
          </main>
        </div>
      </body>
    </html>
  );
}
