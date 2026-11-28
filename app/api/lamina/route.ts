import { getAgent, systemPrompt } from "@/lib/agents";
import { FOTOS } from "@/lib/estudio";
import { juicio, responder, revisarAcceso } from "@/lib/juicio";
import { REGLAS_PIEZAS, esquemaLamina } from "@/lib/sol-piezas";

export const runtime = "nodejs";
export const maxDuration = 120;

// Sol cambia una sola lámina según lo que le pidan con sus palabras ("más corto", "para empresas", "usa la foto del muro").
const ESQUEMA = {
  type: "object",
  additionalProperties: false,
  required: ["lamina", "explicacion"],
  properties: {
    lamina: esquemaLamina(["actual", ...FOTOS.map((f) => f.id), "ninguna"]),
    explicacion: { type: "string", description: "Una frase: qué cambiaste y por qué." },
  },
};

const INSTRUCCIONES = `
# Tarea de esta conversación: cambiar una lámina
Eres Sol, directora creativa. Te muestran una lámina ya armada (imagen y textos) y un pedido de cambio.
- Haz solo lo que piden y deja igual lo demás. Si piden algo que rompe una regla (cifra sin soporte, alcohol, marcas, "reciclaje" como gancho para compradores), hazlo de la forma correcta y dilo en "explicacion".
- En "foto" usa "actual" para conservar la foto que ya tiene la lámina, un id de la biblioteca para cambiarla o "ninguna".
${REGLAS_PIEZAS}
`.trim();

const txt = (v: unknown, n: number) => String(v ?? "").slice(0, n);

export async function POST(req: Request) {
  let body: { codigo?: string; instruccion?: string; lamina?: Record<string, unknown>; imagen?: string; nicho?: string; canal?: string; posicion?: string };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Solicitud inválida." }, { status: 400 });
  }
  const acceso = revisarAcceso(body.codigo);
  if (acceso) return responder(acceso);
  const instruccion = txt(body.instruccion, 500).trim();
  if (!instruccion) return Response.json({ error: "Escríbele a Sol qué quieres cambiar." }, { status: 400 });
  const l = body.lamina ?? {};
  const imagen = typeof body.imagen === "string" && body.imagen.length < 1_500_000 ? body.imagen : "";

  const ficha = [
    `Lámina ${txt(body.posicion, 10) || "única"} · Nicho: ${txt(body.nicho, 80) || "Arquitectos e interioristas"} · Canal: ${txt(body.canal, 80) || "Instagram"}`,
    `Plantilla: ${txt(l.plantilla, 20)} · Foto actual: ${l.foto === "propia" ? "foto propia subida por la persona" : txt(l.foto, 20)}`,
    `Etiqueta: ${txt(l.etiqueta, 60)}`,
    `Titular: ${txt(l.titular, 120)}`,
    `Remate: ${txt(l.acento, 120)}`,
    `Dato: ${txt(l.dato, 120)} · Fuente: ${txt(l.fuente, 120)}`,
    `Llamado: ${txt(l.llamado, 120)}`,
    "",
    `Pedido de cambio: """${instruccion}"""`,
  ].join("\n");

  const sol = getAgent("taller")!;
  const r = await juicio({
    system: `${systemPrompt(sol)}\n\n${INSTRUCCIONES}`,
    contenido: [
      ...(imagen ? [{ type: "text" as const, text: "Así se ve la lámina hoy:" }, { type: "image" as const, source: { type: "base64" as const, media_type: "image/jpeg" as const, data: imagen } }] : []),
      { type: "text", text: ficha },
    ],
    esquema: ESQUEMA,
  });
  return responder(r);
}
