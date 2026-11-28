import Image from "next/image";
import Bars from "./Bars";
import Rubrica from "./Rubrica";
import {
  CAMPANAS,
  CAMPANAS_SIN_ENTREGA,
  GASTO_TOTAL,
  PAUTA_DESGLOSE,
  POSTS,
  ALCANCE_PROMEDIO,
  PROSPECTOS,
  PROSPECTOS_TOTAL,
  VENTAS_LINEAS,
  VENTAS_CIUDADES,
  REFERENCIAS,
  interaccion,
  fmtCOP,
  fmtN,
  fmtPct,
  urlWeb,
} from "@/lib/data";

/* ------------------------------------------------------------------ 01 AUDITORA */

const VEREDICTOS: Record<string, { v: "Rehacer" | "Mantener y medir" | "Apagar"; por: string[]; accion: string }> = {
  "WhatsApp · Revestimientos": {
    v: "Rehacer",
    por: [
      "Se llevó el 46 % del presupuesto y es la más cara: COP 17.228 por cada mil impresiones, 2,4 veces más que el carrusel.",
      "CTR de 1,19 %: de cada 100 personas que la vieron, ni 2 hicieron clic.",
      "68 conversaciones sin etiquetar: nadie sabe cuántas eran compradores y cuántas querían regalar ropa.",
    ],
    accion: "Rehacerla para prescriptores: solo Instagram, exclusiones de donación y destino la página Materialidad de la web, con UTM (o WhatsApp con código ARQ).",
  },
  "Carrusel · Regalos corporativos": {
    v: "Mantener y medir",
    por: [
      "Es el tráfico más barato: COP 95 por clic y CTR de 7,5 %.",
      "Pero termina en la web general, sin evento de conversión: 2.485 visitas de las que no se sabe si alguna cotizó.",
    ],
    accion: "Llevarla a una página de regalos corporativos con botón de WhatsApp y código REG, y medir cotizaciones, no visitas.",
  },
  "IG · Crecimiento y posicionamiento": {
    v: "Apagar",
    por: [
      "Paga por visitas al perfil (COP 203 cada una): una métrica que no dice si alguien compró.",
      "Ese dinero rinde más en retargeting a quien ya vio el reel de textura.",
    ],
    accion: "Apagarla y pasar el presupuesto al retargeting de la semana 5.",
  },
};

