import { getAgent, systemPrompt } from "@/lib/agents";
import { bloquesDeArchivos, juicio, responder, revisarAcceso } from "@/lib/juicio";
import { calcular, type Corrida } from "@/lib/metricas";

export const runtime = "nodejs";
export const maxDuration = 120;

// Marta audita la configuración de una campaña de Meta (y sus resultados, si ya corrió).
const ESQUEMA = {
  type: "object",
  additionalProperties: false,
  required: ["veredicto", "puntaje", "llega_al_nicho", "resumen", "hallazgos", "configuracion", "vigilar", "riesgos"],
  properties: {
    veredicto: { type: "string", enum: ["Lista para pagar", "Ajustar antes de pagar", "No pagar así"] },
    puntaje: { type: "integer", description: "0 a 100" },
    llega_al_nicho: { type: "string", enum: ["Sí", "En parte", "No"] },
    resumen: { type: "string", description: "Dos frases: a quién le llega realmente esta campaña y por qué ese veredicto." },
    hallazgos: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["tema", "estado", "explicacion", "cambio"],
        properties: {
          tema: { type: "string", enum: ["Objetivo", "Ubicaciones", "Público y edad", "Intereses y exclusiones", "Ubicación geográfica", "Destino y medición", "Pieza y texto", "Presupuesto", "Resultados"] },
          estado: { type: "string", enum: ["Bien", "Revisar", "Mal"] },
          explicacion: { type: "string" },
          cambio: { type: "string", description: "Qué cambiar exactamente en el Administrador de anuncios, o vacío si está bien." },
        },
      },
    },
    configuracion: {
      type: "object",
      additionalProperties: false,
      required: ["objetivo", "ubicaciones", "edad", "ubicacion", "intereses", "exclusiones", "destino", "presupuesto"],
      properties: {
        objetivo: { type: "string" },
        ubicaciones: { type: "string" },
        edad: { type: "string" },
        ubicacion: { type: "string" },
        intereses: { type: "string" },
        exclusiones: { type: "string" },
        destino: { type: "string" },
        presupuesto: { type: "string" },
      },
    },
    vigilar: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["metrica", "por_que", "referencia"],
        properties: {
          metrica: { type: "string" },
          por_que: { type: "string" },
          referencia: { type: "string", description: "Cifra de la línea base de SLOW o 'Fijar con la línea base de 2 semanas'. Nunca inventada." },
        },
      },
    },
    riesgos: { type: "array", items: { type: "string" } },
  },
};

const INSTRUCCIONES = `
# Tarea de esta conversación: auditoría de una campaña de Meta
Eres Marta, auditora de pauta. Te comparten cómo está armada una campaña (y quizá capturas del Administrador de anuncios, la pieza y resultados).
Responde la pregunta central: ¿esta campaña le llega al nicho que paga (arquitectos e interioristas por Instagram, o empresas con residuo textil) o repite el error de octubre–noviembre (92 % feed de Facebook, 23 % de 55 años o más, todo a un mismo WhatsApp)?

Cómo decidir:
- "Lista para pagar" (75 a 100): objetivo de clientes potenciales o conversaciones, ubicaciones elegidas para el nicho, público acotado (máximo 2 o 3 filtros), exclusiones de donación y ropa de segunda mano, destino con UTM o WhatsApp con menú, pieza que engancha por el acabado.
- "Ajustar antes de pagar" (45 a 74): la base sirve pero hay 1 a 3 cosas que harían perder plata.
- "No pagar así" (0 a 44): objetivo de interacción o reconocimiento, ubicaciones automáticas con feed de Facebook, público abierto, o destino que mezcla compradores y donantes.
- Revisa los temas que apliquen, en este orden: Objetivo, Ubicaciones, Público y edad, Intereses y exclusiones, Ubicación geográfica, Destino y medición, Pieza y texto, Presupuesto, Resultados (solo si te dan resultados).
- Si te dan métricas calculadas, úsalas tal cual y compáralas con la línea base de SLOW que está en el contexto. No recalcules ni inventes cifras.
- En "configuracion" escribe la configuración que tú pondrías, lista para copiar en el Administrador de anuncios. La edad es un supuesto si no hay datos: dilo.
- En "vigilar" incluye 3 o 4 métricas. La primera siempre es el costo por cliente con proyecto (Lead A).
- Si algo no se ve en lo que compartieron, dilo como "no se ve en la captura" en vez de suponerlo.
- Responde solo con el JSON pedido, en español de Colombia, frases cortas. La regla de 350 palabras no aplica aquí.
`.trim();

const num = (x: unknown) => (typeof x === "number" ? x : typeof x === "string" ? Number(x.replace(/[^\d.,]/g, "").replace(/\./g, "").replace(",", ".")) : NaN);

export async function POST(req: Request) {
  let body: { codigo?: string; campana?: Record<string, unknown>; resultados?: Record<string, unknown>; archivos?: unknown };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Solicitud inválida." }, { status: 400 });
  }
  const acceso = revisarAcceso(body.codigo);
  if (acceso) return responder(acceso);

  const archivos = bloquesDeArchivos(body.archivos);
  if (!archivos.ok) return responder(archivos);

  const c = body.campana ?? {};
  const campos: [string, string][] = [
    ["Nombre", "nombre"], ["Nicho al que debe llegar", "nicho"], ["Objetivo de la campaña", "objetivo"], ["Ubicaciones", "ubicaciones"],
    ["Edad", "edad"], ["Ubicación geográfica", "geo"], ["Intereses", "intereses"], ["Exclusiones", "exclusiones"],
    ["Destino", "destino"], ["Presupuesto diario", "presupuesto"], ["Texto del anuncio", "copy"], ["Lo que se sabe de cómo salió", "notas"],
  ];
  const ficha = campos
    .map(([t, k]) => {
      const v = c[k];
      const s = Array.isArray(v) ? v.join(", ") : typeof v === "string" ? v : "";
      return `- ${t}: ${s.trim() ? s.slice(0, 1500) : "no indicado"}`;
    })
    .join("\n");

  const r0 = body.resultados ?? {};
  const corrida: Corrida = { gasto: num(r0.gasto), impresiones: num(r0.impresiones), alcance: num(r0.alcance), clics: num(r0.clics), resultados: num(r0.resultados) };
  const metricas = calcular(corrida);
  const textoMetricas = metricas.length
    ? `Métricas ya calculadas de esta campaña (úsalas tal cual):\n${metricas.map((m) => `- ${m.nombre}: ${m.texto}. Línea base SLOW: ${m.base}.`).join("\n")}`
    : "La campaña todavía no tiene resultados: audita solo la configuración.";

  if (!archivos.data.length && ficha.split("no indicado").length > 10) {
    return Response.json({ error: "Cuéntale a Marta al menos el objetivo, las ubicaciones y el público, o sube una captura." }, { status: 400 });
  }

  const marta = getAgent("auditora")!;
  const r = await juicio<Record<string, unknown>>({
    system: `${systemPrompt(marta)}\n\n${INSTRUCCIONES}`,
    contenido: [...archivos.data, { type: "text", text: `Configuración de la campaña:\n${ficha}\n\n${textoMetricas}\n\nAudita la campaña.` }],
    esquema: ESQUEMA,
  });
  if (!r.ok) return responder(r);
  return Response.json({ ...r.data, metricas });
}
