export type ServiceCategory =
  | "Instalación"
  | "Desinstalación"
  | "Limpieza y Mant."
  | "Diagnóstico y Rep."
  | "Refrigeración"
  | "Adicionales / Obra";

export interface ServiceItem {
  code: string;
  category: ServiceCategory;
  name: string;
  unit: string;
  price: number;
  note: string;
}

export interface KitMaterialItem {
  id: string;
  name: string;
  unit: string;
  qty: number;
  unitCost: number;
}

export const SERVICE_CATEGORIES: ServiceCategory[] = [
  "Instalación",
  "Desinstalación",
  "Limpieza y Mant.",
  "Diagnóstico y Rep.",
  "Refrigeración",
  "Adicionales / Obra",
];

export const INITIAL_TARIFARIO: ServiceItem[] = [
  // 1. Instalaciones
  {
    code: "INS-01",
    category: "Instalación",
    name: "Instalación Split hasta 3500 Frigorías (Base hasta 3m)",
    unit: "Equipo",
    price: 0,
    note: "Incluye vacío digital <500 µm, prueba N2 y puesta en marcha. Sin materiales.",
  },
  {
    code: "INS-02",
    category: "Instalación",
    name: "Instalación Split 4500 a 5500 Frigorías (Base hasta 3m)",
    unit: "Equipo",
    price: 0,
    note: "Incluye vacío digital <500 µm, prueba N2 y puesta en marcha. Sin materiales.",
  },
  {
    code: "INS-03",
    category: "Instalación",
    name: "Instalación Split 6000 Frigorías o superior (Base hasta 3m)",
    unit: "Equipo",
    price: 0,
    note: "Equipos de gran porte. Requiere verificación de línea eléctrica.",
  },
  {
    code: "INS-04",
    category: "Instalación",
    name: "Preinstalación embutida en obra (hasta 3m)",
    unit: "Equipo",
    price: 0,
    note: "Cañería, desagüe y cableado en obra. Dejar presurizado con N2.",
  },
  {
    code: "INS-05",
    category: "Instalación",
    name: "Montaje y puesta en marcha sobre preinstalación existente",
    unit: "Equipo",
    price: 0,
    note: "Incluye prueba de estanqueidad de cañería existente y vacío digital.",
  },

  // 2. Desinstalaciones y Traslados
  {
    code: "DES-01",
    category: "Desinstalación",
    name: "Desinstalación Split hasta 3500 Frigorías (con recuperación de gas)",
    unit: "Equipo",
    price: 0,
    note: "Envasado de refrigerante en condensadora (pump-down) y sellado de caños.",
  },
  {
    code: "DES-02",
    category: "Desinstalación",
    name: "Desinstalación Split 4500 a 6000 Frigorías (con recuperación de gas)",
    unit: "Equipo",
    price: 0,
    note: "Envasado de refrigerante en condensadora y retiro de ménsulas.",
  },
  {
    code: "DES-03",
    category: "Desinstalación",
    name: "Reubicación de unidad interior o exterior (mismo domicilio)",
    unit: "Equipo",
    price: 0,
    note: "Desmontaje, recolocación y vacío. Cañería extra se cotiza aparte.",
  },

  // 3. Mantenimiento y Limpieza
  {
    code: "LIM-01",
    category: "Limpieza y Mant.",
    name: "Limpieza profunda in-situ (evaporador, turbina, bandeja y condensadora)",
    unit: "Equipo",
    price: 243360,
    note: "Lavado con colector estanco, desinfección y control termográfico antes/después.",
  },
  {
    code: "LIM-02",
    category: "Limpieza y Mant.",
    name: "Mantenimiento preventivo básico (filtros, control presiones y consumo)",
    unit: "Equipo",
    price: 0,
    note: "Control general de funcionamiento, salto térmico y amperaje.",
  },
  {
    code: "LIM-03",
    category: "Limpieza y Mant.",
    name: "Destape y limpieza de cañería de desagüe / bandeja obstruida",
    unit: "Servicio",
    price: 0,
    note: "Resolución de goteo interior y prueba de evacuación.",
  },
  {
    code: "LIM-04",
    category: "Limpieza y Mant.",
    name: "Tratamiento bactericida y fungicida (adicional)",
    unit: "Equipo",
    price: 0,
    note: "Aplicación de sanitizante específico para evaporadores.",
  },

  // 4. Diagnóstico y Reparaciones
  {
    code: "REP-01",
    category: "Diagnóstico y Rep.",
    name: "Visita técnica y diagnóstico profesional en domicilio",
    unit: "Visita",
    price: 136282,
    note: "Diagnóstico eléctrico/frigorífico. Bonificable si se aprueba reparación.",
  },
  {
    code: "REP-02",
    category: "Diagnóstico y Rep.",
    name: "Cambio de capacitor de marcha/arranque (mano de obra)",
    unit: "Servicio",
    price: 0,
    note: "Repuesto se cotiza aparte según capacidad (µF).",
  },
  {
    code: "REP-03",
    category: "Diagnóstico y Rep.",
    name: "Cambio de sensores de temperatura NTC (ambiente / pozo)",
    unit: "Servicio",
    price: 0,
    note: "Verificación de curva óhmica y reemplazo.",
  },
  {
    code: "REP-04",
    category: "Diagnóstico y Rep.",
    name: "Retiro, reparación y reinstalación de placa electrónica On-Off",
    unit: "Servicio",
    price: 0,
    note: "No incluye repuesto o costo de laboratorio electrónico.",
  },
  {
    code: "REP-05",
    category: "Diagnóstico y Rep.",
    name: "Retiro, diagnóstico y reinstalación de placa Inverter (int. o ext.)",
    unit: "Servicio",
    price: 0,
    note: "Control de IPM, comunicación y voltajes.",
  },
  {
    code: "REP-06",
    category: "Diagnóstico y Rep.",
    name: "Cambio de motor forzador (unidad interior o exterior)",
    unit: "Servicio",
    price: 0,
    note: "Mano de obra de recambio y prueba de consumo.",
  },
  {
    code: "REP-07",
    category: "Diagnóstico y Rep.",
    name: "Cambio de válvula inversora (4 vías) o bobina solenoide",
    unit: "Servicio",
    price: 0,
    note: "Requiere soldadura con nitrógeno pasante, vacío y carga.",
  },
  {
    code: "REP-08",
    category: "Diagnóstico y Rep.",
    name: "Cambio de motocompresor (incluye barrido y vacío)",
    unit: "Servicio",
    price: 0,
    note: "Mano de obra integral. Compresor y refrigerante aparte.",
  },
  {
    code: "REP-09",
    category: "Diagnóstico y Rep.",
    name: "Reparación de fuga en tuerca abocardada (rehacer pestaña + torque)",
    unit: "Unión",
    price: 0,
    note: "Corte, pestañado profesional y ajuste con torquímetro.",
  },
  {
    code: "REP-10",
    category: "Diagnóstico y Rep.",
    name: "Soldadura con plata en cañería de cobre / serpentina",
    unit: "Punto",
    price: 0,
    note: "Soldadura fuerte con atmósfera de nitrógeno seco.",
  },

  // 5. Refrigeración y Vacío
  {
    code: "REF-01",
    category: "Refrigeración",
    name: "Prueba de estanqueidad con Nitrógeno seco (OFN) y búsqueda de fuga",
    unit: "Servicio",
    price: 0,
    note: "Presurización controlada según refrigerante.",
  },
  {
    code: "REF-02",
    category: "Refrigeración",
    name: "Vacío profundo digital (< 500 µm) con vacuómetro",
    unit: "Servicio",
    price: 0,
    note: "Deshidratación de circuito y prueba de estanqueidad en vacío.",
  },
  {
    code: "REF-03",
    category: "Refrigeración",
    name: "Carga completa de refrigerante R-410A por peso (hasta 1 kg)",
    unit: "Carga",
    price: 0,
    note: "Carga en fase líquida con balanza electrónica.",
  },
  {
    code: "REF-04",
    category: "Refrigeración",
    name: "Carga completa de refrigerante R-32 por peso (hasta 1 kg)",
    unit: "Carga",
    price: 0,
    note: "Protocolo de seguridad A2L, carga exacta por peso.",
  },
  {
    code: "REF-05",
    category: "Refrigeración",
    name: "Carga / reposición de refrigerante R-22 (hasta 1 kg)",
    unit: "Carga",
    price: 0,
    note: "Control de sobrecalentamiento y presión de trabajo.",
  },
  {
    code: "REF-06",
    category: "Refrigeración",
    name: "Barrido de circuito con agente limpiador + Nitrógeno",
    unit: "Servicio",
    price: 0,
    note: "Limpieza interna de aceite contaminado / quemadura de compresor.",
  },

  // 6. Adicionales, Altura y Materiales
  {
    code: "ADI-01",
    category: "Adicionales / Obra",
    name: 'Metro adicional de cañería completa 1/4" - 3/8" (hasta 3500F)',
    unit: "Metro",
    price: 0,
    note: "Cobre 0.8mm, aislante elastomérico, cable interconexión y cinta.",
  },
  {
    code: "ADI-02",
    category: "Adicionales / Obra",
    name: 'Metro adicional de cañería completa 1/4" - 1/2" (4500-5500F)',
    unit: "Metro",
    price: 0,
    note: "Cobre 0.8mm, aislante elastomérico, cable interconexión y cinta.",
  },
  {
    code: "ADI-03",
    category: "Adicionales / Obra",
    name: 'Metro adicional de cañería completa 1/4" - 5/8" (6000F+)',
    unit: "Metro",
    price: 0,
    note: "Cobre 0.8mm, aislante elastomérico, cable interconexión y cinta.",
  },
  {
    code: "ADI-04",
    category: "Adicionales / Obra",
    name: "Adicional por trabajo en altura (> 3 m / escalera / silleta)",
    unit: "Servicio",
    price: 0,
    note: "Recargo por riesgo, arnés y tiempo operativo.",
  },
  {
    code: "ADI-05",
    category: "Adicionales / Obra",
    name: "Pase de viga / hormigón armado / pared > 30 cm",
    unit: "Perforación",
    price: 0,
    note: "Perforación especial con mecha copa / rotomartillo.",
  },
  {
    code: "ADI-06",
    category: "Adicionales / Obra",
    name: "Kit de ménsulas reforzadas + tacos antivibratorios",
    unit: "Juego",
    price: 0,
    note: "Fijación reforzada según tipo de muro (ladrillo hueco/hormigón).",
  },
  {
    code: "ADI-07",
    category: "Adicionales / Obra",
    name: "Instalación de bomba de condensado (mano de obra)",
    unit: "Unidad",
    price: 0,
    note: "Conexión eléctrica, manguera cristal y prueba de boya.",
  },
  {
    code: "ADI-08",
    category: "Adicionales / Obra",
    name: "Colocación de cablecanal / tapacanto estético (por metro)",
    unit: "Metro",
    price: 0,
    note: "Terminación prolija a la vista.",
  },
  {
    code: "ADI-09",
    category: "Adicionales / Obra",
    name: "Tendido de línea eléctrica dedicada desde tablero (por metro)",
    unit: "Metro",
    price: 0,
    note: "Cable normalizado 2.5mm + térmica dedicada (materiales aparte).",
  },
  {
    code: "ADI-10",
    category: "Adicionales / Obra",
    name: "Viático / Traslado fuera de radio Plottier - Neuquén",
    unit: "Km",
    price: 0,
    note: "Cálculo ida y vuelta fuera de zona habitual.",
  },
];

