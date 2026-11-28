import Link from "next/link";
import Rubrica from "@/components/Rubrica";
import { PASOS_META, PASOS_LINKEDIN } from "@/components/Modulos";
import { GASTO_TOTAL, PAGINAS_WEB, VENTAS_LINEAS, WEB_SLOW, WHATSAPP_PROYECTOS, fmtCOP, fmtPct, urlWeb } from "@/lib/data";

export const metadata = { title: "Campañas · Agencia SLOW" };

type Pagina = keyof typeof PAGINAS_WEB;
const NOMBRE_PAGINA: Record<Pagina, string> = {
  revestimientos: "Revestimientos",
  materialidad: "Materialidad",
  aLaMedida: "A la medida",
  proyectos: "Proyectos",
  contacto: "Contacto",
};

// Reparto = supuesto de la agencia sobre la misma inversión mensual de oct–nov.
const PLAN: { n: string; plat: string; p: number; quien: string; obj: string; pieza: string; destino: { pagina: Pagina; campana: string; fuente?: string } }[] = [
  { n: "Prescriptores", plat: "Instagram (Meta)", p: 40, quien: "Arquitectos e interioristas en Medellín y Bogotá", obj: "Clientes potenciales", pieza: "Reel “La textura que nadie ha visto”", destino: { pagina: "materialidad", campana: "ig-arq" } },
  { n: "Empresas con residuo", plat: "LinkedIn", p: 30, quien: "Producción, operaciones y sostenibilidad en marcas de moda", obj: "Formulario nativo de LinkedIn", pieza: "Documento “Tu retazo, tu regalo”", destino: { pagina: "contacto", campana: "li-residuo", fuente: "linkedin" } },
  { n: "Retargeting", plat: "Instagram (Meta)", p: 20, quien: "Vieron 50 % del reel o visitaron la web", obj: "Clientes potenciales", pieza: "Carrusel de antes y después", destino: { pagina: "revestimientos", campana: "ig-retargeting" } },
  { n: "Prueba creativa", plat: "Instagram (Meta)", p: 10, quien: "Mismo público de prescriptores", obj: "Comparar dos ganchos", pieza: "Dos versiones del reel", destino: { pagina: "materialidad", campana: "ig-prueba" } },
];

const YA_SIRVE: { t: string; d: string; pagina: Pagina }[] = [
  { t: "Ficha técnica y guía de modulaciones", d: "En PDF, listas para descargar. Es lo que pide un arquitecto para especificar.", pagina: "revestimientos" },
  { t: "Precios y muestras", d: "11 referencias con precio por m² y botón para pedir muestra.", pagina: "revestimientos" },
  { t: "Proyectos reales", d: "12 proyectos con el nombre del cliente o del arquitecto: la prueba de que el material ya se usa.", pagina: "proyectos" },
  { t: "Cómo se trabaja a la medida", d: "Brief, especificación, validación, producción y trazabilidad.", pagina: "aLaMedida" },
  { t: "Certificado y trazabilidad", d: "Las preguntas frecuentes ya explican el certificado de residuos transformados.", pagina: "contacto" },
];

const GUIAS: [string, string[]][] = [
  ["Paso a paso en Meta", PASOS_META],
  ["Paso a paso en LinkedIn", PASOS_LINKEDIN],
];

