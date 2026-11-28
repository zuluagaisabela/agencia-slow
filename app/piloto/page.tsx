import Link from "next/link";
import Md from "@/components/Md";
import { MARTA_PILOTO, MARTA_REAL, PILOTO } from "@/lib/piloto";

export const metadata = { title: "Piloto simulado · Agencia SLOW" };

const cop = (n: number) => `COP ${Math.round(n).toLocaleString("es-CO")}`;
const num = (n: number) => Math.round(n).toLocaleString("es-CO");

// Piloto SIMULADO: muestra la agencia funcionando con resultados de un modelo, no con datos reales.
export default function Piloto() {
  const e = PILOTO.escenarios.esperado;
  const c = PILOTO.escenarios.conservador.totales;
  const o = PILOTO.escenarios.optimista.totales;
  const b = PILOTO.base;
  const metas = [
    { t: "Clientes con proyecto (Lead A)", meta: `${PILOTO.metas.leadA}`, res: `${e.totales.leadA}`, cumple: PILOTO.cumplimiento.leadA, hoy: `${b.leadA14} (supuesto)` },
    { t: "Costo por cliente con proyecto", meta: `máx. ${cop(PILOTO.metas.costoLeadA)}`, res: cop(e.totales.costoLeadA), cumple: PILOTO.cumplimiento.costoLeadA, hoy: `${cop(b.costoLeadA)} (supuesto)` },
    { t: "Vistas de Meta en Instagram", meta: `${PILOTO.metas.vistasInstagramPct} %`, res: `${e.totales.vistasInstagramPct} %`, cumple: PILOTO.cumplimiento.vistasInstagramPct, hoy: `${b.vistasInstagramPct} %` },
    { t: "Empresas con residuo que responden", meta: `${PILOTO.metas.empresasRespondieron}`, res: `${e.totales.empresasRespondieron}`, cumple: PILOTO.cumplimiento.empresasRespondieron, hoy: "0 contactadas" },
  ];

  return (
    <div className="pg">
      <header className="pg-head">
        <p className="pg-eyebrow">Piloto simulado · 2 semanas</p>
        <h1 className="pg-h1">Con la misma inversión, el cliente con proyecto costaría <em>{PILOTO.mejoraCostoLeadAPct} % menos.</em></h1>
        <p className="pg-intro">Simulamos la pauta de 2 semanas con la configuración de la agencia y le pedimos a Marta que la auditara y concluyera.</p>
      </header>

      <p className="pi-aviso"><strong>Simulación, no datos reales.</strong> Los resultados salen de un modelo con supuestos explícitos (abajo), aplicados sobre la línea base real de SLOW. La prueba real de 2 semanas es la que los confirma o los corrige.</p>

      <section className="cs-paso">
        <span className="cs-n">01 · Antes y después</span>
        <h2 className="cs-h2">La misma campaña, <em>auditada dos veces.</em></h2>
        <div className="pi-vs">
          <div className="pi-antes"><span>Campaña real oct–nov</span><strong>{MARTA_REAL.puntaje}/100</strong><em>“{MARTA_REAL.veredicto}”</em></div>
          <div className="pi-flecha" aria-hidden>→</div>
          <div className="pi-despues"><span>Piloto simulado · prescriptores</span><strong>{MARTA_PILOTO.puntaje}/100</strong><em>“{MARTA_PILOTO.veredicto}”</em></div>
        </div>
        <p className="cs-fuente">Ambos veredictos son de Marta (Claude), con la herramienta Auditar pauta, el {MARTA_PILOTO.fecha}.</p>
      </section>

      <section className="cs-paso">
        <span className="cs-n">02 · Resultados del piloto (escenario esperado)</span>
        <h2 className="cs-h2">Meta, resultado y <em>cumplimiento.</em></h2>
        <div className="cs-tabla-wrap">
          <table className="cs-tabla">
            <thead><tr><th>Indicador</th><th>Hoy</th><th>Meta del piloto</th><th>Resultado simulado</th><th>Cumplimiento</th></tr></thead>
            <tbody>
              {metas.map((m) => (
                <tr key={m.t}><td>{m.t}</td><td>{m.hoy}</td><td>{m.meta}</td><td>{m.res}</td><td><span className={`pi-ok ${m.cumple >= 100 ? "si" : ""}`}>{m.cumple} %</span></td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="pi-esc">
          <div><span>Conservador</span><strong>{c.leadA} clientes</strong><small>{cop(c.costoLeadA)} c/u</small></div>
          <div className="on"><span>Esperado</span><strong>{e.totales.leadA} clientes</strong><small>{cop(e.totales.costoLeadA)} c/u</small></div>
          <div><span>Optimista</span><strong>{o.leadA} clientes</strong><small>{cop(o.costoLeadA)} c/u</small></div>
        </div>
        <p className="cs-fuente">Hoy: línea base real escalada a 14 días con el supuesto de que 1 de cada 10 chats era comprador (hoy no se mide). Incluso el escenario conservador queda por debajo del costo de hoy ({cop(b.costoLeadA)}).</p>
      </section>

      <section className="cs-paso">
        <span className="cs-n">03 · La pauta simulada, campaña por campaña</span>
        <h2 className="cs-h2">{cop(PILOTO.presupuesto)} en 14 días, <em>repartidos por nicho.</em></h2>
        <div className="cs-tabla-wrap">
          <table className="cs-tabla">
            <thead><tr><th>Campaña</th><th>Gasto</th><th>Impresiones</th><th>Clics</th><th>Contactos</th><th>Clientes con proyecto</th><th>Costo por cliente</th></tr></thead>
            <tbody>
              {e.campanas.map((f) => {
                const p = PILOTO.campanas.find((x) => x.id === f.id)!;
                return (
                  <tr key={f.id}><td>{p.nombre}<br /><small className="pi-pct">{p.pct} % del presupuesto</small></td><td>{cop(f.gasto)}</td><td>{num(f.impresiones)}</td><td>{num(f.clics)}</td><td>{f.contactos}</td><td>{f.leadA}</td><td>{f.costoLeadA ? cop(f.costoLeadA) : "—"}</td></tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="cs-paso">
        <span className="cs-n">04 · Parámetros del modelo (supuestos)</span>
        <h2 className="cs-h2">Así se calculó, <em>para que se pueda discutir.</em></h2>
        <div className="cs-tabla-wrap">
          <table className="cs-tabla">
            <thead><tr><th>Campaña</th><th>CPM</th><th>CTR</th><th>Clic → contacto</th><th>Contacto → cliente con proyecto</th><th>Por qué</th></tr></thead>
            <tbody>
              {PILOTO.campanas.map((p) => (
                <tr key={p.id}><td>{p.nombre}</td><td>{cop(p.cpm)}</td><td>{p.ctr} %</td><td>{p.conv} %</td><td>{p.tasaLeadA} %</td><td>{p.porque}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="cs-fuente">Escenarios: conservador = clics y contactos al 60 % de lo esperado; optimista = al 130 %. Referencias reales de SLOW: CPM entre COP 7.132 y 17.228, CTR entre 1,19 % y 7,5 %.</p>
      </section>

      <section className="cs-paso">
        <span className="cs-n">05 · La conclusión de la IA</span>
        <h2 className="cs-h2">Marta revisó el piloto <em>y esto concluyó.</em></h2>
        <div className="pi-marta"><Md text={MARTA_PILOTO.conclusion} /></div>
        <p className="cs-fuente">Respuesta de Marta (Claude) en el chat de la agencia, {MARTA_PILOTO.fecha}, sobre los datos simulados. Puedes repetir la auditoría en <Link href="/herramientas/auditar">Auditar pauta</Link>.</p>
      </section>

    </div>
  );
}
