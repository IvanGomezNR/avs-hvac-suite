"use client";

import React, { useEffect, useState } from "react";
import {
  AlertTriangle,
  Calculator,
  Calendar,
  CheckCircle2,
  Copy,
  FileText,
  Gauge,
  Layers,
  RotateCcw,
  Send,
  Snowflake,
  Wrench,
} from "lucide-react";
import { CAPACITY_SPECS, INSTALL_PHASES } from "@/data/hvacData";

const STORAGE_KEY = "avs_splitmaster_v1";

interface ReportData {
  cliente: string;
  direccion: string;
  equipo: string;
  matricula: string;
  nitrogenoPsi: string;
  vacioMicrones: string;
  presionRegimen: string;
  amperaje: string;
  deltaT: string;
  telefonoCliente: string;
}

const INITIAL_REPORT: ReportData = {
  cliente: "",
  direccion: "",
  equipo: "Split Inverter 3000 Frigorías (R-410A / R-32)",
  matricula: "",
  nitrogenoPsi: "280",
  vacioMicrones: "350",
  presionRegimen: "120",
  amperaje: "4.8",
  deltaT: "13",
  telefonoCliente: "",
};

const ANCHOR_TABLE = [
  {
    wall: "Ladrillo Hueco / Cerámico",
    indoor: "Tarugo SX / UX 8mm (nudo) + tornillo 5x50mm (mín. 6 puntos)",
    outdoor: "Varilla roscada pasante 3/8\" con planchuela trasera o anclaje químico",
    tip: "Nunca usar broca con percusión al perforar ladrillo hueco: rompe los tabiques internos.",
  },
  {
    wall: "Hormigón Armado / Ladrillo Macizo",
    indoor: "Tarugo nylon 8mm + tornillo tirafondo 5x50mm",
    outdoor: "Broca metálica expansiva (anclaje de camisa) 3/8\" x 75mm",
    tip: "Soplar el polvo del orificio antes de insertar el anclaje metálico para lograr agarre total.",
  },
  {
    wall: "Tabiquería Seca (Durlock / Steel Frame)",
    indoor: "Fijar directo a montantes metálicos o usar tarugos metálicos tipo Molly / basculantes",
    outdoor: "PROHIBIDO colgar condensadora sobre placa de yeso. Usar base de piso o estructura a viga",
    tip: "Usar detector de perfiles para atornillar la placa interior al menos en 2 montantes.",
  },
];

