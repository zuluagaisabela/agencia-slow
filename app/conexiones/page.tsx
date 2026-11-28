import { conexiones } from "@/lib/conexiones";
import { instagramVivo, pautaViva } from "@/lib/meta";

export const dynamic = "force-dynamic";
export const metadata = { title: "Conexiones · Agencia SLOW" };

type Estado = { t: string; tipo: "ok" | "pendiente" | "error" | "manual" };

async function probar<T>(activo: boolean, f: () => Promise<T>, ok: (r: T) => string): Promise<Estado> {
  if (!activo) return { t: "Sin conectar", tipo: "pendiente" };
  try {
    return { t: ok(await f()), tipo: "ok" };
  } catch (e) {
    return { t: e instanceof Error ? e.message : "Error al conectar", tipo: "error" };
  }
}

const PASOS_META = [
  "En business.facebook.com de SLOW: Configuración → Usuarios → Usuarios del sistema → Agregar (rol Empleado).",
  "Asígnale la página de Facebook y la cuenta de Instagram de SLOW (ver estadísticas) y la cuenta publicitaria (Ver rendimiento).",
  "Generar token → elige la app de SLOW y marca: instagram_basic, instagram_manage_insights, pages_show_list, pages_read_engagement y ads_read.",
  "En vercel.com → proyecto → Settings → Environment Variables: META_TOKEN = el token, META_CUENTA_ADS = el número de la cuenta publicitaria.",
  "Vuelve a publicar el proyecto. Esta página debe decir “Conectado”.",
];

export default async function Conexiones() {
  const c = conexiones();
  const [ig, ads] = await Promise.all([
    probar(c.instagram, () => instagramVivo(7), (r) => `Conectado · @${r.usuario}`),
    probar(c.metaAds, () => pautaViva(7), (r) => `Conectado · ${r.campanas.length} campañas con datos esta semana`),
  ]);

  const items: { n: string; quien: string; para: string; estado: Estado; pasos?: string[]; nota?: string; alerta?: string }[] = [
    { n: "Instagram", quien: "Tomás", para: "Alcance, guardados y publicaciones en vivo.", estado: ig, pasos: PASOS_META, nota: "Solo lectura: la agencia nunca publica, comenta ni borra." },
    { n: "Meta Ads", quien: "Marta", para: "Gasto, conversaciones y costo por resultado de cada campaña.", estado: ads, pasos: PASOS_META, nota: "Solo lectura: la agencia nunca cambia presupuestos ni pausa anuncios." },
    {
      n: "Agentes en vivo (Claude)",
      quien: "Todo el equipo",
      para: "Que los 5 agentes respondan y creen piezas nuevas.",
      estado: c.ia ? { t: "Conectado", tipo: "ok" } : { t: "Sin conectar", tipo: "pendiente" },
      pasos: ["Crea una clave en console.anthropic.com → API Keys → Create Key.", "En Vercel → el proyecto → Settings → Environment Variables: ANTHROPIC_API_KEY (marca Production).", "Opcional: AGENCIA_CODIGO, un código que el chat pide para que extraños no gasten la clave.", "Vuelve a publicar."],
      alerta: c.ia && !c.codigo ? "El chat no pide código: cualquiera con el enlace puede usarlo y gastar la clave. Agrega AGENCIA_CODIGO en Vercel y vuelve a publicar." : undefined,
    },
    {
      n: "LinkedIn",
      quien: "Andrés",
      para: "Métricas de la página de empresa y de las campañas.",
      estado: { t: "Por exportación", tipo: "manual" },
      nota: "LinkedIn exige aprobar una aplicación para leer métricas por API, y eso tarda. Mientras tanto: Página de SLOW → Analytics → Exportar, y se carga aquí.",
    },
    {
      n: "WhatsApp Business",
      quien: "Marta y Lina",
      para: "Saber cuántos chats son compradores (Lead A) y cuántos de residuos.",
      estado: { t: "Manual", tipo: "manual" },
      nota: "Con las 5 etiquetas (Lead A, Lead B, Remodelación, Residuos, Anuncio) se cuentan cada lunes. Falta que SLOW defina el número de la línea de residuos.",
    },
    {
      n: "Shopify",
      quien: "Lina",
      para: "Ventas de la tienda en vivo (objetos y revestimientos).",
      estado: { t: "Próximamente", tipo: "manual" },
      nota: "La web de SLOW está en Shopify. Se conecta con un token de solo lectura de pedidos.",
    },
  ];

  return (
    <div className="pg">
      <header className="pg-head">
        <p className="pg-eyebrow">Conexiones</p>
        <h1 className="pg-h1">Conecta las redes <em>de SLOW.</em></h1>
        <p className="pg-intro">Las llaves se guardan privadas en Vercel, nunca en el código. Todo es de solo lectura.</p>
      </header>
      <div className="cx-grid">
        {items.map((i) => (
          <article key={i.n} className="cx-card">
            <div className="cx-top">
              <h2>{i.n}</h2>
              <span className={`cx-estado ${i.estado.tipo}`}><i />{i.estado.tipo === "error" ? "Error" : i.estado.tipo === "ok" ? "Conectado" : i.estado.t}</span>
            </div>
            <p className="cx-para">{i.para}</p>
            <p className="cx-quien">Lo usa: {i.quien}</p>
            {i.estado.tipo === "ok" && i.estado.t !== "Conectado" && <p className="cx-detalle">{i.estado.t}</p>}
            {i.estado.tipo === "error" && <p className="cx-error">{i.estado.t}</p>}
            {i.alerta && <p className="cx-alerta">{i.alerta}</p>}
            {i.nota && <p className="cx-nota">{i.nota}</p>}
            {i.pasos && i.estado.tipo !== "ok" && (
              <details className="cx-pasos">
                <summary>Cómo conectarlo<span>+</span></summary>
                <ol>
                  {i.pasos.map((p, n) => (
                    <li key={p}><span>{String(n + 1).padStart(2, "0")}</span><span>{p}</span></li>
                  ))}
                </ol>
              </details>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
