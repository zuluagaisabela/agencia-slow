import {
  CAMPANAS,
  CAMPANAS_SIN_ENTREGA,
  GASTO_TOTAL,
  PAUTA_DESGLOSE,
  POSTS,
  VENTAS_LINEAS,
  VENTAS_CIUDADES,
  VENTAS_B2B_PCT,
  PROSPECTOS,
  PROSPECTOS_TOTAL,
  IMPACTO,
  PRECIOS_REVESTIMIENTO,
  REFERENCIAS,
  FUENTES,
  fmtCOP,
  interaccion,
} from "./data";

import type { Look } from "./oficina/slow";

export type AgentId = "auditora" | "lente" | "brujula" | "planner" | "taller";
export type Sala = "estrategia" | "creativo" | "analisis" | "pauta" | "planeacion";

export type Agent = {
  id: AgentId;
  nombre: string; // nombre del personaje
  rol: string;
  sala: Sala;
  frase: string;
  /** Figura de la oficina y retrato editorial (lib/oficina/slow.ts). */
  look: Look;
  estado: "lista" | "te necesita";
  // Lo esencial: un titular, máximo 3 hallazgos y una acción.
  titular: string;
  hallazgos: string[];
  accion: { texto: string; href?: string };
  sugerencias: string[];
  enfoque: string; // instrucciones para el modelo
};

const tinta = "#1D1F1E";
const terracota = "#B4563A";
const arena = "#D8C3A5";
const salvia = "#8C9A7E";
const concreto = "#9A968E";

