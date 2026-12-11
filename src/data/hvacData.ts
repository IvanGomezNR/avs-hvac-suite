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
  // --- FRIGORÍFICA ---
  {
    id: "f1",
    category: "Frigorífica",
    symptom: "Caño fino (alta/líquido) congelado y bajo rendimiento",
    causes: [
      "Falta de refrigerante (fuga en pestañas, válvulas o serpentina)",
      "Obstrucción parcial en capilar o válvula de expansión electrónica (EEV)",
      "Válvula de servicio de alta parcialmente cerrada",
    ],
    normalValues: "R-410A: 110–130 PSI | R-32: 115–135 PSI (en modo frío)",
    action:
      "NO recargar a ciegas. Presurizar con Nitrógeno seco (OFN) a 250–300 PSI, reparar fuga, hacer vacío < 500 µm y cargar por peso en fase líquida.",
  },
  {
    id: "f2",
    category: "Frigorífica",
    symptom: "Alta presión de succión, amperaje elevado y corte térmico",
    causes: [
      "Condensador exterior saturado de tierra, polvo o pelusa de álamo",
      "Forzador exterior lento (capacitor vencido o motor BLDC dañado)",
      "Sobrecarga de refrigerante o aire/incondensables dentro del circuito",
    ],
    normalValues: "Amperaje <= Nominal de placa | Salto térmico condensador: 10–15°C sobre T° ambiente",
    action:
      "Lavar condensador con hidrolavadora a baja presión sin doblar aletas. Verificar RPM del forzador. Si persiste, recuperar gas, hacer vacío y cargar por peso.",
  },
  {
    id: "f3",
    category: "Frigorífica",
    symptom: "En modo Calor no calienta o tira aire tibio / frío",
    causes: [
      "Bobina de válvula inversora de 4 vías quemada o sin 220V AC",
      "Válvula de 4 vías trabada mecánicamente a mitad de recorrido",
      "Falta de refrigerante (en calor el síntoma se agrava por baja densidad)",
    ],
    normalValues: "Presión en válvula de servicio (Calor): 320–420 PSI | ΔT interior: 18–25°C",
    action:
      "Medir 220V AC en la bobina de la válvula de 4 vías al pasar a Calor. Controlar temperatura de los 4 caños de la válvula para detectar paso interno.",
  },
  {
    id: "f4",
    category: "Frigorífica",
    symptom: "Presión igualada (no comprime) con compresor en marcha",
    causes: [
      "Compresor descomprimido (flappers/espirales dañados)",
      "Válvula de 4 vías con fuga interna masiva entre alta y baja",
      "EEV trabada completamente abierta",
    ],
    normalValues: "Amperaje cae muy por debajo del nominal; caño de descarga tibio",
    action:
      "Verificar diferencia térmica en válvula de 4 vías. Si el compresor gira con amperaje de vacío y no levanta presión de descarga, requiere reemplazo.",
  },
  {
    id: "f5",
    category: "Frigorífica",
    symptom: "Congelamiento repentino en salida de EEV / capilar (humedad)",
    causes: [
      "Humedad dentro del circuito frigorífico (mala práctica de vacío)",
      "Aceite POE degradado formando lodos que obstruyen el orificio",
    ],
    normalValues: "Vacío de instalación debe ser < 500 µm estabilizado",
    action:
      "Recuperar refrigerante, realizar barrido con Nitrógeno seco (OFN), reemplazar filtro/capilar si aplica, hacer triple vacío y recargar por peso.",
  },

  // --- ELÉCTRICA / INVERTER ---
  {
    id: "e1",
    category: "Eléctrica / Inverter",
    symptom: "Compresor intenta arrancar, vibra 3 seg y corta (Error IPM / F0 / P0)",
    causes: [
      "Módulo IPM en cortocircuito o con una fase abierta",
      "Tensión de 15V DC caída en la etapa driver del IPM",
      "Bobinado del compresor a masa o rotor trabado mecánicamente",
    ],
    normalValues:
      "Bus DC: ~310V DC | Diodos IPM parejos (~0.45V) | Bobinados U-V-W idénticos (1–3 Ω) | Aislación > 20 MΩ",
    action:
      "Descargar Bus DC (< 5V). Medir los 6 diodos del IPM respecto a P(+) y N(-). Medir bobinados del compresor desconectado de la placa.",
  },
  {
    id: "e2",
    category: "Eléctrica / Inverter",
    symptom: "Error de comunicación entre unidades (E1 / E6 / CH05)",
    causes: [
      "Cable de señal (S / SI) cortado, sulfatado, empalmado o invertido",
      "Placa exterior sin alimentación o fuente conmutada (SMPS) muerta",
      "Falla en circuito optoacoplador o diodo zener de comunicación",
    ],
    normalValues: "Voltaje pulsante entre Neutro (N) y Señal (S): 0V a 24V DC oscilante",
    action:
      "Medir continuidad del cable TPR. Medir tensión pulsante en N–S con multímetro en VDC; si queda clavado en 0V o fijo, aislar qué placa deja de transmitir.",
  },
  {
    id: "e3",
    category: "Eléctrica / Inverter",
    symptom: "Placa exterior completamente muerta (sin LEDs ni respuesta)",
    causes: [
      "Fusible cerámico principal abierto por pico de tensión o corto en IPM/Puente",
      "Varistor (MOV) reventado o puente rectificador en cortocircuito",
      "Falla en integrado oscilador de fuente SMPS (sin 15V / 12V / 5V)",
    ],
    normalValues: "Entrada: 220V AC | Bus DC: ~310V DC | Salidas SMPS: 15V, 12V y 5V DC",
    action:
      "Con equipo desenergizado y descargado, medir fusible, varistor, puente rectificador e IPM en modo diodo ANTES de volver a energizar.",
  },
  {
    id: "e4",
    category: "Eléctrica / Inverter",
    symptom: "El equipo corta rápido o no regula frecuencia (Error sensores NTC)",
    causes: [
      "Sensor de ambiente, pozo (evaporador) o descarga fuera de rango",
      "Conector sulfatado o cable mordido por vibración/roedores",
      "Divisor resistivo de 5V alterado en la placa",
    ],
    normalValues: "A 25°C: 5 kΩ, 10 kΩ o 15 kΩ según marca (Descarga: 50 kΩ o 200 kΩ)",
    action:
      "Desconectar sensor y medir resistencia en Ohmios. Calentarlo con la mano y verificar que la resistencia baje de forma suave y continua.",
  },
  {
    id: "e5",
    category: "Eléctrica / Inverter",
    symptom: "Salta el disyuntor diferencial al encender el equipo",
    causes: [
      "Compresor o forzador con derivación a masa (aislación vencida)",
      "Humedad o insectos en la placa exterior haciendo puente a chasis",
      "Filtro EMI de entrada con capacitor Y en fuga a tierra",
    ],
    normalValues: "Resistencia de aislación entre bornes y carcasa > 20 MΩ (con megóhmetro)",
    action:
      "Desconectar compresor y forzador de la placa para aislar la fuga. Medir aislación a masa de cada componente antes de reemplazar.",
  },

  // --- FLUJO DE AIRE ---
  {
    id: "a1",
    category: "Flujo de Aire",
    symptom: "Caño grueso (succión) y evaporador congelados",
    causes: [
      "Filtros de aire o turbina tangencial saturados de polvo y pelusa",
      "Forzador interior lento (capacitor desvalorizado o motor PG dañado)",
      "Deflector trabado o cortocircuito de aire por mala ubicación",
    ],
    normalValues: "Salto térmico (ΔT) normal: 10°C a 15°C | Flujo de aire uniforme en toda la boca",
    action:
      "Desarmar y realizar limpieza profunda de filtros, serpentina y turbina. Medir capacitancia del forzador interior con capacímetro.",
  },
  {
    id: "a2",
    category: "Flujo de Aire",
    symptom: "Ventilador interior no arranca o gira lento y tira error (E3 / F1)",
    causes: [
      "Sensor Hall (feedback de RPM) del motor PG/BLDC dañado",
      "Capacitor de arranque desvalorizado (en motores AC)",
      "Buje de goma del extremo de la turbina trabado o seco",
    ],
    normalValues: "Turbina debe girar libre con la mano; capacitor dentro de ±5% del valor nominal",
    action:
      "Girar la turbina manualmente (desenergizado) para descartar traba mecánica. Verificar tensión de alimentación del motor y señal de retorno Hall.",
  },

  // --- DRENAJE ---
  {
    id: "d1",
    category: "Drenaje",
    symptom: "Goteo de agua por el frente o parte inferior de la unidad interior",
    causes: [
      "Bandeja de condensado o manguera obstruida por baba biológica/polvo",
      "Falta de pendiente en pasamuros o efecto sifón en la manguera exterior",
      "Unidad interior desnivelada hacia el lado opuesto al desagüe",
    ],
    normalValues: "Pendiente continua de 5° a 10° hacia el exterior sin contrapendientes",
    action:
      "Verificar nivel de burbuja en la unidad interior, destapar drenaje con presión controlada y probar evacuación con 500 ml de agua.",
  },
  {
    id: "d2",
    category: "Drenaje",
    symptom: "Condensación externa (transpiración) y gotas en carcasa o caños",
    causes: [
      "Aislación térmica de caños rota, aplastada o sin cubrir hasta la bandeja",
      "Humedad ambiente extrema combinada con equipo sucio",
      "Bandeja trasera fisurada o mal calzada tras un desarme",
    ],
    normalValues: "Cañerías aisladas de forma independiente con espuma elastomérica intacta",
    action:
      "Reponer aislación térmica en el tramo afectado, sellar el hueco del pasamuros para evitar ingreso de aire cálido exterior detrás de la placa.",
  },
];

export const LOTO_CHECKLIST = [
  "Cortar llave térmica dedicada y verificar ausencia de tensión (0V AC) con multímetro.",
  "En equipos Inverter: esperar 5 min y medir Bus DC en capacitores grandes hasta confirmar < 5V DC.",
  "Usar siempre regulador de presión en tubo de Nitrógeno (OFN). Jamás inyectar sin manorreductor.",
  "Nunca usar Oxígeno ni aire comprimido para presurizar circuitos frigoríficos (riesgo de explosión).",
  "Verificar puesta a tierra (PAT) real antes de energizar placas Inverter.",
  "En equipos con R-32 (A2L): asegurar ventilación del ambiente, evitar fuentes de ignición y usar bomba de vacío antichispa.",
  "Al trabajar en altura (ménsulas exteriores): usar arnés de seguridad y línea de vida certificada.",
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