export const INITIAL_KIT_ITEMS: KitMaterialItem[] = [
  { id: "k1", name: 'Caño de cobre 1/4" (0.8 mm)', unit: "Metro", qty: 3, unitCost: 0 },
  { id: "k2", name: 'Caño de cobre 3/8" o 1/2" (0.8 mm)', unit: "Metro", qty: 3, unitCost: 0 },
  { id: "k3", name: 'Aislante elastomérico (par 1/4" + 3/8")', unit: "Metro", qty: 6, unitCost: 0 },
  { id: "k4", name: "Cable tipo taller 5x1.5 mm (interconexión)", unit: "Metro", qty: 4, unitCost: 0 },
  { id: "k5", name: "Manguera cristal / corrugada de desagüe", unit: "Metro", qty: 3, unitCost: 0 },
  { id: "k6", name: "Cinta sin pegamento (PVC) + cinta aisladora", unit: "Rollo", qty: 1, unitCost: 0 },
  { id: "k7", name: "Juego de ménsulas reforzadas + tornillería", unit: "Juego", qty: 1, unitCost: 0 },
  { id: "k8", name: "Tacos antivibratorios de goma", unit: "Juego x4", qty: 1, unitCost: 0 },
  { id: "k9", name: "Consumibles (Nitrógeno, sellador, precintos)", unit: "Global", qty: 1, unitCost: 0 },
];