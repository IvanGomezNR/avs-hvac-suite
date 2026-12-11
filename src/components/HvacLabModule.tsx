"use client";

import React, { useState } from "react";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Cpu,
  Gauge,
  Search,
  ShieldAlert,
  Thermometer,
  Zap,
} from "lucide-react";
import { FAULT_MATRIX, LOTO_CHECKLIST } from "@/data/hvacData";

type PartKey = "evap" | "cond" | "comp" | "v4" | "eev" | "ipm";

interface AcPartInfo {
  name: string;
  unit: string;
  roleCool: string;
  roleHeat: string;
  check: string;
  commonFault: string;
}

const AC_PARTS: Record<PartKey, AcPartInfo> = {
  evap: {
    name: "Evaporador + Turbina (Unidad Interior)",
    unit: "Unidad Interior",
    roleCool: "Absorbe calor del ambiente; el refrigerante entra líquido/baja presión y sale gas frío.",
    roleHeat: "Libera calor hacia la habitación; trabaja como condensador a alta presión.",
    check: "Salto térmico (ΔT): 10°C–15°C en Frío | 18°C–25°C en Calor. Sensores NTC ambiente y caño.",
    commonFault: "Congelamiento por filtros/turbina sucios o forzador lento; goteo por drenaje tapado.",
  },
  cond: {
    name: "Condensador + Forzador (Unidad Exterior)",
    unit: "Unidad Exterior",
    roleCool: "Disipa el calor al exterior; el gas caliente de alta presión se condensa a líquido.",
    roleHeat: "Absorbe calor del aire exterior (puede escarcharse y activar ciclo de descongelamiento).",
    check: "Serpentina limpia sin polvo ni pelusa de álamo; forzador girando a RPM nominales.",
    commonFault: "Alta presión de descarga y corte térmico por serpentina obstruida o capacitor vencido.",
  },
  comp: {
    name: "Compresor Inverter (BLDC)",
    unit: "Unidad Exterior",
    roleCool: "Comprime el gas refrigerante modulando su frecuencia (Hz) según demanda térmica.",
    roleHeat: "Aumenta presión y temperatura del gas para enviarlo hacia la unidad interior.",
    check: "Bobinados U-V-W idénticos (1–3 Ω) sin derivación a masa (> 20 MΩ). Amperaje acorde a placa.",
    commonFault: "No arranca o vibra y corta por falla de IPM, bobinado a masa o compresor trabado.",
  },
  v4: {
    name: "Válvula Inversora de 4 Vías",
    unit: "Unidad Exterior",
    roleCool: "Bobina desenergizada (en la mayoría): dirige el gas caliente al condensador exterior.",
    roleHeat: "Bobina energizada (220V AC): invierte el sentido del flujo hacia la unidad interior.",
    check: "Medir tensión en bobina al pasar a Calor y verificar diferencia térmica entre sus 4 caños.",
    commonFault: "Queda trabada a mitad de recorrido (mezcla presiones) o bobina abierta.",
  },
  eev: {
    name: "Válvula de Expansión Electrónica (EEV) / Capilar",
    unit: "Unidad Exterior",
    roleCool: "Produce la caída de presión y temperatura antes de entrar al evaporador.",
    roleHeat: "Regula el flujo líquido que vuelve hacia el intercambiador exterior.",
    check: "En EEV: medir bobinas paso a paso (40–50 Ω) y escuchar el 'clic-clic' de calibración al energizar.",
    commonFault: "Obstrucción por humedad/aceite degradado o congelamiento inmediato a la salida.",
  },
  ipm: {
    name: "Placa Inverter y Módulo IPM",
    unit: "Unidad Exterior",
    roleCool: "Rectifica 220V AC a 310V DC y genera salida trifásica variable (U-V-W) para el compresor.",
    roleHeat: "Gestiona frecuencia del compresor, EEV, válvula de 4 vías y comunicación (S) con interior.",
    check: "Bus DC ~310V DC | Fuentes 15V, 12V, 5V | Diodos IPM parejos (~0.45V) | Señal S pulsante.",
    commonFault: "Cortocircuito en IPM por pico de tensión, recalentamiento sin pasta térmica o falta de PAT.",
  },
};