export function ModuloAuditora() {
  return (
    <>
      <section className="mod">
        <h2 className="mod-title">Las 6 campañas, una por una</h2>
        <p className="muted">Gasto total del mes: <strong>{fmtCOP(GASTO_TOTAL)}</strong>. Tres campañas gastaron; tres se crearon y nunca salieron.</p>
        <div className="cards3">
          {CAMPANAS.map((c) => {
            const v = VEREDICTOS[c.nombre];
            return (
              <article key={c.nombre} className="card">
                <div className="card-top">
                  <p className="mono small">{c.objetivo}</p>
                  <span className={`badge badge-${v.v === "Apagar" ? "bad" : v.v === "Rehacer" ? "warn" : "ok"}`}>{v.v}</span>
                </div>
                <h3>{c.nombre}</h3>
                <dl className="kpis">
                  <div><dt>Gasto</dt><dd>{fmtCOP(c.gasto)}</dd></div>
                  <div><dt>Resultado</dt><dd>{fmtN(c.resultados)} {c.resultado}</dd></div>
                  <div><dt>Costo c/u</dt><dd>{fmtCOP(c.costoResultado)}</dd></div>
                  <div><dt>CTR</dt><dd>{fmtPct(c.ctr, 2)}</dd></div>
                  <div><dt>CPM</dt><dd>{fmtCOP(c.cpm)}</dd></div>
                  <div><dt>Frecuencia</dt><dd>{c.frecuencia.toLocaleString("es-CO")}</dd></div>
                </dl>
                <ul className="list">
                  {v.por.map((p) => <li key={p}>{p}</li>)}
                </ul>
                <p className="card-accion"><strong>Qué hacer:</strong> {v.accion}</p>
              </article>
            );
          })}
        </div>
        <div className="aviso">
          <strong>Limpiar:</strong> {CAMPANAS_SIN_ENTREGA.join(" · ")}. Están creadas sin entrega y desordenan la cuenta.
        </div>
      </section>

      <section className="mod">
        <h2 className="mod-title">Por dónde se va la plata</h2>
        <ol className="fugas">
          <li><strong>Público equivocado.</strong> {PAUTA_DESGLOSE.feedFacebook} % de las visualizaciones en el feed de Facebook y {PAUTA_DESGLOSE.mayores55} % del público de 55 años o más. Los arquitectos e interioristas están en Instagram y LinkedIn.</li>
          <li><strong>Mensaje que atrae donantes.</strong> La marca dice “reciclaje textil” y no hay exclusiones: llegan personas que quieren regalar ropa al mismo WhatsApp de ventas.</li>
          <li><strong>Sin medición de clientes reales.</strong> Ninguna campaña mide cotizaciones. Sin etiquetas en WhatsApp no se puede calcular el costo por cliente.</li>
          <li><strong>Objetivos de vanidad.</strong> Visitas al perfil y tráfico general en lugar de clientes potenciales.</li>
        </ol>
      </section>

      <section className="mod">
        <h2 className="mod-title">Cómo debe quedar la cuenta</h2>
        <div className="estructura">
          {[
            ["SLOW_Prescriptores_Clientes_Meta", "Arquitectos e interioristas · solo Instagram · destino web (Materialidad / Proyectos)", "40 %"],
            ["SLOW_Empresas-residuo_Clientes_LinkedIn", "Marcas de moda y confección · formulario nativo", "30 %"],
            ["SLOW_Retargeting_Clientes_Meta", "Vieron 50 % del reel o visitaron la web · carrusel", "20 %"],
            ["SLOW_Prueba-creativa_Meta", "Dos ganchos distintos, mismo público", "10 %"],
          ].map(([n, d, p]) => (
            <div key={n} className="estructura-row">
              <code>{n}</code>
              <span>{d}</span>
              <strong className="mono">{p}</strong>
            </div>
          ))}
        </div>
        <p className="muted small">Porcentajes = supuesto de reparto de la misma inversión mensual de octubre–noviembre. Nombres: SLOW_[nicho]_[objetivo]_[plataforma].</p>
      </section>
    </>
  );
}

/* ------------------------------------------------------------------ 02 LENTE */