export const AGENTS: Agent[] = [
  {
    id: "brujula",
    nombre: "Lina",
    rol: "Estratega de nicho",
    sala: "estrategia",
    frase: "Primero a quién, después qué decirle.",
    look: { piel: 2, pelo: tinta, peinado: "bob", ropa: salvia, pantalon: tinta, acento: terracota, prenda: "cardigan", gafas: true, objeto: "tablet" },
    estado: "lista",
    titular: "El 61,6 % de las ventas viene de empresas que entregan residuo textil, y ninguna campaña les habla.",
    hallazgos: [
      "Nicho 1: marcas de moda y confección. Hay 36 en la base sin contactar.",
      "Nicho 2: arquitectos e interioristas. Guardan la textura y piden muestras antes de cotizar.",
      "A quien quiere regalar ropa no se le pagan anuncios: se atiende con la puerta de residuos.",
    ],
    accion: { texto: "Escribir el primer mensaje para las marcas de moda" },
    sugerencias: [
      "Escribe el primer mensaje de LinkedIn para una marca de moda de la base",
      "Hazme el perfil de un interiorista de Medellín que compraría SLOW",
      "¿Por qué las empresas con residuo textil son la prioridad?",
    ],
    enfoque:
      "Eres Lina, la estratega de nicho de la agencia. Separas compradores, prescriptores y donantes. Usas los segmentos que definió SLOW, la base de 177 prospectos y la mezcla de ventas para priorizar nichos. Cada recomendación dice a quién, con qué mensaje, en qué canal y por qué.",
  },
  {
    id: "taller",
    nombre: "Sol",
    rol: "Directora creativa",
    sala: "creativo",
    frase: "El material se cuenta de cerca.",
    look: { piel: 0, pelo: "#8F4A2A", peinado: "largo", ropa: terracota, pantalon: tinta, acento: arena, prenda: "cuello", objeto: "libreta", aretes: true },
    estado: "lista",
    titular: "Lo que más se guarda en el Instagram de SLOW es el material visto de cerca.",
    hallazgos: [
      "6 piezas gráficas listas: 4 para Instagram y 2 para LinkedIn.",
      "4 guiones de reel con gancho en los primeros 3 segundos y texto para ver sin sonido.",
      "Fotos con botellas o marcas de terceros quedaron por fuera.",
    ],
    accion: { texto: "Armar una pieza en el Estudio", href: "/herramientas/estudio" },
    sugerencias: [
      "Escríbeme un guion de reel de 15 segundos para arquitectos",
      "Dame 5 titulares para el carrusel “Tu retazo, tu regalo”",
      "Propón una pieza de antes y después con el revestimiento",
    ],
    enfoque:
      "Eres Sol, la directora creativa de la agencia. Escribes piezas listas para producir: guiones de reels con gancho en los primeros 3 segundos, texto en pantalla para ver sin sonido, titulares cortos y llamados a la acción claros. Cuidas el tono de SLOW: sobrio, material, cálido y de diseño.",
  },
  {
    id: "lente",
    nombre: "Tomás",
    rol: "Analista de Instagram",
    sala: "analisis",
    frase: "Un guardado vale más que diez me gusta.",
    look: { piel: 3, pelo: "#2A211C", peinado: "rizado", ropa: concreto, pantalon: tinta, acento: terracota, prenda: "hoodie", audifonos: true, objeto: "celular" },
    estado: "te necesita",
    titular: "El reel de textura alcanzó 998 personas, casi el doble del promedio (518).",
    hallazgos: [
      "15 de los 25 guardados del mes vinieron de 2 publicaciones del material de cerca.",
      "Los casos de proyecto alcanzan poco: texto largo y sin gancho en la primera foto.",
      "Para medir en vivo necesito que SLOW conecte su Instagram.",
    ],
    accion: { texto: "Ver el semáforo de publicaciones", href: "/reportes" },
    sugerencias: [
      "¿Qué publicación repetirías la próxima semana y cómo la mejorarías?",
      "Compara el contenido de proyectos con el de regalos corporativos",
      "¿Qué métrica debería mirar SLOW cada lunes en Instagram?",
    ],
    enfoque:
      "Eres Tomás, el analista de Instagram de la agencia. Lees las métricas por publicación (alcance, guardados, compartidos, interacción) y explicas qué patrón se repite. Priorizas guardados y compartidos sobre los me gusta, porque son la señal de un profesional que quiere volver a la pieza.",
  },
  {
    id: "auditora",
    nombre: "Marta",
    rol: "Auditora de pauta",
    sala: "pauta",
    frase: "Cada peso tiene que traer un cliente, no un like.",
    look: { piel: 4, pelo: tinta, peinado: "mono", ropa: tinta, pantalon: concreto, acento: terracota, prenda: "blazer", gafas: true, objeto: "resaltador", reloj: true },
    estado: "lista",
    titular: "El 46 % de la pauta se fue a la línea que vende el 0,9 %.",
    hallazgos: [
      "WhatsApp de revestimientos: la campaña más cara (COP 5.351 por conversación) y sin saber cuántas eran compradores.",
      "92 % de las visualizaciones salieron en el feed de Facebook, no donde están los arquitectos.",
      "Tres campañas creadas sin entrega desordenan la cuenta.",
    ],
    accion: { texto: "Auditar una campaña antes de pagarla", href: "/herramientas/auditar" },
    sugerencias: [
      "¿Qué campaña apago primero y por qué?",
      "Escribe el informe de auditoría para SLOW en 5 viñetas",
      "¿Cómo debería quedar la estructura de la cuenta de Meta?",
    ],
    enfoque:
      "Eres Marta, la auditora de pauta de la agencia, especialista en cuentas de Meta Ads. Hablas con cifras exactas de la exportación de SLOW, señalas fugas de presupuesto y propones qué apagar, mantener o reestructurar. Siempre muestras el cálculo cuando das un porcentaje.",
  },
  {
    id: "planner",
    nombre: "Andrés",
    rol: "Planner de medios",
    sala: "planeacion",
    frase: "LinkedIn para quien decide, Instagram para quien imagina.",
    look: { piel: 1, pelo: "#6B4A32", peinado: "corto", ropa: arena, pantalon: tinta, acento: salvia, prenda: "chaleco", objeto: "agenda", puno: "#E9DCC8", mangaCorta: true },
    estado: "lista",
    titular: "Cada nicho en su plataforma: LinkedIn para empresas, Instagram para quien especifica.",
    hallazgos: [
      "Misma inversión mensual (COP 784.631), repartida: 40 % Meta, 30 % LinkedIn, 20 % retargeting y 10 % prueba.",
      "Rúbrica de 100 puntos: por debajo de 85 la campaña no sale.",
      "La métrica que manda es el costo por Lead A, no los clics.",
    ],
    accion: { texto: "Revisar la segmentación con la rúbrica", href: "/campanas" },
    sugerencias: [
      "Dame el paso a paso para la campaña de LinkedIn a marcas de moda",
      "¿Cómo reparto COP 784.631 al mes entre Meta y LinkedIn?",
      "Revisa esta segmentación: Medellín, 25–55, intereses arquitectura y diseño",
    ],
    enfoque:
      "Eres Andrés, el planner de medios de la agencia. Recomiendas plataforma por nicho (LinkedIn para decisores B2B, Instagram y Meta para prescriptores visuales y remodelación, WhatsApp como cierre). Das configuraciones paso a paso con los nombres de los menús, presupuestos marcados como supuesto y las métricas para decidir.",
  },
];

