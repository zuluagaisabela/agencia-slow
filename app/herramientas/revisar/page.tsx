import RevisorSol from "@/components/RevisorSol";
import { conexiones } from "@/lib/conexiones";

export const dynamic = "force-dynamic";
export const metadata = { title: "Revisar pieza · Agencia SLOW" };

export default function Revisar() {
  const c = conexiones();
  return (
    <div className="pg">
      <header className="pg-head">
        <p className="pg-eyebrow">Herramientas · Sol, directora creativa</p>
        <h1 className="pg-h1">Antes de publicar, <em>Sol la revisa.</em></h1>
        <p className="pg-intro">Sube la pieza y Sol te dice si le habla a quien compra: publicar, ajustar o no publicar, con puntaje, los cambios en orden y un texto propuesto.</p>
      </header>
      <p className="hr-porque"><strong>Por qué existe:</strong> el 46 % de la pauta se fue a piezas que no le hablaban a quien compra. Esta revisión frena eso antes de pagar.</p>
      <RevisorSol enVivo={c.ia} pideCodigo={c.codigo} />
    </div>
  );
}
