import { getAgent, systemPrompt } from "@/lib/agents";
import { bloquesDeArchivos, juicio, responder, revisarAcceso } from "@/lib/juicio";

export const runtime = "nodejs";
export const maxDuration = 120;

// Sol revisa una pieza (imagen, carrusel, PDF o fotogramas de un video) y dice si se publica.
const CRITERIOS_SOL = [
  "Le habla a un solo nicho (no mezcla compradores con quien quiere entregar ropa)",
  "Lleva un dato real de SLOW (sin cifras inventadas ni de impacto sin soporte)",
  "Gancho visual: el material o el acabado se ven de cerca o en un espacio real",
  "Para compradores, el gancho es el acabado y el diseño, no el reciclaje",
  "Formato correcto para el canal (4:5 feed, 9:16 reel o historia, 1:1 o documento en LinkedIn)",
  "Texto corto y legible; en video se entiende sin sonido",
  "Engancha en el primer vistazo: primera lámina o primeros 3 segundos",
  "Llamado a la acción claro y destino correcto (página de la web con UTM o WhatsApp con menú)",
  "Se ve como SLOW: paleta, tipografía y tono profesionales",
  "Sin alcohol, sin marcas de terceros visibles y sin datos personales",
];

const ESQUEMA = {
  type: "object",
  additionalProperties: false,
  required: ["veredicto", "puntaje", "nicho_detectado", "resumen", "criterios", "fortalezas", "cambios", "texto_sugerido", "riesgos", "repetir_como"],
  properties: {
    veredicto: { type: "string", enum: ["Publicar", "Ajustar", "No publicar"] },
    puntaje: { type: "integer", description: "0 a 100" },
    nicho_detectado: { type: "string", enum: ["Arquitectos e interioristas", "Empresas con residuo textil", "Regalos corporativos", "Personas que remodelan", "No es claro"] },
    resumen: { type: "string", description: "Dos frases: qué es la pieza y por qué ese veredicto." },
    criterios: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["criterio", "cumple", "comentario"],
        properties: {
          criterio: { type: "string" },
          cumple: { type: "string", enum: ["Sí", "Parcial", "No", "No aplica"] },
          comentario: { type: "string" },
        },
      },
    },
    fortalezas: { type: "array", items: { type: "string" } },
    cambios: { type: "array", items: { type: "string" }, description: "Cambios concretos, el más importante primero." },
    texto_sugerido: { type: "string", description: "Titular y texto corto propuestos por Sol para esta pieza." },
    riesgos: { type: "array", items: { type: "string" } },
    repetir_como: { type: "string", description: "Formato o idea que conviene repetir si la pieza funciona, o vacío." },
  },
};

const INSTRUCCIONES = `
# Tarea de esta conversación: revisión de una pieza
Eres Sol, directora creativa. Te comparten una pieza de contenido (imágenes, láminas de un carrusel, un PDF o fotogramas de un video) para decidir si se publica.
Evalúa la pieza con estos 10 criterios, en este orden y con este texto exacto en el campo "criterio":
${CRITERIOS_SOL.map((c, i) => `${i + 1}. ${c}`).join("\n")}

Cómo decidir:
- "Publicar" (70 a 100 puntos): cumple lo esencial y los cambios son menores.
- "Ajustar" (40 a 69): la idea sirve pero hay que corregir antes de pagar o publicar.
- "No publicar" (0 a 39): le habla al público equivocado, usa cifras sin soporte, tiene alcohol o marcas de terceros, o no se entiende.
- Si un criterio no se puede ver en el material (por ejemplo, el audio de un video), márcalo "No aplica" y dilo en el comentario.
- Conecta tu juicio con el problema de SLOW: la pauta se fue a quien no compra. Una buena pieza le habla a arquitectos e interioristas por el acabado, o a empresas con residuo textil por el servicio con certificado.
- Cuando una cifra de la pieza no está en tus datos, ponla en "riesgos" como cifra por verificar; no la des por cierta.
- Usa las publicaciones de Instagram del contexto para comparar: el material visto de cerca es lo que más se guarda.
- "cambios": máximo 5, concretos (qué texto cambiar, qué foto usar, qué recortar). "fortalezas": máximo 3. Comentarios de una o dos frases.
- Responde solo con el JSON pedido, en español de Colombia. La regla de 350 palabras no aplica aquí.
`.trim();

export async function POST(req: Request) {
  let body: { codigo?: string; canal?: string; nicho?: string; texto?: string; notas?: string; archivos?: unknown; video?: { duracion?: number; ancho?: number; alto?: number } };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Solicitud inválida." }, { status: 400 });
  }
  const acceso = revisarAcceso(body.codigo);
  if (acceso) return responder(acceso);

  const archivos = bloquesDeArchivos(body.archivos);
  if (!archivos.ok) return responder(archivos);
  if (!archivos.data.some((b) => b.type === "image" || b.type === "document")) {
    return Response.json({ error: "Sube al menos una imagen, un PDF o un video." }, { status: 400 });
  }

  const sol = getAgent("taller")!;
  const v = body.video;
  const ficha = [
    `Canal donde saldría: ${String(body.canal ?? "No indicado").slice(0, 80)}.`,
    `Nicho al que debería hablarle: ${String(body.nicho ?? "Que Sol lo detecte").slice(0, 80)}.`,
    v?.duracion ? `Es un video de ${Math.round(v.duracion)} s (${v.ancho}×${v.alto} px). Recibes fotogramas en orden, con su segundo; no tienes el audio.` : "",
    body.texto ? `Texto que acompaña la publicación:\n"""${String(body.texto).slice(0, 2200)}"""` : "No compartieron el texto de la publicación.",
    body.notas ? `Notas de quien sube la pieza: ${String(body.notas).slice(0, 600)}` : "",
    "Revisa la pieza y entrega tu veredicto.",
  ].filter(Boolean).join("\n");

  const r = await juicio({
    system: `${systemPrompt(sol)}\n\n${INSTRUCCIONES}`,
    contenido: [...archivos.data, { type: "text", text: ficha }],
    esquema: ESQUEMA,
  });
  return responder(r);
}