export default function Campanas() {
  const servicio = VENTAS_LINEAS[0];
  const textoWa = encodeURIComponent("Hola, vengo de la web · Residuo textil de mi empresa");
  return (
    <div className="pg">
      <header className="pg-head">
        <p className="pg-eyebrow">Campañas · Marta y Andrés</p>
        <h1 className="pg-h1">El plan de pauta, <em>por aprobar.</em></h1>
        <p className="pg-intro">Misma inversión de octubre–noviembre ({fmtCOP(GASTO_TOTAL)} al mes), puesta donde están los clientes que compran.</p>
      </header>

      <div className="cp-plan-wrap">
        <div className="cp-plan">
          {PLAN.map((c) => {
            const url = urlWeb(c.destino.pagina, c.destino.campana, "paid_social", c.destino.fuente);
            return (
              <article key={c.n} className="cp-card">
                <div className="cp-card-top">
                  <span className="of-eyebrow">{c.plat}</span>
                  <span className="cp-por-aprobar"><i />Por aprobar</span>
                </div>
                <h2>{c.n}</h2>
                <div className="cp-monto">
                  <strong>{c.p} %</strong>
                  <span>{fmtCOP((GASTO_TOTAL * c.p) / 100)} al mes</span>
                </div>
                <dl>
                  <div><dt>A quién</dt><dd>{c.quien}</dd></div>
                  <div><dt>Objetivo</dt><dd>{c.obj}</dd></div>
                  <div><dt>Pieza</dt><dd>{c.pieza}</dd></div>
                  <div>
                    <dt>Destino</dt>
                    <dd>
                      <a href={url} target="_blank" rel="noreferrer" className="cp-link" title={url}>Web · {NOMBRE_PAGINA[c.destino.pagina]} ↗</a>
                      <span className="cp-utm">utm_campaign={c.destino.campana}</span>
                    </dd>
                  </div>
                </dl>
              </article>
            );
          })}
        </div>
        <p className="cp-nota">Reparto = supuesto de la agencia. Apagar antes: “IG · Crecimiento” y las 3 campañas sin entrega. <Link href="/equipo/auditora" className="cp-link">Ver por qué</Link></p>
      </div>

      <section className="cp-web">
        <div className="cp-sec-head">
          <p className="pg-eyebrow">La web, centro de conocimiento</p>
          <h2 className="cp-h2">Sin landing aparte: cada anuncio lleva a <em>slowreciclaje.com.</em></h2>
          <p className="cp-intro">Cada enlace lleva su código UTM para saber qué campaña trajo la visita. Revisamos la web el 27-nov-2026: esto ya sirve y esto le falta.</p>
        </div>
        <div className="cp-web-grid">
          <div className="cp-col">
            <h3 className="cp-h3">Ya sirve</h3>
            <ul className="cp-lista ok">
              {YA_SIRVE.map((s) => (
                <li key={s.t}>
                  <strong>{s.t}</strong>
                  <span>{s.d} <a href={`${WEB_SLOW}${PAGINAS_WEB[s.pagina]}`} target="_blank" rel="noreferrer" className="cp-link">Ver ↗</a></span>
                </li>
              ))}
            </ul>
          </div>
          <div className="cp-col">
            <h3 className="cp-h3">Le falta</h3>
            <ol className="cp-lista falta">
              <li>
                <strong>Una página para empresas con residuo textil</strong>
                <span>El servicio de aprovechamiento es el {fmtPct(servicio.pct)} de las ventas, pero en la web solo aparece como una opción del formulario. Es el destino natural de LinkedIn. El texto está listo abajo.</span>
              </li>
              <li>
                <strong>Píxel de Meta y etiqueta de LinkedIn</strong>
                <span>No aparecen en el código de las páginas (Google Analytics sí). Sin ellos no hay retargeting a quien visitó la web. Confirmar en Shopify.</span>
              </li>
              <li>
                <strong>“¿Cómo nos conociste?” en el formulario</strong>
                <span>Una pregunta corta para saber qué campaña trajo cada solicitud, aunque la persona no llegue por un enlace con UTM.</span>
              </li>
              <li>
                <strong>Cifras de impacto que coincidan</strong>
                <span>La web dice “+15 conferencias” y la presentación de SLOW “+15 empresas”; “Empresas vinculadas” aparece sin número. No van en anuncios hasta confirmarlas.</span>
              </li>
            </ol>
          </div>
        </div>

        <details className="cp-borrador">
          <summary>Texto para la página de empresas <span>+</span></summary>
          <div className="cp-borrador-cuerpo">
            <p className="cp-borrador-nota">Borrador de la agencia para que SLOW lo suba en Shopify (por ejemplo en /pages/empresas). Antes de publicarlo, SLOW confirma: ciudades donde recoge, cada cuánto, tamaño del contenedor, si hay una cantidad mínima y si el regalo puede hacerse con el residuo de la misma empresa.</p>
            <div className="cp-pagina">
              <span className="of-eyebrow">Para empresas</span>
              <h4>Tu retazo, tu regalo.</h4>
              <p className="cp-bajada">Recibimos el residuo textil de tu empresa, lo transformamos en material y puede volver a ti convertido en objetos para tu marca. Con certificado y trazabilidad.</p>
              <ol>
                <li><strong>Te prestamos el contenedor.</strong> Queda en comodato en tu planta o bodega para separar retazos y prendas que ya no usas.</li>
                <li><strong>Lo recogemos y lo transformamos.</strong> Las fibras se integran a nuestro material de concreto y fibras textiles, en Medellín.</li>
                <li><strong>Recibes tu certificado.</strong> Con la cantidad de residuo transformado y la trazabilidad del proceso, para tus reportes de sostenibilidad.</li>
              </ol>
              <p><strong>Y si quieres, vuelve como regalo.</strong> Floreros, bandejas y objetos corporativos hechos con las fibras de tu marca. SLOW ya hizo objetos corporativos para Centric Software + Inexmoda y NonStop.</p>
              <p className="cp-cta">Botón: “Cuéntanos cuántos kg generas al mes” → WhatsApp con el mensaje “Hola, vengo de la web · Residuo textil de mi empresa”, o el formulario de contacto con la opción “Gestión + transformación de residuos textiles”.</p>
            </div>
            <a href={`https://wa.me/${WHATSAPP_PROYECTOS}?text=${textoWa}`} target="_blank" rel="noreferrer" className="cp-link">Probar el enlace de WhatsApp ↗</a>
          </div>
        </details>
      </section>

      <section className="cp-rubrica">
        <div className="cp-sec-head">
          <h2 className="cp-h2">Antes de pagar: rúbrica de segmentación</h2>
          <p className="cp-intro">Marca lo que cumple la campaña. Por debajo de 85 puntos, no sale.</p>
        </div>
        <Rubrica />
      </section>

      <div className="cp-pasos">
        {GUIAS.map(([t, pasos]) => (
          <details key={t}>
            <summary>{t}<span>+</span></summary>
            <ol>
              {pasos.map((p, i) => (
                <li key={p}><span>{String(i + 1).padStart(2, "0")}</span><span>{p}</span></li>
              ))}
            </ol>
          </details>
        ))}
      </div>
    </div>
  );
}
