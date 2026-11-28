import type Anthropic from "@anthropic-ai/sdk";
import { FOTOS, PLANTILLAS } from "@/lib/estudio";

// Lo que comparten las rutas de piezas de Sol (carrusel y cambio de una lámina): esquema, reglas y fotos propias.

export const esquemaLamina = (fotos: string[]) => ({
  type: "object",
  additionalProperties: false,
  required: ["plantilla", "foto", "etiqueta", "titular", "acento", "dato", "fuente", "llamado"],
  properties: {
    plantilla: { type: "string", enum: PLANTILLAS.map((p) => p.id) },
    foto: { type: "string", enum: fotos },
    etiqueta: { type: "string", description: "Dos o tres palabras, p. ej. 'Materialidad' o 'Para empresas'." },
    titular: { type: "string", description: "Máximo 6 palabras." },
    acento: { type: "string", description: "Remate del titular, máximo 5 palabras." },
    dato: { type: "string", description: "Dato real de SLOW en menos de 60 caracteres, o vacío." },
    fuente: { type: "string", description: "De dónde sale el dato, o vacío si no hay dato." },
    llamado: { type: "string", description: "Llamado a la acción corto, o vacío." },
  },
});

export const REGLAS_PIEZAS = `
Reglas de las láminas:
- Línea "dato + gancho visual". Un solo mensaje por lámina. Nada de logos de terceros.
- Datos reales que puedes usar (con su fuente exacta): 2 acabados, tela expuesta y tela pulida (web de SLOW · Revestimientos); 11 referencias de revestimiento desde COP 155.000 por m² (web de SLOW · Revestimientos); ficha técnica descargable (web de SLOW · Revestimientos); acabado pulido apto para áreas húmedas (ficha técnica de SLOW); certificado con el residuo transformado y pasaporte digital del material (web de SLOW · Preguntas frecuentes); envíos a nivel nacional (web de SLOW). Si no hay dato, deja "dato" y "fuente" vacíos.
- Última lámina de un carrusel: llamado a la acción con el destino correcto. Arquitectos e interioristas: la página de Materialidad o pedir muestra. Empresas con residuo: WhatsApp o el formulario de contacto.
- Para compradores (arquitectos, interioristas, remodelación) no uses "reciclaje" como gancho: vende el acabado y el diseño. Para empresas con residuo textil, el servicio con certificado sí es el mensaje.
- Fotos de la biblioteca de SLOW: ${FOTOS.map((f) => `${f.id} = ${f.t}`).join("; ")}.
- Plantillas: ${PLANTILLAS.map((p) => `${p.id} = ${p.t}`).join("; ")}. Las plantillas con foto necesitan una foto; las de fondo usan "ninguna".
- Responde solo con el JSON pedido, en español de Colombia.
`.trim();

export type FotoPropia = { id: string; data: string; nombre?: string };

// Valida las fotos propias (máx. 8, JPEG en base64 pequeño) y las vuelve bloques de imagen con su id.
export function bloquesFotosPropias(entrada: unknown): { ids: string[]; bloques: Anthropic.Beta.BetaContentBlockParam[] } {
  const ids: string[] = [];
  const bloques: Anthropic.Beta.BetaContentBlockParam[] = [];
  if (!Array.isArray(entrada)) return { ids, bloques };
  let total = 0;
  for (const f of entrada.slice(0, 8) as FotoPropia[]) {
    if (!f || typeof f.data !== "string" || !/^mia\d{1,2}$/.test(String(f.id))) continue;
    total += f.data.length;
    if (total > 2_500_000) break;
    ids.push(f.id);
    bloques.push({ type: "text", text: `Foto propia con id "${f.id}"${f.nombre ? ` (${String(f.nombre).slice(0, 80)})` : ""}:` });
    bloques.push({ type: "image", source: { type: "base64", media_type: "image/jpeg", data: f.data } });
  }
  return { ids, bloques };
}
