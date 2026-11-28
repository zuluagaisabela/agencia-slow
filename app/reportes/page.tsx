import Link from "next/link";
import GraficoBarras, { type Barra } from "@/components/GraficoBarras";
import { formatos, semaforo, type Lectura } from "@/lib/semaforo";
import { conexiones } from "@/lib/conexiones";
import { instagramVivo, pautaViva, type InstagramVivo, type PautaViva } from "@/lib/meta";
import {
  ALCANCE_PROMEDIO,
  CAMPANAS,
  CAMPANAS_SIN_ENTREGA,
  GASTO_TOTAL,
  POSTS,
  VENTAS_B2B_PCT,
  VENTAS_CIUDADES,
  VENTAS_LINEAS,
  VENTAS_TOTAL,
  fmtCOP,
  fmtN,
  fmtPct,
} from "@/lib/data";

export const dynamic = "force-dynamic";
export const metadata = { title: "Reportes · Agencia SLOW" };

type Vista = "instagram" | "pauta" | "ventas";
const VISTAS: [Vista, string][] = [
  ["instagram", "Instagram"],
  ["pauta", "Pauta en Meta"],
  ["ventas", "Ventas"],
];

export default async function Reportes({ searchParams }: { searchParams: Promise<{ vista?: string; dias?: string }> }) {
  const sp = await searchParams;
  const vista: Vista = (["instagram", "pauta", "ventas"] as const).find((v) => v === sp.vista) ?? "instagram";
  const dias = sp.dias === "7" ? 7 : 30;
  const c = conexiones();

  let ig: InstagramVivo | null = null;
  let pauta: PautaViva | null = null;
  let error: string | null = null;
  try {
    if (vista === "instagram" && c.instagram) ig = await instagramVivo(dias);
    if (vista === "pauta" && c.metaAds) pauta = await pautaViva(dias);
  } catch (e) {
    error = e instanceof Error ? e.message : "No se pudo leer Meta.";
  }
  const enVivo = Boolean(ig || pauta);
  const q = (v: Vista, d = dias) => `/reportes?vista=${v}${d === 7 ? "&dias=7" : ""}`;

  const aviso =
    vista === "instagram" && !ig
      ? { t: "Estás viendo el archivo que entregó SLOW.", d: "Conecta Instagram para ver cada publicación en vivo, con su miniatura." }
      : vista === "pauta" && !pauta
        ? { t: "Estás viendo la exportación de Meta Ads.", d: "Conecta Meta Ads para que Marta audite la pauta cada semana." }
        : null;

  return (
    <div className="pg">
      <header className="pg-head">
        <p className="pg-eyebrow">Reportes</p>
        <h1 className="pg-h1">Cómo va SLOW, <em>en números.</em></h1>
      </header>

      <div className="rp-controles">
        <nav className="rp-tabs" aria-label="Tipo de reporte">
          {VISTAS.map(([v, t]) => (
            <Link key={v} href={q(v)} className={vista === v ? "on" : ""} aria-current={vista === v ? "page" : undefined}>{t}</Link>
          ))}
        </nav>
        {enVivo && (
          <nav className="rp-tabs" aria-label="Periodo">
            {[7, 30].map((d) => (
              <Link key={d} href={q(vista, d)} className={dias === d ? "on" : ""} aria-current={dias === d ? "page" : undefined}>{d} días</Link>
            ))}
          </nav>
        )}
        <span className={`rp-fuente ${enVivo ? "vivo" : ""}`}>
          <i /> {enVivo ? "En vivo desde Meta" : vista === "ventas" ? "De archivo · base de ventas 2025–2026" : "De archivo · 14 oct – 12 nov 2026"}
        </span>
      </div>

      {error && <p className="rp-error">No se pudo leer Meta: {error} Mientras tanto ves el archivo de SLOW.</p>}
      {aviso && (
        <div className="rp-aviso">
          <div>
            <strong>{aviso.t}</strong>
            <span>{aviso.d}</span>
          </div>
          <Link href="/conexiones" className="rp-conectar">Conectar</Link>
        </div>
      )}

      {vista === "instagram" && (ig ? <InstagramEnVivo ig={ig} /> : <InstagramArchivo />)}
      {vista === "pauta" && (pauta ? <PautaEnVivo p={pauta} /> : <PautaArchivo />)}
      {vista === "ventas" && <Ventas />}
    </div>
  );
}

