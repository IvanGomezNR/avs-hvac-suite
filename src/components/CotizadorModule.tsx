"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Calculator,
  CheckCircle2,
  Copy,
  Eye,
  EyeOff,
  FileText,
  Package,
  Percent,
  Plus,
  Printer,
  RotateCcw,
  Search,
  Send,
  SlidersHorizontal,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  INITIAL_KIT_ITEMS,
  INITIAL_TARIFARIO,
  KitMaterialItem,
  SERVICE_CATEGORIES,
  ServiceCategory,
  ServiceItem,
} from "@/data/tarifarioAvs";

const STORAGE_KEY = "avs_cotizador_v1";

interface QuoteLine {
  id: string;
  code: string;
  category: string;
  name: string;
  unit: string;
  qty: number;
  unitPrice: number;
}

interface ClientInfo {
  nombre: string;
  telefono: string;
  direccion: string;
  localidad: string;
  equipo: string;
  numeroPresupuesto: string;
  validez: string;
  notasCliente: string;
}

const INITIAL_CLIENT: ClientInfo = {
  nombre: "",
  telefono: "",
  direccion: "",
  localidad: "Plottier / Neuquén",
  equipo: "Split 3000 Frigorías",
  numeroPresupuesto: "AVS-2026-001",
  validez: "7 días corridos",
  notasCliente: "",
};

