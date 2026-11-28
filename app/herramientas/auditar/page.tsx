import AuditorMarta from "@/components/AuditorMarta";
import { conexiones } from "@/lib/conexiones";
import { CAMPANAS, GASTO_TOTAL, PAUTA_DESGLOSE } from "@/lib/data";

export const dynamic = "force-dynamic";
export const metadata = { title: "Auditar pauta · Agencia SLOW" };

export default function Auditar() {
  const c = conexiones();
  const wa = CAMPANAS.find((x) => x.nombre.startsWith("WhatsApp"))!;
  return (
    <div className="pg">
      <header className="pg-head">
        <p className="pg-eyebrow">Herramientas · Marta, auditora de pauta</p>
        <h1 className="pg-h1">¿Esta pauta le llega a <em>quien compra?</em></h1>
        <p className="pg-intro">Cuéntale a Marta cómo está armada la campaña (o sube una captura) y te dice si le llega a arquitectos e interioristas, qué cambiar antes de pagar y qué vigilar cuando arranque.</p>
      </header>
      <p className="hr-porque">
        <strong>Por qué existe:</strong> en octubre–noviembre, {Math.round((wa.gasto / GASTO_TOTAL) * 100)} % de la pauta fue a una campaña con {PAUTA_DESGLOSE.feedFacebook} % de vistas en el feed de Facebook y {PAUTA_DESGLOSE.mayores55} % de público de 55 años o más. Marta revisa cada campaña para que eso no se repita.
      </p>
      <AuditorMarta enVivo={c.ia} pideCodigo={c.codigo} />
      {c.metaAds ? null : <p className="cs-fuente">Cuando Meta Ads esté conectado, Marta puede leer las campañas en vivo desde Reportes. Mientras tanto, audita lo que le cuentes o le muestres.</p>}
    </div>
  );
}
