"use client";

import React, { useEffect, useState } from "react";
import {
  Calendar,
  CheckCircle2,
  Copy,
  RotateCcw,
  Send,
  Snowflake,
} from "lucide-react";

const STORAGE_KEY = "avs_splitmaster_v2";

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

export default function InformeModule() {
  const [mounted, setMounted] = useState(false);
  const [report, setReport] = useState<ReportData>(INITIAL_REPORT);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.report) {
          setReport({ ...INITIAL_REPORT, ...parsed.report });
        }
      }
    } catch {
      // Ignorar
    }
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    try {
      const existing = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...existing, report }));
    } catch {
      // Ignorar
    }
  }, [report, mounted]);

  const resetReport = () => {
    if (confirm("¿Limpiar los datos del informe actual?")) {
      setReport(INITIAL_REPORT);
    }
  };

  const generateReportText = () => {
    const today = new Date().toLocaleDateString("es-AR");
    const vacuumOk = parseFloat(report.vacioMicrones) <= 500;
    return [
      `❄️ *AVS - Servicio y Mantenimiento*`,
      `📋 *INFORME TÉCNICO DE INSTALACIÓN Y PUESTA EN MARCHA*`,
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
    <div className="grid lg:grid-cols-2 gap-5">
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Snowflake className="w-5 h-5 text-cyan-400" />
            Datos de Entrega en Obra
          </h2>
          <button
            onClick={resetReport}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 hover:border-red-500/40 text-xs font-medium text-slate-400 hover:text-red-300 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Limpiar
          </button>
        </div>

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

      <div className="bg-slate-900/90 border border-cyan-500/30 rounded-2xl p-5 flex flex-col justify-between space-y-4">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-cyan-300 uppercase tracking-wider flex items-center gap-1.5">
              <Calendar className="w-4 h-4" />
              Vista Previa del Informe
            </span>
            <span className="text-[11px] text-slate-400">Listo para WhatsApp</span>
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
  );
}