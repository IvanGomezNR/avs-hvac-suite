import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "AVS | Suite Técnica HVAC & SplitMaster Pro",
  description:
    "Plataforma técnica de diagnóstico Inverter, instalación normalizada de splits y actas de entrega — AVS Servicio y Mantenimiento.",
};

export const viewport: Viewport = {
  themeColor: "#020617",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="dark">
      <body
        className={`${inter.className} bg-slate-950 text-slate-100 antialiased selection:bg-cyan-500/30`}
      >
        {children}
      </body>
    </html>
  );
}