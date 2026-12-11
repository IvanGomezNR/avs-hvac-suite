"use client";

import React, { useEffect, useState } from "react";
import {
  AlertTriangle,
  Calculator,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  FileText,
  Gauge,
  Layers,
  RotateCcw,
  Send,
  ShieldCheck,
  Snowflake,
  Wrench,
} from "lucide-react";

const STORAGE_KEY = "avs_splitmaster_v2";

interface PhaseSpec {
  id: string;
  number: number;
  title: string;
  specs: string;
  tasks: string[];
  proTip: string;
  fatalError: string;
}

const FULL_INSTALL_PHASES: PhaseSpec[] = [
  {
    id: "p1",
    number: 1,
    title: "Relevamiento Eléctrico y Térmico",
    specs: "220V ±10% • PAT < 10 Ω • Línea dedicada • Techo ≥ 15 cm",
    tasks: [
      "Verificar línea dedicada desde tablero con térmica Curva C acorde y disyuntor diferencial (30 mA).",
      "Medir tensión de red (L-N) y comprobar puesta a tierra real (L-PE ≈ 220V / N-PE < 2V).",
      "Definir ubicación evitando sol directo en condensadora y cortocircuito de aire en evaporador.",
      "Confirmar distancia mínima de 15 cm entre techo y parte superior de unidad interior.",
    ],
    proTip:
      "Si la red presenta bajas de tensión frecuentes en verano, dejá asentada la recomendación de protector de tensión.",
    fatalError:
      "Conectar un equipo de 3000+ frigorías a un tomacorriente común de 10A compartido.",
  },
  {
    id: "p2",
    number: 2,
    title: "Albañilería, Placa y Pasamuros",
    specs: "Mecha copa 65 mm • Pendiente 5°–10° • Caño camisa PVC 63 mm",
    tasks: [
      "Nivelar placa de montaje interior con nivel de burbuja y fijar con mínimo 6 tarugos acordes al muro.",
      "Perforar muro con mecha copa de 65 mm dando inclinación de 5° a 10° hacia el exterior.",
      "Colocar caño camisa de PVC para proteger aislación y cables contra rozamiento.",
      "Sellar exteriormente con silicona neutra o sellador poliuretánico para evitar filtraciones.",
    ],
    proTip:
      "Pegá una bolsa recolectora con cinta de papel debajo de la perforación para trabajar limpio sin manchar la pared.",
    fatalError:
      "Perforar horizontal o con contrapendiente: provoca retorno de agua de condensación al interior.",
  },
  {
    id: "p3",
    number: 3,
    title: "Cañerías de Cobre y Pestañado",
    specs: "Largo mín. 3 m • Espesor ≥ 0.8 mm • Pestañadora excéntrica • Aceite POE",
    tasks: [
      "Respetar largo mínimo de 3 metros de cañería de cobre (espesor mínimo 0.8 mm para R-410A / R-32).",
      "Cortar con cortacaño, escariar rebaba interna apuntando hacia abajo y lubricar con aceite POE.",
      "Realizar pestañas con pestañadora excéntrica con embrague y verificar brillo/simetría del cono.",
      "Aislar ambos caños de forma independiente con espuma elastomérica y encintar sin estrangular.",
    ],
    proTip:
      "Apretá las tuercas de bronce con torquímetro o técnica de dos llaves para no fisurar el abocardado.",
    fatalError:
      "Instalar menos de 3 metros de cañería (genera vibración, ruido hidráulico y anula garantía de fábrica).",
  },
  {
    id: "p4",
    number: 4,
    title: "Montaje Exterior, Interconexión y Drenaje",
    specs: "Cable TPR normalizado • Terminales prensados • Tacos antivibratorios",
    tasks: [
      "Fijar ménsulas niveladas con anclajes acordes al muro y montar condensadora sobre tacos de goma.",
      "Conectar cable de interconexión TPR con terminales prensados respetando numeración (1-2-3-S-PE).",
      "Dejar bucle de goteo (rulo inferior) en cables antes del ingreso a bornera exterior.",
      "Probar drenaje vertiendo 500 ml de agua en la bandeja interior verificando caída libre.",
    ],
    proTip:
      "Respetá al menos 15 cm de separación entre la espalda de la condensadora y la pared para correcta aspiración.",
    fatalError:
      "Dejar empalmes de cable ocultos en la pared o invertir señal (S) en equipos Inverter.",
  },
  {
    id: "p5",
    number: 5,
    title: "Prueba de Estanqueidad con Nitrógeno (OFN)",
    specs: "Nitrógeno seco 250–300 PSI • Tiempo mín. 15–30 min • Llaves Allen CERRADAS",
    tasks: [
      "Conectar manguera a válvula de servicio con llaves Allen CERRADAS y regulador en tubo de N₂.",
      "Presurizar progresivamente hasta 250–300 PSI (nunca superar presión máxima de prueba del evaporador).",
      "Aplicar espuma detectora no corrosiva en las 4 uniones abocardadas y válvula Schrader.",
      "Controlar estabilidad durante 15–30 min corrigiendo variación térmica con Gay-Lussac.",
    ],
    proTip:
      "Tomá foto del manómetro al inicio y al final de la prueba como respaldo de calidad de obra.",
    fatalError:
      "Hacer 'barrido' con el refrigerante del equipo o presurizar con aire comprimido/oxígeno.",
  },
  {
    id: "p6",
    number: 6,
    title: "Vacío Profundo Digital (< 500 Micrones)",
    specs: "Bomba doble etapa • Vacuómetro digital • Umbral < 500 µm • Estanqueidad 10 min",
    tasks: [
      "Despresurizar Nitrógeno, conectar bomba de vacío doble etapa y vacuómetro digital con válvula de corte.",
      "Alcanzar menos de 500 micrones (óptimo < 300 µm) y aislar la bomba cerrando válvula.",
      "Verificar durante 10 minutos que la lectura no supere los 500 µm (descarta humedad y microfuga).",
      "Abrir primero llave Allen de alta (caño fino), luego baja (caño grueso) y retirar manguera rápido.",
    ],
    proTip:
      "Usar extractor de óvulo Schrader y manguera dedicada de 3/8\" reduce el tiempo de vacío a la mitad.",
    fatalError:
      "Hacer vacío 'por reloj' sin vacuómetro digital: no garantiza eliminación de humedad en el circuito.",
  },
  {
    id: "p7",
    number: 7,
    title: "Puesta en Marcha y Régimen Estable",
    specs: "15–20 min en Frío • ΔT 10–15°C • R-410A 110–130 PSI • R-32 115–135 PSI",
    tasks: [
      "Energizar equipo y operar 15–20 minutos en Modo Frío a temperatura mínima y turbina al máximo.",
      "Medir presión de succión, amperaje con pinza amperométrica y salto térmico (ΔT = T_retorno - T_inyección).",
      "Verificar inversión a Modo Calor (si es Frío/Calor) y comprobar temperatura de descarga.",
      "Confirmar ausencia de vibraciones anómalas y evacuación constante de condensado.",
    ],
    proTip:
      "En equipos Inverter esperá a que el compresor estabilice su frecuencia antes de anotar la presión y amperaje final.",
    fatalError:
      "Retirarse de la obra sin medir el salto térmico real ni verificar el consumo eléctrico.",
  },
  {
    id: "p8",
    number: 8,
    title: "Entrega Técnica, Capacitación y Garantía",
    specs: "Acta AVS • Limpieza de filtros c/30 días • Mantenimiento anual Neuquén",
    tasks: [
      "Completar el Acta Técnica AVS con todas las mediciones reales de puesta en marcha.",
      "Enseñar al cliente cómo retirar y lavar los filtros de malla y el uso eficiente del control (24°C).",
      "Entregar zona de trabajo limpia y retirar restos de mampostería, embalajes y recortes.",
      "Enviar Acta Técnica por WhatsApp con el recordatorio de mantenimiento anual.",
    ],
    proTip:
      "El informe por WhatsApp con valores reales de vacío y ΔT te diferencia inmediatamente de instaladores informales.",
    fatalError:
      "No dejar registro escrito de las condiciones de instalación ni pautas de mantenimiento.",
  },
];

