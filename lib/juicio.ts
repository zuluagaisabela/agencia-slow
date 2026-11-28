import Anthropic from "@anthropic-ai/sdk";

// Base compartida de las herramientas (Sol revisa piezas, Marta audita pauta):
// recibe archivos del navegador, los manda a Claude y devuelve un veredicto en JSON con el esquema pedido.

export type Archivo = { tipo: "imagen" | "pdf"; media_type: string; data: string; etiqueta?: string };

const IMAGENES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);
const MAX_IMAGENES = 10;
const MAX_PDF = 2;
const MAX_BASE64 = 4_000_000; // Vercel acepta unos 4,5 MB por solicitud

export type Resultado<T> = { ok: true; data: T } | { ok: false; error: string; status: number };

export function revisarAcceso(codigo: unknown): Resultado<null> | null {
  if (!process.env.ANTHROPIC_API_KEY) {
    return { ok: false, status: 503, error: "La agencia está en modo informe: falta la clave de Claude (ANTHROPIC_API_KEY) en Vercel." };
  }
  const esperado = process.env.AGENCIA_CODIGO;
  if (esperado && codigo !== esperado) return { ok: false, status: 401, error: "Código de acceso incorrecto." };
  return null;
}

// Convierte los archivos validados en bloques de contenido para Claude.
export function bloquesDeArchivos(archivos: unknown): Resultado<Anthropic.Beta.BetaContentBlockParam[]> {
  if (!Array.isArray(archivos)) return { ok: true, data: [] };
  let total = 0;
  let imagenes = 0;
  let pdfs = 0;
  const bloques: Anthropic.Beta.BetaContentBlockParam[] = [];
  for (const a of archivos as Archivo[]) {
    if (!a || typeof a.data !== "string" || typeof a.media_type !== "string") continue;
    total += a.data.length;
    if (total > MAX_BASE64) return { ok: false, status: 413, error: "Los archivos pesan demasiado. Sube menos archivos o un PDF más liviano (máximo unos 3 MB en total)." };
    if (a.etiqueta) bloques.push({ type: "text", text: String(a.etiqueta).slice(0, 200) });
    if (a.tipo === "pdf" && a.media_type === "application/pdf") {
      if (++pdfs > MAX_PDF) continue;
      bloques.push({ type: "document", source: { type: "base64", media_type: "application/pdf", data: a.data } });
    } else if (a.tipo === "imagen" && IMAGENES.has(a.media_type)) {
      if (++imagenes > MAX_IMAGENES) continue;
      bloques.push({
        type: "image",
        source: { type: "base64", media_type: a.media_type as "image/jpeg" | "image/png" | "image/webp" | "image/gif", data: a.data },
      });
    }
  }
  return { ok: true, data: bloques };
}

// Vale para todas las herramientas: las cifras de impacto de la presentación de SLOW no están verificadas.
export const REGLA_CIFRAS = `# Regla de cifras (obligatoria)
Nunca propongas poner en una pieza, un anuncio, un texto sugerido o una lámina cifras de impacto sin verificar (kg de textil por m², toneladas recuperadas, empleos verdes, "+15 empresas" o "+15 conferencias"). Si son relevantes, menciónalas solo en "riesgos" como dato por confirmar con SLOW.
Cada dato debe citar la fuente de donde sale realmente (por ejemplo, la ficha técnica y no la web si viene de la ficha) y no amplíes lo que dice (si la ficha dice "áreas húmedas", no agregues espacios que no nombra).`;

export async function juicio<T>(opts: {
  system: string;
  contenido: Anthropic.Beta.BetaContentBlockParam[];
  esquema: Record<string, unknown>;
}): Promise<Resultado<T>> {
  const client = new Anthropic();
  try {
    const r = await client.beta.messages.create({
      model: "claude-opus-5-5",
      max_tokens: 16000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "medium", format: { type: "json_schema", schema: opts.esquema } },
      system: [{ type: "text", text: `${opts.system}\n\n${REGLA_CIFRAS}`, cache_control: { type: "ephemeral" } }],
      messages: [{ role: "user", content: opts.contenido }],
    });
    if (r.stop_reason === "refusal") return { ok: false, status: 422, error: "La agencia no pudo revisar este material. Prueba con otro archivo." };
    if (r.stop_reason === "max_tokens") return { ok: false, status: 500, error: "La respuesta quedó incompleta. Intenta de nuevo con menos archivos." };
    const texto = r.content.map((b) => (b.type === "text" ? b.text : "")).join("");
    return { ok: true, data: JSON.parse(texto) as T };
  } catch (err) {
    if (err instanceof Anthropic.RateLimitError) return { ok: false, status: 429, error: "Hay muchas solicitudes ahora mismo. Espera unos segundos e intenta de nuevo." };
    if (err instanceof Anthropic.AuthenticationError) return { ok: false, status: 500, error: "La clave de Claude configurada en Vercel no es válida." };
    if (err instanceof Anthropic.BadRequestError) return { ok: false, status: 400, error: "El archivo no se pudo leer. Prueba con JPG, PNG, PDF o MP4." };
    if (err instanceof Anthropic.APIError) return { ok: false, status: 502, error: `El servicio respondió con un error (${err.status ?? "sin código"}).` };
    if (err instanceof SyntaxError) return { ok: false, status: 500, error: "La respuesta llegó en un formato inesperado. Intenta de nuevo." };
    return { ok: false, status: 500, error: "No se pudo conectar con la agencia. Intenta de nuevo en un momento." };
  }
}

export const responder = <T,>(r: Resultado<T>) =>
  r.ok ? Response.json(r.data) : Response.json({ error: r.error }, { status: r.status });