// ------------------------------------------------------------------ piezas comunes

const mediana = (xs: number[]) => {
  const o = [...xs].sort((a, b) => a - b);
  return o.length ? o[Math.floor(o.length / 2)] : 0;
};
const techo = (n: number, paso: number) => Math.max(Math.ceil(n / paso) * paso, paso);
const veces = (n: number) => n.toLocaleString("es-CO", { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + "x";
const diaMes = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;

function Kpis({ items }: { items: [string, string, string?][] }) {
  return (
    <div className="rp-kpis">
      {items.map(([t, v, n]) => (
        <div key={t} className="rp-kpi">
          <span className="rp-kpi-t">{t}</span>
          <span className="rp-kpi-v">
            {/^COP\s/.test(v) ? (<><small>COP</small> {v.replace(/^COP\s/, "")}</>) : v}
          </span>
          {n && <span className="rp-kpi-n">{n}</span>}
        </div>
      ))}
    </div>
  );
}

type Tarjeta = { clave: string; tipo: string; tema: string; linea: string; alcance: number | null; guardados: number | null; meGusta: number; mult: number | null; miniatura?: string | null; enlace?: string; lectura?: Lectura };

const claseEstado = (e: string) => (e.startsWith("Éxito") ? "ok" : e === "Mejorar" ? "bad" : "na");

function Publicaciones({ items, med }: { items: Tarjeta[]; med: number }) {
  return (
    <section className="rp-seccion">
      <div className="rp-sec-head">
        <h2 className="rp-h2 grande">El semáforo de Tomás</h2>
        <span className="rp-nota">Éxito: alcance de 1,5x lo normal de la cuenta (mediana {fmtN(med)}) o el doble de guardados del promedio. Mejorar: menos de 0,75x y ningún guardado.</span>
      </div>
      <div className="rp-posts">
        {items.map((p) => {
          const cuerpo = (
            <>
              {p.miniatura && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.miniatura} alt="" className="rp-mini" loading="lazy" />
              )}
              <div className="rp-post-top">
                <span className="of-eyebrow">{p.tipo}</span>
                {p.mult !== null && <span className={`rp-mult ${p.mult >= 1.5 ? "alto" : ""}`}>{veces(p.mult)}</span>}
              </div>
              {p.lectura && <span className={`hr-chip ${claseEstado(p.lectura.estado)}`}>{p.lectura.estado}</span>}
              <p className="rp-post-tema">{p.tema}</p>
              <p className="rp-post-linea">{p.linea}</p>
              <div className="rp-post-stats">
                <span>{p.alcance !== null ? fmtN(p.alcance) : "—"} alcance</span>
                <span>{p.guardados ?? "—"} guardados</span>
                <span>{fmtN(p.meGusta)} me gusta</span>
              </div>
              {p.lectura && (
                <div className="rp-lectura">
                  <p>{p.lectura.porque}</p>
                  <p><strong>Qué hacer:</strong> {p.lectura.accion}</p>
                </div>
              )}
            </>
          );
          return p.enlace ? (
            <a key={p.clave} href={p.enlace} target="_blank" rel="noreferrer" className="rp-post">{cuerpo}</a>
          ) : (
            <article key={p.clave} className="rp-post">{cuerpo}</article>
          );
        })}
      </div>
    </section>
  );
}

type Fila = { nombre: string; nota: string; gasto: string; resultado: string; costo: string; ctr: string; destacar?: boolean };