interface EngineeringSpec {
  label: string;
  pipeHigh: string;
  pipeLow: string;
  torqueHighNm: string;
  torqueHighKgf: string;
  torqueLowNm: string;
  torqueLowKgf: string;
  cable: string;
  breaker: string;
  extraGasR410: number;
  extraGasR32: number;
}

const ENG_SPECS: Record<string, EngineeringSpec> = {
  "2250": {
    label: "2250 Frigorías (2.6 kW)",
    pipeHigh: '1/4" (6.35 mm)',
    pipeLow: '3/8" (9.52 mm)',
    torqueHighNm: "14 – 18 Nm",
    torqueHighKgf: "1.4 – 1.8 kgf·m",
    torqueLowNm: "33 – 42 Nm",
    torqueLowKgf: "3.4 – 4.3 kgf·m",
    cable: "4x1.5 mm² / 5x1.5 mm²",
    breaker: "10A Curva C",
    extraGasR410: 15,
    extraGasR32: 12,
  },
  "3000": {
    label: "3000 Frigorías (3.5 kW)",
    pipeHigh: '1/4" (6.35 mm)',
    pipeLow: '3/8" (9.52 mm)',
    torqueHighNm: "14 – 18 Nm",
    torqueHighKgf: "1.4 – 1.8 kgf·m",
    torqueLowNm: "33 – 42 Nm",
    torqueLowKgf: "3.4 – 4.3 kgf·m",
    cable: "4x1.5 mm² / 5x1.5 mm²",
    breaker: "16A Curva C",
    extraGasR410: 15,
    extraGasR32: 12,
  },
  "4500": {
    label: "4500 Frigorías (5.2 kW)",
    pipeHigh: '1/4" (6.35 mm)',
    pipeLow: '1/2" (12.70 mm)',
    torqueHighNm: "14 – 18 Nm",
    torqueHighKgf: "1.4 – 1.8 kgf·m",
    torqueLowNm: "50 – 62 Nm",
    torqueLowKgf: "5.1 – 6.3 kgf·m",
    cable: "4x2.5 mm² / 5x1.5 mm²",
    breaker: "20A Curva C",
    extraGasR410: 20,
    extraGasR32: 16,
  },
  "5500": {
    label: "5500 – 6000 Frigorías (6.4–7.0 kW)",
    pipeHigh: '3/8" (9.52 mm)',
    pipeLow: '5/8" (15.88 mm)',
    torqueHighNm: "33 – 42 Nm",
    torqueHighKgf: "3.4 – 4.3 kgf·m",
    torqueLowNm: "63 – 75 Nm",
    torqueLowKgf: "6.4 – 7.6 kgf·m",
    cable: "3x2.5 mm² + señal",
    breaker: "25A Curva C",
    extraGasR410: 25,
    extraGasR32: 20,
  },
};

