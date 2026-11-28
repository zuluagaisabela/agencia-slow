// Datos reales de SLOW. Cada bloque dice de dónde sale y con qué fecha de corte.
// Regla: nada de cifras inventadas. Lo que es estimación va marcado como "supuesto".

export const FUENTES = {
  meta: "Exportación de Meta Ads de SLOW, 14-oct a 12-nov-2026 (carpeta 03_Resultados_Campanas)",
  pauta21: "Captura 'Pauta 2.1' del administrador de anuncios de SLOW (carpeta 04_Contenidos_y_Anuncios)",
  ig: "Exportación de Instagram de @slow_reciclajetextil, 14-oct a 12-nov-2026 (carpeta 04_Contenidos_y_Anuncios)",
  ventas: "Base de ventas de SLOW 2025–2026, nombres anonimizados por SLOW; montos, productos y ciudades reales según la nota del archivo",
  prospectos: "Hoja 'Base Completo' del pipeline comercial de SLOW (agosto 2026)",
  segmentos: "Documento 'Segmentación y calificación de clientes' entregado por SLOW",
  presentacion: "Presentación corporativa SLOW 2026-2 (corte mayo 2026)",
  web: "slowreciclaje.com, revisada el 26-nov-2026",
} as const;

export type Campana = {
  nombre: string;
  objetivo: string;
  resultado: string;
  gasto: number;
  alcance: number;
  impresiones: number;
  frecuencia: number;
  resultados: number;
  costoResultado: number;
  clics: number;
  ctr: number; // %
  cpc: number;
  cpm: number;
};

export const CAMPANAS: Campana[] = [
  {
    nombre: "Carrusel · Regalos corporativos",
    objetivo: "Tráfico a la web",
    resultado: "visitas a la página",
    gasto: 316111,
    alcance: 28343,
    impresiones: 44323,
    frecuencia: 1.56,
    resultados: 2485,
    costoResultado: 127,
    clics: 3324,
    ctr: 7.5,
    cpc: 95,
    cpm: 7132,
  },
  {
    nombre: "IG · Crecimiento y posicionamiento",
    objetivo: "Visitas al perfil",
    resultado: "visitas al perfil",
    gasto: 104653,
    alcance: 11266,
    impresiones: 15984,
    frecuencia: 1.42,
    resultados: 516,
    costoResultado: 203,
    clics: 598,
    ctr: 3.74,
    cpc: 175,
    cpm: 6547,
  },
  {
    nombre: "WhatsApp · Revestimientos",
    objetivo: "Conversaciones",
    resultado: "conversaciones iniciadas",
    gasto: 363867,
    alcance: 10366,
    impresiones: 21121,
    frecuencia: 2.04,
    resultados: 68,
    costoResultado: 5351,
    clics: 251,
    ctr: 1.19,
    cpc: 1450,
    cpm: 17228,
  },
];

export const CAMPANAS_SIN_ENTREGA = [
  "Campaña de Tráfico NOV",
  "Ventas · Objetos · Colombia (COP 8.000 diarios)",
  "Ventas · Objetos · Creativos (COP 12.000 diarios)",
];

export const GASTO_TOTAL = CAMPANAS.reduce((s, c) => s + c.gasto, 0); // 784.631

export const PAUTA_DESGLOSE = {
  feedFacebook: 92, // % de visualizaciones
  instagram: 8,
  mayores55: 23, // % del público
};

export type PostIG = {
  fecha: string;
  tipo: "Reel" | "Carrusel";
  tema: string;
  pilar: "Material y piezas" | "Proyecto" | "Regalos corporativos" | "Cotizar" | "Alianza";
  visualizaciones: number;
  alcance: number;
  meGusta: number;
  compartidos: number;
  seguimientos: number;
  comentarios: number;
  guardados: number;
  colaboracion?: string;
};

