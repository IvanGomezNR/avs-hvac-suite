"use client";

import React, { useState } from "react";
import { Activity, Snowflake, Wrench } from "lucide-react";
import SplitMasterModule from "@/components/SplitMasterModule";
import HvacLabModule from "@/components/HvacLabModule";

export default function HomePage() {
  const [activeSuite, setActiveSuite] = useState<"splitmaster" | "hvaclab">(
    "splitmaster"
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Header Principal Sticky */}
      <header className="sticky top-0 z-30 backdrop-blur-md bg-slate-950/85 border-b border-slate-800/80">
        <div className="max-w-5xl mx-auto px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-cyan-500/15 border border-cyan-400/40 flex items-center justify-center">
              <Snowflake className="w-5 h-5 text-cyan-400" />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-white leading-none">
                AVS — Servicio y Mantenimiento
              </h1>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Suite Técnica de Instalación & Diagnóstico HVAC
              </p>
            </div>
          </div>

          {/* Switcher de Módulos */}
          <nav className="inline-flex bg-slate-900 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => setActiveSuite("splitmaster")}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeSuite === "splitmaster"
                  ? "bg-cyan-600 text-white shadow"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Wrench className="w-3.5 h-3.5" />
              SplitMaster Pro
            </button>
            <button
              onClick={() => setActiveSuite("hvaclab")}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeSuite === "hvaclab"
                  ? "bg-indigo-600 text-white shadow"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Activity className="w-3.5 h-3.5" />
              HVAC-Pro Lab
            </button>
          </nav>
        </div>
      </header>

      {/* Contenido Dinámico */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-6">
        {activeSuite === "splitmaster" ? (
          <SplitMasterModule />
        ) : (
          <HvacLabModule />
        )}
      </main>

      <footer className="border-t border-slate-900 py-4 text-center text-xs text-slate-500">
        ❄️ AVS - Servicio y Mantenimiento • Neuquén / Alto Valle
      </footer>
    </div>
  );
}