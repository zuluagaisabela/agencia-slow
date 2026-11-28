"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AGENTS, MATERIAL, SALA_NOMBRE, type Agent } from "@/lib/agents";
import { POS, escena, h, posicion, rotulos, type Hora } from "@/lib/oficina/slow";
import Retrato from "./Retrato";
import { useReduceMotion } from "./useReduceMotion";

const HORAS: [Hora, string][] = [
  ["manana", "Mañana"],
  ["tarde", "Tarde"],
  ["noche", "Noche"],
];
const FONDO: Record<Hora, string> = {
  manana: "radial-gradient(ellipse at 50% 40%, #F8F6F1, #E4E1DA)",
  tarde: "radial-gradient(ellipse at 50% 40%, #F6EEE3, #E2D7C8)",
  noche: "radial-gradient(ellipse at 50% 45%, #3F4447, #26292B)",
};
const horaLocal = (): Hora => {
  const hr = new Date().getHours();
  return hr < 12 ? "manana" : hr < 18 ? "tarde" : "noche";
};
const ROTULOS = rotulos();

/** "Buenos días / Buenas tardes / Buenas noches" según la hora del equipo de quien mira. */
export function SaludoHora() {
  const [saludo, setSaludo] = useState("");
  useEffect(() => {
    const hr = new Date().getHours();
    setSaludo(hr < 12 ? "Buenos días" : hr < 18 ? "Buenas tardes" : "Buenas noches");
  }, []);
  return <>{saludo ? ` · ${saludo}` : ""}</>;
}

export default function Oficina({ igConectado }: { igConectado: boolean }) {
  const reduce = useReduceMotion();
  const [hora, setHora] = useState<Hora>("tarde");
  const [hover, setHover] = useState<string | null>(null);
  const [sel, setSel] = useState<string | null>(null);
  const [saludo, setSaludo] = useState<string | null>(null);
  const t = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    setHora(horaLocal());
    return () => clearTimeout(t.current);
  }, []);

  const noche = hora === "noche";
  const necesita = (a: Agent) => (a.id === "lente" ? !igConectado : a.estado === "te necesita");
  const enPausa = (a: Agent) => noche && !!POS[a.id]?.pausaNoche;
  const buscar = (id: string | null) => AGENTS.find((a) => a.id === id);

  const svg = escena(h, {
    hora,
    hover,
    sel,
    saludo,
    reduce,
    agents: AGENTS.map((a) => ({ id: a.id, nombre: a.nombre, rol: a.rol, look: a.look })),
    onEnter: (id) => setHover(id),
    onLeave: (id) => setHover((x) => (x === id ? null : x)),
    onClick: (id) => {
      clearTimeout(t.current);
      setSel(id);
      setSaludo(id);
      setHover(null);
      t.current = setTimeout(() => setSaludo(null), 1800);
    },
  });

  const globo = hover && hover !== sel ? buscar(hover) : undefined;
  const card = buscar(sel);

  return (
    <section className="of" aria-label="Oficina">
      <div className="of-barra">
        <div className="of-horas" role="group" aria-label="Hora del día">
          {HORAS.map(([k, txt]) => (
            <button key={k} type="button" aria-pressed={hora === k} className={hora === k ? "on" : ""} onClick={() => setHora(k)}>
              {txt}
            </button>
          ))}
        </div>
        <div className="of-leyenda">
          <span><i style={{ background: "var(--ok)" }} />Lista para trabajar</span>
          <span><i style={{ background: "var(--accent)" }} />Te necesita</span>
        </div>
      </div>

      <div className="of-marco" style={{ background: FONDO[hora] }}>
        <div className="of-scroll" onClick={() => setSel(null)}>
          <div className="of-lienzo">
            <div className="of-escena">
              {svg}

              {ROTULOS.map((r) => (
                <div key={r.id} className={`of-placa ${r.back ? "fondo" : "frente"}`} style={{ left: `${r.x}%`, top: `${r.y}%` }}>
                  <span className="of-placa-n">{r.n}</span>
                  <span className="of-placa-m">{r.agente} · {r.m}</span>
                </div>
              ))}

              {AGENTS.filter((a) => a.id !== hover).map((a) => {
                const [x, y] = posicion(a.id);
                return (
                  <div key={a.id} className={`of-etiqueta ${a.id === sel ? "on" : ""}`} style={{ left: `${x.toFixed(2)}%`, top: `${y.toFixed(2)}%` }}>
                    <i style={{ background: necesita(a) ? "var(--accent)" : "var(--ok)" }} />
                    {a.nombre}
                  </div>
                );
              })}

              {globo && (() => {
                const [x, y] = posicion(globo.id);
                const pausa = enPausa(globo);
                return (
                  <div className="of-globo" style={{ left: `${x.toFixed(2)}%`, top: `${y.toFixed(2)}%` }}>
                    <div>
                      <span className="of-globo-e">{globo.nombre} · {pausa ? "En pausa" : necesita(globo) ? "Te necesita" : "Trabajando"}</span>
                      <span className="of-globo-f">{pausa ? "Ya cerré por hoy. Mañana sigo." : globo.frase}</span>
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        </div>

        {card && (
          <article className="of-card">
            <div className="of-card-head">
              <span className="of-avatar" style={{ background: MATERIAL[card.sala].color }}>
                <Retrato look={card.look} uid={`${card.id}-card`} avatar />
              </span>
              <div>
                <span className="of-eyebrow">{SALA_NOMBRE[card.sala]}</span>
                <span className="of-card-n">{card.nombre}</span>
                <span className="of-card-r">{card.rol}</span>
              </div>
            </div>
            <p>{card.titular}</p>
            <div className="of-card-btns">
              <Link href={`/equipo/${card.id}`} className="of-btn of-btn-dark">Abrir</Link>
              <button type="button" className="of-btn" onClick={() => setSel(null)}>Cerrar</button>
            </div>
          </article>
        )}
      </div>

      <p className="of-ayuda solo-desktop">
        {noche ? "De noche, Tomás y Andrés ya cerraron. Lina, Sol y Marta siguen con la lámpara encendida." : "Toca a un agente para ver qué encontró."}
      </p>
      <p className="of-ayuda solo-movil">Desliza para recorrer la oficina, o entra por el pasillo.</p>

      <div className="of-pasillo solo-movil">
        <p className="of-eyebrow">Pasillo</p>
        {AGENTS.map((a) => (
          <Link key={a.id} href={`/equipo/${a.id}`}>
            <span className="of-avatar of-avatar-48" style={{ background: MATERIAL[a.sala].color }}>
              <Retrato look={a.look} uid={`${a.id}-pas`} avatar />
            </span>
            <span className="of-pasillo-t">
              <span className="of-eyebrow">{SALA_NOMBRE[a.sala]}</span>
              <span className="of-pasillo-n">{a.nombre}</span>
            </span>
            <span className="of-pasillo-e">{enPausa(a) ? "En pausa" : necesita(a) ? "Te necesita" : "Lista para trabajar"} →</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