export default function HvacLabModule() {
  const [subTab, setSubTab] = useState<"cycle" | "faults" | "loto" | "sim">("cycle");

  // Estado Ciclo + Parte seleccionada
  const [mode, setMode] = useState<"cool" | "heat">("cool");
  const [gas, setGas] = useState<"R410A" | "R32">("R410A");
  const [selectedPart, setSelectedPart] = useState<PartKey>("comp");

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
  const activePart = AC_PARTS[selectedPart];

  // Colores dinámicos de cañerías según modo
  const pipeLiquidColor = mode === "cool" ? "#38bdf8" : "#f97316";
  const pipeGasColor = mode === "cool" ? "#06b6d4" : "#ef4444";

  return (
    <div className="space-y-6">
      {/* Sub-navegación HVAC-Pro Lab */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {[
          { id: "cycle", label: "Ciclo Interactivo", icon: Activity },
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

      {/* 1. CICLO INTERACTIVO CON SVG CLICKEABLE */}
      {subTab === "cycle" && (
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-white">
                Diagrama Interactivo del Split Inverter
              </h2>
              <p className="text-xs text-slate-400">
                Tocá cualquier componente del dibujo para ver su función, valores de prueba y fallas típicas.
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

          {/* ESQUEMA SVG INTERACTIVO */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 overflow-x-auto">
            <svg
              viewBox="0 0 760 310"
              className="w-full min-w-[540px] h-auto select-none"
            >
              {/* Contenedor Unidad Interior */}
              <rect
                x="15"
                y="20"
                width="220"
                height="265"
                rx="14"
                fill="#0f172a"
                stroke="#334155"
                strokeWidth="1.5"
              />
              <text x="125" y="42" textAnchor="middle" fill="#94a3b8" fontSize="11" fontWeight="bold">
                UNIDAD INTERIOR (SPLIT)
              </text>

              {/* Contenedor Unidad Exterior */}
              <rect
                x="355"
                y="20"
                width="390"
                height="265"
                rx="14"
                fill="#0f172a"
                stroke="#334155"
                strokeWidth="1.5"
              />
              <text x="550" y="42" textAnchor="middle" fill="#94a3b8" fontSize="11" fontWeight="bold">
                UNIDAD EXTERIOR (CONDENSADORA INVERTER)
              </text>

              {/* Cañerías de interconexión (Fina y Gruesa) */}
              <line
                x1="210"
                y1="110"
                x2="400"
                y2="110"
                stroke={pipeLiquidColor}
                strokeWidth="4"
                strokeDasharray="6 4"
              />
              <text x="295" y="102" textAnchor="middle" fill={pipeLiquidColor} fontSize="10" fontWeight="bold">
                Caño Fino (1/4&quot;) {mode === "cool" ? "←" : "→"}
              </text>

              <line
                x1="210"
                y1="210"
                x2="455"
                y2="210"
                stroke={pipeGasColor}
                strokeWidth="6"
                strokeDasharray="8 4"
              />
              <text x="295" y="228" textAnchor="middle" fill={pipeGasColor} fontSize="10" fontWeight="bold">
                Caño Grueso (3/8&quot; / 1/2&quot;) {mode === "cool" ? "→" : "←"}
              </text>

              {/* 1. EVAPORADOR */}
              <g
                onClick={() => setSelectedPart("evap")}
                className="cursor-pointer transition-opacity hover:opacity-90"
              >
                <rect
                  x="38"
                  y="75"
                  width="172"
                  height="165"
                  rx="10"
                  fill={selectedPart === "evap" ? "#0e7490" : "#1e293b"}
                  stroke={selectedPart === "evap" ? "#22d3ee" : "#475569"}
                  strokeWidth={selectedPart === "evap" ? "2.5" : "1.5"}
                />
                <text x="124" y="148" textAnchor="middle" fill="#ffffff" fontSize="13" fontWeight="bold">
                  Evaporador
                </text>
                <text x="124" y="166" textAnchor="middle" fill="#cbd5e1" fontSize="10">
                  + Turbina y Sensores NTC
                </text>
                <text x="124" y="190" textAnchor="middle" fill={mode === "cool" ? "#67e8f9" : "#fdba74"} fontSize="10" fontWeight="bold">
                  {mode === "cool" ? "❄️ Enfría ambiente" : "🔥 Calienta ambiente"}
                </text>
              </g>

              {/* 2. VÁLVULA EEV / CAPILAR */}
              <g
                onClick={() => setSelectedPart("eev")}
                className="cursor-pointer hover:opacity-90"
              >
                <rect
                  x="375"
                  y="85"
                  width="95"
                  height="52"
                  rx="8"
                  fill={selectedPart === "eev" ? "#4338ca" : "#1e293b"}
                  stroke={selectedPart === "eev" ? "#818cf8" : "#475569"}
                  strokeWidth={selectedPart === "eev" ? "2.5" : "1.5"}
                />
                <text x="422" y="108" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="bold">
                  EEV / Capilar
                </text>
                <text x="422" y="124" textAnchor="middle" fill="#cbd5e1" fontSize="9">
                  Expansión
                </text>
              </g>

              {/* 3. VÁLVULA DE 4 VÍAS */}
              <g
                onClick={() => setSelectedPart("v4")}
                className="cursor-pointer hover:opacity-90"
              >
                <rect
                  x="455"
                  y="182"
                  width="105"
                  height="56"
                  rx="8"
                  fill={selectedPart === "v4" ? "#b45309" : "#1e293b"}
                  stroke={selectedPart === "v4" ? "#fbbf24" : "#475569"}
                  strokeWidth={selectedPart === "v4" ? "2.5" : "1.5"}
                />
                <text x="507" y="206" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="bold">
                  Válvula 4 Vías
                </text>
                <text x="507" y="222" textAnchor="middle" fill="#cbd5e1" fontSize="9">
                  {mode === "cool" ? "Desenergizada" : "Energizada (Calor)"}
                </text>
              </g>

              {/* 4. COMPRESOR INVERTER */}
              <g
                onClick={() => setSelectedPart("comp")}
                className="cursor-pointer hover:opacity-90"
              >
                <circle
                  cx="615"
                  cy="210"
                  r="42"
                  fill={selectedPart === "comp" ? "#0f766e" : "#1e293b"}
                  stroke={selectedPart === "comp" ? "#2dd4bf" : "#475569"}
                  strokeWidth={selectedPart === "comp" ? "2.5" : "1.5"}
                />
                <text x="615" y="206" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="bold">
                  Compresor
                </text>
                <text x="615" y="222" textAnchor="middle" fill="#cbd5e1" fontSize="9">
                  BLDC (U-V-W)
                </text>
              </g>

              {/* 5. CONDENSADOR */}
              <g
                onClick={() => setSelectedPart("cond")}
                className="cursor-pointer hover:opacity-90"
              >
                <rect
                  x="500"
                  y="65"
                  width="125"
                  height="78"
                  rx="8"
                  fill={selectedPart === "cond" ? "#9a3412" : "#1e293b"}
                  stroke={selectedPart === "cond" ? "#fb923c" : "#475569"}
                  strokeWidth={selectedPart === "cond" ? "2.5" : "1.5"}
                />
                <text x="562" y="100" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="bold">
                  Condensador
                </text>
                <text x="562" y="118" textAnchor="middle" fill="#cbd5e1" fontSize="9">
                  + Forzador Exterior
                </text>
              </g>

              {/* 6. PLACA INVERTER / IPM */}
              <g
                onClick={() => setSelectedPart("ipm")}
                className="cursor-pointer hover:opacity-90"
              >
                <rect
                  x="640"
                  y="65"
                  width="90"
                  height="78"
                  rx="8"
                  fill={selectedPart === "ipm" ? "#6d28d9" : "#1e293b"}
                  stroke={selectedPart === "ipm" ? "#a78bfa" : "#475569"}
                  strokeWidth={selectedPart === "ipm" ? "2.5" : "1.5"}
                />
                <text x="685" y="99" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="bold">
                  Placa IPM
                </text>
                <text x="685" y="115" textAnchor="middle" fill="#cbd5e1" fontSize="9">
                  310V DC / MCU
                </text>
              </g>
            </svg>
          </div>

          {/* FICHA TÉCNICA DEL COMPONENTE SELECCIONADO */}
          <div className="bg-slate-950/90 border border-cyan-500/30 rounded-xl p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-bold text-cyan-300 text-sm sm:text-base flex items-center gap-2">
                <Cpu className="w-4 h-4" />
                {activePart.name}
              </h3>
              <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300">
                {activePart.unit}
              </span>
            </div>
            <p className="text-xs text-slate-200">
              <strong className="text-white">
                Función en {mode === "cool" ? "Modo Frío" : "Modo Calor"}:
              </strong>{" "}
              {mode === "cool" ? activePart.roleCool : activePart.roleHeat}
            </p>
            <div className="grid sm:grid-cols-2 gap-2.5 pt-1 text-xs">
              <div className="bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-slate-300">
                <span className="text-emerald-400 font-semibold block mb-0.5">
                  Verificación en Campo:
                </span>
                {activePart.check}
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-slate-300">
                <span className="text-amber-400 font-semibold block mb-0.5">
                  Falla Típica:
                </span>
                {activePart.commonFault}
              </div>
            </div>
          </div>

          {/* TARJETAS DE PRESIÓN Y ΔT */}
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
                  ? "Lectura en baja (succión). En Inverter varía según la frecuencia (Hz)."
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
                  ? "R-32 es A2L (ligeramente inflamable): usar bomba antichispa y ventilación."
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