export const POSTS: PostIG[] = [
  { fecha: "2026-10-14", tipo: "Reel", tema: "Regalos corporativos: más que un objeto", pilar: "Regalos corporativos", visualizaciones: 507, alcance: 366, meGusta: 34, compartidos: 1, seguimientos: 0, comentarios: 0, guardados: 1 },
  { fecha: "2026-10-18", tipo: "Carrusel", tema: "Cómo armamos tu propuesta de regalos", pilar: "Regalos corporativos", visualizaciones: 1239, alcance: 595, meGusta: 37, compartidos: 3, seguimientos: 1, comentarios: 0, guardados: 5 },
  { fecha: "2026-10-21", tipo: "Reel", tema: "La textura vista de cerca", pilar: "Material y piezas", visualizaciones: 1411, alcance: 998, meGusta: 78, compartidos: 3, seguimientos: 2, comentarios: 5, guardados: 7 },
  { fecha: "2026-10-25", tipo: "Carrusel", tema: "Colección para una clienta", pilar: "Proyecto", visualizaciones: 928, alcance: 418, meGusta: 25, compartidos: 1, seguimientos: 0, comentarios: 0, guardados: 2 },
  { fecha: "2026-10-27", tipo: "Reel", tema: "Qué enviarnos para cotizar", pilar: "Cotizar", visualizaciones: 648, alcance: 457, meGusta: 32, compartidos: 3, seguimientos: 3, comentarios: 1, guardados: 2 },
  { fecha: "2026-10-29", tipo: "Carrusel", tema: "¿Ya te lo imaginaste en tu proyecto?", pilar: "Material y piezas", visualizaciones: 1995, alcance: 849, meGusta: 70, compartidos: 0, seguimientos: 0, comentarios: 0, guardados: 8 },
  { fecha: "2026-11-02", tipo: "Carrusel", tema: "Consciencia: objetos para un evento", pilar: "Proyecto", visualizaciones: 636, alcance: 295, meGusta: 24, compartidos: 0, seguimientos: 1, comentarios: 0, guardados: 0 },
  { fecha: "2026-11-04", tipo: "Carrusel", tema: "Mesón a la medida para Vyrux", pilar: "Proyecto", visualizaciones: 1395, alcance: 464, meGusta: 39, compartidos: 3, seguimientos: 0, comentarios: 0, guardados: 0 },
  { fecha: "2026-11-08", tipo: "Carrusel", tema: "25 floreros para NonStop (Inexmoda)", pilar: "Proyecto", visualizaciones: 568, alcance: 186, meGusta: 22, compartidos: 0, seguimientos: 0, comentarios: 0, guardados: 0 },
  { fecha: "2026-11-12", tipo: "Reel", tema: "AV Studio: 280 kg de residuo regenerado", pilar: "Alianza", visualizaciones: 957, alcance: 550, meGusta: 50, compartidos: 3, seguimientos: 1, comentarios: 3, guardados: 0, colaboracion: "@byavstudio" },
];

export const interaccion = (p: PostIG) =>
  ((p.meGusta + p.comentarios + p.compartidos + p.guardados) / p.alcance) * 100;

export const ALCANCE_PROMEDIO = Math.round(POSTS.reduce((s, p) => s + p.alcance, 0) / POSTS.length);

// Ventas 2025–2026 (333 registros, COP 102,7 millones). Participación por línea.
export const VENTAS_TOTAL = 102749693;
export const VENTAS_LINEAS = [
  { linea: "Servicio de aprovechamiento textil (empresas) + comodato de contenedor", valor: 63311628, pct: 61.6 },
  { linea: "Objetos decorativos", valor: 24514243, pct: 23.9 },
  { linea: "Mobiliario", valor: 10702965, pct: 10.4 },
  { linea: "Venta de segunda mano", valor: 3071560, pct: 3.0 },
  { linea: "Revestimientos", valor: 970797, pct: 0.9 },
  { linea: "Charlas", valor: 178500, pct: 0.2 },
];
export const VENTAS_B2B_PCT = 89.2;
export const VENTAS_CIUDADES = [
  { ciudad: "Medellín", pct: 61.8 },
  { ciudad: "Bello", pct: 19.7 },
  { ciudad: "Bogotá", pct: 7.3 },
  { ciudad: "Envigado", pct: 4.0 },
  { ciudad: "Nueva York", pct: 3.4 },
];

// Base comercial: 177 prospectos B2B y 0 contactados.
export const PROSPECTOS_TOTAL = 177;
export const PROSPECTOS = [
  { segmento: "Arquitectura e interiorismo", n: 33 },
  { segmento: "Moda (sostenible, retail)", n: 36 },
  { segmento: "Mobiliario", n: 20 },
  { segmento: "Revestimientos y materiales", n: 20 },
  { segmento: "Regalos corporativos", n: 20 },
  { segmento: "Hoteles y restaurantes", n: 18 },
  { segmento: "Constructoras", n: 7 },
  { segmento: "Otros", n: 23 },
];

