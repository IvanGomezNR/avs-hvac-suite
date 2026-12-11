"use client";

import React, { useState } from "react";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Cpu,
  Flame,
  Gauge,
  Search,
  ShieldAlert,
  Thermometer,
  Wrench,
  Zap,
} from "lucide-react";
import { FAULT_MATRIX, LOTO_CHECKLIST } from "@/data/hvacData";

type PartKey = "evap" | "cond" | "comp" | "v4" | "eev" | "ctrl" | "ntc";

interface AcPartInfo {
  name: string;
  unit: string;
  roleCool: string;
  roleHeat: string;
  check: string;
  commonFault: string;
}

const getParts = (tech: "inverter" | "onoff"): Record<PartKey, AcPartInfo> => ({
  evap: {
    name: "Evaporador + Turbina Tangencial",
    unit: "Unidad Interior",
    roleCool:
      "Absorbe calor del ambiente; el refrigerante entra líquido a baja presión (~4–8°C) y sale gas frío.",
    roleHeat:
      "Funciona como condensador interior liberando calor (40–55°C) hacia la habitación.",
    check:
      "Salto térmico (ΔT): 10–15°C en Frío | 18–25°C en Calor. Turbina limpia y giro libre.",
    commonFault:
      "Congelamiento por filtros/turbina tapados o forzador lento; goteo por drenaje obstruido.",
  },
  ntc: {
    name: "Sensores de Temperatura (NTC Ambiente y Pozo)",
    unit: "Interior / Exterior",
    roleCool:
      "Informan temperatura de retorno y de serpentina para evitar congelamiento y modular frecuencia.",
    roleHeat:
      "Controlan precalentamiento (evitan tirar aire frío al arrancar) y disparan deshielo exterior.",
    check:
      "Desconectados en Ω a 25°C: 5 kΩ, 10 kΩ o 15 kΩ (Descarga compresor: 50 kΩ / 200 kΩ). Al calentar, baja Ω.",
    commonFault:
      "Sensor descalibrado hace cortar el compresor antes de tiempo o impide el deshielo en calor.",
  },
  cond: {
    name: "Condensador + Forzador Exterior",
    unit: "Unidad Exterior",
    roleCool:
      "Disipa el calor al exterior; el gas caliente de alta presión se condensa a líquido.",
    roleHeat:
      "Absorbe calor del aire exterior (baja presión); puede escarcharse y activar ciclo Defrost.",
    check:
      "Serpentina libre de polvo/pelusa de álamo; salto térmico aire exterior +10 a +15°C en frío.",
    commonFault:
      "Alta presión de descarga y corte térmico por serpentina sucia o forzador lento.",
  },
  comp: {
    name:
      tech === "inverter"
        ? "Compresor Inverter (BLDC Trifásico)"
        : "Compresor On-Off (Monofásico)",
    unit: "Unidad Exterior",
    roleCool:
      tech === "inverter"
        ? "Modula frecuencia (Hz) según demanda térmica sin cortes bruscos."
        : "Arranca al 100% asistido por capacitor de marcha y corta por termostato.",
    roleHeat:
      "Eleva presión y temperatura del gas refrigerante para enviarlo hacia la unidad interior.",
    check:
      tech === "inverter"
        ? "Bobinados U-V-W idénticos (1–3 Ω) | Aislación a masa > 20 MΩ."
        : "Bobinados C-R-S: C-R + C-S = R-S | Aislación a masa > 20 MΩ.",
    commonFault:
      tech === "inverter"
        ? "Vibra y corta por error IPM, bobinado a masa o rotor trabado."
        : "Intenta arrancar y salta térmico por capacitor vencido o compresor clavado.",
  },
  v4: {
    name: "Válvula Inversora de 4 Vías",
    unit: "Unidad Exterior",
    roleCool:
      "Bobina desenergizada (estándar): envía gas caliente de descarga al condensador exterior.",
    roleHeat:
      "Bobina energizada (220V AC): desplaza corredera interna invirtiendo el flujo hacia el interior.",
    check:
      "Medir 220V AC en bobina en Modo Calor y contrastar temperatura de los 4 caños.",
    commonFault:
      "Corredera trabada a mitad de recorrido (iguala presiones) o bobina abierta.",
  },
  eev: {
    name:
      tech === "inverter"
        ? "Válvula de Expansión Electrónica (EEV)"
        : "Tubo Capilar (Expansión Fija)",
    unit: "Unidad Exterior",
    roleCool:
      "Produce la caída brusca de presión y temperatura antes de ingresar al evaporador.",
    roleHeat:
      "Dosifica el paso de líquido refrigerante hacia la serpentina exterior.",
    check:
      tech === "inverter"
        ? "Medir bobinas paso a paso (40–50 Ω) y verificar 'clic-clic' de calibración al energizar."
        : "Verificar que no haya escarcha puntual ni caída brusca de temperatura por obstrucción.",
    commonFault:
      "Obstrucción por humedad/aceite degradado o bobina EEV quemada/trabada.",
  },
  ctrl: {
    name:
      tech === "inverter"
        ? "Placa Inverter + Módulo IPM"
        : "Capacitor de Marcha + Relé de Potencia",
    unit: "Unidad Exterior",
    roleCool:
      tech === "inverter"
        ? "Rectifica 220V AC a ~310V DC (Bus DC) y genera onda trifásica U-V-W."
        : "Suministra desfasaje de arranque/marcha al compresor y al forzador exterior.",
    roleHeat:
      tech === "inverter"
        ? "Controla frecuencia del compresor, EEV, válvula 4 vías y comunicación (S)."
        : "Energiza compresor, forzador y bobina de válvula de 4 vías desde placa interior.",
    check:
      tech === "inverter"
        ? "Bus DC ~310V | Fuentes 15V/12V/5V | 6 diodos IPM parejos (~0.45V) | Señal S pulsante."
        : "Medir µF reales con capacímetro (tolerancia ±5%) y descartar abombamiento.",
    commonFault:
      tech === "inverter"
        ? "Corto en IPM/puente por pico de tensión o falta de puesta a tierra."
        : "Capacitor desvalorizado impide arrancar compresor o reduce RPM del forzador.",
  },
});

