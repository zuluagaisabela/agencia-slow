import Image from "next/image";
import { PIEZAS, REELS } from "@/components/Modulos";

export const metadata = { title: "Contenido · Agencia SLOW" };

const DIAS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes"];
// Semana 1 y 2 del piloto: qué sale cada día (índices de PIEZAS y REELS).
const SEMANAS: { n: string; t: string; plan: ({ p: number } | { r: number })[] }[] = [
  { n: "Semana 1", t: "Perfil que vende", plan: [{ p: 0 }, { r: 0 }, { p: 1 }, { p: 2 }, { r: 2 }] },
  { n: "Semana 2", t: "Encender la pauta", plan: [{ p: 3 }, { r: 1 }, { p: 5 }, { p: 4 }, { r: 3 }] },
];

type Pieza = (typeof PIEZAS)[number];
type Reel = (typeof REELS)[number];

function PiezaArte({ p }: { p: Pieza }) {
  const conFoto = Boolean(p.img);
  return (
    <figure className="ct-pieza">
      <div className={`ct-arte ${p.tono}`}>
        {conFoto ? (
          <>
            <Image src={p.img!} alt="" fill sizes="(max-width: 560px) 90vw, 220px" />
            <span className="ct-dato">{p.dato}</span>
            <p className="ct-titular">{p.titulo} <em>{p.acento}</em></p>
          </>
        ) : (
          <>
            <span className="ct-marca">SLOW</span>
            <span className="ct-bloque">
              <span className="ct-dato-plano">{p.dato}</span>
              <span className="ct-titular">{p.titulo} <em>{p.acento}</em></span>
            </span>
          </>
        )}
      </div>
      <figcaption>
        <span className="ct-canal">{p.canal}</span>
        <span>{p.nicho} · {p.cta}</span>
        <span className="ct-fuente">Fuente: {p.fuente}</span>
      </figcaption>
    </figure>
  );
}

function ReelGuion({ r }: { r: Reel }) {
  return (
    <details className="ct-reel">
      <summary>
        <span className="ct-portada" aria-hidden>
          <span className="ct-badge">Reel · {r.dur}</span>
          <span className="ct-play" />
        </span>
        <span className="ct-reel-t">{r.t}</span>
        <span className="ct-reel-n">{r.nicho}</span>
        <span className="ct-ver">Ver guion <i>+</i></span>
      </summary>
      <ol>
        {r.escenas.map(([t, x]) => (
          <li key={t + x}><span>{t}</span>{x}</li>
        ))}
      </ol>
    </details>
  );
}

export default function Contenido() {
  return (
    <div className="pg">
      <header className="pg-head">
        <p className="pg-eyebrow">Contenido · Sol</p>
        <h1 className="pg-h1">La parrilla de <em>dos semanas.</em></h1>
        <p className="pg-intro">Cada pieza junta un dato real de SLOW con una foto del material. Dice para quién es y en qué red sale. Toca un reel para ver el guion.</p>
      </header>

      {SEMANAS.map((s) => (
        <section key={s.n} className="ct-semana">
          <div className="ct-semana-head">
            <span>{s.n}</span>
            <h2>{s.t}</h2>
          </div>
          <div className="ct-dias">
            {s.plan.map((d, i) => (
              <div key={DIAS[i]} className="ct-dia">
                <span className="ct-dia-n">{DIAS[i]}</span>
                {"p" in d ? <PiezaArte p={PIEZAS[d.p]} /> : <ReelGuion r={REELS[d.r]} />}
              </div>
            ))}
          </div>
        </section>
      ))}

      <p className="ct-pie">Fotos: material de SLOW, sin botellas ni marcas de terceros. Cada dato sale de la web de SLOW, de su ficha técnica o de sus publicaciones; para compradores el gancho es el acabado, no el reciclaje.</p>
    </div>
  );
}
