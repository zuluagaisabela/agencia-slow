import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { AGENTS, FUENTES_AGENTE, MATERIAL, SALA_NOMBRE, getAgent } from "@/lib/agents";
import { MODULOS } from "@/components/Modulos";
import Retrato from "@/components/Retrato";
import Chat, { BotonPrecargar } from "@/components/Chat";

export function generateStaticParams() {
  return AGENTS.map((a) => ({ id: a.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const a = getAgent((await params).id);
  return { title: a ? `${a.nombre} · ${a.rol} · Agencia SLOW` : "Agencia SLOW" };
}

export default async function AgentePage({ params }: { params: Promise<{ id: string }> }) {
  const agent = getAgent((await params).id);
  if (!agent) notFound();
  const Modulo = MODULOS[agent.id];

  return (
    <div className="pg">
      <Link href="/equipo" className="pf-volver">← Equipo</Link>

      <header className="pf-head">
        <div className="pf-arte" style={{ background: MATERIAL[agent.sala].color }}>
          <span className="pf-retrato">
            <Retrato look={agent.look} uid={`${agent.id}-pf`} />
          </span>
          <span className="of-eyebrow eq-material">{MATERIAL[agent.sala].nombre}</span>
        </div>
        <div className="pf-id">
          <p className="pg-eyebrow">{SALA_NOMBRE[agent.sala]}</p>
          <h1 className="pf-nombre">{agent.nombre}</h1>
          <p className="pf-rol">{agent.rol}</p>
          <p className="pf-frase">“{agent.frase}”</p>
        </div>
      </header>

      <section className="pf-encontre">
        <p className="pg-eyebrow">Lo que encontré</p>
        <p className="pf-titular">{agent.titular}</p>
        <ol className="pf-hallazgos">
          {agent.hallazgos.map((h, i) => (
            <li key={h}>
              <span>0{i + 1}</span>
              <p>{h}</p>
            </li>
          ))}
        </ol>
        {agent.accion.href ? (
          <Link href={agent.accion.href} className="pf-accion">{agent.accion.texto} →</Link>
        ) : (
          <BotonPrecargar texto={agent.accion.texto} className="pf-accion" />
        )}
      </section>

      <Chat agente={agent.id} nombre={agent.nombre} sugerencias={agent.sugerencias} />

      <details className="pf-informe">
        <summary>Informe completo<span aria-hidden="true">+</span></summary>
        <div className="pf-informe-cuerpo">
          <Modulo />
          <p className="of-eyebrow">Datos que usé</p>
          <ul>
            {FUENTES_AGENTE[agent.id].map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </div>
      </details>
    </div>
  );
}
