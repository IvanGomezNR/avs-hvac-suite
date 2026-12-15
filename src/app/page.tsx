"use client";

import React, { useState } from "react";
import { Activity, Calculator, FileText, Wrench } from "lucide-react";
import SplitMasterModule from "@/components/SplitMasterModule";
import HvacLabModule from "@/components/HvacLabModule";
import InformeModule from "@/components/InformeModule";
import CotizadorModule from "@/components/CotizadorModule";

export default function HomePage() {
  const [activeSuite, setActiveSuite] = useState<
    "splitmaster" | "hvaclab" | "informe" | "cotizador"
  >("splitmaster");

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Header Principal Sticky */}
      <header className="sticky top-0 z-30 backdrop-blur-md bg-slate-950/85 border-b border-slate-800/80">
        <div className="max-w-5xl mx-auto px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img
              src="/icon.jpeg"
              alt="AVS Servicio y Mantenimiento"
              className="w-10 h-10 rounded-xl object-cover border border-cyan-400/40 shadow-sm shadow-cyan-950/60"
            />
            <div>
              <h1 className="text-base font-bold tracking-tight text-white leading-none">
                ALTO VALLE SPLITS
              </h1>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Suite Técnica de Instalación & Diagnóstico HVAC
              </p>
            </div>
          </div>

          {/* Switcher de 4 Módulos */}
          <nav className="grid grid-cols-2 sm:inline-flex bg-slate-900 p-1 rounded-xl border border-slate-800 gap-1 sm:gap-0">
            <button
              onClick={() => setActiveSuite("splitmaster")}
              className={`flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeSuite === "splitmaster"
                  ? "bg-cyan-600 text-white shadow"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Wrench className="w-3.5 h-3.5" />
              Guía instalación
            </button>
            <button
              onClick={() => setActiveSuite("hvaclab")}
              className={`flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeSuite === "hvaclab"
                  ? "bg-indigo-600 text-white shadow"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Activity className="w-3.5 h-3.5" />
              Diagnóstico
            </button>
            <button
              onClick={() => setActiveSuite("informe")}
              className={`flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeSuite === "informe"
                  ? "bg-sky-600 text-white shadow"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              Informe
            </button>
            <button
              onClick={() => setActiveSuite("cotizador")}
              className={`flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeSuite === "cotizador"
                  ? "bg-emerald-600 text-white shadow"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Calculator className="w-3.5 h-3.5" />
              Cotizador
            </button>
          </nav>
        </div>
      </header>

      {/* Contenido Dinámico */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-6">
        {activeSuite === "splitmaster" && <SplitMasterModule />}
        {activeSuite === "hvaclab" && <HvacLabModule />}
        {activeSuite === "informe" && <InformeModule />}
        {activeSuite === "cotizador" && <CotizadorModule />}
      </main>

      <footer className="border-t border-slate-900 py-4 text-center text-xs text-slate-500">
        ❄️ AVS - Servicio y Mantenimiento • Neuquén / Alto Valle
      </footer>
    </div>
  );
}