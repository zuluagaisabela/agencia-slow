import { unstable_cache } from "next/cache";

// Lectura en vivo de Instagram y Meta Ads de SLOW (solo lectura; adaptado de Isa Studio).
// META_TOKEN: token de un usuario del sistema del Business Manager de SLOW con instagram_basic,
// instagram_manage_insights, pages_show_list, pages_read_engagement y ads_read.
// META_CUENTA_ADS: número de la cuenta publicitaria. IG_USUARIO (opcional): @ de la cuenta si el token ve varias.
// Nunca se publica, pausa ni cambia nada desde aquí.

const VERSION = "v25.0";
const DIA = 86_400_000;

async function pedir<T>(ruta: string, parametros: Record<string, string> = {}): Promise<{ data?: T[]; paging?: { next?: string } } & Record<string, unknown>> {
  const url = ruta.startsWith("https://") ? new URL(ruta) : new URL(`https://graph.facebook.com/${VERSION}/${ruta}`);
  for (const [k, v] of Object.entries(parametros)) url.searchParams.set(k, v);
  const r = await fetch(url, { headers: { Authorization: `Bearer ${process.env.META_TOKEN}` }, cache: "no-store" });
  const datos = await r.json().catch(() => ({}));
  if (!r.ok) {
    const codigo = datos?.error?.code;
    throw new Error(
      codigo === 190
        ? "El token de Meta no es válido o venció. Genera uno nuevo y actualiza META_TOKEN en Vercel."
        : codigo === 10 || codigo === 200 || codigo === 100
          ? "El token no tiene permiso para leer esta cuenta. Revisa los permisos y que el usuario del sistema tenga asignados la página, Instagram y la cuenta publicitaria."
          : "Meta respondió con un error.",
    );
  }
  return datos;
}

const hoy = () => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Bogota" }).format(new Date());
const menos = (iso: string, n: number) => new Date(Date.parse(`${iso}T12:00:00Z`) - n * DIA).toISOString().slice(0, 10);
const segundos = (iso: string, mas = 0) => Math.floor(new Date(`${iso}T00:00:00-05:00`).getTime() / 1000) + mas * 86_400;

// ------------------------------------------------------------------ Instagram

export type PostVivo = {
  id: string;
  texto: string;
  tipo: string;
  fecha: string;
  enlace: string;
  miniatura: string | null;
  likes: number;
  comentarios: number;
  alcance: number | null;
  guardados: number | null;
  compartidos: number | null;
  vistas: number | null;
};

export type InstagramVivo = {
  usuario: string;
  seguidores: number;
  desde: string;
  hasta: string;
  alcance: number;
  vistas: number;
  interacciones: number;
  clicsEnlace: number;
  posts: PostVivo[];
};

async function leerInstagram(dias: number): Promise<InstagramVivo> {
  type Pagina = { instagram_business_account?: { id: string; username: string; followers_count?: number } };
  const paginas = await pedir<Pagina>("me/accounts", { fields: "instagram_business_account{id,username,followers_count}", limit: "100" });
  const cuentas = (paginas.data ?? []).map((p) => p.instagram_business_account).filter((c): c is NonNullable<Pagina["instagram_business_account"]> => Boolean(c));
  const buscado = (process.env.IG_USUARIO ?? "").replace(/^@/, "").toLowerCase();
  const cuenta = buscado ? cuentas.find((c) => c.username.toLowerCase() === buscado) : cuentas[0];
  if (!cuenta) throw new Error("El token no ve ninguna cuenta de Instagram. Asigna la página de Facebook y el Instagram de SLOW al usuario del sistema.");

  const hasta = hoy();
  const desde = menos(hasta, dias - 1);
  type Valor = { name: string; total_value?: { value?: number } };
  const [tot, medios] = await Promise.all([
    pedir<Valor>(`${cuenta.id}/insights`, {
      metric: "reach,views,total_interactions,profile_links_taps",
      period: "day",
      metric_type: "total_value",
      since: String(segundos(desde)),
      until: String(segundos(hasta, 1)),
    }),
    pedir<{ id: string; caption?: string; media_type: string; media_product_type?: string; timestamp: string; permalink: string; thumbnail_url?: string; media_url?: string; like_count?: number; comments_count?: number }>(
      `${cuenta.id}/media`,
      { fields: "id,caption,media_type,media_product_type,timestamp,permalink,thumbnail_url,media_url,like_count,comments_count", limit: "12" },
    ),
  ]);
  const suma = Object.fromEntries((tot.data ?? []).map((v) => [v.name, v.total_value?.value ?? 0])) as Record<string, number>;

  const posts = await Promise.all(
    (medios.data ?? []).map(async (m): Promise<PostVivo> => {
      const e = await pedir<{ name: string; values?: { value: number }[] }>(`${m.id}/insights`, { metric: "reach,views,saved,shares" })
        .then((r) => Object.fromEntries((r.data ?? []).map((x) => [x.name, x.values?.[0]?.value ?? 0])) as Record<string, number>)
        .catch(() => null);
      return {
        id: m.id,
        texto: (m.caption ?? "").replace(/\s+/g, " ").trim(),
        tipo: m.media_product_type === "REELS" ? "Reel" : m.media_type === "CAROUSEL_ALBUM" ? "Carrusel" : m.media_type === "VIDEO" ? "Video" : "Foto",
        fecha: m.timestamp.slice(0, 10),
        enlace: m.permalink,
        miniatura: m.thumbnail_url ?? (m.media_type === "VIDEO" ? null : (m.media_url ?? null)),
        likes: m.like_count ?? 0,
        comentarios: m.comments_count ?? 0,
        alcance: e?.reach ?? null,
        guardados: e?.saved ?? null,
        compartidos: e?.shares ?? null,
        vistas: e?.views ?? null,
      };
    }),
  );

  return {
    usuario: cuenta.username,
    seguidores: cuenta.followers_count ?? 0,
    desde,
    hasta,
    alcance: suma.reach ?? 0,
    vistas: suma.views ?? 0,
    interacciones: suma.total_interactions ?? 0,
    clicsEnlace: suma.profile_links_taps ?? 0,
    posts,
  };
}

