export interface FaultItem {
  id: string;
  category: "Frigorífica" | "Eléctrica / Inverter" | "Flujo de Aire" | "Drenaje";
  symptom: string;
  causes: string[];
  normalValues: string;
  action: string;
}

export interface InstallPhase {
  id: string;
  number: number;
  title: string;
  tasks: string[];
  proTip: string;
  fatalError: string;
}

export const FAULT_MATRIX: FaultItem[] = [
  {
    id: "f1",
    category: "Frigorífica",
    symptom: "Caño fino (alta/líquido) congelado y bajo rendimiento",
    causes: [
      "Falta de refrigerante (fuga en pestañas o válvulas)",
      "Obstrucción parcial en capilar o EEV",
    ],
    normalValues: "R-410A: 110-130 PSI | R-32: 115-135 PSI (en frío)",
    action:
      "NO recargar a ciegas. Presurizar con Nitrógeno seco (OFN), detectar y reparar fuga, hacer vacío < 500 µm y cargar por peso.",
  },
  {
    id: "f2",
    category: "Flujo de Aire",
    symptom: "Caño grueso (succión) y evaporador congelados",
    causes: [
      "Filtros o turbina saturados de suciedad/polvo",
      "Forzador interior lento (capacitor desvalorizado o motor PG dañado)",
      "Sensor de pozo (caño) descalibrado",
    ],
    normalValues: "Salto térmico (ΔT) normal: 10°C a 15°C | Turbina libre",
    action:
      "Limpieza profunda de filtros, serpentina y turbina. Medir capacitor del forzador interior y curva de resistencia del sensor NTC.",
  },
  {
    id: "f3",
    category: "Eléctrica / Inverter",
    symptom: "Compresor intenta arrancar, vibra 3 seg y corta (Error IPM)",
    causes: [
      "Módulo IPM en cortocircuito o desbalanceado",
      "Tensión de 15V DC inestable en driver",
      "Bobinado del compresor a masa o trabado mecánicamente",
    ],
    normalValues:
      "Bus DC: ~310V DC | Bobinados U-V-W idénticos (1–3 Ω) | Aislación > 20 MΩ",
    action:
      "Descargar Bus DC (< 5V). Medir diodos del IPM respecto a P(+) y N(-). Medir bobinados del compresor desconectado.",
  },
  {
    id: "f4",
    category: "Eléctrica / Inverter",
    symptom: "Error de comunicación (E1 / E6 / CH05)",
    causes: [
      "Cable de señal (S) cortado, empalmado o invertido",
      "Falla en circuito optoacoplador de placa interior o exterior",
      "Fuente SMPS exterior muerta (sin 5V / 12V / 15V)",
    ],
    normalValues: "Voltaje pulsante entre Neutro (N) y Señal (S): 0V a 24V DC oscilante",
    action:
      "Medir continuidad del cable de interconexión. Verificar tensión pulsante en bornes N-S con multímetro en VDC.",
  },
  {
    id: "f5",
    category: "Drenaje",
    symptom: "Goteo de agua por la unidad interior",
    causes: [
      "Bandeja o manguera obstruida por baba biológica/polvo",
      "Falta de pendiente en pasamuros o efecto sifón en la manguera",
      "Unidad interior desnivelada hacia el lado opuesto al desagüe",
    ],
    normalValues: "Pendiente continua 5°–10° hacia el exterior sin contrapendientes",
    action:
      "Controlar nivel de burbuja, soplar/limpiar drenaje con agua a presión controlada y verificar caída libre.",
  },
];

export const LOTO_CHECKLIST = [
  "Cortar llave térmica dedicada y verificar ausencia de tensión (0V AC) con multímetro.",
  "En equipos Inverter: esperar 5 min y medir Bus DC en capacitores grandes hasta confirmar < 5V DC.",
  "Usar siempre regulador de presión en tubo de Nitrógeno (OFN). Jamás inyectar sin manorreductor.",
  "Nunca usar Oxígeno ni aire comprimido para presurizar circuitos frigoríficos (riesgo de explosión).",
  "Verificar puesta a tierra (PAT) real antes de energizar placas Inverter.",
];