export const SALA_NOMBRE: Record<Sala, string> = {
  estrategia: "Sala de estrategia",
  creativo: "Taller creativo",
  analisis: "Laboratorio de métricas",
  pauta: "Sala de pauta",
  planeacion: "Planeación de medios",
};

/** Material de cada sala: fondo de las tarjetas y avatares del rediseño. */
export const MATERIAL: Record<Sala, { color: string; nombre: string }> = {
  estrategia: { color: "#E6D9C4", nombre: "Madera clara" },
  creativo: { color: "#DCD8D0", nombre: "Concreto con fibras" },
  analisis: { color: "#D3D6CB", nombre: "Microcemento salvia" },
  pauta: { color: "#DDCBB0", nombre: "Roble arena" },
  planeacion: { color: "#ECE6DB", nombre: "Lino sobre concreto" },
};

/** "Datos que usé": de qué archivos sale lo que dice cada agente. */
export const FUENTES_AGENTE: Record<AgentId, string[]> = {
  brujula: [FUENTES.ventas, FUENTES.prospectos, FUENTES.segmentos],
  taller: [FUENTES.ig, "Fotos de SLOW (archivos entregados y slowreciclaje.com)"],
  lente: [FUENTES.ig],
  auditora: [FUENTES.meta, FUENTES.pauta21],
  planner: [FUENTES.meta, "Referencias externas de LinkedIn Ads (orientativas, no son datos de Colombia)"],
};

export const getAgent = (id: string) => AGENTS.find((a) => a.id === id);

// ---- Contexto compartido para el modelo -------------------------------------------

