import { getAgent, systemPrompt } from "@/lib/agents";
import { FOTOS } from "@/lib/estudio";
import { juicio, responder, revisarAcceso } from "@/lib/juicio";
import { REGLAS_PIEZAS, bloquesFotosPropias, esquemaLamina } from "@/lib/sol-piezas";

export const runtime = "nodejs";
export const maxDuration = 120;

// Sol arma un carrusel: texto de cada lámina, foto (de la biblioteca de SLOW o de las fotos que suba la persona) y plantilla.
const esquema = (fotos: string[]) => ({
  type: "object",
  additionalProperties: false,
  required: ["laminas", "texto_publicacion", "avisos"],
  properties: {
    laminas: { type: "array", items: esquemaLamina(fotos) },
    texto_publicacion: { type: "string", description: "Texto para acompañar la publicación: 2 a 4 frases y el llamado." },
    avisos: { type: "array", items: { type: "string" }, description: "Fotos propias que no usaste y por qué (alcohol, marcas de terceros, personas reconocibles, mala calidad). Vacío si no hay." },
  },
});

const INSTRUCCIONES = `
# Tarea de esta conversación: armar un carrusel
Eres Sol, directora creativa. Arma las láminas de un carrusel de Instagram o LinkedIn.
- Lámina 1: gancho visual. Foto del material de cerca o del espacio terminado y un titular que detenga el scroll.
- Alterna plantillas con foto y de fondo para que el carrusel respire.
- Si te comparten fotos propias (id "mia1", "mia2"…), úsalas primero, cada una donde mejor funcione, y completa con la biblioteca de SLOW. No uses una foto propia que tenga alcohol, marcas de terceros visibles o personas reconocibles: explícalo en "avisos".
${REGLAS_PIEZAS}
`.trim();

export async function POST(req: Request) {
  let body: { codigo?: string; tema?: string; nicho?: string; canal?: string; laminas?: number; misFotos?: unknown };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Solicitud inválida." }, { status: 400 });
  }
  const acceso = revisarAcceso(body.codigo);
  if (acceso) return responder(acceso);
  const tema = String(body.tema ?? "").trim().slice(0, 400);
  if (!tema) return Response.json({ error: "Cuéntale a Sol de qué trata el carrusel." }, { status: 400 });
  const n = Math.min(Math.max(Number(body.laminas) || 5, 3), 7);
  const propias = bloquesFotosPropias(body.misFotos);

  const sol = getAgent("taller")!;
  const r = await juicio({
    system: `${systemPrompt(sol)}\n\n${INSTRUCCIONES}`,
    contenido: [
      ...propias.bloques,
      {
        type: "text",
        text: `Tema: ${tema}\nNicho: ${String(body.nicho ?? "Arquitectos e interioristas").slice(0, 80)}\nCanal: ${String(body.canal ?? "Instagram · carrusel").slice(0, 80)}\nNúmero de láminas: ${n}\n${propias.ids.length ? `Fotos propias compartidas: ${propias.ids.join(", ")}.` : "No compartieron fotos propias: usa la biblioteca de SLOW."}\nArma el carrusel.`,
      },
    ],
    esquema: esquema([...propias.ids, ...FOTOS.map((f) => f.id), "ninguna"]),
  });
  return responder(r);
}
