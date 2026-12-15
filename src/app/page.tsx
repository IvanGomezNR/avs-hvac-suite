"use client";

import { useState } from "react";
// Importá tu componente existente (podés mantener el nombre del archivo o renombrarlo)
import ActaAvsComponent from "@/components/ActaAvs"; 

type TabId = "guia" | "diagnostico" | "informe";

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<TabId>("guia");

  const tabs: { id: TabId; label: string }[] = [
    { id: "guia", label: "Guía instalación" },
    { id: "diagnostico", label: "Diagnóstico" },
    { id: "informe", label: "Informe" }, // <-- Renombrado y ubicado a la par
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Header limpio (sin el botón suelto de "Acta AVS") */}
      <header className="border-b border-slate-800 px-4 py-3">
        <h1 className="text-lg font-bold">ALTO VALLE SPLITS</h1>
      </header>

      {/* Barra de pestañas unificada */}
      <nav className="flex gap-2 border-b border-slate-800 px-4 pt-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors ${
              activeTab === tab.id
                ? "bg-sky-600 text-white"
                : "text-slate-400 hover:text-white hover:bg-slate-800"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      {/* Contenido de cada pestaña */}
      <main className="p-4">
        {activeTab === "guia" && <GuiaInstalacion />}
        {activeTab === "diagnostico" && <Diagnostico />}
        {activeTab === "informe" && <ActaAvsComponent />}
      </main>
    </div>
  );
}