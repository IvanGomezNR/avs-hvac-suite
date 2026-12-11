"use client";

import React, { useState } from "react";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Gauge,
  Search,
  ShieldAlert,
  Thermometer,
  Zap,
} from "lucide-react";
import { FAULT_MATRIX, LOTO_CHECKLIST } from "@/data/hvacData";

export default function HvacLabModule() {
  const [subTab, setSubTab] = useState<"cycle" | "faults" | "loto" | "sim">("cycle");

  // Estado Ciclo
  const [mode, setMode] = useState<"cool" | "heat">("cool");
  const [gas, setGas] = useState<"R410A" | "R32">("R410A");

  // Estado Matriz de Fallas
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState<string>("Todas");

  // Estado LOTO
  const [lotoChecked, setLotoChecked] = useState<Record<number, boolean>>({});

  // Estado Simulador de Campo
  const [simPsi, setSimPsi] = useState<string>("120");
  const [simDeltaT, setSimDeltaT] = useState<string>("12");
  const [simAmp, setSimAmp] = useState<"normal" | "bajo" | "alto">("normal");

  const filteredFaults = FAULT_MATRIX.filter((f) => {
    const matchCat = catFilter === "Todas" || f.category === catFilter;
    const matchSearch =
      f.symptom.toLowerCase().includes(search.toLowerCase()) ||
      f.causes.some((c) => c.toLowerCase().includes(search.toLowerCase()));
    return matchCat && matchSearch;
  });

  const getSimDiagnosis = () => {
    const psi = parseFloat(simPsi) || 0;
    const dt = parseFloat(simDeltaT) || 0;

    if (psi < 85 && simAmp === "bajo" && dt < 8) {
      return {
        status: "warning",
        title: "Falta de Refrigerante o Restricción Severa",
        desc: "Presión baja + amperaje caído + bajo salto térmico. Revisar fugas con Nitrógeno antes de recargar.",
      };
    }
    if (psi < 95 && dt >= 10 && simAmp === "normal") {
      return {
        status: "warning",
        title: "Falta de Flujo de Aire en Evaporador",
        desc: "Posibles filtros/turbina tapados o forzador interior lento. Riesgo inminente de congelamiento.",
      };
    }
    if (psi > 150 && simAmp === "alto") {
      return {
        status: "danger",
        title: "Sobrecarga de Refrigerante o Condensador Sucio",
        desc: "Alta presión de succión y sobrecorriente. Limpiar condensador (pelusa/polvo) y verificar forzador exterior.",
      };
    }
    if (psi >= 105 && psi <= 140 && dt >= 10 && dt <= 16 && simAmp === "normal") {
      return {
        status: "ok",
        title: "Equipo en Régimen Normal de Funcionamiento",
        desc: "Parámetros termodinámicos y eléctricos equilibrados para R-410A / R-32 en modo frío.",
      };
    }
    return {
      status: "info",
      title: "Lectura Atípica — Verificar Sensores y Compresión",
      desc: "Combinación fuera de patrón estándar. Revisar estado de válvula de 4 vías, capilar/EEV y sensores NTC.",
    };
  };

  const simResult = getSimDiagnosis();

  return (
    <div className="space-y-6">
      {/* Sub-navegación HVAC-Pro Lab */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {[
          { id: "cycle", label: "Ciclo & Presiones", icon: Activity },
          { id: "faults", label: "Matriz de Fallas", icon: Search },
          { id: "loto", label: "Seguridad LOTO", icon: ShieldAlert },
          { id: "sim", label: "Simulador Campo", icon: Gauge },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setSubTab(tab.id as typeof subTab)}
              className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium transition-all border ${
                active
                  ? "bg-cyan-500/15 border-cyan-400/50 text-cyan-300 shadow-lg shadow-cyan-950/50"
                  : "bg-slate-900/70 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* 1. CICLO INTERACTIVO */}
      {subTab === "cycle" && (
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-white">
                Parámetros de Referencia Termodinámica
              </h2>
              <p className="text-xs text-slate-400">
                Seleccioná modo operativo y refrigerante para ver presiones nominales.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <div className="inline-flex rounded-lg bg-slate-950 p-1 border border-slate-800">
                <button
                  onClick={() => setMode("cool")}
                  className={`px-3 py-1 rounded-md text-xs font-semibold ${
                    mode === "cool" ? "bg-cyan-600 text-white" : "text-slate-400"
                  }`}
                >
                  Modo Frío
                </button>
                <button
                  onClick={() => setMode("heat")}
                  className={`px-3 py-1 rounded-md text-xs font-semibold ${
                    mode === "heat" ? "bg-orange-600 text-white" : "text-slate-400"
                  }`}
                >
                  Modo Calor
                </button>
              </div>
              <div className="inline-flex rounded-lg bg-slate-950 p-1 border border-slate-800">
                {(["R410A", "R32"] as const).map((g) => (
                  <button
                    key={g}
                    onClick={() => setGas(g)}
                    className={`px-3 py-1 rounded-md text-xs font-semibold ${
                      gas === g ? "bg-indigo-600 text-white" : "text-slate-400"
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-4">
              <div className="text-xs text-slate-400 uppercase tracking-wider">
                Presión Válvula de Servicio
              </div>
              <div className="text-2xl font-bold text-cyan-400 mt-1">
                {mode === "cool"
                  ? gas === "R410A"
                    ? "110 – 130 PSI"
                    : "115 – 135 PSI"
                  : gas === "R410A"
                  ? "320 – 400 PSI"
                  : "340 – 420 PSI"}
              </div>
              <p className="text-xs text-slate-500 mt-2">
                {mode === "cool"
                  ? "Lectura en baja (succión). En Inverter depende de la frecuencia (Hz) actual."
                  : "ATENCIÓN: En modo calor la válvula de servicio trabaja en ALTA presión."}
              </p>
            </div>

            <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-4">
              <div className="text-xs text-slate-400 uppercase tracking-wider">
                Salto Térmico (ΔT) Interior
              </div>
              <div className="text-2xl font-bold text-emerald-400 mt-1">
                {mode === "cool" ? "10°C – 15°C" : "18°C – 25°C"}
              </div>
              <p className="text-xs text-slate-500 mt-2">
                Diferencia medida entre aire de retorno superior e inyección en deflector.
              </p>
            </div>

            <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-4">
              <div className="text-xs text-slate-400 uppercase tracking-wider">
                Estanqueidad / Vacío
              </div>
              <div className="text-2xl font-bold text-amber-400 mt-1">
                &lt; 500 µm
              </div>
              <p className="text-xs text-slate-500 mt-2">
                {gas === "R32"
                  ? "R-32 es A2L (ligeramente inflamable): usar bomba antichispa y buena ventilación."
                  : "R-410A es mezcla zeotrópica: cargar SIEMPRE en fase líquida y por peso."}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 2. MATRIZ DE FALLAS */}
      {subTab === "faults" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar síntoma, error IPM, congelamiento, goteo..."
                className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
              />
            </div>
            <select
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value)}
              className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-cyan-500"
            >
              <option value="Todas">Todas las áreas</option>
              <option value="Frigorífica">Frigorífica</option>
              <option value="Eléctrica / Inverter">Eléctrica / Inverter</option>
              <option value="Flujo de Aire">Flujo de Aire</option>
              <option value="Drenaje">Drenaje</option>
            </select>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {filteredFaults.map((f) => (
              <div
                key={f.id}
                className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-semibold text-white text-sm sm:text-base">
                    {f.symptom}
                  </h3>
                  <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/20 shrink-0">
                    {f.category}
                  </span>
                </div>
                <ul className="list-disc list-inside text-xs text-slate-300 space-y-1">
                  {f.causes.map((c, idx) => (
                    <li key={idx}>{c}</li>
                  ))}
                </ul>
                <div className="grid sm:grid-cols-2 gap-2 pt-2 border-t border-slate-800/80 text-xs">
                  <div className="bg-slate-950/70 rounded-lg p-2.5 text-slate-300">
                    <span className="text-emerald-400 font-semibold block mb-0.5">
                      Valores de Referencia:
                    </span>
                    {f.normalValues}
                  </div>
                  <div className="bg-slate-950/70 rounded-lg p-2.5 text-slate-300">
                    <span className="text-amber-400 font-semibold block mb-0.5">
                      Intervención Segura:
                    </span>
                    {f.action}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. PROTOCOLO LOTO */}
      {subTab === "loto" && (
        <div className="bg-slate-900/80 border border-red-900/40 rounded-2xl p-5 space-y-4">
          <div className="flex items-start gap-3 bg-red-950/40 border border-red-500/30 rounded-xl p-3.5">
            <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
            <div className="text-xs text-red-200 leading-relaxed">
              <strong>Riesgo Eléctrico Letal (Bus DC &gt; 310V):</strong> Antes de
              tocar la placa exterior Inverter, desconectá la térmica, esperá 5 minutos y
              confirmá menos de 5V DC en los capacitores electrolíticos principales.
            </div>
          </div>

          <div className="space-y-2">
            {LOTO_CHECKLIST.map((item, idx) => (
              <label
                key={idx}
                className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                  lotoChecked[idx]
                    ? "bg-emerald-950/30 border-emerald-500/40 text-emerald-100"
                    : "bg-slate-950/70 border-slate-800 text-slate-300 hover:border-slate-700"
                }`}
              >
                <input
                  type="checkbox"
                  checked={!!lotoChecked[idx]}
                  onChange={() =>
                    setLotoChecked((prev) => ({ ...prev, [idx]: !prev[idx] }))
                  }
                  className="mt-1 accent-emerald-500 w-4 h-4"
                />
                <span className="text-sm">{item}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* 4. SIMULADOR DE CAMPO */}
      {subTab === "sim" && (
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-5">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Thermometer className="w-5 h-5 text-cyan-400" />
            Simulador Rápido de Diagnóstico (Modo Frío R-410A / R-32)
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs text-slate-400 mb-1">
                Presión Succión (PSI)
              </label>
              <input
                type="number"
                value={simPsi}
                onChange={(e) => setSimPsi(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">
                Salto Térmico ΔT (°C)
              </label>
              <input
                type="number"
                value={simDeltaT}
                onChange={(e) => setSimDeltaT(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">
                Amperaje vs Placa Nominal
              </label>
              <select
                value={simAmp}
                onChange={(e) => setSimAmp(e.target.value as typeof simAmp)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white text-sm"
              >
                <option value="bajo">Bajo (&lt; 75% nominal)</option>
                <option value="normal">Normal (80% – 105%)</option>
                <option value="alto">Alto (&gt; 110% nominal)</option>
              </select>
            </div>
          </div>

          <div
            className={`rounded-xl p-4 border ${
              simResult.status === "ok"
                ? "bg-emerald-950/30 border-emerald-500/40 text-emerald-200"
                : simResult.status === "danger"
                ? "bg-red-950/30 border-red-500/40 text-red-200"
                : "bg-amber-950/30 border-amber-500/40 text-amber-200"
            }`}
          >
            <div className="flex items-center gap-2 font-bold text-sm">
              {simResult.status === "ok" ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              ) : (
                <Zap className="w-5 h-5 text-amber-400" />
              )}
              {simResult.title}
            </div>
            <p className="text-xs mt-1.5 opacity-90">{simResult.desc}</p>
          </div>
        </div>
      )}
    </div>
  );
}