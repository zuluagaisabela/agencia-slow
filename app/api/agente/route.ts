import Anthropic from "@anthropic-ai/sdk";
import { getAgent, systemPrompt } from "@/lib/agents";
import { REGLA_CIFRAS, bloquesDeArchivos } from "@/lib/juicio";

export const runtime = "nodejs";
export const maxDuration = 120;

type Turno = { role: "user" | "assistant"; content: string };

const MAX_TURNOS = 12;
const MAX_CARACTERES = 2000;

export async function GET() {
  return Response.json({
    enVivo: Boolean(process.env.ANTHROPIC_API_KEY),
    pideCodigo: Boolean(process.env.AGENCIA_CODIGO),
  });
}

export async function POST(req: Request) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return Response.json(
      { error: "La agencia está en modo informe: falta la clave de Claude (ANTHROPIC_API_KEY) en Vercel." },
      { status: 503 },
    );
  }

  let body: { agente?: string; mensajes?: Turno[]; codigo?: string; adjuntos?: unknown };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Solicitud inválida." }, { status: 400 });
  }

  const codigo = process.env.AGENCIA_CODIGO;
  if (codigo && body.codigo !== codigo) {
    return Response.json({ error: "Código de acceso incorrecto." }, { status: 401 });
  }

  const agent = getAgent(body.agente ?? "");
  if (!agent) return Response.json({ error: "Agente no encontrado." }, { status: 404 });

  const mensajes = (body.mensajes ?? [])
    .filter((m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim())
    .slice(-MAX_TURNOS)
    .map((m) => ({ role: m.role, content: m.content.slice(0, MAX_CARACTERES * 4) }));

  const ultimo = mensajes.at(-1);
  if (!ultimo || ultimo.role !== "user" || ultimo.content.length > MAX_CARACTERES) {
    return Response.json({ error: "Escribe una pregunta de máximo 2.000 caracteres." }, { status: 400 });
  }
  if (mensajes[0].role !== "user") mensajes.shift();

  // Archivos adjuntos (fotos o PDF) van solo con el último mensaje.
  const adjuntos = bloquesDeArchivos(body.adjuntos);
  if (!adjuntos.ok) return Response.json({ error: adjuntos.error }, { status: adjuntos.status });
  const conversacion: Anthropic.Beta.BetaMessageParam[] = mensajes.map((m, i) =>
    i === mensajes.length - 1 && adjuntos.data.length ? { role: "user", content: [...adjuntos.data, { type: "text", text: m.content }] } : m,
  );

  const client = new Anthropic();
  const encoder = new TextEncoder();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        const s = client.beta.messages.stream({
          model: "claude-opus-5-5",
          max_tokens: 8000,
          betas: ["server-side-fallback-2026-07-01"],
          fallbacks: "default",
          output_config: { effort: "low" },
          system: [{ type: "text", text: `${systemPrompt(agent)}

${REGLA_CIFRAS}
Si te adjuntan fotos o documentos, míralos y responde sobre lo que ves; si algo no se alcanza a ver, dilo.`, cache_control: { type: "ephemeral" } }],
          messages: conversacion,
        });
        for await (const event of s) {
          if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
            controller.enqueue(encoder.encode(event.delta.text));
          }
        }
        const final = await s.finalMessage();
        if (final.stop_reason === "refusal") {
          controller.enqueue(encoder.encode("\n\n_El agente no pudo responder a esta solicitud. Prueba con otra pregunta._"));
        } else if (final.stop_reason === "max_tokens") {
          controller.enqueue(encoder.encode("\n\n_(Respuesta recortada por longitud. Pide que continúe.)_"));
        }
      } catch (err) {
        let msg = "No se pudo conectar con el agente. Intenta de nuevo en un momento.";
        if (err instanceof Anthropic.RateLimitError) msg = "Hay muchas solicitudes ahora mismo. Espera unos segundos e intenta de nuevo.";
        else if (err instanceof Anthropic.AuthenticationError) msg = "La clave de Claude configurada en Vercel no es válida.";
        else if (err instanceof Anthropic.APIError) msg = `El servicio respondió con un error (${err.status ?? "sin código"}).`;
        controller.enqueue(encoder.encode(`\n\n_${msg}_`));
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
  });
}