function TablaCampanas({ filas, pie }: { filas: Fila[]; pie?: string }) {
  return (
    <section className="rp-seccion">
      <h2 className="rp-h2 grande">Campañas</h2>
      <div className="rp-tabla-wrap">
        <table className="rp-tabla">
          <thead>
            <tr><th>Campaña</th><th>Gasto</th><th>Resultado</th><th>Costo c/u</th><th>CTR</th></tr>
          </thead>
          <tbody>
            {filas.map((f) => (
              <tr key={f.nombre} className={f.destacar ? "hot" : undefined}>
                <td><strong>{f.nombre}</strong><span>{f.nota}</span></td>
                <td>{f.gasto}</td>
                <td>{f.resultado}</td>
                <td>{f.costo}</td>
                <td>{f.ctr}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {pie && <p className="rp-pie">{pie}</p>}
    </section>
  );
}

// ------------------------------------------------------------------ Instagram

function InstagramArchivo() {
  const med = mediana(POSTS.map((p) => p.alcance));
  const mejor = POSTS.reduce((a, b) => (b.alcance > a.alcance ? b : a));
  const guardados = POSTS.reduce((s, p) => s + p.guardados, 0);
  const material = POSTS.filter((p) => p.pilar === "Material y piezas");
  const guardadosMaterial = material.reduce((s, p) => s + p.guardados, 0);
  const seguidores = POSTS.reduce((s, p) => s + p.seguimientos, 0);
  const max = techo(mejor.alcance, 250);
  const orden = [...POSTS].sort((a, b) => b.fecha.localeCompare(a.fecha));
  const lecturas = semaforo(orden);

  const barras: Barra[] = POSTS.map((p) => ({
    clave: p.fecha,
    eje: diaMes(p.fecha),
    etiqueta: p.tema,
    detalle: `${diaMes(p.fecha)} · ${fmtN(p.alcance)} alcance · ${p.guardados} guardados · ${veces(p.alcance / med)}`,
    alto: (p.alcance / max) * 100,
    destacar: p.alcance / med >= 1.5,
  }));

  return (
    <>
      <Kpis
        items={[
          ["Publicaciones", String(POSTS.length), "en 30 días"],
          ["Alcance promedio", fmtN(ALCANCE_PROMEDIO), `personas por publicación · la mejor llegó a ${fmtN(mejor.alcance)}`],
          ["Guardados", String(guardados), `${guardadosMaterial} en ${material.length} publicaciones del material`],
          ["Seguidores nuevos", `+${seguidores}`, "desde publicaciones"],
        ]}
      />
      <GraficoBarras
        titulo="Alcance por publicación"
        nota="Terracota: 1,5x la mediana o más"
        barras={barras}
        referencia={{ alto: (ALCANCE_PROMEDIO / max) * 100, texto: `Promedio ${fmtN(ALCANCE_PROMEDIO)}` }}
      />
      <Resumen lecturas={lecturas} />
      <Publicaciones
        med={med}
        items={orden.map((p, i) => ({ clave: p.fecha, tipo: p.tipo, tema: p.tema, linea: `${diaMes(p.fecha)} · ${p.pilar}`, alcance: p.alcance, guardados: p.guardados, meGusta: p.meGusta, mult: p.alcance / med, lectura: lecturas[i] }))}
      />
      <Formatos
        grupos={[
          ["Por tema", formatos(POSTS, (p) => p.pilar)],
          ["Por formato", formatos(POSTS, (p) => p.tipo)],
        ]}
      />
    </>
  );
}

function Resumen({ lecturas }: { lecturas: Lectura[] }) {
  const n = (e: string) => lecturas.filter((l) => l.estado === e).length;
  return (
    <div className="rp-semaforo">
      <div className="ok"><strong>{n("Éxito · repetir")}</strong><span>para repetir</span></div>
      <div className="na"><strong>{n("Normal")}</strong><span>normales</span></div>
      <div className="bad"><strong>{n("Mejorar")}</strong><span>para mejorar</span></div>
      <p>Tomás clasifica cada publicación con reglas fijas, comparándola con la propia cuenta. Lo que sale para repetir es candidato a pauta del nicho.</p>
    </div>
  );
}

type Grupo = { nombre: string; n: number; alcance: number; guardados: number };
function Formatos({ grupos }: { grupos: [string, Grupo[]][] }) {
  return (
    <section className="rp-seccion">
      <div className="rp-sec-head">
        <h2 className="rp-h2 grande">Qué le funciona a SLOW</h2>
        <span className="rp-nota">Promedios de la propia cuenta. Los guardados pesan más que el alcance: son la señal de un profesional que quiere volver a la pieza.</span>
      </div>
      <div className="rp-formatos">
        {grupos.map(([t, filas]) => (
          <div key={t} className="rp-tabla-wrap">
            <table className="rp-tabla rp-tabla-corta">
              <thead><tr><th>{t}</th><th>Publicaciones</th><th>Alcance prom.</th><th>Guardados prom.</th></tr></thead>
              <tbody>
                {filas.map((f, i) => (
                  <tr key={f.nombre} className={i === 0 ? "hot" : undefined}>
                    <td><strong>{f.nombre}</strong></td>
                    <td>{f.n}</td>
                    <td>{fmtN(f.alcance)}</td>
                    <td>{f.guardados.toLocaleString("es-CO", { maximumFractionDigits: 1 })}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      </div>
      <p className="rp-pie">Formatos que vale la pena probar según referencias externas (orientativas, no son datos de SLOW): carruseles de antes y después, que tienden a guardarse; reels que enganchan en los primeros 3 segundos y se entienden sin sonido. Fuentes: Sprout Social, Metricool y ContentStudio.</p>
    </section>
  );
}

function InstagramEnVivo({ ig }: { ig: InstagramVivo }) {
  const conAlcance = ig.posts.filter((p) => p.alcance);
  const med = mediana(conAlcance.map((p) => p.alcance ?? 0));
  const promedio = conAlcance.length ? conAlcance.reduce((s, p) => s + (p.alcance ?? 0), 0) / conAlcance.length : 0;
  const max = techo(Math.max(0, ...conAlcance.map((p) => p.alcance ?? 0)), 250);
  const texto = (t: string) => (t.length > 70 ? t.slice(0, 70) + "…" : t || "Sin texto");
  const lecturas = semaforo(ig.posts.map((p) => ({ alcance: p.alcance, guardados: p.guardados, tipo: p.tipo })));

  const barras: Barra[] = [...conAlcance].reverse().map((p) => ({
    clave: p.id,
    eje: diaMes(p.fecha),
    etiqueta: texto(p.texto),
    detalle: `${diaMes(p.fecha)} · ${fmtN(p.alcance ?? 0)} alcance · ${p.guardados ?? "—"} guardados${med ? ` · ${veces((p.alcance ?? 0) / med)}` : ""}`,
    alto: ((p.alcance ?? 0) / max) * 100,
    destacar: med > 0 && (p.alcance ?? 0) / med >= 1.5,
  }));

  return (
    <>
      <p className="rp-nota">@{ig.usuario} · {fmtN(ig.seguidores)} seguidores · del {ig.desde} al {ig.hasta}</p>
      <Kpis
        items={[
          ["Alcance", fmtN(ig.alcance), "cuentas distintas"],
          ["Vistas", fmtN(ig.vistas)],
          ["Interacciones", fmtN(ig.interacciones), "me gusta, comentarios, guardados y compartidos"],
          ["Clics en el enlace", fmtN(ig.clicsEnlace), "del perfil"],
        ]}
      />
      {barras.length > 0 && (
        <GraficoBarras
          titulo="Alcance por publicación"
          nota="Terracota: 1,5x la mediana o más"
          barras={barras}
          referencia={promedio ? { alto: (promedio / max) * 100, texto: `Promedio ${fmtN(promedio)}` } : undefined}
        />
      )}
      <Resumen lecturas={lecturas} />
      <Publicaciones
        med={med}
        items={ig.posts.map((p, i) => ({
          clave: p.id,
          tipo: p.tipo,
          tema: texto(p.texto),
          linea: p.fecha,
          alcance: p.alcance,
          guardados: p.guardados,
          meGusta: p.likes,
          mult: med && p.alcance ? p.alcance / med : null,
          miniatura: p.miniatura,
          enlace: p.enlace,
          lectura: lecturas[i],
        }))}
      />
      <Formatos grupos={[["Por formato", formatos(ig.posts.map((p) => ({ tipo: p.tipo, alcance: p.alcance ?? 0, guardados: p.guardados ?? 0 })), (p) => p.tipo)]]} />
    </>
  );
}

// ------------------------------------------------------------------ Pauta

const corto = (nombre: string) => nombre.split(" · ")[0];

function PautaArchivo() {
  const clics = CAMPANAS.reduce((s, c) => s + c.clics, 0);
  const imp = CAMPANAS.reduce((s, c) => s + c.impresiones, 0);
  const wa = CAMPANAS.find((c) => c.nombre.startsWith("WhatsApp"))!;
  const web = CAMPANAS.find((c) => c.objetivo === "Tráfico a la web")!;
  const max = techo(Math.max(...CAMPANAS.map((c) => c.gasto)), 100000);
  const pctWa = Math.round((wa.gasto / GASTO_TOTAL) * 100);

  const barras: Barra[] = CAMPANAS.map((c) => ({
    clave: c.nombre,
    eje: corto(c.nombre),
    etiqueta: c.nombre,
    detalle: `${fmtCOP(c.gasto)} · ${fmtPct((c.gasto / GASTO_TOTAL) * 100)} del gasto · ${fmtN(c.resultados)} ${c.resultado}`,
    alto: (c.gasto / max) * 100,
    destacar: c === wa,
  }));

  return (
    <>
      <Kpis
        items={[
          ["Gasto", fmtCOP(GASTO_TOTAL), "30 días"],
          ["Conversaciones", fmtN(wa.resultados), `WhatsApp, a ${fmtCOP(wa.costoResultado)} c/u`],
          ["Visitas a la web", fmtN(web.resultados), `a ${fmtCOP(web.costoResultado)} c/u`],
          ["CTR general", fmtPct((clics / imp) * 100, 2), "clics en el enlace ÷ impresiones"],
        ]}
      />
      <GraficoBarras titulo="Gasto por campaña" nota={`El ${pctWa} % fue a WhatsApp de revestimientos`} barras={barras} />
      <TablaCampanas
        filas={CAMPANAS.map((c) => ({
          nombre: c.nombre,
          nota: "Inactiva",
          gasto: fmtCOP(c.gasto),
          resultado: `${fmtN(c.resultados)} ${c.resultado}`,
          costo: fmtCOP(c.costoResultado),
          ctr: fmtPct(c.ctr, 2),
          destacar: c === wa,
        }))}
        pie={`Además hay ${CAMPANAS_SIN_ENTREGA.length} campañas creadas que nunca gastaron. Fuente: exportación de Meta Ads de SLOW, 14 oct – 12 nov 2026.`}
      />
    </>
  );
}

function PautaEnVivo({ p }: { p: PautaViva }) {
  const t = p.campanas.reduce(
    (s, c) => ({ gasto: s.gasto + c.gasto, imp: s.imp + c.impresiones, clics: s.clics + c.clics, conv: s.conv + c.conversaciones, lead: s.lead + c.clientes }),
    { gasto: 0, imp: 0, clics: 0, conv: 0, lead: 0 },
  );
  const dinero = (n: number) => new Intl.NumberFormat("es-CO", { style: "currency", currency: p.moneda, maximumFractionDigits: 0 }).format(n);
  const conGasto = p.campanas.filter((c) => c.gasto > 0);
  const mayor = Math.max(0, ...conGasto.map((c) => c.gasto));
  const max = techo(mayor, 100000);

  const barras: Barra[] = conGasto.map((c) => ({
    clave: c.nombre,
    eje: corto(c.nombre),
    etiqueta: c.nombre,
    detalle: `${dinero(c.gasto)}${t.gasto ? ` · ${fmtPct((c.gasto / t.gasto) * 100)} del gasto` : ""}`,
    alto: (c.gasto / max) * 100,
    destacar: c.gasto === mayor,
  }));

  return (
    <>
      <p className="rp-nota">Del {p.desde} al {p.hasta}</p>
      <Kpis
        items={[
          ["Gasto", dinero(t.gasto), `${p.campanas.length} campañas`],
          ["Conversaciones", fmtN(t.conv), t.conv ? `a ${dinero(t.gasto / t.conv)} c/u` : undefined],
          ["Clientes potenciales", fmtN(t.lead), t.lead ? `a ${dinero(t.gasto / t.lead)} c/u` : undefined],
          ["CTR", t.imp ? fmtPct((t.clics / t.imp) * 100, 2) : "—", "clics en el enlace ÷ impresiones"],
        ]}
      />
      {barras.length > 0 && <GraficoBarras titulo="Gasto por campaña" nota="Terracota: la que más gastó" barras={barras} />}
      <TablaCampanas
        filas={p.campanas.map((c) => {
          const r = c.clientes || c.conversaciones || c.visitas;
          const etiqueta = c.clientes ? "clientes" : c.conversaciones ? "conversaciones" : "visitas";
          return {
            nombre: c.nombre,
            nota: c.estado,
            gasto: dinero(c.gasto),
            resultado: r ? `${fmtN(r)} ${etiqueta}` : "—",
            costo: r ? dinero(c.gasto / r) : "—",
            ctr: c.impresiones ? fmtPct((c.clics / c.impresiones) * 100, 2) : "—",
            destacar: c.gasto === mayor && mayor > 0,
          };
        })}
      />
    </>
  );
}

// ------------------------------------------------------------------ Ventas

const LINEA_CORTA: Record<string, string> = {
  "Servicio de aprovechamiento textil (empresas) + comodato de contenedor": "Aprovechamiento",
  "Objetos decorativos": "Objetos",
  "Venta de segunda mano": "Segunda mano",
};

function Ventas() {
  const max = techo(Math.max(...VENTAS_LINEAS.map((v) => v.pct)), 5);
  const maxCiudad = Math.max(...VENTAS_CIUDADES.map((v) => v.pct));
  const revest = VENTAS_LINEAS.find((v) => v.linea === "Revestimientos")!;

  const barras: Barra[] = VENTAS_LINEAS.map((v, i) => ({
    clave: v.linea,
    eje: LINEA_CORTA[v.linea] ?? v.linea,
    etiqueta: v.linea.replace(" + comodato de contenedor", ""),
    detalle: `${fmtPct(v.pct)} de las ventas · ${fmtCOP(v.valor)}`,
    alto: Math.max((v.pct / max) * 100, 0.8),
    destacar: i === 0,
  }));

  return (
    <>
      <Kpis
        items={[
          ["Ventas", `COP ${(VENTAS_TOTAL / 1e6).toLocaleString("es-CO", { maximumFractionDigits: 1 })} M`, "2025–2026 · 333 registros"],
          ["B2B", fmtPct(VENTAS_B2B_PCT), "de las ventas son a empresas"],
          [VENTAS_CIUDADES[0].ciudad, fmtPct(VENTAS_CIUDADES[0].pct), "la ciudad que más compra"],
          ["Revestimientos", fmtPct(revest.pct), "de las ventas"],
        ]}
      />
      <GraficoBarras titulo="Ventas por línea" nota="El servicio incluye el comodato de contenedor" barras={barras} />
      <section className="rp-grafico">
        <h2 className="rp-h2">Ventas por ciudad</h2>
        <ul className="rp-ciudades">
          {VENTAS_CIUDADES.map((v, i) => (
            <li key={v.ciudad}>
              <span>{v.ciudad}</span>
              <span className="rp-ciudad-pct">{fmtPct(v.pct)}</span>
              <span className="rp-ciudad-barra"><i className={i === 0 ? "hot" : undefined} style={{ width: `${(v.pct / maxCiudad) * 100}%` }} /></span>
            </li>
          ))}
        </ul>
        <p className="rp-pie">Fuente: base de ventas de SLOW 2025–2026, nombres anonimizados. La web está en Shopify y se puede conectar más adelante.</p>
      </section>
    </>
  );
}