export const INSTALL_PHASES: InstallPhase[] = [
  {
    id: "p1",
    number: 1,
    title: "Relevamiento Eléctrico y Térmico",
    tasks: [
      "Verificar línea dedicada desde tablero con térmica acorde y disyuntor diferencial.",
      "Definir ubicación evitando radiación solar directa en unidad exterior y corrientes cruzadas.",
      "Respetar distancia mínima de 15 cm entre parte superior del evaporador y el techo.",
    ],
    proTip:
      "Verificá tensión de red (220V ±10%) y puesta a tierra real antes de perforar. En zonas con caídas de tensión, recomendá protector de voltaje.",
    fatalError:
      "Colgar el equipo de un tomacorriente común de 10A compartido con electrodomésticos de alto consumo.",
  },
  {
    id: "p2",
    number: 2,
    title: "Albañilería, Placa y Pasamuros",
    tasks: [
      "Nivelar placa de montaje interior con nivel de burbuja y fijar mínimo con 6 tarugos acordes al muro.",
      "Perforar con mecha copa (65 mm) dando inclinación de 5° a 10° hacia el exterior.",
      "Instalar caño camisa de PVC y sellar exteriormente con sellador poliuretánico o silicona neutra.",
    ],
    proTip:
      "Usá bolsa recolectora pegada con cinta de papel debajo de la perforación para entregar la pared impecable sin polvo.",
    fatalError:
      "Perforar horizontal o con contrapendiente: garantiza que el agua de condensación vuelva hacia el interior.",
  },
  {
    id: "p3",
    number: 3,
    title: "Cañerías de Cobre y Pestañado",
    tasks: [
      "Respetar largo mínimo de 3 metros de cañería de cobre (0.8 mm espesor mínimo para R-410A/R-32).",
      "Escariar bordes internos hacia abajo tras el corte y lubricar con aceite refrigerante (POE) antes de pestañar.",
      "Aislar ambos caños de forma independiente con espuma elastomérica y encintar con cinta PVC sin estrangular.",
    ],
    proTip:
      "Usá pestañadora excéntrica con embrague y apretá tuercas con torquímetro para evitar fisurar el bronce.",
    fatalError:
      "Instalar cañería de menos de 3 metros (genera ruidos, golpes de líquido y anula la garantía de fábrica).",
  },
  {
    id: "p4",
    number: 4,
    title: "Montaje Exterior, Interconexión y Drenaje",
    tasks: [
      "Fijar ménsulas niveladas con tacos antivibratorios de goma.",
      "Cablear interconexión con cable tipo taller (TPR) normalizado y terminales prensados (respetar colores/números).",
      "Verificar caída libre del drenaje probando con 500 ml de agua en la bandeja antes de cerrar.",
    ],
    proTip:
      "Dejá un rulo de goteo (bucle hacia abajo) en los cables antes de entrar a la bornera exterior para evitar ingreso de agua de lluvia.",
    fatalError:
      "Dejar empalmes ocultos dentro de la pared o invertir cables de señal (S) en equipos Inverter.",
  },
  {
    id: "p5",
    number: 5,
    title: "Prueba de Estanqueidad (Nitrógeno)",
    tasks: [
      "Conectar manguera a válvula de servicio (llaves Allen CERRADAS) y presurizar con Nitrógeno seco a 250–300 PSI.",
      "Controlar todas las uniones abocardadas con detector de fugas (espuma no corrosiva).",
      "Mantener presión mínimo 15–30 minutos y verificar estabilidad descontando variación de temperatura ambiente.",
    ],
    proTip:
      "Sacá foto al manómetro al inicio y al final de la prueba: es tu respaldo profesional ante cualquier reclamo.",
    fatalError:
      "Hacer 'barrido' liberando refrigerante del equipo para purgar aire (contamina, descalibra mezcla R-410A y deja humedad).",
  },
  {
    id: "p6",
    number: 6,
    title: "Vacío Profundo (< 500 Micrones)",
    tasks: [
      "Conectar bomba de vacío doble etapa y vacuómetro digital aislado con válvula de corte.",
      "Alcanzar menos de 500 micrones (ideal < 300 µm) y realizar prueba de estanqueidad en vacío (10 min).",
      "Si sube y se estabiliza < 500 µm: sistema seco. Abrir primero llave de alta (fina), luego baja (gruesa).",
    ],
    proTip:
      "Usá extractor de óvulo (válvula Schrader) y manguera de vacío dedicada de 3/8\" para reducir el tiempo a la mitad.",
    fatalError:
      "Hacer vacío 'por reloj' (15 min) sin vacuómetro digital: no garantiza eliminación de humedad ni ausencia de microfugas.",
  },
  {
    id: "p7",
    number: 7,
    title: "Puesta en Marcha y Régimen Estable",
    tasks: [
      "Energizar equipo y operar 15–20 min en Modo Frío a mínima temperatura y ventilador máximo.",
      "Registrar presión de succión, amperaje con pinza amperométrica y salto térmico (ΔT = T_retorno - T_inyección).",
      "Verificar modo Calor (si aplica), desagote real y generar Acta Técnica de Entrega para el cliente.",
    ],
    proTip:
      "Mostrale al cliente los valores finales en pantalla y enseñale a retirar y lavar los filtros cada 30 días.",
    fatalError:
      "Retirarse de la obra sin verificar el salto térmico ni el drenaje en funcionamiento real.",
  },
];

export const CAPACITY_SPECS: Record<
  string,
  {
    pipes: string;
    torqueLow: string;
    torqueHigh: string;
    cable: string;
    breaker: string;
    extraGasPerMeter: number;
  }
> = {
  "2250-3000": {
    pipes: '1/4" y 3/8"',
    torqueHigh: "14–18 Nm",
    torqueLow: "33–42 Nm",
    cable: "4x1.5 mm² / 5x1.5 mm²",
    breaker: "10A – 16A Curva C",
    extraGasPerMeter: 15,
  },
  "4500": {
    pipes: '1/4" y 1/2"',
    torqueHigh: "14–18 Nm",
    torqueLow: "50–62 Nm",
    cable: "4x2.5 mm² / 5x1.5 mm²",
    breaker: "16A – 20A Curva C",
    extraGasPerMeter: 20,
  },
  "5500-6000": {
    pipes: '3/8" y 5/8" (o 1/4" y 1/2" Inv)',
    torqueHigh: "33–42 Nm",
    torqueLow: "63–75 Nm",
    cable: "3x2.5 mm² + señal",
    breaker: "20A – 25A Curva C",
    extraGasPerMeter: 25,
  },
};