function formatARS(amount: number): string {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export default function CotizadorModule() {
  const [subTab, setSubTab] = useState<"builder" | "preview" | "tarifario">(
    "builder"
  );
  const [mounted, setMounted] = useState(false);

  // Tarifario y Kit persistentes
  const [tarifario, setTarifario] = useState<ServiceItem[]>(INITIAL_TARIFARIO);
  const [kitItems, setKitItems] = useState<KitMaterialItem[]>(INITIAL_KIT_ITEMS);
  const [kitMarginPct, setKitMarginPct] = useState<number>(20);
  const [bulkPct, setBulkPct] = useState<number>(10);

  // Presupuesto actual
  const [client, setClient] = useState<ClientInfo>(INITIAL_CLIENT);
  const [lines, setLines] = useState<QuoteLine[]>([]);
  const [discountPct, setDiscountPct] = useState<number>(0);
  const [quoteCounter, setQuoteCounter] = useState<number>(1);

  // Rentabilidad privada
  const [showProfit, setShowProfit] = useState<boolean>(false);
  const [materialCost, setMaterialCost] = useState<number>(0);

  // Filtros catálogo
  const [selectedCat, setSelectedCat] = useState<string>("Todas");
  const [searchTerm, setSearchTerm] = useState<string>("");

  // Ítem manual libre
  const [manualName, setManualName] = useState<string>("");
  const [manualUnit, setManualUnit] = useState<string>("Servicio");
  const [manualQty, setManualQty] = useState<number>(1);
  const [manualPrice, setManualPrice] = useState<number>(0);

  // Feedback copiado
  const [copied, setCopied] = useState<boolean>(false);

  // Cargar datos guardados
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.tarifario) && parsed.tarifario.length > 0) {
          setTarifario(parsed.tarifario);
        }
        if (Array.isArray(parsed.kitItems) && parsed.kitItems.length > 0) {
          setKitItems(parsed.kitItems);
        }
        if (typeof parsed.kitMarginPct === "number") {
          setKitMarginPct(parsed.kitMarginPct);
        }
        if (typeof parsed.quoteCounter === "number") {
          setQuoteCounter(parsed.quoteCounter);
          setClient((prev) => ({
            ...prev,
            numeroPresupuesto: `AVS-2026-${String(parsed.quoteCounter).padStart(
              3,
              "0"
            )}`,
          }));
        }
      }
    } catch {
      // Ignorar errores de lectura
    }
    setMounted(true);
  }, []);

  // Guardar cambios de tarifario, kit y contador
  useEffect(() => {
    if (!mounted) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          tarifario,
          kitItems,
          kitMarginPct,
          quoteCounter,
        })
      );
    } catch {
      // Ignorar errores de escritura
    }
  }, [tarifario, kitItems, kitMarginPct, quoteCounter, mounted]);

  // Cálculos principales
  const subtotal = useMemo(
    () => lines.reduce((acc, item) => acc + item.qty * item.unitPrice, 0),
    [lines]
  );
  const discountAmount = Math.round((subtotal * discountPct) / 100);
  const total = Math.max(0, subtotal - discountAmount);
  const deposit50 = Math.round(total * 0.5);
  const balance50 = total - deposit50;

  // Rentabilidad privada
  const netProfit = total - materialCost;
  const profitMarginPct = total > 0 ? Math.round((netProfit / total) * 100) : 0;

  // Costo Kit 3m
  const kitTotalCost = useMemo(
    () => kitItems.reduce((acc, item) => acc + item.qty * item.unitCost, 0),
    [kitItems]
  );
  const kitSuggestedPrice = Math.round(kitTotalCost * (1 + kitMarginPct / 100));

  // Servicios filtrados
  const filteredServices = useMemo(() => {
    return tarifario.filter((s) => {
      const matchCat = selectedCat === "Todas" || s.category === selectedCat;
      const q = searchTerm.trim().toLowerCase();
      const matchSearch =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.code.toLowerCase().includes(q) ||
        s.note.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [tarifario, selectedCat, searchTerm]);

  // Acciones sobre líneas del presupuesto
  const addServiceToQuote = (srv: ServiceItem) => {
    setLines((prev) => {
      const existing = prev.find((l) => l.code === srv.code);
      if (existing) {
        return prev.map((l) =>
          l.code === srv.code ? { ...l, qty: l.qty + 1 } : l
        );
      }
      return [
        ...prev,
        {
          id: `${srv.code}-${Date.now()}`,
          code: srv.code,
          category: srv.category,
          name: srv.name,
          unit: srv.unit,
          qty: 1,
          unitPrice: srv.price,
        },
      ];
    });
  };

  const addManualItem = () => {
    if (!manualName.trim()) return;
    setLines((prev) => [
      ...prev,
      {
        id: `MAN-${Date.now()}`,
        code: "MANUAL",
        category: "Adicional",
        name: manualName.trim(),
        unit: manualUnit || "Servicio",
        qty: Math.max(1, manualQty),
        unitPrice: Math.max(0, manualPrice),
      },
    ]);
    setManualName("");
    setManualQty(1);
    setManualPrice(0);
  };

  const updateLineQty = (id: string, delta: number) => {
    setLines((prev) =>
      prev
        .map((l) => (l.id === id ? { ...l, qty: Math.max(0, l.qty + delta) } : l))
        .filter((l) => l.qty > 0)
    );
  };

  const updateLinePrice = (id: string, newPrice: number) => {
    setLines((prev) =>
      prev.map((l) =>
        l.id === id ? { ...l, unitPrice: Math.max(0, newPrice) } : l
      )
    );
  };

  const removeLine = (id: string) => {
    setLines((prev) => prev.filter((l) => l.id !== id));
  };

  // Plantillas rápidas
  const applyTemplate = (
    type: "limpieza_vecino" | "instalacion_3500" | "visita"
  ) => {
    const findSrv = (code: string) =>
      tarifario.find((s) => s.code === code) || INITIAL_TARIFARIO[0];

    if (type === "limpieza_vecino") {
      const s = findSrv("LIM-01");
      setLines([
        {
          id: `${s.code}-${Date.now()}`,
          code: s.code,
          category: s.category,
          name: s.name,
          unit: s.unit,
          qty: 2,
          unitPrice: s.price,
        },
      ]);
      setDiscountPct(10);
    } else if (type === "instalacion_3500") {
      const s = findSrv("INS-01");
      setLines([
        {
          id: `${s.code}-${Date.now()}`,
          code: s.code,
          category: s.category,
          name: s.name,
          unit: s.unit,
          qty: 1,
          unitPrice: s.price,
        },
      ]);
      setDiscountPct(0);
    } else if (type === "visita") {
      const s = findSrv("REP-01");
      setLines([
        {
          id: `${s.code}-${Date.now()}`,
          code: s.code,
          category: s.category,
          name: s.name,
          unit: s.unit,
          qty: 1,
          unitPrice: s.price,
        },
      ]);
      setDiscountPct(0);
    }
  };

  const incrementQuoteNumber = () => {
    const next = quoteCounter + 1;
    setQuoteCounter(next);
    setClient((prev) => ({
      ...prev,
      numeroPresupuesto: `AVS-2026-${String(next).padStart(3, "0")}`,
    }));
  };

  const clearQuote = () => {
    if (confirm("¿Limpiar los ítems del presupuesto actual?")) {
      setLines([]);
      setDiscountPct(0);
      setMaterialCost(0);
    }
  };

  // Editar Tarifario
  const updateTarifarioPrice = (code: string, price: number) => {
    setTarifario((prev) =>
      prev.map((s) =>
        s.code === code ? { ...s, price: Math.max(0, price) } : s
      )
    );
  };

  const applyBulkIncrease = () => {
    if (!bulkPct) return;
    setTarifario((prev) =>
      prev.map((s) => ({
        ...s,
        price:
          s.price > 0 ? Math.round((s.price * (1 + bulkPct / 100)) / 10) * 10 : 0,
      }))
    );
  };

  const resetTarifario = () => {
    if (confirm("¿Restaurar los precios base originales del catálogo?")) {
      setTarifario(INITIAL_TARIFARIO);
    }
  };

  // Texto WhatsApp
  const generateWhatsAppMessage = () => {
    const today = new Date().toLocaleDateString("es-AR");
    const itemsText =
      lines.length > 0
        ? lines
            .map(
              (l) =>
                `• ${l.qty}x ${l.name} — ${formatARS(l.qty * l.unitPrice)}`
            )
            .join("\n")
        : "• (Sin ítems cargados aún)";

    return [
      `❄️ *PRESUPUESTO — ALTO VALLE SPLITS*`,
      `📋 N° ${client.numeroPresupuesto} | Fecha: ${today}`,
      `👤 Cliente: ${client.nombre || "A confirmar"} (${client.localidad})`,
      client.direccion ? `📍 Dirección: ${client.direccion}` : null,
      client.equipo ? `🔧 Equipo: ${client.equipo}` : null,
      ``,
      `*Detalle de trabajos:*`,
      itemsText,
      ``,
      `Subtotal: ${formatARS(subtotal)}`,
      discountPct > 0
        ? `🏷️ *Promo Lanzamiento (-${discountPct}%):* -${formatARS(
            discountAmount
          )}`
        : null,
      `💰 *TOTAL ESTIMADO: ${formatARS(total)}*`,
      `💳 Seña (50%): ${formatARS(deposit50)} | Saldo al finalizar: ${formatARS(
        balance50
      )}`,
      client.notasCliente ? `\n📝 *Observaciones:* ${client.notasCliente}` : null,
      ``,
      `✅ *Garantía Técnica AVS:* Técnicos matriculados, vacío digital (<500 µm), prueba de Nitrógeno y control termográfico. Validez: ${client.validez}.`,
    ]
      .filter((line) => line !== null)
      .join("\n");
  };

  const handleCopyWhatsApp = async () => {
    await navigator.clipboard.writeText(generateWhatsAppMessage());
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleOpenWhatsApp = () => {
    const cleanPhone = client.telefono.replace(/\D/g, "");
    const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
      generateWhatsAppMessage()
    )}`;
    window.open(url, "_blank");
  };

  const handlePrintPdf = () => {
    window.print();
  };

  const todayFormatted = new Date().toLocaleDateString("es-AR");

  return (
    <div className="space-y-6">
      {/* Estilos dedicados para exportar hoja A4 limpia a PDF */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #avs-print-sheet,
          #avs-print-sheet * {
            visibility: visible;
          }
          #avs-print-sheet {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            background: #ffffff !important;
            color: #0f172a !important;
            padding: 12mm;
            margin: 0;
            border: none !important;
            box-shadow: none !important;
          }
        }
      `}</style>

      {/* Barra superior resumen rápido */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-lg shadow-black/30">
        <div className="flex flex-wrap items-center gap-4">
          <div>
            <span className="text-[11px] uppercase tracking-wider text-slate-400 block">
              Presupuesto Activo
            </span>
            <span className="font-mono text-sm font-bold text-cyan-300">
              {client.numeroPresupuesto} • {lines.length}{" "}
              {lines.length === 1 ? "ítem" : "ítems"}
            </span>
          </div>
          <div className="h-8 w-px bg-slate-800 hidden sm:block" />
          <div>
            <span className="text-[11px] uppercase tracking-wider text-slate-400 block">
              Total Cliente
            </span>
            <span className="font-mono text-lg font-extrabold text-emerald-400">
              {formatARS(total)}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowProfit((p) => !p)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold transition-colors ${
              showProfit
                ? "bg-amber-500/15 border-amber-500/50 text-amber-300"
                : "bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200"
            }`}
          >
            {showProfit ? (
              <EyeOff className="w-3.5 h-3.5" />
            ) : (
              <Eye className="w-3.5 h-3.5" />
            )}
            Rentabilidad
          </button>
          <button
            onClick={clearQuote}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 hover:border-red-500/40 text-xs font-medium text-slate-400 hover:text-red-300 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Limpiar
          </button>
        </div>
      </div>

      {/* Sub-navegación del Cotizador */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        {[
          { id: "builder", label: "1. Armar Presupuesto", icon: Calculator },
          { id: "preview", label: "2. WhatsApp y PDF A4", icon: FileText },
          {
            id: "tarifario",
            label: "3. Tarifario y Kit 3m",
            icon: SlidersHorizontal,
          },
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

      {/* ================================================================= */}
      {/* PESTAÑA 1: ARMAR PRESUPUESTO                                      */}
      {/* ================================================================= */}
      {subTab === "builder" && (
        <div className="grid lg:grid-cols-12 gap-5">
          {/* Columna Izquierda: Datos + Catálogo (7 cols) */}
          <div className="lg:col-span-7 space-y-5">
            {/* Datos del Cliente */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-3.5">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                  Datos del Cliente y Obra
                </h2>
                <button
                  onClick={incrementQuoteNumber}
                  className="text-[11px] font-mono px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-cyan-300 hover:border-cyan-500/50"
                >
                  N° +1
                </button>
              </div>

              <div className="grid sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block text-slate-400 mb-1">
                    Nombre del Cliente
                  </label>
                  <input
                    type="text"
                    placeholder="Ej: Martín Gómez"
                    value={client.nombre}
                    onChange={(e) =>
                      setClient({ ...client, nombre: e.target.value })
                    }
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:border-cyan-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">
                    WhatsApp (ej: 549299...)
                  </label>
                  <input
                    type="text"
                    placeholder="549299..."
                    value={client.telefono}
                    onChange={(e) =>
                      setClient({ ...client, telefono: e.target.value })
                    }
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:border-cyan-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">
                    Dirección / Barrio
                  </label>
                  <input
                    type="text"
                    placeholder="Ej: B° Los Canales, Plottier"
                    value={client.direccion}
                    onChange={(e) =>
                      setClient({ ...client, direccion: e.target.value })
                    }
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:border-cyan-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">
                    Equipo / Capacidad
                  </label>
                  <input
                    type="text"
                    value={client.equipo}
                    onChange={(e) =>
                      setClient({ ...client, equipo: e.target.value })
                    }
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:border-cyan-500 outline-none"
                  />
                </div>
              </div>

              {/* Combos / Plantillas rápidas */}
              <div className="pt-1">
                <span className="text-[11px] text-slate-400 flex items-center gap-1 mb-2">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  Carga rápida de combos frecuentes:
                </span>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => applyTemplate("limpieza_vecino")}
                    className="px-3 py-1.5 rounded-xl bg-emerald-950/50 border border-emerald-500/40 text-emerald-300 text-xs font-semibold hover:bg-emerald-900/50"
                  >
                    + Limpieza x2 (Promo Vecino 10%)
                  </button>
                  <button
                    onClick={() => applyTemplate("instalacion_3500")}
                    className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 text-xs font-medium hover:border-cyan-500/40"
                  >
                    + Instalación 3500F
                  </button>
                  <button
                    onClick={() => applyTemplate("visita")}
                    className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 text-xs font-medium hover:border-cyan-500/40"
                  >
                    + Visita Técnica
                  </button>
                </div>
              </div>
            </div>

            {/* Selector del Catálogo */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-3.5">
              <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                Agregar Trabajos del Tarifario
              </h2>

              {/* Buscador */}
              <div className="relative">
                <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Buscar servicio (ej: limpieza, carga, capacitor, cañería)..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white focus:border-cyan-500 outline-none"
                />
              </div>

              {/* Filtro por categoría */}
              <div className="flex flex-wrap gap-1.5">
                {["Todas", ...SERVICE_CATEGORIES].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCat(cat)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors ${
                      selectedCat === cat
                        ? "bg-cyan-600 border-cyan-500 text-white"
                        : "bg-slate-950 border-slate-800 text-slate-400 hover:text-white"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Lista de servicios */}
              <div className="max-h-[340px] overflow-y-auto space-y-2 pr-1">
                {filteredServices.map((srv) => (
                  <div
                    key={srv.code}
                    className="flex items-center justify-between gap-3 bg-slate-950/80 border border-slate-800/90 hover:border-slate-700 rounded-xl p-3"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-slate-900 text-cyan-400 border border-slate-800">
                          {srv.code}
                        </span>
                        <span className="text-[11px] text-slate-500">
                          {srv.category}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-slate-100 mt-1">
                        {srv.name}
                      </p>
                      <p className="text-[11px] text-slate-400 truncate">
                        {srv.note}
                      </p>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      <span className="font-mono text-xs font-bold text-emerald-400">
                        {formatARS(srv.price)}
                      </span>
                      <button
                        onClick={() => addServiceToQuote(srv)}
                        className="p-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white transition-colors"
                        title="Agregar al presupuesto"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Ítem Manual Libre */}
              <div className="pt-3 border-t border-slate-800 space-y-2">
                <span className="text-xs font-semibold text-slate-300 block">
                  + Agregar ítem manual / repuesto puntual
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 text-xs">
                  <input
                    type="text"
                    placeholder="Descripción (ej: Capacitor 35µF + recambio)"
                    value={manualName}
                    onChange={(e) => setManualName(e.target.value)}
                    className="sm:col-span-6 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white outline-none focus:border-cyan-500"
                  />
                  <input
                    type="number"
                    min={1}
                    placeholder="Cant."
                    value={manualQty}
                    onChange={(e) => setManualQty(Number(e.target.value))}
                    className="sm:col-span-2 bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-2 text-white font-mono outline-none focus:border-cyan-500"
                  />
                  <input
                    type="number"
                    min={0}
                    placeholder="Precio $"
                    value={manualPrice || ""}
                    onChange={(e) => setManualPrice(Number(e.target.value))}
                    className="sm:col-span-3 bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-2 text-white font-mono outline-none focus:border-cyan-500"
                  />
                  <button
                    onClick={addManualItem}
                    className="sm:col-span-1 flex items-center justify-center py-2 px-3 rounded-xl bg-slate-800 hover:bg-cyan-600 text-white font-bold transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Columna Derecha: Detalle Seleccionado + Totales (5 cols) */}
          <div className="lg:col-span-5 space-y-5">
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-4">
              <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                Detalle del Presupuesto
              </h2>

              {lines.length === 0 ? (
                <div className="text-center py-8 px-4 bg-slate-950/60 border border-dashed border-slate-800 rounded-xl text-xs text-slate-400">
                  Seleccioná trabajos de la lista o usá un combo rápido para
                  armar el presupuesto.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {lines.map((line) => (
                    <div
                      key={line.id}
                      className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-semibold text-white leading-snug">
                          {line.name}
                        </p>
                        <button
                          onClick={() => removeLine(line.id)}
                          className="text-slate-500 hover:text-red-400 p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between gap-2 text-xs">
                        {/* Controles cantidad */}
                        <div className="inline-flex items-center bg-slate-900 border border-slate-800 rounded-lg">
                          <button
                            onClick={() => updateLineQty(line.id, -1)}
                            className="px-2.5 py-1 text-slate-300 hover:text-white font-bold"
                          >
                            -
                          </button>
                          <span className="px-2 font-mono font-bold text-cyan-300">
                            {line.qty}
                          </span>
                          <button
                            onClick={() => updateLineQty(line.id, 1)}
                            className="px-2.5 py-1 text-slate-300 hover:text-white font-bold"
                          >
                            +
                          </button>
                        </div>

                        {/* Precio unitario editable en el momento */}
                        <div className="flex items-center gap-1">
                          <span className="text-slate-500">$</span>
                          <input
                            type="number"
                            value={line.unitPrice}
                            onChange={(e) =>
                              updateLinePrice(line.id, Number(e.target.value))
                            }
                            className="w-24 bg-slate-900 border border-slate-800 rounded-lg px-2 py-1 text-right font-mono text-xs text-slate-200"
                          />
                        </div>

                        <span className="font-mono font-bold text-emerald-400">
                          {formatARS(line.qty * line.unitPrice)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Selector Promo Lanzamiento */}
              <div className="pt-2 border-t border-slate-800 space-y-2">
                <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                  <Percent className="w-3.5 h-3.5 text-orange-400" />
                  Descuento Promo Lanzamiento
                </label>
                <div className="grid grid-cols-4 gap-1.5 text-xs">
                  {[
                    { label: "0% Lista", val: 0 },
                    { label: "10% 2+ / Vecino", val: 10 },
                    { label: "15% 3+ Pack", val: 15 },
                  ].map((opt) => (
                    <button
                      key={opt.val}
                      onClick={() => setDiscountPct(opt.val)}
                      className={`py-2 px-1.5 rounded-xl border font-semibold text-[11px] transition-colors ${
                        discountPct === opt.val
                          ? "bg-orange-500/20 border-orange-500 text-orange-300"
                          : "bg-slate-950 border-slate-800 text-slate-400 hover:text-white"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={discountPct}
                    onChange={(e) => setDiscountPct(Number(e.target.value))}
                    className="bg-slate-950 border border-slate-800 rounded-xl px-2 text-center font-mono text-white"
                    title="Porcentaje personalizado"
                  />
                </div>
              </div>

              {/* Observaciones para el cliente */}
              <div>
                <label className="block text-xs text-slate-400 mb-1">
                  Notas u observaciones (opcional, sale en PDF y WPP)
                </label>
                <input
                  type="text"
                  placeholder="Ej: No incluye materiales adicionales ni trabajo en altura."
                  value={client.notasCliente}
                  onChange={(e) =>
                    setClient({ ...client, notasCliente: e.target.value })
                  }
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:border-cyan-500 outline-none"
                />
              </div>

              {/* Resumen Numérico */}
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2 text-xs">
                <div className="flex justify-between text-slate-400">
                  <span>Subtotal</span>
                  <span className="font-mono">{formatARS(subtotal)}</span>
                </div>
                {discountPct > 0 && (
                  <div className="flex justify-between text-orange-400">
                    <span>Descuento Promo ({discountPct}%)</span>
                    <span className="font-mono">
                      -{formatARS(discountAmount)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between items-center pt-2 border-t border-slate-800 text-base font-extrabold text-white">
                  <span>TOTAL</span>
                  <span className="font-mono text-emerald-400">
                    {formatARS(total)}
                  </span>
                </div>
                <div className="flex justify-between text-[11px] text-slate-400 pt-1">
                  <span>Seña (50%): {formatARS(deposit50)}</span>
                  <span>Saldo (50%): {formatARS(balance50)}</span>
                </div>
              </div>

              {/* Panel Privado de Rentabilidad */}
              {showProfit && (
                <div className="bg-amber-950/25 border border-amber-500/40 rounded-xl p-4 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-amber-300 uppercase tracking-wider text-[11px]">
                      Control Interno (No visible al cliente)
                    </span>
                    {kitTotalCost > 0 && (
                      <button
                        onClick={() => setMaterialCost(kitTotalCost)}
                        className="text-[11px] underline text-amber-300"
                      >
                        Usar costo Kit 3m ({formatARS(kitTotalCost)})
                      </button>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-slate-300">
                      Costo materiales / insumos ($):
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={materialCost}
                      onChange={(e) => setMaterialCost(Number(e.target.value))}
                      className="w-32 bg-slate-950 border border-amber-500/40 rounded-lg px-2.5 py-1.5 text-right font-mono text-white"
                    />
                  </div>
                  <div className="flex justify-between font-bold pt-1 border-t border-amber-500/20">
                    <span className="text-slate-200">Ganancia Neta Estimada:</span>
                    <span
                      className={`font-mono ${
                        netProfit >= 0 ? "text-emerald-400" : "text-red-400"
                      }`}
                    >
                      {formatARS(netProfit)} ({profitMarginPct}%)
                    </span>
                  </div>
                </div>
              )}

              {/* Botón directo a Vista Previa / Envío */}
              <button
                onClick={() => setSubTab("preview")}
                className="w-full py-3 px-4 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-bold transition-colors flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" />
                Generar WhatsApp / PDF A4
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* PESTAÑA 2: VISTA PREVIA WHATSAPP Y PDF A4                         */}
      {/* ================================================================= */}
      {subTab === "preview" && (
        <div className="grid lg:grid-cols-12 gap-5">
          {/* Bloque WhatsApp (5 cols) */}
          <div className="lg:col-span-5 bg-slate-900/90 border border-cyan-500/30 rounded-2xl p-5 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-cyan-300 uppercase tracking-wider">
                  Mensaje para WhatsApp
                </span>
                <span className="text-[11px] text-slate-400">
                  Listo para enviar
                </span>
              </div>
              <pre className="whitespace-pre-wrap font-sans text-xs text-slate-200 bg-slate-950 border border-slate-800 rounded-xl p-4 leading-relaxed max-h-[420px] overflow-y-auto">
                {generateWhatsAppMessage()}
              </pre>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={handleCopyWhatsApp}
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
                onClick={handleOpenWhatsApp}
                className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition-colors"
              >
                <Send className="w-4 h-4" />
                Enviar WPP
              </button>
            </div>
          </div>

          {/* Bloque Hoja A4 Imprimible a PDF (7 cols) */}
          <div className="lg:col-span-7 space-y-3">
            <div className="flex items-center justify-between bg-slate-900/90 border border-slate-800 rounded-2xl px-4 py-3">
              <span className="text-xs font-semibold text-slate-300">
                Vista Previa Comprobante Formal (A4)
              </span>
              <button
                onClick={handlePrintPdf}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold transition-colors"
              >
                <Printer className="w-4 h-4" />
                Guardar / Imprimir PDF
              </button>
            </div>

            {/* Hoja Blanca A4 */}
            <div
              id="avs-print-sheet"
              className="bg-white text-slate-900 rounded-2xl p-6 sm:p-8 shadow-xl space-y-6 border border-slate-200"
            >
              {/* Cabecera */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b-2 border-slate-900 pb-4">
                <div>
                  <h2 className="text-xl font-extrabold tracking-tight text-slate-950">
                    ALTO VALLE SPLITS
                  </h2>
                  <p className="text-xs text-slate-600 font-medium">
                    Instalación, Limpieza Profunda y Mantenimiento de Aires
                    Acondicionados
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Plottier • Neuquén Capital | Técnicos Matriculados
                  </p>
                </div>
                <div className="sm:text-right">
                  <span className="inline-block px-3 py-1 rounded bg-slate-900 text-white text-xs font-bold uppercase tracking-wider">
                    Presupuesto Técnico
                  </span>
                  <p className="font-mono text-xs font-bold text-slate-800 mt-1.5">
                    N° {client.numeroPresupuesto}
                  </p>
                  <p className="text-xs text-slate-600">
                    Fecha: {todayFormatted}
                  </p>
                </div>
              </div>

              {/* Datos Cliente */}
              <div className="grid grid-cols-2 gap-3 bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs">
                <div>
                  <span className="text-slate-500 block">Cliente:</span>
                  <strong className="text-slate-900">
                    {client.nombre || "A confirmar"}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500 block">Localidad:</span>
                  <strong className="text-slate-900">{client.localidad}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block">Dirección:</span>
                  <strong className="text-slate-900">
                    {client.direccion || "—"}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500 block">Equipo:</span>
                  <strong className="text-slate-900">{client.equipo}</strong>
                </div>
              </div>

              {/* Tabla de Items */}
              <div className="overflow-x-auto">
                <table className="w-full text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-900 text-white">
                      <th className="text-left py-2.5 px-3 rounded-tl-lg">
                        Descripción del Servicio
                      </th>
                      <th className="text-center py-2.5 px-2">Cant.</th>
                      <th className="text-right py-2.5 px-3">Unitario</th>
                      <th className="text-right py-2.5 px-3 rounded-tr-lg">
                        Subtotal
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {lines.length === 0 ? (
                      <tr>
                        <td
                          colSpan={4}
                          className="py-6 text-center text-slate-400 border-b border-slate-200"
                        >
                          Sin servicios cargados en el presupuesto.
                        </td>
                      </tr>
                    ) : (
                      lines.map((l) => (
                        <tr key={l.id} className="border-b border-slate-200">
                          <td className="py-2.5 px-3 font-medium text-slate-800">
                            {l.name}
                          </td>
                          <td className="py-2.5 px-2 text-center font-mono">
                            {l.qty}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono">
                            {formatARS(l.unitPrice)}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono font-bold">
                            {formatARS(l.qty * l.unitPrice)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Totales */}
              <div className="flex justify-end">
                <div className="w-full sm:w-64 space-y-1.5 text-xs">
                  <div className="flex justify-between text-slate-600">
                    <span>Subtotal:</span>
                    <span className="font-mono">{formatARS(subtotal)}</span>
                  </div>
                  {discountPct > 0 && (
                    <div className="flex justify-between text-orange-600 font-semibold">
                      <span>Promo Lanzamiento (-{discountPct}%):</span>
                      <span className="font-mono">
                        -{formatARS(discountAmount)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm font-extrabold text-slate-950 border-t-2 border-slate-900 pt-2">
                    <span>TOTAL:</span>
                    <span className="font-mono">{formatARS(total)}</span>
                  </div>
                  <div className="flex justify-between text-[11px] text-slate-500 pt-1">
                    <span>Seña (50%): {formatARS(deposit50)}</span>
                    <span>Saldo: {formatARS(balance50)}</span>
                  </div>
                </div>
              </div>

              {/* Condiciones */}
              <div className="border-t border-slate-200 pt-4 text-[11px] text-slate-600 space-y-1">
                {client.notasCliente && (
                  <p className="text-slate-800 font-medium mb-2">
                    <strong>Observaciones:</strong> {client.notasCliente}
                  </p>
                )}
                <p>
                  • <strong>Protocolo Técnico:</strong> Instalaciones con
                  vacío profundo digital (&lt; 500 µm) y prueba de estanqueidad
                  con Nitrógeno seco.
                </p>
                <p>
                  • <strong>Forma de Pago:</strong> 50% al confirmar turno /
                  50% al finalizar el trabajo. Validez del presupuesto:{" "}
                  {client.validez}.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* PESTAÑA 3: EDITOR DE TARIFARIO Y KIT DE 3 METROS                   */}
      {/* ================================================================= */}
      {subTab === "tarifario" && (
        <div className="space-y-6">
          {/* Herramienta de Aumento Masivo */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-sm font-bold text-white">
                Actualización Rápida de Tarifario (CPCAAR)
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Los cambios se guardan automáticamente en este dispositivo.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1 bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-1.5 text-xs">
                <span className="text-slate-400">Ajuste %:</span>
                <input
                  type="number"
                  value={bulkPct}
                  onChange={(e) => setBulkPct(Number(e.target.value))}
                  className="w-14 bg-transparent font-mono text-white text-right outline-none"
                />
              </div>
              <button
                onClick={applyBulkIncrease}
                className="px-3.5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold transition-colors"
              >
                Aplicar a precios cargados
              </button>
              <button
                onClick={resetTarifario}
                className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-400 hover:text-red-300 text-xs"
              >
                Restaurar base
              </button>
            </div>
          </div>

          {/* Lista editable de precios */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              Catálogo Maestro ({tarifario.length} servicios)
            </h3>
            <div className="max-h-[420px] overflow-y-auto space-y-2 pr-1">
              {tarifario.map((srv) => (
                <div
                  key={srv.code}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs"
                >
                  <div>
                    <span className="font-mono text-[10px] text-cyan-400 mr-2">
                      {srv.code}
                    </span>
                    <span className="text-slate-500 text-[11px]">
                      [{srv.category}]
                    </span>
                    <p className="font-semibold text-slate-100 mt-0.5">
                      {srv.name}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-slate-500">$</span>
                    <input
                      type="number"
                      min={0}
                      step={500}
                      value={srv.price}
                      onChange={(e) =>
                        updateTarifarioPrice(srv.code, Number(e.target.value))
                      }
                      className="w-32 bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-right font-mono font-bold text-emerald-400 focus:border-cyan-500 outline-none"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Calculadora de Kit de Instalación 3m */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Package className="w-4 h-4 text-cyan-400" />
                Calculadora de Costo — Kit Base Instalación (3 Metros)
              </h3>
            </div>

            <div className="space-y-2">
              {kitItems.map((item) => (
                <div
                  key={item.id}
                  className="grid grid-cols-12 items-center gap-2 bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs"
                >
                  <div className="col-span-6 sm:col-span-6 font-medium text-slate-200">
                    {item.name}
                  </div>
                  <div className="col-span-2 sm:col-span-2 text-center font-mono text-slate-400">
                    {item.qty} {item.unit}
                  </div>
                  <div className="col-span-4 sm:col-span-2 flex items-center justify-end gap-1">
                    <span className="text-slate-500">$</span>
                    <input
                      type="number"
                      min={0}
                      value={item.unitCost}
                      onChange={(e) =>
                        setKitItems((prev) =>
                          prev.map((k) =>
                            k.id === item.id
                              ? { ...k, unitCost: Number(e.target.value) }
                              : k
                          )
                        )
                      }
                      className="w-20 bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-right font-mono text-white"
                    />
                  </div>
                  <div className="hidden sm:block sm:col-span-2 text-right font-mono font-bold text-cyan-300">
                    {formatARS(item.qty * item.unitCost)}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs">
              <div>
                <span className="text-slate-400 block">
                  Costo Total Materiales Kit 3m:
                </span>
                <span className="font-mono text-base font-bold text-white">
                  {formatARS(kitTotalCost)}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-slate-400">Margen %:</span>
                <input
                  type="number"
                  value={kitMarginPct}
                  onChange={(e) => setKitMarginPct(Number(e.target.value))}
                  className="w-16 bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-center font-mono text-white"
                />
                <span className="text-slate-300">
                  Sugerido:{" "}
                  <strong className="font-mono text-emerald-400">
                    {formatARS(kitSuggestedPrice)}
                  </strong>
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>UU
  );
}