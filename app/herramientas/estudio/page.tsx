import Calendario, { type ParrillaItem } from "@/components/Calendario";
import { PIEZAS, REELS } from "@/components/Modulos";
import { conexiones } from "@/lib/conexiones";

export const dynamic = "force-dynamic";
export const metadata = { title: "Estudio y calendario · Agencia SLOW" };

// La misma parrilla de dos semanas de la pantalla Contenido (índices de PIEZAS y REELS).
const PLAN: ({ p: number } | { r: number })[][] = [
  [{ p: 0 }, { r: 0 }, { p: 1 }, { p: 2 }, { r: 2 }],
  [{ p: 3 }, { r: 1 }, { p: 5 }, { p: 4 }, { r: 3 }],
];

export default function EstudioPage() {
  const c = conexiones();
  const parrilla: ParrillaItem[][] = PLAN.map((s) =>
    s.map((d) => {
      if ("p" in d) {
        const p = PIEZAS[d.p];
        return { titulo: `${p.titulo} ${p.acento}`, canal: p.canal, nicho: p.nicho, vista: p.img ?? undefined };
      }
      const r = REELS[d.r];
      return { titulo: `Reel: ${r.t}`, canal: `Instagram · reel ${r.dur}`, nicho: r.nicho };
    }),
  );
  return (
    <div className="pg">
      <header className="pg-head">
        <p className="pg-eyebrow">Herramientas · Estudio de Sol</p>
        <h1 className="pg-h1">Arma la pieza y <em>ponla en el calendario.</em></h1>
        <p className="pg-intro">Carruseles y piezas con las plantillas de SLOW: foto del material, titular, dato con fuente y llamado. Descárgalas en PNG y organízalas en el mes.</p>
      </header>
      <p className="hr-porque"><strong>Por qué existe:</strong> lo que más se guarda en el Instagram de SLOW es el material visto de cerca. El estudio parte de ahí: cada pieza junta una foto real con un dato real, para el nicho que compra.</p>
      <Calendario enVivo={c.ia} pideCodigo={c.codigo} parrilla={parrilla} />
    </div>
  );
}
