import Link from "next/link";
import Oficina, { SaludoHora } from "@/components/Oficina";
import { conexiones } from "@/lib/conexiones";

export default function Home() {
  const c = conexiones();
  const pendientes = [
    !c.instagram && { t: "Conectar el Instagram de SLOW", d: "Tomás mide en vivo cada publicación nueva.", href: "/conexiones" },
    !c.metaAds && { t: "Conectar Meta Ads", d: "Marta audita la pauta cada semana, no solo con el archivo.", href: "/conexiones" },
    { t: "Pedir a SLOW el número de la línea de residuos", d: "Así quien quiere entregar residuos deja de llegar al WhatsApp de ventas.", href: "/conexiones" },
    { t: "Aprobar el plan de campañas", d: "Andrés tiene la segmentación lista para revisar con la rúbrica.", href: "/campanas" },
  ].filter(Boolean) as { t: string; d: string; href: string }[];

  return (
    <div className="pg">
      <header className="pg-head">
        <p className="pg-eyebrow">Oficina<SaludoHora /></p>
        <h1 className="pg-h1">Tu equipo ya revisó la pauta, Instagram y <em>las ventas</em> de SLOW.</h1>
        <p className="pg-intro">Cinco agentes, cada uno en su sala. Pasa el cursor para ver en qué están; toca a uno para ver qué encontró.</p>
      </header>

      <Oficina igConectado={c.instagram} />

      <div className="of-bloques">
        <section className="of-hallazgo">
          <p className="pg-eyebrow">El hallazgo</p>
          <p className="of-hallazgo-t">SLOW está pagando por la <em>puerta equivocada.</em></p>
          <div className="of-kpis">
            <div><strong>46 %</strong><span>de la pauta fue a revestimientos</span></div>
            <div><strong>0,9 %</strong><span>de las ventas son revestimientos</span></div>
            <div className="destacado"><strong>61,6 %</strong><span>de las ventas: empresas con residuo textil</span></div>
          </div>
          <Link href="/equipo/auditora" className="of-link-claro">Ver la auditoría de Marta →</Link>
        </section>

        <section className="of-necesitan">
          <p className="pg-eyebrow">Te necesitan</p>
          <ul>
            {pendientes.map((p) => (
              <li key={p.t}>
                <Link href={p.href}>
                  <i aria-hidden="true" />
                  <span><strong>{p.t}</strong><small>{p.d}</small></span>
                  <b aria-hidden="true">→</b>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