const FIELD_SOPS = [
  {
    title: "Pump Down (Recolección de Gas)",
    steps: [
      "Encender equipo en Modo Frío al mínimo y conectar manómetro en válvula de baja.",
      "Cerrar completamente la llave Allen de ALTA (caño fino).",
      "Observar manómetro: al llegar a 5–10 PSI (nunca en vacío profundo), cerrar llave de BAJA y apagar el equipo de inmediato.",
    ],
  },
  {
    title: "Soldadura con Barrido de Nitrógeno (OFN)",
    steps: [
      "Inyectar flujo muy suave de Nitrógeno seco (2–3 PSI) circulando por el interior del caño mientras se suelda.",
      "Evita la formación de óxido de cobre (hollín negro) que tapa capilares, EEV y contamina el aceite POE.",
    ],
  },
  {
    title: "Vacío Profundo y Prueba de Estanqueidad",
    steps: [
      "Bomba doble etapa + vacuómetro digital aislado con válvula de corte.",
      "Bajar de 500 micrones (ideal < 300 µm), cerrar válvula y esperar 10 min: si se mantiene < 500 µm, el sistema está seco y estanco.",
    ],
  },
];

export default function HvacLabModule() {
  const [subTab, setSubTab] = useState<"cycle" | "faults" | "loto" | "sim">("cycle");

  // Estado Ciclo Interactivo
  const [mode, setMode] = useState<"cool" | "heat">("cool");
  const [tech, setTech] = useState<"inverter" | "onoff">("inverter");
  const [gas, setGas] = useState<"R410A" | "R32">("R410A");
  const [selectedPart, setSelectedPart] = useState<PartKey>("comp");

  // Estado Matriz de Fallas
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState<string>("Todas");

  // Estado LOTO
  const [lotoChecked, setLotoChecked] = useState<Record<number, boolean>>({});

  // Estado Simulador de Campo Avanzado
  const [simGas, setSimGas] = useState<"R410A" | "R32" | "R22">("R410A");
  const [simPsi, setSimPsi] = useState<string>("120");
  const [simDeltaT, setSimDeltaT] = useState<string>("13");
  const [simAmp, setSimAmp] = useState<"bajo" | "normal" | "alto">("normal");
  const [simValves, setSimValves] = useState<
    "normal" | "fino_hielo" | "grueso_hielo" | "tibios" | "muy_caliente"
  >("normal");

  const parts = getParts(tech);
  const activePart = parts[selectedPart];

  const filteredFaults = FAULT_MATRIX.filter((f) => {
    const matchCat = catFilter === "Todas" || f.category === catFilter;
    const matchSearch =
      f.symptom.toLowerCase().includes(search.toLowerCase()) ||
      f.causes.some((c) => c.toLowerCase().includes(search.toLowerCase()));
    return matchCat && matchSearch;
  });

  // Motor de Diagnóstico Termodinámico
  const getSimDiagnosis = () => {
    const psi = parseFloat(simPsi) || 0;
    const dt = parseFloat(simDeltaT) || 0;
    const lowThreshold = simGas === "R22" ? 55 : 100;
    const highThreshold = simGas === "R22" ? 78 : 145;

    if (simValves === "fino_hielo" || (psi < lowThreshold && simAmp === "bajo" && dt < 8)) {
      return {
        status: "warning",
        title: "Falta de Refrigerante o Restricción en Expansión",
        desc: `Presión por debajo del rango nominal de ${simGas} con bajo amperaje y/o escarcha en caño fino.`,
        action:
          "NO recargar a ciegas. Presurizar con Nitrógeno (250–300 PSI), localizar y reparar fuga, hacer vacío < 500 µm y cargar por peso.",
      };
    }
    if (simValves === "grueso_hielo" || (psi < lowThreshold && dt >= 10 && simAmp === "normal")) {
      return {
        status: "warning",
        title: "Falta de Intercambio / Flujo de Aire en Evaporador",
        desc: "El refrigerante no evapora completamente y retorna líquido al compresor congelando el caño grueso.",
        action:
          "Limpiar filtros, serpentina interior y turbina. Medir capacitor/RPM del forzador interior y revisar sensor de pozo.",
      };
    }
    if (simValves === "muy_caliente" || (psi > highThreshold && simAmp === "alto")) {
      return {
        status: "danger",
        title: "Condensación Deficiente o Sobrecarga de Refrigerante",
        desc: "Alta presión de succión + sobrecorriente. Riesgo de corte térmico o daño al compresor.",
        action:
          "Lavar condensador exterior (polvo/pelusa), verificar RPM del forzador exterior y descartar exceso de gas o incondensables.",
      };
    }
    if (simValves === "tibios" && simAmp === "bajo" && dt < 5) {
      return {
        status: "danger",
        title: "Compresor Descomprimido o Válvula de 4 Vías con Paso Interno",
        desc: "El equipo no genera salto térmico ni diferencia de presión real a pesar de estar en marcha.",
        action:
          "Verificar temperaturas en los 4 caños de la válvula inversora. Si la válvula está bien, el compresor perdió compresión.",
      };
    }
    if (
      psi >= lowThreshold &&
      psi <= highThreshold &&
      dt >= 10 &&
      dt <= 16 &&
      simAmp === "normal" &&
      simValves === "normal"
    ) {
      return {
        status: "ok",
        title: `Equipo en Régimen Normal (${simGas})`,
        desc: "Presión de succión, consumo eléctrico, salto térmico y estado de válvulas dentro de parámetros de fábrica.",
        action: "Registrar valores en el Acta Técnica de Entrega AVS.",
      };
    }
    return {
      status: "info",
      title: "Lectura Mixta — Requiere Verificación Puntual",
      desc: "Los valores combinados no responden a una única falla clásica.",
      action:
        "Verificar frecuencia actual (si es Inverter), medir sensores NTC y comprobar tensión de alimentación bajo carga.",
    };
  };

  const simResult = getSimDiagnosis();
  const pipeLiquidColor = mode === "cool" ? "#38bdf8" : "#f97316";
  const pipeGasColor = mode === "cool" ? "#06b6d4" : "#ef4444";

  return (
    <div className="space-y-6">
      {/* Sub-navegación HVAC-Pro Lab */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {[
          { id: "cycle", label: "Ciclo Interactivo", icon: Activity },
          { id: "faults", label: "Matriz de Fallas", icon: Search },
          { id: "loto", label: "Seguridad & SOP", icon: ShieldAlert },
          { id: "sim", label: "Simulador Campo", icon: Gauge },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setSubTab(tab.id as typeof subTab)}
              className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all border ${
                active
                  ? "bg-indigo-500/20 border-indigo-400/60 text-indigo-300 shadow-md shadow-indigo-950/60"
                  : "bg-slate-900/70 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* 1. CICLO INTERACTIVO COMPLETO */}
      {subTab === "cycle" && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-white">
                Tablero Termodinámico Interactivo
              </h2>
              <p className="text-xs text-slate-400">
                Alterná tecnología, modo y gas; tocá cualquier bloque del circuito para inspeccionarlo.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <div className="inline-flex rounded-lg bg-slate-950 p-1 border border-slate-800">
                <button
                  onClick={() => setTech("inverter")}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold ${
                    tech === "inverter" ? "bg-violet-600 text-white" : "text-slate-400"
                  }`}
                >
                  Inverter
                </button>
                <button
                  onClick={() => setTech("onoff")}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold ${
                    tech === "onoff" ? "bg-slate-700 text-white" : "text-slate-400"
                  }`}
                >
                  On-Off
                </button>
              </div>
              <div className="inline-flex rounded-lg bg-slate-950 p-1 border border-slate-800">
                <button
                  onClick={() => setMode("cool")}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold ${
                    mode === "cool" ? "bg-cyan-600 text-white" : "text-slate-400"
                  }`}
                >
                  Frío
                </button>
                <button
                  onClick={() => setMode("heat")}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold ${
                    mode === "heat" ? "bg-orange-600 text-white" : "text-slate-400"
                  }`}
                >
                  Calor
                </button>
              </div>
              <div className="inline-flex rounded-lg bg-slate-950 p-1 border border-slate-800">
                {(["R410A", "R32"] as const).map((g) => (
                  <button
                    key={g}
                    onClick={() => setGas(g)}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold ${
                      gas === g ? "bg-indigo-600 text-white" : "text-slate-400"
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* ESQUEMA SVG CON FLUJO ANIMADO */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 overflow-x-auto">
            <svg viewBox="0 0 780 325" className="w-full min-w-[560px] h-auto select-none">
              {/* Unidad Interior */}
              <rect x="12" y="16" width="225" height="292" rx="14" fill="#0f172a" stroke="#334155" strokeWidth="1.5" />
              <text x="124" y="38" textAnchor="middle" fill="#94a3b8" fontSize="11" fontWeight="bold">
                UNIDAD INTERIOR (SPLIT)
              </text>

              {/* Unidad Exterior */}
              <rect x="360" y="16" width="408" height="292" rx="14" fill="#0f172a" stroke="#334155" strokeWidth="1.5" />
              <text x="564" y="38" textAnchor="middle" fill="#94a3b8" fontSize="11" fontWeight="bold">
                UNIDAD EXTERIOR ({tech === "inverter" ? "INVERTER" : "ON-OFF"})
              </text>

              {/* Caño Fino con flujo animado */}
              <line x1="210" y1="110" x2="385" y2="110" stroke={pipeLiquidColor} strokeWidth="4" strokeDasharray="8 6">
                <animate
                  attributeName="stroke-dashoffset"
                  from={mode === "cool" ? "0" : "28"}
                  to={mode === "cool" ? "28" : "0"}
                  dur="1.4s"
                  repeatCount="indefinite"
                />
              </line>
              <text x="298" y="98" textAnchor="middle" fill={pipeLiquidColor} fontSize="10" fontWeight="bold">
                Caño Fino {mode === "cool" ? "← Líquido" : "→ Retorno"}
              </text>

              {/* Caño Grueso con flujo animado */}
              <line x1="210" y1="215" x2="465" y2="215" stroke={pipeGasColor} strokeWidth="6" strokeDasharray="10 6">
                <animate
                  attributeName="stroke-dashoffset"
                  from={mode === "cool" ? "32" : "0"}
                  to={mode === "cool" ? "0" : "32"}
                  dur="1.2s"
                  repeatCount="indefinite"
                />
              </line>
              <text x="298" y="234" textAnchor="middle" fill={pipeGasColor} fontSize="10" fontWeight="bold">
                Caño Grueso {mode === "cool" ? "→ Gas Baja" : "← Gas Alta"}
              </text>

              {/* Badge de Presión en Válvula de Servicio */}
              <rect x="242" y="145" width="112" height="34" rx="8" fill="#020617" stroke="#334155" />
              <text x="298" y="160" textAnchor="middle" fill="#94a3b8" fontSize="9">
                VÁLVULA SERVICIO
              </text>
              <text x="298" y="173" textAnchor="middle" fill="#22d3ee" fontSize="10" fontWeight="bold">
                {mode === "cool"
                  ? gas === "R410A"
                    ? "110–130 PSI"
                    : "115–135 PSI"
                  : gas === "R410A"
                  ? "320–400 PSI"
                  : "340–420 PSI"}
              </text>

              {/* 1. EVAPORADOR */}
              <g onClick={() => setSelectedPart("evap")} className="cursor-pointer hover:opacity-90">
                <rect
                  x="32"
                  y="62"
                  width="180"
                  height="168"
                  rx="10"
                  fill={selectedPart === "evap" ? "#0e7490" : "#1e293b"}
                  stroke={selectedPart === "evap" ? "#22d3ee" : "#475569"}
                  strokeWidth={selectedPart === "evap" ? "2.5" : "1.5"}
                />
                <text x="122" y="135" textAnchor="middle" fill="#ffffff" fontSize="13" fontWeight="bold">
                  Evaporador
                </text>
                <text x="122" y="153" textAnchor="middle" fill="#cbd5e1" fontSize="10">
                  + Turbina Tangencial
                </text>
                <text x="122" y="178" textAnchor="middle" fill={mode === "cool" ? "#67e8f9" : "#fdba74"} fontSize="10" fontWeight="bold">
                  {mode === "cool" ? "❄️ ΔT: 10–15°C" : "🔥 ΔT: 18–25°C"}
                </text>
              </g>

              {/* 2. SENSORES NTC */}
              <g onClick={() => setSelectedPart("ntc")} className="cursor-pointer hover:opacity-90">
                <rect
                  x="32"
                  y="245"
                  width="180"
                  height="46"
                  rx="8"
                  fill={selectedPart === "ntc" ? "#0369a1" : "#1e293b"}
                  stroke={selectedPart === "ntc" ? "#38bdf8" : "#475569"}
                  strokeWidth={selectedPart === "ntc" ? "2.5" : "1.5"}
                />
                <text x="122" y="266" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="bold">
                  Sensores NTC
                </text>
                <text x="122" y="281" textAnchor="middle" fill="#cbd5e1" fontSize="9">
                  Ambiente + Pozo (5–15 kΩ)
                </text>
              </g>

              {/* 3. EEV / CAPILAR */}
              <g onClick={() => setSelectedPart("eev")} className="cursor-pointer hover:opacity-90">
                <rect
                  x="382"
                  y="84"
                  width="105"
                  height="52"
                  rx="8"
                  fill={selectedPart === "eev" ? "#4338ca" : "#1e293b"}
                  stroke={selectedPart === "eev" ? "#818cf8" : "#475569"}
                  strokeWidth={selectedPart === "eev" ? "2.5" : "1.5"}
                />
                <text x="434" y="107" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="bold">
                  {tech === "inverter" ? "Válvula EEV" : "Tubo Capilar"}
                </text>
                <text x="434" y="123" textAnchor="middle" fill="#cbd5e1" fontSize="9">
                  Expansión
                </text>
              </g>

              {/* 4. VÁLVULA 4 VÍAS */}
              <g onClick={() => setSelectedPart("v4")} className="cursor-pointer hover:opacity-90">
                <rect
                  x="462"
                  y="188"
                  width="108"
                  height="56"
                  rx="8"
                  fill={selectedPart === "v4" ? "#b45309" : "#1e293b"}
                  stroke={selectedPart === "v4" ? "#fbbf24" : "#475569"}
                  strokeWidth={selectedPart === "v4" ? "2.5" : "1.5"}
                />
                <text x="516" y="212" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="bold">
                  Válvula 4 Vías
                </text>
                <text x="516" y="228" textAnchor="middle" fill="#cbd5e1" fontSize="9">
                  {mode === "cool" ? "Desenergizada" : "220V (Calor)"}
                </text>
              </g>

              {/* 5. COMPRESOR */}
              <g onClick={() => setSelectedPart("comp")} className="cursor-pointer hover:opacity-90">
                <circle
                  cx="638"
                  cy="220"
                  r="46"
                  fill={selectedPart === "comp" ? "#0f766e" : "#1e293b"}
                  stroke={selectedPart === "comp" ? "#2dd4bf" : "#475569"}
                  strokeWidth={selectedPart === "comp" ? "2.5" : "1.5"}
                />
                <text x="638" y="216" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="bold">
                  Compresor
                </text>
                <text x="638" y="232" textAnchor="middle" fill="#cbd5e1" fontSize="9">
                  {tech === "inverter" ? "BLDC (U-V-W)" : "On-Off (C-R-S)"}
                </text>
              </g>

              {/* 6. CONDENSADOR */}
              <g onClick={() => setSelectedPart("cond")} className="cursor-pointer hover:opacity-90">
                <rect
                  x="510"
                  y="62"
                  width="128"
                  height="82"
                  rx="8"
                  fill={selectedPart === "cond" ? "#9a3412" : "#1e293b"}
                  stroke={selectedPart === "cond" ? "#fb923c" : "#475569"}
                  strokeWidth={selectedPart === "cond" ? "2.5" : "1.5"}
                />
                <text x="574" y="99" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="bold">
                  Condensador
                </text>
                <text x="574" y="117" textAnchor="middle" fill="#cbd5e1" fontSize="9">
                  + Forzador Exterior
                </text>
              </g>

              {/* 7. CONTROL (PLACA IPM / CAPACITOR) */}
              <g onClick={() => setSelectedPart("ctrl")} className="cursor-pointer hover:opacity-90">
                <rect
                  x="652"
                  y="62"
                  width="102"
                  height="82"
                  rx="8"
                  fill={selectedPart === "ctrl" ? "#6d28d9" : "#1e293b"}
                  stroke={selectedPart === "ctrl" ? "#a78bfa" : "#475569"}
                  strokeWidth={selectedPart === "ctrl" ? "2.5" : "1.5"}
                />
                <text x="703" y="98" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="bold">
                  {tech === "inverter" ? "Placa IPM" : "Capacitor"}
                </text>
                <text x="703" y="115" textAnchor="middle" fill="#cbd5e1" fontSize="9">
                  {tech === "inverter" ? "310V DC / MCU" : "Marcha (µF)"}
                </text>
              </g>
            </svg>
          </div>

          {/* FICHA TÉCNICA DEL COMPONENTE */}
          <div className="bg-slate-950/90 border border-indigo-500/35 rounded-xl p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-bold text-indigo-300 text-sm sm:text-base flex items-center gap-2">
                <Cpu className="w-4 h-4" />
                {activePart.name}
              </h3>
              <span className="font-mono text-[11px] px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300">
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
                  Verificación con Instrumental:
                </span>
                {activePart.check}
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-slate-300">
                <span className="text-amber-400 font-semibold block mb-0.5">
                  Falla Típica en Campo:
                </span>
                {activePart.commonFault}
              </div>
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
                placeholder="Buscar síntoma, error IPM, congelamiento, goteo, NTC..."
                className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
            <select
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value)}
              className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-indigo-500"
            >
              <option value="Todas">Todas las áreas ({FAULT_MATRIX.length})</option>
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
                className="bg-slate-900/85 border border-slate-800 rounded-2xl p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-semibold text-white text-sm sm:text-base">
                    {f.symptom}
                  </h3>
                  <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 shrink-0">
                    {f.category}
                  </span>
                </div>
                <ul className="list-disc list-inside text-xs text-slate-300 space-y-1">
                  {f.causes.map((c, idx) => (
                    <li key={idx}>{c}</li>
                  ))}
                </ul>
                <div className="grid sm:grid-cols-2 gap-2 pt-2 border-t border-slate-800/80 text-xs">
                  <div className="bg-slate-950/80 rounded-lg p-2.5 text-slate-300">
                    <span className="text-emerald-400 font-semibold block mb-0.5">
                      Valores de Referencia:
                    </span>
                    {f.normalValues}
                  </div>
                  <div className="bg-slate-950/80 rounded-lg p-2.5 text-slate-300">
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

      {/* 3. SEGURIDAD LOTO + SOPs DE CAMPO */}
      {subTab === "loto" && (
        <div className="space-y-5">
          <div className="bg-slate-900/90 border border-red-900/40 rounded-2xl p-5 space-y-4">
            <div className="flex items-start gap-3 bg-red-950/40 border border-red-500/35 rounded-xl p-3.5">
              <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
              <div className="text-xs text-red-200 leading-relaxed">
                <strong>Riesgo Eléctrico Letal (Bus DC &gt; 310V):</strong> Antes de
                tocar la placa exterior Inverter, cortá la térmica, esperá 5 minutos y
                medí los capacitores principales en VDC hasta confirmar menos de 5V DC.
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

          <div className="grid md:grid-cols-3 gap-4">
            {FIELD_SOPS.map((sop, idx) => (
              <div
                key={idx}
                className="bg-slate-900/85 border border-slate-800 rounded-2xl p-4 space-y-2.5"
              >
                <h3 className="text-sm font-bold text-cyan-300 flex items-center gap-2">
                  <Flame className="w-4 h-4" />
                  {sop.title}
                </h3>
                <ol className="list-decimal list-inside text-xs text-slate-300 space-y-1.5">
                  {sop.steps.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. SIMULADOR DE CAMPO AVANZADO */}
      {subTab === "sim" && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-5">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Thermometer className="w-5 h-5 text-cyan-400" />
              Simulador Termodinámico de Campo (Modo Frío)
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Cruzá lecturas reales de manómetro, pinza amperométrica, salto térmico y estado de caños.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
            <div>
              <label className="block text-xs text-slate-400 mb-1">Refrigerante</label>
              <select
                value={simGas}
                onChange={(e) => setSimGas(e.target.value as typeof simGas)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white text-xs"
              >
                <option value="R410A">R-410A</option>
                <option value="R32">R-32</option>
                <option value="R22">R-22</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">
                Presión Succión (PSI)
              </label>
              <input
                type="number"
                value={simPsi}
                onChange={(e) => setSimPsi(e.target.value)}
                className="w-full font-mono bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white text-xs"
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
                className="w-full font-mono bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white text-xs"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">
                Amperaje vs Placa
              </label>
              <select
                value={simAmp}
                onChange={(e) => setSimAmp(e.target.value as typeof simAmp)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white text-xs"
              >
                <option value="bajo">Bajo (&lt; 75%)</option>
                <option value="normal">Normal (80–105%)</option>
                <option value="alto">Alto (&gt; 110%)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">
                Estado de Válvulas / Caños
              </label>
              <select
                value={simValves}
                onChange={(e) => setSimValves(e.target.value as typeof simValves)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white text-xs"
              >
                <option value="normal">Grueso frío y suda / Fino fresco</option>
                <option value="fino_hielo">Caño fino congelado (escarcha)</option>
                <option value="grueso_hielo">Caño grueso congelado</option>
                <option value="tibios">Ambos tibios / sin frío</option>
                <option value="muy_caliente">Caños muy calientes</option>
              </select>
            </div>
          </div>

          <div
            className={`rounded-xl p-4 border space-y-2 ${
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
            <p className="text-xs opacity-90">{simResult.desc}</p>
            <div className="pt-2 border-t border-white/10 text-xs flex items-start gap-2">
              <Wrench className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                <strong>Acción Correctiva:</strong> {simResult.action}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}