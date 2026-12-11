"use client";

import React, { useEffect, useState } from "react";
import {
  AlertTriangle,
  Calculator,
  Calendar,
  CheckCircle2,
  Copy,
  FileText,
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

export default function SplitMasterModule() {
  const [subTab, setSubTab] = useState<"phases" | "calc" | "report">("phases");
  const [mounted, setMounted] = useState(false);

  // Estado persistente
  const [checkedTasks, setCheckedTasks] = useState<Record<string, boolean>>({});
  const [report, setReport] = useState<ReportData>(INITIAL_REPORT);
  const [copied, setCopied] = useState(false);

  // Estado calculadoras
  const [capacity, setCapacity] = useState<string>("2250-3000");
  const [pipeMeters, setPipeMeters] = useState<number>(3);

  // Hidratación segura en Next.js (evita hydration mismatch)
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.checkedTasks) setCheckedTasks(parsed.checkedTasks);
        if (parsed.report) setReport({ ...INITIAL_REPORT, ...parsed.report });
      }
    } catch {
      // Ignorar errores de almacenamiento privado
    }
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ checkedTasks, report })
      );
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

  const spec = CAPACITY_SPECS[capacity];
  const extraGas = pipeMeters > 5 ? (pipeMeters - 5) * spec.extraGasPerMeter : 0;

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
      {/* Barra de progreso y Sub-tabs */}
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

      <div className="grid grid-cols-3 gap-2">
        {[
          { id: "phases", label: "7 Fases Obra", icon: Wrench },
          { id: "calc", label: "Calculadoras", icon: Calculator },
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

      {/* 2. CALCULADORAS TÉCNICAS */}
      {subTab === "calc" && (
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-5">
          <h2 className="text-base font-bold text-white">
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
      )}

      {/* 3. ACTA TÉCNICA AVS */}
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