const ANCHOR_TABLE = [
  {
    wall: "Ladrillo Hueco / Cerámico",
    indoor: "Tarugo SX / UX 8mm (nudo) + tornillo 5x50mm (mín. 6 puntos)",
    outdoor: "Varilla roscada pasante 3/8\" con planchuela trasera o anclaje químico",
    tip: "Nunca usar percutor al perforar ladrillo hueco: rompe los tabiques internos.",
  },
  {
    wall: "Hormigón Armado / Ladrillo Macizo",
    indoor: "Tarugo nylon 8mm + tornillo tirafondo 5x50mm",
    outdoor: "Broca metálica expansiva (anclaje de camisa) 3/8\" x 75mm",
    tip: "Soplar el polvo del orificio antes de insertar el anclaje metálico.",
  },
  {
    wall: "Tabiquería Seca (Durlock / Steel Frame)",
    indoor: "Fijar directo a montantes metálicos o tarugos metálicos Molly / basculantes",
    outdoor: "PROHIBIDO colgar condensadora en placa de yeso. Usar base de piso o viga",
    tip: "Usar detector de perfiles para atornillar la placa interior al menos en 2 montantes.",
  },
];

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
  const [subTab, setSubTab] = useState<"phases" | "calc" | "masonry" | "report">("phases");
  const [mounted, setMounted] = useState(false);

  // Estado persistente
  const [checkedTasks, setCheckedTasks] = useState<Record<string, boolean>>({});
  const [report, setReport] = useState<ReportData>(INITIAL_REPORT);
  const [copied, setCopied] = useState(false);

  // Estado Cálculo de Ingeniería
  const [capacity, setCapacity] = useState<string>("3000");
  const [refrigerant, setRefrigerant] = useState<"R410A" | "R32">("R410A");
  const [pipeMeters, setPipeMeters] = useState<number>(3);
  const [heightDiff, setHeightDiff] = useState<number>(1);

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

  const totalTasks = FULL_INSTALL_PHASES.reduce((acc, p) => acc + p.tasks.length, 0);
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

  // Cálculos de Ingeniería
  const eng = ENG_SPECS[capacity];
  const gramsPerMeter = refrigerant === "R410A" ? eng.extraGasR410 : eng.extraGasR32;
  const extraGas = pipeMeters > 5 ? (pipeMeters - 5) * gramsPerMeter : 0;

  // Gay-Lussac
  const expectedN2Psi =
    (n2StartPsi + 14.7) * ((n2EndTemp + 273.15) / (n2StartTemp + 273.15)) - 14.7;
  const n2Diff = n2EndPsi - expectedN2Psi;

  const n2Result =
    n2Diff < -3
      ? {
          status: "danger",
          title: "FUGA CONFIRMADA EN EL CIRCUITO",
          desc: `Cayó ${Math.abs(n2Diff).toFixed(1)} PSI por debajo de lo esperado (${expectedN2Psi.toFixed(1)} PSI). Revisar pestañas con espuma.`,
        }
      : {
          status: "ok",
          title: "CIRCUITO ESTANCO (SIN FUGAS)",
          desc: `Presión esperada por temperatura: ${expectedN2Psi.toFixed(1)} PSI. Lectura real (${n2EndPsi} PSI) dentro de norma.`,
        };

  const vacResult =
    vacInitial > 500
      ? {
          status: "danger",
          title: "VACÍO INSUFICIENTE (> 500 µm)",
          desc: "Continuar bombeando o revisar aceite de bomba y sellos de mangueras.",
        }
      : vacAfter10 <= 500
      ? {
          status: "ok",
          title: "SISTEMA SECO Y ESTANCO (APROBADO)",
          desc: `Subió ${vacAfter10 - vacInitial} µm y estabilizó < 500 µm. Listo para abrir llaves Allen.`,
        }
      : vacAfter10 <= 1200
      ? {
          status: "warning",
          title: "HUMEDAD RESIDUAL EN EL CIRCUITO",
          desc: "Realizar barrido con Nitrógeno seco (OFN) y repetir vacío profundo.",
        }
      : {
          status: "danger",
          title: "MICROFUGA ACTIVA",
          desc: "El vacío sube continuamente > 1200 µm. Revisar abocardados y óvulo Schrader.",
        };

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
      {/* Barra de estado estilo tablero de ingeniería */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-lg shadow-black/30">
        <div className="flex-1">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="text-slate-300 font-semibold uppercase tracking-wider flex items-center gap-1.5">
              <ClipboardCheck className="w-4 h-4 text-cyan-400" />
              Progreso de Obra Normalizada
            </span>
            <span className="font-mono text-cyan-400 font-bold">
              {completedTasks}/{totalTasks} ({progress}%)
            </span>
          </div>
          <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
            <div
              className="h-full bg-gradient-to-r from-cyan-500 via-sky-400 to-emerald-400 transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
        <button
          onClick={resetWork}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 hover:border-red-500/40 text-xs font-medium text-slate-400 hover:text-red-300 transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Nueva Obra
        </button>
      </div>

      {/* Sub-navegación de 4 pestañas */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {[
          { id: "phases", label: "8 Fases Obra", icon: Wrench },
          { id: "calc", label: "Cálculo Ingeniería", icon: Calculator },
          { id: "masonry", label: "Plano Albañilería", icon: Layers },
          { id: "report", label: "Acta AVS", icon: FileText },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setSubTab(tab.id as typeof subTab)}
              className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all border ${
                active
                  ? "bg-cyan-500/15 border-cyan-400/60 text-cyan-300 shadow-md shadow-cyan-950/60"
                  : "bg-slate-900/70 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* 1. 8 FASES DE OBRA CON ESPECIFICACIONES */}
      {subTab === "phases" && (
        <div className="space-y-4">
          {FULL_INSTALL_PHASES.map((phase) => {
            const doneInPhase = phase.tasks.filter(
              (_, i) => checkedTasks[`${phase.id}-${i}`]
            ).length;
            const isComplete = doneInPhase === phase.tasks.length;
            return (
              <div
                key={phase.id}
                className={`bg-slate-900/85 border rounded-2xl p-4 sm:p-5 space-y-3.5 transition-colors ${
                  isComplete ? "border-emerald-500/40" : "border-slate-800"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-7 h-7 rounded-lg font-mono font-bold text-sm flex items-center justify-center shrink-0 border ${
                        isComplete
                          ? "bg-emerald-500/20 border-emerald-500/50 text-emerald-300"
                          : "bg-cyan-500/15 border-cyan-500/40 text-cyan-300"
                      }`}
                    >
                      {phase.number}
                    </span>
                    <h3 className="font-bold text-white text-base">{phase.title}</h3>
                  </div>
                  <span className="font-mono text-[11px] px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-cyan-300">
                    {phase.specs}
                  </span>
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
                            : "bg-slate-950/70 border-slate-800/90 text-slate-200 hover:border-slate-700"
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

                <div className="grid sm:grid-cols-2 gap-2.5 pt-1 text-xs">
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
            );
          })}
        </div>
      )}

      {/* 2. CÁLCULO DE INGENIERÍA + EVALUADOR N2 / VACÍO */}
      {subTab === "calc" && (
        <div className="space-y-5">
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <Calculator className="w-5 h-5 text-cyan-400" />
                  Cálculo de Ingeniería: Cañerías, Torque y Carga
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Dimensionamiento mecánico, eléctrico y frigorífico para splits Inverter / On-Off.
                </p>
              </div>
              <span className="font-mono text-[11px] px-2.5 py-1 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-300">
                Espesor Cobre ≥ 0.8 mm
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3.5">
              <div>
                <label className="block text-xs text-slate-400 mb-1">
                  Capacidad del Equipo
                </label>
                <select
                  value={capacity}
                  onChange={(e) => setCapacity(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white focus:border-cyan-500 outline-none"
                >
                  {Object.entries(ENG_SPECS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">
                  Refrigerante
                </label>
                <select
                  value={refrigerant}
                  onChange={(e) => setRefrigerant(e.target.value as "R410A" | "R32")}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white focus:border-cyan-500 outline-none"
                >
                  <option value="R410A">R-410A</option>
                  <option value="R32">R-32 (A2L)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">
                  Largo Cañería (m)
                </label>
                <input
                  type="number"
                  min={1}
                  max={25}
                  value={pipeMeters}
                  onChange={(e) => setPipeMeters(Number(e.target.value))}
                  className="w-full font-mono bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white focus:border-cyan-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">
                  Desnivel Vertical (m)
                </label>
                <input
                  type="number"
                  min={0}
                  max={15}
                  value={heightDiff}
                  onChange={(e) => setHeightDiff(Number(e.target.value))}
                  className="w-full font-mono bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white focus:border-cyan-500 outline-none"
                />
              </div>
            </div>

            {/* Alertas de Ingeniería */}
            {pipeMeters < 3 && (
              <div className="flex items-center gap-2 bg-red-950/40 border border-red-500/40 rounded-xl p-3 text-xs text-red-200">
                <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
                <span>
                  <strong>Alerta de Norma:</strong> Largo inferior a 3 m. Riesgo de golpe de
                  líquido, ruido hidráulico y pérdida de garantía de fábrica.
                </span>
              </div>
            )}
            {heightDiff > 5 && (
              <div className="flex items-center gap-2 bg-amber-950/40 border border-amber-500/40 rounded-xl p-3 text-xs text-amber-200">
                <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0" />
                <span>
                  <strong>Trampa de Aceite:</strong> Con desnivel mayor a 5 m (condensadora arriba),
                  instalar sifón/trampa de aceite en caño de succión cada 3–5 m para asegurar retorno al compresor.
                </span>
              </div>
            )}

            {/* Panel de resultados en fuente mono */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5">
                <span className="text-[11px] text-slate-400 uppercase block">
                  Diámetros de Cobre (Alta / Baja)
                </span>
                <div className="font-mono text-sm font-bold text-cyan-300 mt-1">
                  {eng.pipeHigh} / {eng.pipeLow}
                </div>
              </div>
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5">
                <span className="text-[11px] text-slate-400 uppercase block">
                  Torque Caño Fino (Alta)
                </span>
                <div className="font-mono text-sm font-bold text-emerald-300 mt-1">
                  {eng.torqueHighNm} <span className="text-slate-500">|</span> {eng.torqueHighKgf}
                </div>
              </div>
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5">
                <span className="text-[11px] text-slate-400 uppercase block">
                  Torque Caño Grueso (Baja)
                </span>
                <div className="font-mono text-sm font-bold text-emerald-300 mt-1">
                  {eng.torqueLowNm} <span className="text-slate-500">|</span> {eng.torqueLowKgf}
                </div>
              </div>
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5">
                <span className="text-[11px] text-slate-400 uppercase block">
                  Protección Térmica Dedicada
                </span>
                <div className="font-mono text-sm font-bold text-amber-300 mt-1">
                  {eng.breaker}
                </div>
              </div>
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5">
                <span className="text-[11px] text-slate-400 uppercase block">
                  Cable Interconexión (TPR)
                </span>
                <div className="font-mono text-sm font-bold text-slate-200 mt-1">
                  {eng.cable}
                </div>
              </div>
              <div className="bg-slate-950 border border-indigo-500/30 rounded-xl p-3.5">
                <span className="text-[11px] text-indigo-300 uppercase block">
                  Carga Adicional ({refrigerant} &gt; 5 m)
                </span>
                <div className="font-mono text-sm font-bold text-indigo-300 mt-1">
                  {extraGas > 0
                    ? `+${extraGas} g (${gramsPerMeter} g/m extra)`
                    : "0 g (cubierto por precarga)"}
                </div>
              </div>
            </div>
          </div>

          {/* Evaluador Nitrógeno y Vacío */}
          <div className="grid lg:grid-cols-2 gap-5">
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-4">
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
                    className="w-full font-mono bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Presión Final (PSI)</label>
                  <input
                    type="number"
                    value={n2EndPsi}
                    onChange={(e) => setN2EndPsi(Number(e.target.value))}
                    className="w-full font-mono bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Temp. Inicial (°C)</label>
                  <input
                    type="number"
                    value={n2StartTemp}
                    onChange={(e) => setN2StartTemp(Number(e.target.value))}
                    className="w-full font-mono bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Temp. Final (°C)</label>
                  <input
                    type="number"
                    value={n2EndTemp}
                    onChange={(e) => setN2EndTemp(Number(e.target.value))}
                    className="w-full font-mono bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white"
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

            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Gauge className="w-4 h-4 text-emerald-400" />
                Evaluador de Curva de Vacío Digital (µm)
              </h3>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="text-slate-400 block mb-1">Al cerrar bomba (µm)</label>
                  <input
                    type="number"
                    value={vacInitial}
                    onChange={(e) => setVacInitial(Number(e.target.value))}
                    className="w-full font-mono bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Tras 10 min aislado (µm)</label>
                  <input
                    type="number"
                    value={vacAfter10}
                    onChange={(e) => setVacAfter10(Number(e.target.value))}
                    className="w-full font-mono bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white"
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

      {/* 3. PLANO DE ALBAÑILERÍA */}
      {subTab === "masonry" && (
        <div className="space-y-5">
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-4">
            <div>
              <h2 className="text-base font-bold text-white">
                Esquema Técnico de Albañilería (Corte de Pared)
              </h2>
              <p className="text-xs text-slate-400">
                Cotas mínimas de circulación de aire, pendiente de desagüe y sellado pasamuros.
              </p>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 overflow-x-auto">
              <svg viewBox="0 0 720 320" className="w-full min-w-[520px] h-auto select-none">
                <rect x="20" y="15" width="320" height="18" fill="#334155" />
                <text x="180" y="28" textAnchor="middle" fill="#cbd5e1" fontSize="10" fontWeight="bold">
                  LOSA / TECHO INTERIOR
                </text>
                <rect x="310" y="33" width="80" height="270" fill="#1e293b" stroke="#475569" strokeWidth="2" />
                <text x="350" y="285" textAnchor="middle" fill="#94a3b8" fontSize="10" fontWeight="bold">
                  MURO
                </text>
                <text x="150" y="295" textAnchor="middle" fill="#38bdf8" fontSize="11" fontWeight="bold">
                  AMBIENTE INTERIOR
                </text>
                <text x="550" y="295" textAnchor="middle" fill="#fb923c" fontSize="11" fontWeight="bold">
                  EXTERIOR (INTEMPERIE)
                </text>
                <line x1="210" y1="35" x2="210" y2="95" stroke="#22d3ee" strokeWidth="1.5" strokeDasharray="4 3" />
                <text x="218" y="68" fill="#22d3ee" fontSize="11" fontWeight="bold">
                  ≥ 15 cm
                </text>
                <rect x="195" y="95" width="112" height="70" rx="8" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
                <text x="251" y="128" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="bold">
                  Unidad
                </text>
                <text x="251" y="143" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="bold">
                  Interior
                </text>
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
                <path
                  d="M 430 180 Q 455 188 455 210 L 455 235 L 505 235"
                  fill="none"
                  stroke="#fbbf24"
                  strokeWidth="3"
                />
                <line x1="392" y1="120" x2="480" y2="120" stroke="#fb923c" strokeWidth="1.5" strokeDasharray="4 3" />
                <text x="436" y="112" textAnchor="middle" fill="#fb923c" fontSize="10" fontWeight="bold">
                  ≥ 15 cm
                </text>
                <rect x="480" y="130" width="170" height="115" rx="8" fill="#0f172a" stroke="#fb923c" strokeWidth="2" />
                <text x="565" y="185" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="bold">
                  Condensadora
                </text>
                <text x="565" y="202" textAnchor="middle" fill="#cbd5e1" fontSize="10">
                  + Tacos Antivibratorios
                </text>
                <polyline points="390,245 655,245" stroke="#94a3b8" strokeWidth="4" />
                <line x1="390" y1="280" x2="480" y2="245" stroke="#94a3b8" strokeWidth="3" />
              </svg>
            </div>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-3">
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
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-3">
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
      )}
    </div>
  );
}