export const instagramVivo = unstable_cache(leerInstagram, ["slow-instagram"], { revalidate: 900 });

// ------------------------------------------------------------------ Meta Ads

export type CampanaViva = {
  nombre: string;
  estado: string;
  gasto: number;
  impresiones: number;
  alcance: number;
  clics: number;
  conversaciones: number;
  clientes: number;
  visitas: number;
};

export type PautaViva = { desde: string; hasta: string; moneda: string; campanas: CampanaViva[] };

const ESTADOS: Record<string, string> = { ACTIVE: "Activa", PAUSED: "Pausada", CAMPAIGN_PAUSED: "Pausada", ARCHIVED: "Archivada", WITH_ISSUES: "Con problemas" };
const accion = (lista: { action_type: string; value: string }[] | undefined, tipos: string[]) => {
  for (const t of tipos) {
    const a = lista?.find((x) => x.action_type === t);
    if (a) return Number(a.value) || 0;
  }
  return 0;
};

async function leerPauta(dias: number): Promise<PautaViva> {
  const cuenta = `act_${(process.env.META_CUENTA_ADS ?? "").replace(/\D/g, "")}`;
  const hasta = hoy();
  const desde = menos(hasta, dias - 1);
  type Fila = { campaign_id?: string; campaign_name?: string; spend?: string; impressions?: string; reach?: string; inline_link_clicks?: string; actions?: { action_type: string; value: string }[] };
  const [filas, info, datosCuenta] = await Promise.all([
    pedir<Fila>(`${cuenta}/insights`, {
      level: "campaign",
      fields: "campaign_id,campaign_name,spend,impressions,reach,inline_link_clicks,actions",
      time_range: JSON.stringify({ since: desde, until: hasta }),
      limit: "200",
    }),
    pedir<{ id: string; effective_status: string }>(`${cuenta}/campaigns`, { fields: "effective_status", limit: "200" }),
    pedir<never>(cuenta, { fields: "currency" }),
  ]);
  const estado = new Map((info.data ?? []).map((c) => [c.id, c.effective_status]));
  return {
    desde,
    hasta,
    moneda: String((datosCuenta as { currency?: string }).currency ?? "COP"),
    campanas: (filas.data ?? [])
      .map((f) => ({
        nombre: f.campaign_name ?? "Sin nombre",
        estado: ESTADOS[estado.get(f.campaign_id ?? "") ?? ""] ?? "—",
        gasto: Number(f.spend) || 0,
        impresiones: Number(f.impressions) || 0,
        alcance: Number(f.reach) || 0,
        clics: Number(f.inline_link_clicks) || 0,
        conversaciones: accion(f.actions, ["onsite_conversion.messaging_conversation_started_7d"]),
        clientes: accion(f.actions, ["lead", "onsite_conversion.lead_grouped", "offsite_conversion.fb_pixel_lead"]),
        visitas: accion(f.actions, ["landing_page_view"]),
      }))
      .sort((a, b) => b.gasto - a.gasto),
  };
}

export const pautaViva = unstable_cache(leerPauta, ["slow-pauta"], { revalidate: 900 });
