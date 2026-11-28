import Link from "next/link";
import { AGENTS, MATERIAL, SALA_NOMBRE } from "@/lib/agents";
import { conexiones } from "@/lib/conexiones";
import Retrato from "@/components/Retrato";

export const metadata = { title: "Equipo · Agencia SLOW" };

export default function Equipo() {
  const c = conexiones();
  return (
    <div className="pg">
      <header className="pg-head">
        <p className="pg-eyebrow">Equipo</p>
        <h1 className="pg-h1">Cinco agentes, <em>una sala</em> cada uno.</h1>
        <p className="pg-intro">Cada uno revisó una parte de SLOW. Abre su perfil para ver qué encontró y pedirle trabajo.</p>
      </header>
      <div className="eq-grid">
        {AGENTS.map((a) => {
          const necesita = a.id === "lente" ? !c.instagram : a.estado === "te necesita";
          return (
            <Link key={a.id} href={`/equipo/${a.id}`} className="eq-card">
              <span className="eq-arte" style={{ background: MATERIAL[a.sala].color }}>
                <span className="eq-retrato">
                  <Retrato look={a.look} uid={`${a.id}-eq`} />
                </span>
                <span className="of-eyebrow eq-material">{MATERIAL[a.sala].nombre}</span>
              </span>
              <span className="eq-info">
                <span className="of-eyebrow">{SALA_NOMBRE[a.sala]}</span>
                <span className="eq-nombre">{a.nombre}</span>
                <span className="eq-rol">{a.rol}</span>
                <span className={`eq-estado ${necesita ? "necesita" : ""}`}>
                  <i />
                  {necesita ? "Te necesita" : "Lista para trabajar"}
                </span>
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