export function ModuloLente() {
  const ranking = [...POSTS].sort((a, b) => b.guardados - a.guardados || interaccion(b) - interaccion(a));
  const pilares = Object.entries(
    POSTS.reduce<Record<string, { n: number; alcance: number; guardados: number }>>((acc, p) => {
      acc[p.pilar] ??= { n: 0, alcance: 0, guardados: 0 };
      acc[p.pilar].n++;
      acc[p.pilar].alcance += p.alcance;
      acc[p.pilar].guardados += p.guardados;
      return acc;
    }, {}),
  )
    .map(([pilar, v]) => ({ pilar, n: v.n, alcance: v.alcance / v.n, guardados: v.guardados }))
    .sort((a, b) => b.alcance - a.alcance);
  const totalSeg = POSTS.reduce((s, p) => s + p.seguimientos, 0);

  return (
    <>
      <section className="mod">
        <div className="stats stats-light">
          <div className="stat"><strong>{ALCANCE_PROMEDIO}</strong><span>alcance promedio por publicación (10 publicaciones)</span></div>
          <div className="stat stat-hot"><strong>15</strong><span>de los 25 guardados del mes vinieron de las 2 publicaciones que muestran el material de cerca</span></div>
          <div className="stat"><strong>{totalSeg}</strong><span>seguidores nuevos en un mes por publicaciones</span></div>
        </div>
      </section>

      <section className="mod">
        <h2 className="mod-title">Qué contenido engancha</h2>
        <Bars
          titulo="Alcance promedio por pilar de contenido"
          filas={pilares.map((p) => ({
            etiqueta: `${p.pilar} (${p.n})`,
            valor: p.alcance,
            texto: fmtN(p.alcance),
            destacar: p.pilar === "Material y piezas",
            detalle: `${p.pilar}: ${p.n} publicaciones, ${p.guardados} guardados en total`,
          }))}
          nota="Fuente: exportación de Instagram, 14-oct a 12-nov-2026. Entre paréntesis, número de publicaciones."
        />
        <div className="lectura">
          <p><strong>Lectura de El Lente:</strong> el material visto de cerca (textura y piezas) es lo único que se guarda de forma constante. Los guardados son la señal de un profesional que quiere volver a la pieza. Los casos de proyecto alcanzan poco porque se cuentan con texto largo y sin gancho visual en la primera foto.</p>
        </div>
      </section>

      <section className="mod">
        <h2 className="mod-title">Ranking por guardados e interacción</h2>
        <div className="tabla-wrap">
          <table className="tabla">
            <thead>
              <tr><th>Publicación</th><th>Tipo</th><th>Alcance</th><th>Guardados</th><th>Compartidos</th><th>Interacción</th></tr>
            </thead>
            <tbody>
              {ranking.map((p) => (
                <tr key={p.fecha}>
                  <td><span className="mono small muted">{p.fecha.slice(5).split("-").reverse().join("/")}</span> {p.tema}{p.colaboracion ? ` · ${p.colaboracion}` : ""}</td>
                  <td>{p.tipo}</td>
                  <td className="num">{fmtN(p.alcance)}</td>
                  <td className="num">{p.guardados}</td>
                  <td className="num">{p.compartidos}</td>
                  <td className="num">{fmtPct(interaccion(p))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="muted small">Interacción = (me gusta + comentarios + compartidos + guardados) ÷ alcance. La colaboración con AV Studio se publicó desde la cuenta de ellos.</p>
      </section>

      <section className="mod conectar">
        <div>
          <p className="label">Medición en vivo · te necesita</p>
          <h2 className="mod-title">Conectar la cuenta de Instagram de SLOW</h2>
          <p>Hoy El Lente trabaja con la exportación que entregó SLOW. Para medir en vivo cada publicación nueva se necesita:</p>
          <ol className="list">
            <li>Que @slow_reciclajetextil sea cuenta profesional y esté vinculada a su página de Facebook en Meta Business Suite.</li>
            <li>Que SLOW cree una app en developers.facebook.com con permiso de lectura de estadísticas de Instagram, o dé acceso de analista al equipo.</li>
            <li>Guardar el token de acceso como variable privada en Vercel. Nunca dentro del código ni en el chat.</li>
          </ol>
        </div>
        <div className="conectar-box">
          <p className="mono small">Mientras tanto, cada lunes</p>
          <ul className="list">
            <li>Guardados por cada 100 personas alcanzadas</li>
            <li>Compartidos y envíos por mensaje</li>
            <li>Clics en el enlace de la bio</li>
            <li>Chats nuevos con etiqueta “Anuncio”</li>
          </ul>
        </div>
      </section>
    </>
  );
}

/* ------------------------------------------------------------------ 03 BRÚJULA */

const NICHOS = [
  {
    prioridad: "Prioridad 1",
    nombre: "Empresas que generan residuo textil",
    quien: "Jefe de producción, gerente de operaciones o líder de sostenibilidad de una marca de moda o confección en Medellín, Bello o Bogotá.",
    dolor: "Tiene retazos y prendas de segunda que le cuestan bodega y no sabe cómo demostrar qué hace con ellos.",
    mensaje: "Tu retazo, tu regalo: transformamos tu residuo y lo devolvemos como regalos corporativos o mobiliario, con certificado y pasaporte digital.",
    canal: "LinkedIn (anuncio de documento + formulario) y mensaje directo a las 36 marcas de la base.",
    prueba: "Ya es el 61,6 % de las ventas. Caso público: AV Studio, 280 kg recogidos según su propia publicación.",
  },
  {
    prioridad: "Prioridad 2",
    nombre: "Arquitectos e interioristas",
    quien: "Arquitecta o interiorista de estudio pequeño o mediano, 28 a 45 años, que especifica acabados para residencias, oficinas o locales.",
    dolor: "Necesita un acabado distinto que su cliente no haya visto, pero no especifica nada sin tocar la muestra y ver la ficha técnica.",
    mensaje: "El acabado que tus clientes van a preguntar. Pide tu muestra.",
    canal: "Instagram (reels de textura y carruseles que se guardan) con destino las páginas Materialidad y Proyectos de la web. LinkedIn como apoyo para estudios.",
    prueba: "33 estudios en la base. Las publicaciones del material de cerca concentran 15 de los 25 guardados del mes.",
  },
  {
    prioridad: "Prioridad 3",
    nombre: "Hoteles, restaurantes y retail",
    quien: "Dueño, gerente de expansión o diseñador aliado de un restaurante, hotel boutique o tienda que abre o remodela un local.",
    dolor: "Quiere un espacio con historia propia que se fotografíe bien y que comunique valores sin decirlo con un letrero.",
    mensaje: "Una barra, un mesón o un muro que cuenta la historia de tu marca. Hecho a la medida en Medellín.",
    canal: "Instagram con retargeting a quien vio proyectos, y LinkedIn para gerentes de cadenas.",
    prueba: "18 hoteles y restaurantes en la base. Proyectos publicados: Vyrux, Bar Origen y otros en la web.",
  },
  {
    prioridad: "Apoyo",
    nombre: "Personas que remodelan",
    quien: "Persona de 30 a 55 años en Medellín y el área metropolitana con una obra en baño, cocina o sala.",
    dolor: "Busca algo diferente al enchape de siempre y necesita saber precio por m² rápido.",
    mensaje: "Tu muro, distinto. Revestimientos desde COP 155.000 por m².",
    canal: "Instagram y Facebook en Medellín, con presupuesto pequeño.",
    prueba: "B2C fue el 10,3 % de las ventas.",
  },
];

export function ModuloBrujula() {
  return (
    <>
      <section className="mod">
        <h2 className="mod-title">Cuatro nichos, en orden de prioridad</h2>
        <div className="personas">
          {NICHOS.map((n) => (
            <article key={n.nombre} className="persona">
              <p className="mono small">{n.prioridad}</p>
              <h3>{n.nombre}</h3>
              <dl>
                <dt>Quién es</dt><dd>{n.quien}</dd>
                <dt>Qué le duele</dt><dd>{n.dolor}</dd>
                <dt>Qué le decimos</dt><dd className="persona-msg">“{n.mensaje}”</dd>
                <dt>Dónde</dt><dd>{n.canal}</dd>
                <dt>Por qué creerle</dt><dd>{n.prueba}</dd>
              </dl>
            </article>
          ))}
        </div>
      </section>

      <section className="mod duo">
        <Bars
          titulo={`Base comercial · ${PROSPECTOS_TOTAL} empresas`}
          filas={PROSPECTOS.map((p) => ({
            etiqueta: p.segmento,
            valor: p.n,
            texto: String(p.n),
            destacar: p.segmento.startsWith("Moda") || p.segmento.startsWith("Arquitectura"),
          }))}
          nota="Fuente: pipeline comercial de SLOW, agosto 2026. Solo una empresa figura como contactada."
        />
        <Bars
          titulo="Dónde se vende hoy (participación en ventas)"
          filas={VENTAS_CIUDADES.map((c) => ({ etiqueta: c.ciudad, valor: c.pct, texto: fmtPct(c.pct) }))}
          nota="Fuente: base de ventas 2025–2026. La pauta debe empezar en el Valle de Aburrá y Bogotá."
        />
      </section>

      <section className="mod aviso-grande">
        <h2 className="mod-title">A quién no pagarle anuncios</h2>
        <p>
          Las personas que quieren regalar ropa son valiosas para la causa, pero no compran. Se atienden gratis: opción “Residuos” del menú de WhatsApp,
          historia destacada “Residuos” y los puntos de la Red SLOW que ya aparecen en la web (De Mano en Mano en Medellín, Buenapinta Social Club en Bogotá).
          En la pauta se excluyen los intereses de donación, moda sostenible y ropa de segunda mano.
        </p>
        <p className="muted small">Mezcla de ventas usada para priorizar: {VENTAS_LINEAS.map((v) => `${v.linea.replace(" + comodato de contenedor", "")} ${fmtPct(v.pct)}`).join(" · ")}.</p>
      </section>
    </>
  );
}

/* ------------------------------------------------------------------ 04 PLANNER */

export const MATRIZ = [
  { nicho: "Empresas con residuo textil", plat: "LinkedIn", porque: "Permite segmentar por cargo, sector y lista de empresas. Meta no sabe quién es jefe de producción.", formato: "Anuncio de documento (caso + cómo funciona) con formulario nativo", obj: "Generación de clientes potenciales" },
  { nicho: "Arquitectos e interioristas", plat: "Instagram", porque: "Contenido visual que se guarda; los reels llegan a quien no sigue la cuenta.", formato: "Reel de textura 15 s + carrusel antes y después", obj: "Clientes potenciales → web (Materialidad) o WhatsApp con código ARQ" },
  { nicho: "Hoteles, restaurantes, retail", plat: "Instagram + LinkedIn", porque: "Instagram para el dueño que ve proyectos; LinkedIn para gerentes de expansión.", formato: "Carrusel de proyecto con nombre real del espacio", obj: "Retargeting y clientes potenciales" },
  { nicho: "Personas que remodelan", plat: "Instagram y Facebook", porque: "Público amplio en Medellín, decisión rápida por precio.", formato: "Reel antes y después con precio desde", obj: "Conversaciones en WhatsApp con etiqueta Remodelación" },
  { nicho: "Personas que regalan ropa", plat: "Sin pauta", porque: "No compran. Se atienden con la puerta de residuos y la Red SLOW.", formato: "Historia destacada “Residuos”", obj: "—" },
];

export const PASOS_META = [
  "Ads Manager → + Crear → objetivo Clientes potenciales (nunca Interacción ni Reconocimiento).",
  "Nombre: SLOW_Prescriptores_Clientes_Meta_[mes]. Un solo conjunto por nicho.",
  `Ubicación de la conversión: Sitio web → ${urlWeb("materialidad", "ig-arq")}. Si aún no está el píxel de Meta en la web: Apps de mensajes → WhatsApp con el mensaje “Hola, vengo del anuncio · ARQ”.`,
  "Público: Medellín + 40 km y Bogotá. Edad 25–50 (supuesto). Intereses: Arquitectura, Diseño de interiores, ArchDaily, SketchUp. Excluir: donación, moda sostenible, ropa de segunda mano.",
  "Ubicaciones manuales: Instagram reels, historias y feed. Sin feed de Facebook (hoy se lleva el 92 %).",
  "Anuncio: reel de textura de El Taller, texto “El acabado que tus clientes van a preguntar”, botón Más información.",
  "Publicar y no tocar 3 a 5 días: cada cambio reinicia el aprendizaje.",
];

export const PASOS_LINKEDIN = [
  "Revisar que la página de empresa SLOW en LinkedIn esté activa y que alguien del equipo sea administrador.",
  "linkedin.com/campaignmanager → crear cuenta publicitaria. Revisa moneda y datos de pago antes de guardar.",
  "Instalar la etiqueta de LinkedIn (Insight Tag) en la web de Shopify para retargeting y conversiones.",
  "Grupo de campañas SLOW_Empresas-residuo → objetivo Generación de clientes potenciales.",
  "Público, máximo 3 filtros: Ubicación (Antioquia y Bogotá) + Sector (textil, prendas de vestir, comercio de ropa) + Cargo (producción, operaciones, sostenibilidad). Además, subir como lista de empresas las 36 marcas de moda de la base.",
  "Formato: anuncio de documento de 5 páginas (caso, cómo funciona, certificado, regalos, contacto) con formulario: nombre, empresa, cargo, ciudad y kg aproximados al mes.",
  "Prueba de 2 semanas. LinkedIn suele pedir un mínimo diario más alto que Meta: verifícalo al crear y concentra el monto.",
];

export function ModuloPlanner() {
  const mensual = GASTO_TOTAL;
  const reparto = [
    { q: "Meta · prescriptores → web", p: 40 },
    { q: "LinkedIn · empresas con residuo (prueba de 2 semanas)", p: 30 },
    { q: "Meta · retargeting a quien vio el reel", p: 20 },
    { q: "Meta · prueba creativa (2 ganchos)", p: 10 },
  ];
  return (
    <>
      <section className="mod">
        <h2 className="mod-title">¿LinkedIn o Instagram? Depende de a quién</h2>
        <div className="matriz">
          {MATRIZ.map((m) => (
            <div key={m.nicho} className={`matriz-row ${m.plat === "Sin pauta" ? "is-off" : ""}`}>
              <div><p className="mono small">Nicho</p><strong>{m.nicho}</strong></div>
              <div><p className="mono small">Plataforma</p><span className="plat">{m.plat}</span></div>
              <div><p className="mono small">Por qué</p>{m.porque}</div>
              <div><p className="mono small">Formato</p>{m.formato}</div>
              <div><p className="mono small">Objetivo</p>{m.obj}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="mod duo">
        <div>
          <h2 className="mod-title">Paso a paso en Meta</h2>
          <ol className="pasos">{PASOS_META.map((p) => <li key={p}>{p}</li>)}</ol>
        </div>
        <div>
          <h2 className="mod-title">Paso a paso en LinkedIn</h2>
          <ol className="pasos">{PASOS_LINKEDIN.map((p) => <li key={p}>{p}</li>)}</ol>
        </div>
      </section>

      <section className="mod">
        <h2 className="mod-title">Rúbrica: ¿la segmentación está lista?</h2>
        <p className="muted">Marca lo que cumple tu campaña antes de pagar. Por debajo de 85, no se publica.</p>
        <Rubrica />
      </section>

      <section className="mod duo">
        <div>
          <h2 className="mod-title">Reparto del presupuesto</h2>
          <p className="muted small">Supuesto: la misma inversión de oct–nov ({fmtCOP(mensual)} al mes), redistribuida.</p>
          <ul className="reparto">
            {reparto.map((r) => (
              <li key={r.q}>
                <span>{r.q}</span>
                <span className="reparto-bar"><i style={{ width: `${r.p * 2.5}%` }} /></span>
                <strong className="mono">{r.p} % · {fmtCOP((mensual * r.p) / 100)}</strong>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="mod-title">Cómo decidir cada lunes</h2>
          <ul className="list">
            <li><strong>Costo por Lead A</strong> = inversión ÷ clientes con proyecto, cantidad y fecha. Es la métrica que manda.</li>
            <li><strong>% de chats de residuos</strong>: si pasa de 1 de cada 5, el anuncio está atrayendo donantes.</li>
            <li><strong>Guardados por cada 100 de alcance</strong> en Instagram: hoy la mejor pieza está cerca de 1.</li>
            <li><strong>Frecuencia</strong> entre 2 y 4. Si pasa de 4, cambiar la pieza.</li>
            <li>No sacar conclusiones con menos de una semana ni con menos de unas 20 conversaciones.</li>
          </ul>
        </div>
      </section>
    </>
  );
}

/* ------------------------------------------------------------------ 05 TALLER */

// Piezas de Sol: "dato + gancho visual". Cada una lleva un dato real con su fuente; para compradores, el gancho es el acabado, no el reciclaje.
export const PIEZAS = [
  { img: "/img/sala.jpg", canal: "Instagram · 4:5", nicho: "Prescriptores", titulo: "El acabado que tus clientes", acento: "van a preguntar.", dato: "2 acabados: tela expuesta y tela pulida", fuente: "Web de SLOW · Revestimientos", cta: "Pide tu muestra", tono: "claro" },
  { img: null, canal: "LinkedIn · 1:1", nicho: "Empresas con residuo", titulo: "Tu retazo,", acento: "tu regalo.", dato: "Certificado con el residuo transformado", fuente: "Web de SLOW · Preguntas frecuentes", cta: "Transformamos y certificamos tu residuo", tono: "oscuro" },
  { img: "/img/textura.jpg", canal: "Instagram · 4:5", nicho: "Prescriptores", titulo: "Ninguna pieza", acento: "es igual a otra.", dato: "Acabado pulido: apto para áreas húmedas", fuente: "Ficha técnica de SLOW", cta: "Descarga la ficha técnica", tono: "foto" },
  { img: "/img/objetos.jpg", canal: "Instagram · 1:1", nicho: "Regalos corporativos", titulo: "Regalos que cuentan", acento: "de dónde vienen.", dato: "Con pasaporte digital del material", fuente: "Web de SLOW · Preguntas frecuentes", cta: "Cotiza para tu empresa", tono: "foto" },
  { img: "/img/muro.jpg", canal: "Instagram · carrusel", nicho: "Remodelación", titulo: "Tu muro,", acento: "distinto.", dato: "11 referencias desde COP 155.000/m²", fuente: "Web de SLOW · Revestimientos", cta: "Cotiza por WhatsApp", tono: "claro" },
  { img: null, canal: "LinkedIn · documento", nicho: "Empresas con residuo", titulo: "280 kg de residuo", acento: "con nuevo destino.", dato: "Caso AV Studio", fuente: "Publicación de SLOW en Instagram, 12-nov-2026", cta: "Así funciona con tu empresa", tono: "terracota" },
];

export const REELS = [
  {
    t: "La textura que nadie ha visto",
    dur: "15 s",
    nicho: "Arquitectos e interioristas",
    escenas: [
      ["0–3 s", "Macro de la superficie moviéndose lento. Texto: “¿Qué material es este?”"],
      ["3–8 s", "Zoom out: el muro completo en un espacio real."],
      ["8–12 s", "Texto: “Concreto con fibras textiles · bajo pedido · Medellín”."],
      ["12–15 s", "Muestras sobre una mesa. Texto: “Pide tu muestra · link en la bio”."],
    ],
  },
  {
    t: "Antes y después del muro",
    dur: "20 s",
    nicho: "Remodelación y hospitality",
    escenas: [
      ["0–3 s", "Muro blanco liso. Texto: “Así estaba.” Corte seco."],
      ["3–12 s", "Instalación a cámara rápida, pieza por pieza."],
      ["12–17 s", "Resultado con luz cálida. Texto: “Así quedó.”"],
      ["17–20 s", "“Desde COP 155.000 por m² · cotiza por WhatsApp”."],
    ],
  },
  {
    t: "Tu retazo, tu regalo",
    dur: "30 s",
    nicho: "Empresas con residuo textil (LinkedIn e Instagram)",
    escenas: [
      ["0–3 s", "Bolsa de retazos de colores cayendo sobre una mesa. Texto: “Esto sale de tu taller cada mes.”"],
      ["3–12 s", "Recolección, mezcla y molde (proceso real de SLOW)."],
      ["12–22 s", "La pieza terminada con el logo de la empresa y el código del pasaporte digital."],
      ["22–30 s", "Certificado en pantalla. Texto: “Transformamos y certificamos tu residuo · escríbenos”."],
    ],
  },
  {
    t: "Ficha en 15 segundos",
    dur: "15 s",
    nicho: "Arquitectos e interioristas",
    escenas: [
      ["0–3 s", "Pieza en la mano. Texto: “Lo que necesitas para especificarlo.”"],
      ["3–6 s", "Macro de la superficie. Texto: “Uso en interiores · 2 acabados”."],
      ["6–9 s", "Pieza pulida junto a un lavamanos. Texto: “Pulida: apta para áreas húmedas y altas temperaturas”."],
      ["9–12 s", "Instalación. Texto: “Pega epóxica o silicona de poliuretano · junta de 2 mm · sin tornillos”."],
      ["12–15 s", "“Ficha técnica completa en slowreciclaje.com”."],
      ["Fuente", "Ficha técnica y manual de SLOW (PDF en la página de Revestimientos). La tela expuesta no va en áreas húmedas: no mostrarla en esa escena."],
    ],
  },
];

export function ModuloTaller() {
  const creativas = REFERENCIAS.slice(4);
  return (
    <>
      <section className="mod">
        <h2 className="mod-title">Cinco pilares de contenido</h2>
        <div className="pilares">
          {[
            ["01", "De cerca", "La textura en macro. Es lo que más se guarda hoy."],
            ["02", "En el espacio", "Proyectos reales con nombre y antes y después."],
            ["03", "Tu retazo, tu regalo", "El ciclo completo para empresas con residuo."],
            ["04", "Ficha en 15 s", "Datos técnicos para quien especifica."],
            ["05", "Detrás del material", "Proceso y equipo. Va después del gancho, nunca antes."],
          ].map(([n, t, d]) => (
            <div key={n} className="pilar"><span className="mono">{n}</span><strong>{t}</strong><p>{d}</p></div>
          ))}
        </div>
      </section>

      <section className="mod">
        <h2 className="mod-title">Piezas gráficas</h2>
        <div className="piezas">
          {PIEZAS.map((p) => (
            <figure key={p.titulo} className={`pieza pieza-${p.tono}`}>
              <div className="pieza-art">
                {p.img && <Image src={p.img} alt="" fill sizes="(max-width: 700px) 90vw, 30vw" />}
                <div className="pieza-text">
                  <span className="pieza-brand">SLOW</span>
                  <p className="pieza-h">{p.titulo} <em>{p.acento}</em></p>
                  <span className="pieza-cta mono">{p.cta}</span>
                </div>
              </div>
              <figcaption><span className="mono small">{p.canal}</span> · {p.nicho}<br /><span className="small">Dato: {p.dato} <span className="muted">({p.fuente})</span></span></figcaption>
            </figure>
          ))}
        </div>
        <p className="muted small">Fotos: material de SLOW. Se descartaron fotos con botellas o marcas de terceros visibles.</p>
      </section>

      <section className="mod">
        <h2 className="mod-title">Guiones de reels</h2>
        <div className="reels">
          {REELS.map((r) => (
            <article key={r.t} className="reel">
              <div className="reel-phone" aria-hidden><span>{r.dur}</span></div>
              <div>
                <p className="mono small">{r.nicho}</p>
                <h3>{r.t}</h3>
                <ol className="escenas">
                  {r.escenas.map(([t, d]) => (
                    <li key={t + d}><span className="mono">{t}</span>{d}</li>
                  ))}
                </ol>
              </div>
            </article>
          ))}
        </div>
        <p className="muted small">Todos con texto en pantalla para ver sin sonido y gancho en los primeros 3 segundos.</p>
      </section>

      <section className="mod">
        <h2 className="mod-title">Tendencias que aplican a SLOW</h2>
        <ul className="tendencias">
          {creativas.map((r) => (
            <li key={r.url + r.dato}>
              <p>{r.dato}</p>
              <a href={r.url} target="_blank" rel="noreferrer" className="small">{r.fuente}</a> <span className="muted small">· {r.nota}</span>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

export const MODULOS = {
  auditora: ModuloAuditora,
  lente: ModuloLente,
  brujula: ModuloBrujula,
  planner: ModuloPlanner,
  taller: ModuloTaller,
} as const;