export const IMPACTO = {
  kgPorM2: "0,66–2 kg de textil por m² de revestimiento",
  toneladas: "+23 t de textil recuperadas",
  empresas: "+15 empresas aliadas",
  empleos: "6 empleos verdes",
};

export const PRECIOS_REVESTIMIENTO = "COP 155.000 a 205.000 por m² (11 referencias en la web)";
export const WHATSAPP_PROYECTOS = "573122387209";

// Destinos de la pauta: páginas reales de slowreciclaje.com (revisadas el 27-nov-2026), con UTM para medir de dónde llega cada visita.
export const WEB_SLOW = "https://slowreciclaje.com";
export const PAGINAS_WEB = {
  revestimientos: "/pages/revestimientos",
  materialidad: "/pages/materialidad",
  aLaMedida: "/pages/a-la-medida",
  proyectos: "/pages/proyectos",
  contacto: "/pages/contacto",
} as const;
export const urlWeb = (pagina: keyof typeof PAGINAS_WEB, campana: string, medio = "paid_social", fuente = "meta") =>
  `${WEB_SLOW}${PAGINAS_WEB[pagina]}?utm_source=${fuente}&utm_medium=${medio}&utm_campaign=${campana}`;

// Referencias externas usadas por los agentes (todas con su advertencia).
export const REFERENCIAS = [
  {
    dato: "LinkedIn en Latinoamérica: USD 60–90 por cliente potencial (frente a USD 200–250 en Norteamérica).",
    fuente: "ZenABM, LinkedIn Ads Benchmarks 2026",
    url: "https://zenabm.com/blog/linkedin-ads-benchmarks",
    nota: "Estudio de una empresa privada. Orientativo, no es dato de Colombia.",
  },
  {
    dato: "LinkedIn recomienda no combinar más de 2 o 3 filtros de segmentación para no achicar demasiado el público.",
    fuente: "LinkedIn Marketing Solutions, buenas prácticas de segmentación",
    url: "https://business.linkedin.com/advertise/ads/targeting/ad-targeting-best-practices",
    nota: "Guía oficial de LinkedIn.",
  },
  {
    dato: "En materiales de construcción, se sugiere un conjunto de anuncios por rol: quien recomienda (interiorista), quien especifica (arquitecto) y quien compra (constructora).",
    fuente: "Webtonic, LinkedIn Ads en materiales de construcción 2026",
    url: "https://www.webtonic.io/blog/construction-materials-linkedin-ads-statistics",
    nota: "Blog de una agencia. Orientativo.",
  },
  {
    dato: "Los anuncios de WhatsApp optimizados para clientes potenciales tuvieron 24 % menos costo por cliente que los optimizados para conversaciones.",
    fuente: "WhatsApp Business, guía de generación de clientes",
    url: "https://whatsappbusiness.com/resources/resource-library/lead-generation-strategies-smb-whatsapp/",
    nota: "Fuente oficial de Meta. Revisar si la opción está disponible en la cuenta de SLOW.",
  },
  {
    dato: "Instagram en 2026 premia lo que la gente guarda, envía y busca. Los Reels llegan por defecto a quienes no te siguen.",
    fuente: "Sprout Social y Metricool, tendencias de Instagram 2026",
    url: "https://sproutsocial.com/insights/instagram-trends/",
    nota: "Blogs de herramientas de redes. Orientativo.",
  },
  {
    dato: "Los carruseles tienden a tener más interacción que los Reels. El antes y después tiene alta tasa de guardados.",
    fuente: "Sprout Social (con datos de Socialinsider) y ContentStudio",
    url: "https://contentstudio.io/blog/instagram-photo-trends",
    nota: "Orientativo.",
  },
  {
    dato: "Las marcas que crecen enganchan en los primeros 3 segundos y diseñan para ver sin sonido, con texto en pantalla.",
    fuente: "Sprout Social, tendencias de Instagram (Reino Unido)",
    url: "https://sproutsocial.com/insights/instagram-trends-uk/",
    nota: "Orientativo.",
  },
];

export const fmtCOP = (n: number) => "COP " + Math.round(n).toLocaleString("es-CO");
export const fmtN = (n: number) => Math.round(n).toLocaleString("es-CO");
export const fmtPct = (n: number, d = 1) => n.toLocaleString("es-CO", { maximumFractionDigits: d, minimumFractionDigits: d }) + " %";
