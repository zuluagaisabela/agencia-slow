import Link from "next/link";
import { CAMPANAS, GASTO_TOTAL, PAUTA_DESGLOSE, POSTS, PROSPECTOS_TOTAL, VENTAS_LINEAS, fmtCOP, fmtPct } from "@/lib/data";

export const metadata = { title: "El caso · Agencia SLOW" };

// La historia completa en 5 pasos: problema → causa → solución → herramientas → medición.
// Todas las cifras salen de lib/data.ts (archivos entregados por SLOW).
export default function Caso() {
  const wa = CAMPANAS.find((c) => c.nombre.startsWith("WhatsApp"))!;
  const pctWa = (wa.gasto / GASTO_TOTAL) * 100;
  const revest = VENTAS_LINEAS.find((v) => v.linea === "Revestimientos")!;
  const servicio = VENTAS_LINEAS[0];
  const material = POSTS.filter((p) => p.pilar === "Material y piezas");
  const guardados = POSTS.reduce((s, p) => s + p.guardados, 0);
  const guardadosMaterial = material.reduce((s, p) => s + p.guardados, 0);

  return (
    <div className="pg">
      <header className="pg-head">
        <p className="pg-eyebrow">El caso · SLOW</p>
        <h1 className="pg-h1">SLOW no necesita más alcance. Necesita <em>hablarle a quien compra.</em></h1>
        <p className="pg-intro">La historia completa en cinco pasos: qué pasa, por qué pasa, qué proponemos, con qué herramientas y cómo sabremos que funciona.</p>
      </header>

      <section className="cs-paso">
        <span className="cs-n">01 · El problema</span>
        <h2 className="cs-h2">La pauta se fue a la línea que <em>menos vende.</em></h2>
        <div className="cs-cifras">
          <div><strong>{Math.round(pctWa)} %</strong><span>de la pauta fue a WhatsApp de revestimientos ({fmtCOP(wa.gasto)} de {fmtCOP(GASTO_TOTAL)})</span></div>
          <div><strong>{fmtPct(revest.pct)}</strong><span>de las ventas son revestimientos</span></div>
          <div className="hot"><strong>{fmtPct(servicio.pct)}</strong><span>de las ventas vienen del servicio de aprovechamiento textil para empresas</span></div>
        </div>
        <p className="cs-fuente">Fuente: exportación de Meta Ads (14 oct – 12 nov 2026) y base de ventas 2025–2026 de SLOW.</p>
      </section>

      <section className="cs-paso">
        <span className="cs-n">02 · La causa</span>
        <h2 className="cs-h2">No es un problema de visibilidad. Es de <em>pertinencia.</em></h2>
        <ul className="cs-lista">
          <li><strong>{PAUTA_DESGLOSE.feedFacebook} % de las vistas fueron en el feed de Facebook</strong> y solo {PAUTA_DESGLOSE.instagram} % en Instagram, donde están arquitectos e interioristas.</li>
          <li><strong>{PAUTA_DESGLOSE.mayores55} % del público tenía 55 años o más:</strong> no es quien especifica un revestimiento.</li>
          <li><strong>Un solo WhatsApp para todos:</strong> no se sabe cuántas de las {wa.resultados} conversaciones eran compradores y cuántas querían entregar ropa.</li>
          <li><strong>Lo que sí funciona no se pauta:</strong> {guardadosMaterial} de los {guardados} guardados del mes vinieron de {material.length} publicaciones que muestran el material de cerca.</li>
          <li><strong>{PROSPECTOS_TOTAL} empresas en la base comercial</strong> y solo una figura como contactada.</li>
        </ul>
        <p className="cs-fuente">Fuente: captura “Pauta 2.1”, exportación de Instagram y pipeline comercial de SLOW.</p>
      </section>

      <section className="cs-paso">
        <span className="cs-n">03 · La solución</span>
        <h2 className="cs-h2">Dos nichos que pagan, cada uno <em>en su canal.</em></h2>
        <div className="cs-nichos">
          <article>
            <span className="of-eyebrow">Instagram · Meta</span>
            <h3>Arquitectos e interioristas</h3>
            <p>Les vendemos el acabado, no el reciclaje: textura de cerca, proyectos reales, ficha técnica y muestra. Destino: la página de Materialidad con UTM.</p>
          </article>
          <article>
            <span className="of-eyebrow">LinkedIn</span>
            <h3>Empresas con residuo textil</h3>
            <p>“Tu retazo, tu regalo”: transformamos su residuo, entregamos certificado y puede volver como regalo corporativo. Es la línea que más vende.</p>
          </article>
          <article>
            <span className="of-eyebrow">WhatsApp</span>
            <h3>Un menú que separa públicos</h3>
            <p>Quien compra y quien quiere entregar ropa llegan por puertas distintas, con 5 etiquetas para medir cada semana.</p>
          </article>
        </div>
        <p className="cs-fuente">Reparto propuesto de la misma inversión ({fmtCOP(GASTO_TOTAL)} al mes): 40 % prescriptores, 30 % LinkedIn, 20 % retargeting, 10 % prueba. Es un supuesto de la agencia. <Link href="/campanas" className="cp-link">Ver el plan</Link></p>
      </section>

      <section className="cs-paso">
        <span className="cs-n">04 · Las herramientas</span>
        <h2 className="cs-h2">Una agencia que <em>trabaja todos los días</em> sobre este problema.</h2>
        <div className="cs-tools">
          <Link href="/herramientas/revisar">
            <span className="of-eyebrow">Sol · Directora creativa</span>
            <strong>Revisa tu pieza antes de publicarla</strong>
            <small>Sube una imagen, un PDF o un video y te dice si le habla al nicho correcto.</small>
          </Link>
          <Link href="/herramientas/auditar">
            <span className="of-eyebrow">Marta · Auditora de pauta</span>
            <strong>Audita tu campaña de Meta</strong>
            <small>¿Le llega a arquitectos e interioristas? Te dice qué cambiar antes de pagar.</small>
          </Link>
          <Link href="/reportes">
            <span className="of-eyebrow">Tomás · Analista de Instagram</span>
            <strong>Mide cada publicación</strong>
            <small>Éxito para repetir, normal o para mejorar, con el porqué.</small>
          </Link>
          <Link href="/herramientas/estudio">
            <span className="of-eyebrow">Sol · Estudio</span>
            <strong>Arma piezas y el calendario</strong>
            <small>Carruseles 4:5 con las plantillas de SLOW, listos para descargar.</small>
          </Link>
          <Link href="/campanas">
            <span className="of-eyebrow">Andrés · Planner de medios</span>
            <strong>Reparte la inversión</strong>
            <small>Plan por nicho, rúbrica de segmentación y paso a paso en Meta y LinkedIn.</small>
          </Link>
          <Link href="/equipo/brujula">
            <span className="of-eyebrow">Lina · Estratega de nicho</span>
            <strong>Escribe a las empresas con residuo</strong>
            <small>Primer mensaje de LinkedIn para las marcas de moda de la base.</small>
          </Link>
        </div>
      </section>

      <section className="cs-paso">
        <span className="cs-n">05 · Cómo sabremos que funciona</span>
        <h2 className="cs-h2">Una métrica manda: <em>el costo por cliente con proyecto.</em></h2>
        <div className="cs-tabla-wrap">
          <table className="cs-tabla">
            <thead>
              <tr><th>Qué medimos</th><th>Hoy</th><th>Cómo se mide</th></tr>
            </thead>
            <tbody>
              <tr><td>Costo por Lead A (cliente con proyecto, cantidad y fecha)</td><td>No se mide. Solo hay {fmtCOP(wa.costoResultado)} por conversación, sin saber quién compra.</td><td>Inversión ÷ chats con etiqueta Lead A</td></tr>
              <tr><td>Chats de compradores frente a chats de residuos</td><td>Todo llega mezclado al mismo WhatsApp.</td><td>Etiquetas del menú de bienvenida, cada lunes</td></tr>
              <tr><td>Guardados de las piezas del material</td><td>{guardadosMaterial} de {guardados} guardados en {material.length} publicaciones</td><td>Tomás, por publicación</td></tr>
              <tr><td>Visitas a la web por nicho</td><td>Sin UTM: no se sabe de qué anuncio vienen.</td><td>UTM en cada enlace de pauta</td></tr>
              <tr><td>Empresas con residuo contactadas</td><td>1 de {PROSPECTOS_TOTAL}</td><td>Respuestas y formularios de LinkedIn</td></tr>
            </tbody>
          </table>
        </div>
        <p className="cs-fuente">La meta de cada métrica se fija con la línea base de las primeras dos semanas: no prometemos cifras que todavía no se han medido.</p>
      </section>
    </div>
  );
}
