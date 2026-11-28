import { getAgent, systemPrompt } from "@/lib/agents";
import { limpiarAjuste } from "@/lib/estudio";
import { juicio, responder, revisarAcceso } from "@/lib/juicio";

export const runtime = "nodejs";
export const maxDuration = 120;

// Sol mira la foto de una lámina y decide encuadre y color. Claude no pinta la foto: devuelve números que el Estudio aplica.
const ESQUEMA = {
  type: "object",
  additionalProperties: false,
  required: ["zoom", "x", "y", "brillo", "contraste", "calidez", "saturacion", "bn", "explicacion"],
  properties: {
    zoom: { type: "number", description: "Acercamiento de 1 (la foto justo llena el formato) a 2.5." },
    x: { type: "integer", description: "Encuadre horizontal de -100 (se ve el borde izquierdo) a 100 (se ve el borde derecho). 0 = centrado." },
    y: { type: "integer", description: "Encuadre vertical de -100 (se ve el borde de arriba) a 100 (se ve el borde de abajo). 0 = centrado." },
    brillo: { type: "integer", description: "De -50 a 50. 0 = sin cambio." },
    contraste: { type: "integer", description: "De -50 a 50. 0 = sin cambio." },
    calidez: { type: "integer", description: "De -50 (más frío, azul) a 50 (más cálido, ámbar). 0 = sin cambio." },
    saturacion: { type: "integer", description: "De -50 (colores apagados) a 50 (más intensos). 0 = sin cambio." },
    bn: { type: "boolean", description: "Blanco y negro. Casi siempre false." },
    explicacion: { type: "string", description: "Una o dos frases sencillas: qué ajustaste y por qué." },
  },
};

const INSTRUCCIONES = `
# Tarea de esta conversación: ajustar la foto de una lámina
Eres Sol, directora creativa. Te muestran una foto que va de fondo en una lámina de SLOW y el formato final.
- La foto se recorta para llenar el formato. Con zoom 1 llena el formato justo; si la foto es más ancha que el formato, solo se puede mover en x; si es más alta, solo en y. Con zoom mayor se puede mover en los dos ejes.
- El titular, el llamado y la fuente van en el tercio de abajo sobre una franja (oscura o clara según la plantilla). Arriba va el logo y una pastilla con el dato. Deja lo importante del material (textura, fibras, acabado o el espacio terminado) en el centro o arriba, sin que quede tapado.
- Busca que se vea el material de cerca y natural: corrige si está oscura, lavada o con un tono que no es real. Ajustes moderados: nada exagerado, el material debe verse como es.
- Si la foto ya está bien, deja los valores en 0 y zoom 1, y dilo.
- Responde solo con el JSON pedido, en español de Colombia.
`.trim();

export async function POST(req: Request) {
  let body: { codigo?: string; imagen?: string; ancho?: number; alto?: number; formato?: string; plantilla?: string };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Solicitud inválida." }, { status: 400 });
  }
  const acceso = revisarAcceso(body.codigo);
  if (acceso) return responder(acceso);
  if (typeof body.imagen !== "string" || !body.imagen || body.imagen.length > 2_000_000) {
    return Response.json({ error: "No llegó la foto. Elige una foto en la lámina e intenta de nuevo." }, { status: 400 });
  }
  const formato = String(body.formato ?? "4:5").slice(0, 10);
  const plantilla = body.plantilla === "foto-clara" ? "franja clara" : "franja oscura";

  const sol = getAgent("taller")!;
  const r = await juicio<Record<string, unknown>>({
    system: `${systemPrompt(sol)}\n\n${INSTRUCCIONES}`,
    contenido: [
      { type: "image", source: { type: "base64", media_type: "image/jpeg", data: body.imagen } },
      { type: "text", text: `Foto original de ${Number(body.ancho) || "?"}×${Number(body.alto) || "?"} px. Formato final: ${formato}. Plantilla: foto con ${plantilla}. Ajusta la foto.` },
    ],
    esquema: ESQUEMA,
  });
  if (!r.ok) return responder(r);
  const a = limpiarAjuste({ ...(r.data as object), zoom: Math.min(Number(r.data.zoom) || 1, 2.5) });
  return Response.json({ ajuste: a, explicacion: String(r.data.explicacion ?? "") });
}