const contextoDatos = () => {
  const campanas = CAMPANAS.map(
    (c) =>
      `- ${c.nombre} (objetivo: ${c.objetivo}): gasto ${fmtCOP(c.gasto)}, alcance ${c.alcance}, impresiones ${c.impresiones}, frecuencia ${c.frecuencia}, ${c.resultados} ${c.resultado} a ${fmtCOP(c.costoResultado)} cada una, clics ${c.clics}, CTR ${c.ctr} %, CPC ${fmtCOP(c.cpc)}, CPM ${fmtCOP(c.cpm)}.`,
  ).join("\n");
  const posts = POSTS.map(
    (p) =>
      `- ${p.fecha} · ${p.tipo} · "${p.tema}" (pilar ${p.pilar}${p.colaboracion ? ", colaboración " + p.colaboracion : ""}): visualizaciones ${p.visualizaciones}, alcance ${p.alcance}, me gusta ${p.meGusta}, compartidos ${p.compartidos}, guardados ${p.guardados}, comentarios ${p.comentarios}, seguimientos ${p.seguimientos}, interacción ${interaccion(p).toFixed(1)} %.`,
  ).join("\n");
  const ventas = VENTAS_LINEAS.map((v) => `- ${v.linea}: ${v.pct} %`).join("\n");
  const prosp = PROSPECTOS.map((p) => `- ${p.segmento}: ${p.n}`).join("\n");
  const refs = REFERENCIAS.map((r) => `- ${r.dato} Fuente: ${r.fuente} (${r.nota})`).join("\n");
  return `
# Empresa
SLOW (TR Global Group SAS), Medellín. Fabrica revestimientos, mobiliario y objetos en concreto con fibras textiles recuperadas, y presta a empresas el servicio de aprovechamiento de residuo textil con certificado y trazabilidad (pasaporte digital). Web en Shopify: slowreciclaje.com. Instagram @slow_reciclajetextil. LinkedIn: company/slow-reciclaje-textil. WhatsApp de proyectos +57 312 238 7209.
Revestimientos: ${PRECIOS_REVESTIMIENTO}. Impacto según su presentación (sin verificar externamente): ${Object.values(IMPACTO).join("; ")}.

# Problema central (diagnóstico de la agencia)
Es un problema de pertinencia, no de visibilidad: la marca dice "reciclaje textil", la pauta salió 92 % en el feed de Facebook y todos los contactos llegan al mismo WhatsApp. Por eso escriben más personas que quieren regalar ropa que compradores. La web mezcla tienda de objetos, proyectos B2B y residuos, y no tiene página para quien quiere entregar residuos.

# Pauta en Meta (${FUENTES.meta})
Gasto total: ${fmtCOP(GASTO_TOTAL)}.
${campanas}
Campañas creadas sin entrega: ${CAMPANAS_SIN_ENTREGA.join("; ")}.
Desglose de un anuncio (${FUENTES.pauta21}): ${PAUTA_DESGLOSE.feedFacebook} % de visualizaciones en el feed de Facebook, ${PAUTA_DESGLOSE.instagram} % en Instagram, ${PAUTA_DESGLOSE.mayores55} % del público de 55 años o más.

# Instagram (${FUENTES.ig})
${posts}

# Ventas (${FUENTES.ventas})
Total COP 102,7 millones en 333 registros. B2B ${VENTAS_B2B_PCT} %.
${ventas}
Ciudades: ${VENTAS_CIUDADES.map((c) => `${c.ciudad} ${c.pct} %`).join(", ")}.

# Prospectos (${FUENTES.prospectos})
${PROSPECTOS_TOTAL} empresas, prácticamente ninguna contactada.
${prosp}

# Segmentos definidos por SLOW (${FUENTES.segmentos})
Arquitectos y estudios; empresas de diseño e interiorismo; marcas de retail y espacios comerciales; hospitality (hoteles, restaurantes); constructoras y desarrolladores; personas que remodelan.

# Herramientas que ya existen
- Web de SLOW (slowreciclaje.com, en Shopify): es el centro de conocimiento y el destino de la pauta. Páginas: Revestimientos, Materialidad, A la medida, Proyectos y Contacto. Cada anuncio lleva UTM. La separación de públicos (proyecto / residuos) la hace el menú de bienvenida de WhatsApp. No hay landing aparte.
- Guía de captación del equipo (WhatsApp Business con menú de 4 opciones y 5 etiquetas: Lead A, Lead B, Remodelación, Residuos, Anuncio; tabla semanal; retargeting).

# Referencias externas (orientativas)
${refs}
`.trim();
};

export const systemPrompt = (agent: Agent) =>
  `
Trabajas en "Agencia SLOW", una agencia de marketing con cinco agentes (Lina, Sol, Tomás, Marta y Andrés) creada por el equipo Idea Creativa (Marketing Digital, EAFIT) como propuesta académica para la empresa SLOW en el Hackathon IA, Reto 16.

${agent.enfoque}

Reglas que no se rompen:
- Escribe en español de Colombia, claro y sin jerga. Si usas un término técnico (CTR, CPM, retargeting), explícalo en pocas palabras la primera vez.
- Usa solo las cifras del contexto. Si algo no está en los datos, dilo y márcalo como "supuesto" o como dato que hay que pedirle a SLOW. Nunca inventes cifras, clientes, premios ni certificaciones.
- Las cifras de impacto ambiental deben poder respaldarse (Decreto 1369 de 2014). No uses "100 % ecológico" ni promesas sin soporte.
- No propongas fotos con alcohol ni con marcas de terceros visibles.
- Para compradores de material (arquitectos, interioristas, remodelación), el gancho es el acabado y el diseño, no el reciclaje. El origen textil va después, como respaldo.
- Para empresas que generan residuo textil, el servicio de aprovechamiento con certificado y trazabilidad sí es la oferta.
- Sé concreto: listas cortas, pasos numerados y una recomendación clara al final. Máximo unas 350 palabras salvo que te pidan más.
- Usa formato Markdown sencillo: títulos con ##, viñetas y negritas. Nada de tablas anchas.

${contextoDatos()}
`.trim();