export default function SplitMasterModule() {
  const [subTab, setSubTab] = useState<"phases" | "calc" | "masonry" | "report">("phases");
  const [mounted, setMounted] = useState(false);

  // Estado persistente
  const [checkedTasks, setCheckedTasks] = useState<Record<string, boolean>>({});
  const [report, setReport] = useState<ReportData>(INITIAL_REPORT);
  const [copied, setCopied] = useState(false);

  // Calculadora Torque y Cañerías
  const [capacity, setCapacity] = useState<string>("2250-3000");
  const [pipeMeters, setPipeMeters] = useState<number>(3);

  // Evaluador Nitrógeno (Gay-Lussac)
  const [n2StartPsi, setN2StartPsi] = useState<number>(280);
  const [n2EndPsi, setN2EndPsi] = useState<number>(278);
  const [n2StartTemp, setN2StartTemp] = useState<number>(25);
  const [n2EndTemp, setN2EndTemp] = useState<number>(22);

  // Evaluador Vacío Digital
  const [vacInitial, setVacInitial] = useState<number>(320);
  const [vacAfter10, setVacAfter10] = useState<number>(380);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.checkedTasks) setCheckedTasks(parsed.checkedTasks);
        if (parsed.report) setReport({ ...INITIAL_REPORT, ...parsed.report });
      }
    } catch {
      // Ignorar
    }
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ checkedTasks, report }));
    } catch {
      // Ignorar
    }
  }, [checkedTasks, report, mounted]);

  const totalTasks = INSTALL_PHASES.reduce((acc, p) => acc + p.tasks.length, 0);
  const completedTasks = Object.values(checkedTasks).filter(Boolean).length;
  const progress = Math.round((completedTasks / totalTasks) * 100);

  const toggleTask = (key: string) => {
    setCheckedTasks((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const resetWork = () => {
    if (confirm("¿Iniciar una nueva obra y limpiar todos los datos guardados?")) {
      setCheckedTasks({});
      setReport(INITIAL_REPORT);
      localStorage.removeItem(STORAGE_KEY);
    }
  };

  // Cálculos de Cañerías
  const spec = CAPACITY_SPECS[capacity];
  const extraGas = pipeMeters > 5 ? (pipeMeters - 5) * spec.extraGasPerMeter : 0;

  // Cálculo Ley de Gay-Lussac (P2_esperada = (P1 + 14.7) * (T2_K / T1_K) - 14.7)
  const expectedN2Psi =
    (n2StartPsi + 14.7) * ((n2EndTemp + 273.15) / (n2StartTemp + 273.15)) - 14.7;
  const n2Diff = n2EndPsi - expectedN2Psi;

  const getN2Diagnosis = () => {
    if (n2Diff < -3) {
      return {
        status: "danger",
        title: "FUGA CONFIRMADA EN EL CIRCUITO",
        desc: `La presión cayó ${Math.abs(n2Diff).toFixed(1)} PSI por debajo de lo esperado por temperatura (${expectedN2Psi.toFixed(1)} PSI). Revisar pestañas con espuma detectora.`,
      };
    }
    return {
      status: "ok",
      title: "CIRCUITO ESTANCO (SIN FUGAS)",
      desc: `Presión esperada por variación térmica: ${expectedN2Psi.toFixed(1)} PSI. La lectura real (${n2EndPsi} PSI) está dentro de tolerancia.`,
    };
  };

  const getVacDiagnosis = () => {
    if (vacInitial > 500) {
      return {
        status: "danger",
        title: "VACÍO INSUFICIENTE (> 500 µm)",
        desc: "Todavía no se alcanzó el umbral de norma. Continuar bombeando o revisar aceite de bomba y mangueras.",
      };
    }
    if (vacAfter10 <= 500) {
      return {
        status: "ok",
        title: "SISTEMA SECO Y ESTANCO (APROBADO)",
        desc: `Subió solo ${vacAfter10 - vacInitial} µm y se estabilizó por debajo de 500 µm. Listo para abrir válvulas Allen.`,
      };
    }
    if (vacAfter10 > 500 && vacAfter10 <= 1200) {
      return {
        status: "warning",
        title: "HUMEDAD RESIDUAL EN EL CIRCUITO",
        desc: "El vacío sube lentamente y tiende a estabilizarse. Realizar barrido con Nitrógeno seco y repetir vacío profundo.",
      };
    }
    return {
      status: "danger",
      title: "MICROFUGA ACTIVA",
      desc: "El vacío sube de forma continua por encima de 1200 µm. Revisar tuercas abocardadas, óvulo Schrader y presurizar nuevamente.",
    };
  };

  const n2Result = getN2Diagnosis();
  const vacResult = getVacDiagnosis();

  const generateReportText = () => {
    const today = new Date().toLocaleDateString("es-AR");
    const vacuumOk = parseFloat(report.vacioMicrones) <= 500;
    return [
      `❄️ *AVS - Servicio y Mantenimiento*`,
      `📋 *ACTA TÉCNICA DE INSTALACIÓN Y PUESTA EN MARCHA*`,
      `Fecha: ${today}`,
      report.matricula ? `Instalador Matriculado N°: ${report.matricula}` : null,
      ``,
      `👤 *Datos del Trabajo*`,
      `• Cliente: ${report.cliente || "A completar"}`,
      `• Domicilio: ${report.direccion || "A completar"}`,
      `• Equipo: ${report.equipo}`,
      ``,
      `✅ *Mediciones de Control y Garantía*`,
      `• Presurización Nitrógeno (OFN): ${report.nitrogenoPsi} PSI (Sin fugas)`,
      `• Vacío profundo digital: ${report.vacioMicrones} micrones ${
        vacuumOk ? "(Dentro de norma < 500 µm)" : "(Revisar estanqueidad)"
      }`,
      `• Presión en régimen (Frío): ${report.presionRegimen} PSI`,
      `• Consumo eléctrico: ${report.amperaje} A`,
      `• Salto térmico (ΔT): ${report.deltaT} °C`,
      ``,
      `📅 *Recordatorio de Mantenimiento Anual*`,
      `Se recomienda realizar mantenimiento preventivo al menos una vez al año (limpieza de filtros, evaporador y condensador), especialmente debido al clima de Neuquén (viento, polvo en suspensión y pelusa de álamo) que saturan los intercambiadores y reducen la vida útil del compresor.`,
      ``,
      `Gracias por confiar en *AVS - Servicio y Mantenimiento*.`,
    ]
      .filter((line) => line !== null)
      .join("\n");
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(generateReportText());
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleWhatsApp = () => {
    const cleanPhone = report.telefonoCliente.replace(/\D/g, "");
    const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
      generateReportText()
    )}`;
    window.open(url, "_blank");
  };

  return (
    <div className="space-y-6">
      {/* Barra de progreso */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-900/80 border border-slate-800 rounded-2xl p-4">
        <div className="flex-1">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="text-slate-300 font-medium">
              Avance de Instalación en Obra
            </span>
            <span className="text-cyan-400 font-bold">
              {completedTasks}/{totalTasks} ({progress}%)
            </span>
          </div>
          <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-cyan-500 to-emerald-400 transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
        <button
          onClick={resetWork}
          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 hover:border-red-500/40 text-xs text-slate-400 hover:text-red-300 transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Nueva Obra
        </button>
      </div>

      {/* Sub-navegación de 4 pestañas */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {[
          { id: "phases", label: "7 Fases Obra", icon: Wrench },
          { id: "calc", label: "Calculadoras / N₂", icon: Calculator },
          { id: "masonry", label: "Plano Albañilería", icon: Layers },
          { id: "report", label: "Acta AVS", icon: FileText },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setSubTab(tab.id as typeof subTab)}
              className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium transition-all border ${
                active
                  ? "bg-cyan-500/15 border-cyan-400/50 text-cyan-300"
                  : "bg-slate-900/70 border-slate-800 text-slate-400 hover:text-slate-200"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* 1. 7 FASES DE OBRA */}
      {subTab === "phases" && (
        <div className="space-y-4">
          {INSTALL_PHASES.map((phase) => (
            <div
              key={phase.id}
              className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-3"
            >
              <div className="flex items-center gap-3">
                <span className="w-7 h-7 rounded-lg bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 font-bold text-sm flex items-center justify-center shrink-0">
                  {phase.number}
                </span>
                <h3 className="font-bold text-white text-base">{phase.title}</h3>
              </div>

              <div className="space-y-2">
                {phase.tasks.map((task, idx) => {
                  const key = `${phase.id}-${idx}`;
                  const checked = !!checkedTasks[key];
                  return (
                    <label
                      key={key}
                      className={`flex items-start gap-3 p-2.5 rounded-xl border cursor-pointer text-sm transition-colors ${
                        checked
                          ? "bg-emerald-950/25 border-emerald-500/30 text-slate-400 line-through"
                          : "bg-slate-950/60 border-slate-800/80 text-slate-200 hover:border-slate-700"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleTask(key)}
                        className="mt-1 accent-cyan-500 w-4 h-4"
                      />
                      <span>{task}</span>
                    </label>
                  );
                })}
              </div>

              <div className="grid sm:grid-cols-2 gap-2.5 pt-2 text-xs">
                <div className="bg-cyan-950/30 border border-cyan-500/20 rounded-xl p-3 text-cyan-100">
                  <strong className="text-cyan-400 block mb-0.5">
                    Tip de Veterano:
                  </strong>
                  {phase.proTip}
                </div>
                <div className="bg-red-950/30 border border-red-500/20 rounded-xl p-3 text-red-100">
                  <strong className="text-red-400 block mb-0.5">
                    Error Fatal a Evitar:
                  </strong>
                  {phase.fatalError}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 2. CALCULADORAS + EVALUADOR DE NITRÓGENO Y VACÍO */}
      {subTab === "calc" && (
        <div className="space-y-5">
          {/* Bloque A: Torque, Cañerías y Carga Extra */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-4">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Calculator className="w-5 h-5 text-cyan-400" />
              Torque, Cañerías, Protección y Carga Adicional
            </h2>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-slate-400 mb-1">
                  Capacidad del Equipo (Frigorías)
                </label>
                <select
                  value={capacity}
                  onChange={(e) => setCapacity(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white"
                >
                  <option value="2250-3000">2250 a 3000 Frigorías</option>
                  <option value="4500">4500 Frigorías</option>
                  <option value="5500-6000">5500 a 6000 Frigorías</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">
                  Largo Total de Cañería (metros)
                </label>
                <input
                  type="number"
                  min={1}
                  max={25}
                  value={pipeMeters}
                  onChange={(e) => setPipeMeters(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white"
                />
              </div>
            </div>

            {pipeMeters < 3 && (
              <div className="flex items-center gap-2 bg-red-950/40 border border-red-500/40 rounded-xl p-3 text-xs text-red-200">
                <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
                <span>
                  <strong>Alerta:</strong> Menos de 3 metros incumple la norma de
                  instalación, genera ruido hidráulico y puede anular la garantía.
                </span>
              </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-3">
                <span className="text-[11px] text-slate-400 block">Cañerías</span>
                <strong className="text-sm text-cyan-300">{spec.pipes}</strong>
              </div>
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-3">
                <span className="text-[11px] text-slate-400 block">
                  Torque (Alta / Baja)
                </span>
                <strong className="text-sm text-emerald-300">
                  {spec.torqueHigh} / {spec.torqueLow}
                </strong>
              </div>
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-3">
                <span className="text-[11px] text-slate-400 block">
                  Térmica / Cable
                </span>
                <strong className="text-sm text-amber-300">{spec.breaker}</strong>
              </div>
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-3">
                <span className="text-[11px] text-slate-400 block">
                  Carga Extra (&gt; 5m)
                </span>
                <strong className="text-sm text-indigo-300">
                  {extraGas > 0 ? `+${extraGas} gramos` : "No requiere (0 g)"}
                </strong>
              </div>
            </div>
          </div>

          {/* Bloque B: Evaluador de Nitrógeno (Gay-Lussac) y Vacío Digital */}
          <div className="grid lg:grid-cols-2 gap-5">
            {/* Nitrógeno */}
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Gauge className="w-4 h-4 text-cyan-400" />
                Evaluador de Nitrógeno (Ley de Gay-Lussac)
              </h3>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="text-slate-400 block mb-1">Presión Inicial (PSI)</label>
                  <input
                    type="number"
                    value={n2StartPsi}
                    onChange={(e) => setN2StartPsi(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Presión Final (PSI)</label>
                  <input
                    type="number"
                    value={n2EndPsi}
                    onChange={(e) => setN2EndPsi(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Temp. Inicial (°C)</label>
                  <input
                    type="number"
                    value={n2StartTemp}
                    onChange={(e) => setN2StartTemp(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Temp. Final (°C)</label>
                  <input
                    type="number"
                    value={n2EndTemp}
                    onChange={(e) => setN2EndTemp(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white"
                  />
                </div>
              </div>
              <div
                className={`p-3 rounded-xl border text-xs ${
                  n2Result.status === "ok"
                    ? "bg-emerald-950/30 border-emerald-500/40 text-emerald-200"
                    : "bg-red-950/30 border-red-500/40 text-red-200"
                }`}
              >
                <strong className="block mb-1">{n2Result.title}</strong>
                {n2Result.desc}
              </div>
            </div>

            {/* Vacío Digital */}
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Gauge className="w-4 h-4 text-emerald-400" />
                Evaluador de Curva de Vacío Digital (µm)
              </h3>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="text-slate-400 block mb-1">
                    Al cerrar bomba (µm)
                  </label>
                  <input
                    type="number"
                    value={vacInitial}
                    onChange={(e) => setVacInitial(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">
                    Tras 10 min aislado (µm)
                  </label>
                  <input
                    type="number"
                    value={vacAfter10}
                    onChange={(e) => setVacAfter10(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white"
                  />
                </div>
              </div>
              <div
                className={`p-3 rounded-xl border text-xs ${
                  vacResult.status === "ok"
                    ? "bg-emerald-950/30 border-emerald-500/40 text-emerald-200"
                    : vacResult.status === "warning"
                    ? "bg-amber-950/30 border-amber-500/40 text-amber-200"
                    : "bg-red-950/30 border-red-500/40 text-red-200"
                }`}
              >
                <strong className="block mb-1">{vacResult.title}</strong>
                {vacResult.desc}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. PLANO DE ALBAÑILERÍA (SVG EN CORTE + TABLA DE ANCLAJES) */}
      {subTab === "masonry" && (
        <div className="space-y-5">
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-4">
            <div>
              <h2 className="text-base font-bold text-white">
                Esquema Técnico de Albañilería (Corte de Pared)
              </h2>
              <p className="text-xs text-slate-400">
                Cotas mínimas de circulación de aire, pendiente de desagüe y sellado pasamuros.
              </p>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 overflow-x-auto">
              <svg
                viewBox="0 0 720 320"
                className="w-full min-w-[520px] h-auto select-none"
              >
                {/* Techo */}
                <rect x="20" y="15" width="320" height="18" fill="#334155" />
                <text x="180" y="28" textAnchor="middle" fill="#cbd5e1" fontSize="10" fontWeight="bold">
                  LOSA / TECHO INTERIOR
                </text>

                {/* Muro en corte */}
                <rect x="310" y="33" width="80" height="270" fill="#1e293b" stroke="#475569" strokeWidth="2" />
                <text x="350" y="285" textAnchor="middle" fill="#94a3b8" fontSize="10" fontWeight="bold">
                  MURO
                </text>

                {/* Etiquetas Interior / Exterior */}
                <text x="150" y="295" textAnchor="middle" fill="#38bdf8" fontSize="11" fontWeight="bold">
                  AMBIENTE INTERIOR
                </text>
                <text x="550" y="295" textAnchor="middle" fill="#fb923c" fontSize="11" fontWeight="bold">
                  EXTERIOR (INTEMPERIE)
                </text>

                {/* Cota mínima al techo >= 15 cm */}
                <line x1="210" y1="35" x2="210" y2="95" stroke="#22d3ee" strokeWidth="1.5" strokeDasharray="4 3" />
                <text x="218" y="68" fill="#22d3ee" fontSize="11" fontWeight="bold">
                  ≥ 15 cm
                </text>

                {/* Unidad Interior (Perfil) */}
                <rect x="195" y="95" width="112" height="70" rx="8" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
                <text x="251" y="128" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="bold">
                  Unidad
                </text>
                <text x="251" y="143" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="bold">
                  Interior
                </text>

                {/* Pasamuros con inclinación 5° - 10° (Caño camisa PVC 63mm) */}
                <polygon
                  points="307,145 393,162 393,182 307,165"
                  fill="#0ea5e9"
                  fillOpacity="0.25"
                  stroke="#38bdf8"
                  strokeWidth="2"
                />
                <line x1="307" y1="155" x2="430" y2="180" stroke="#fbbf24" strokeWidth="3" />
                <text x="350" y="135" textAnchor="middle" fill="#fbbf24" fontSize="10" fontWeight="bold">
                  Inclinación 5°–10°
                </text>
                <text x="350" y="205" textAnchor="middle" fill="#38bdf8" fontSize="9">
                  Caño Camisa PVC
                </text>

                {/* Sifón / Goteo exterior + Ménsula + Condensadora */}
                <path
                  d="M 430 180 Q 455 188 455 210 L 455 235 L 505 235"
                  fill="none"
                  stroke="#fbbf24"
                  strokeWidth="3"
                />

                {/* Cota separación pared >= 15 cm */}
                <line x1="392" y1="120" x2="480" y2="120" stroke="#fb923c" strokeWidth="1.5" strokeDasharray="4 3" />
                <text x="436" y="112" textAnchor="middle" fill="#fb923c" fontSize="10" fontWeight="bold">
                  ≥ 15 cm
                </text>

                {/* Unidad Exterior */}
                <rect x="480" y="130" width="170" height="115" rx="8" fill="#0f172a" stroke="#fb923c" strokeWidth="2" />
                <text x="565" y="185" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="bold">
                  Condensadora
                </text>
                <text x="565" y="202" textAnchor="middle" fill="#cbd5e1" fontSize="10">
                  + Tacos Antivibratorios
                </text>

                {/* Ménsula */}
                <polyline points="390,245 655,245" stroke="#94a3b8" strokeWidth="4" />
                <line x1="390" y1="280" x2="480" y2="245" stroke="#94a3b8" strokeWidth="3" />
              </svg>
            </div>
          </div>

          {/* Tabla de Anclajes */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-bold text-white">
              Guía de Fijaciones y Anclajes según Tipo de Muro
            </h3>
            <div className="grid gap-3">
              {ANCHOR_TABLE.map((row, i) => (
                <div
                  key={i}
                  className="bg-slate-950/80 border border-slate-800 rounded-xl p-3.5 space-y-1.5 text-xs"
                >
                  <div className="font-bold text-cyan-300 text-sm">{row.wall}</div>
                  <p className="text-slate-300">
                    <strong className="text-white">Interior:</strong> {row.indoor}
                  </p>
                  <p className="text-slate-300">
                    <strong className="text-white">Exterior:</strong> {row.outdoor}
                  </p>
                  <p className="text-amber-300/90 pt-1">
                    <strong>Tip:</strong> {row.tip}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 4. ACTA TÉCNICA AVS */}
      {subTab === "report" && (
        <div className="grid lg:grid-cols-2 gap-5">
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-3">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Snowflake className="w-5 h-5 text-cyan-400" />
              Datos de Entrega en Obra
            </h2>
            <div className="grid sm:grid-cols-2 gap-3 text-sm">
              {[
                { key: "cliente", label: "Nombre del Cliente" },
                { key: "telefonoCliente", label: "WhatsApp (ej: 549299...)" },
                { key: "direccion", label: "Dirección / Ciudad" },
                { key: "matricula", label: "N° Matrícula Instalador" },
                { key: "equipo", label: "Equipo / Capacidad" },
                { key: "nitrogenoPsi", label: "Prueba Nitrógeno (PSI)" },
                { key: "vacioMicrones", label: "Vacío Final (Micrones)" },
                { key: "presionRegimen", label: "Presión Régimen (PSI)" },
                { key: "amperaje", label: "Amperaje Medido (A)" },
                { key: "deltaT", label: "Salto Térmico ΔT (°C)" },
              ].map((field) => (
                <div key={field.key}>
                  <label className="block text-xs text-slate-400 mb-1">
                    {field.label}
                  </label>
                  <input
                    type="text"
                    value={report[field.key as keyof ReportData]}
                    onChange={(e) =>
                      setReport((prev) => ({
                        ...prev,
                        [field.key]: e.target.value,
                      }))
                    }
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white text-xs focus:outline-none focus:border-cyan-500"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="bg-slate-900/80 border border-cyan-500/30 rounded-2xl p-5 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-cyan-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Calendar className="w-4 h-4" />
                  Vista Previa del Informe
                </span>
                <span className="text-[11px] text-slate-400">
                  Listo para WhatsApp
                </span>
              </div>
              <pre className="whitespace-pre-wrap font-sans text-xs text-slate-200 bg-slate-950 border border-slate-800 rounded-xl p-4 leading-relaxed max-h-[380px] overflow-y-auto">
                {generateReportText()}
              </pre>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={handleCopy}
                className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-sm font-semibold transition-colors"
              >
                {copied ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    ¡Copiado!
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    Copiar Texto
                  </>
                )}
              </button>
              <button
                onClick={handleWhatsApp}
                className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition-colors"
              >
                <Send className="w-4 h-4" />
                Enviar WhatsApp
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}