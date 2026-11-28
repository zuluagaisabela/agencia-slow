"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AGENTS, MATERIAL, type Agent } from "@/lib/agents";
import Retrato from "./Retrato";

const NAV = [
  { href: "/caso", t: "El caso", i: "M5 3h10l4 4v14H5zM15 3v4h4M8 12h8M8 16h5" },
  { href: "/piloto", t: "Piloto simulado", i: "M4 19h16M6 16l4-5 3 3 5-7M18 7h-3m3 0v3" },
  { href: "/", t: "Oficina", i: "M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z" },
  { href: "/equipo", t: "Equipo", i: "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 10a7 7 0 0 1 14 0M17 3.5a4 4 0 0 1 0 7.5M22 21a7 7 0 0 0-4-6.3" },
  { href: "/reportes", t: "Reportes", i: "M4 20V10m6 10V4m6 16v-7m4 7H2" },
  { href: "/campanas", t: "Campañas", i: "M3 11v2a1 1 0 0 0 1 1h3l5 4V6L7 10H4a1 1 0 0 0-1 1Zm13-3a5 5 0 0 1 0 8m3-11a9 9 0 0 1 0 14" },
  { href: "/contenido", t: "Contenido", i: "M4 5h16v15H4zM4 10h16M9 3v4m6-4v4" },
  { href: "/conexiones", t: "Conexiones", i: "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" },
];

// Herramientas de trabajo diario: cada una ataca una parte del problema de SLOW.
const HERRAMIENTAS = [
  { href: "/herramientas/revisar", t: "Revisar pieza", i: "M4 5h16v14H4zM4 15l4-4 4 4 3-3 5 5M15 9h.01" },
  { href: "/herramientas/auditar", t: "Auditar pauta", i: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM21 21l-5-5M8 11h6M11 8v6" },
  { href: "/herramientas/estudio", t: "Estudio y calendario", i: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM16.5 13v7M13 16.5h7" },
];

function Icono({ d, size = 18 }: { d: string; size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={d} />
    </svg>
  );
}

// Menú lateral (escritorio) y barra superior + menú a pantalla completa (celular, < 860 px).
export default function Sidebar({ igConectado }: { igConectado: boolean }) {
  const ruta = usePathname();
  const [abierto, setAbierto] = useState(false);
  useEffect(() => setAbierto(false), [ruta]);
  useEffect(() => {
    document.body.style.overflow = abierto ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [abierto]);
  const activo = (href: string) => (href === "/" ? ruta === "/" : ruta.startsWith(href));
  // Tomás (lente) necesita que conecten Instagram; los demás usan su estado de lib/agents.ts.
  const necesita = (a: Agent) => (a.id === "lente" ? !igConectado : a.estado === "te necesita");

  const equipo = (sufijo: string) =>
    AGENTS.map((a) => (
      <Link key={a.id} href={`/equipo/${a.id}`} className={`sb-agente ${ruta === `/equipo/${a.id}` ? "on" : ""}`} aria-current={ruta === `/equipo/${a.id}` ? "page" : undefined}>
        <span className="sb-avatar">
          <span className="sb-foto" style={{ background: MATERIAL[a.sala].color }}>
            <Retrato look={a.look} uid={`${a.id}-${sufijo}`} avatar />
          </span>
          <i className={necesita(a) ? "necesita" : ""} />
        </span>
        <span className="sb-agente-txt">
          <strong>{a.nombre}</strong>
          <small>{necesita(a) ? "Te necesita" : "Lista para trabajar"}</small>
        </span>
      </Link>
    ));

  return (
    <>
      <div className="mv-barra">
        <Link href="/" className="mv-marca">SLOW <span>Agencia</span></Link>
        <button type="button" className="mv-boton" aria-expanded={abierto} aria-controls="menu-movil" onClick={() => setAbierto(!abierto)}>
          {abierto ? "Cerrar" : "Menú"}
        </button>
      </div>
      {abierto && (
        <div id="menu-movil" className="mv-menu">
          <nav aria-label="Principal">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} className={activo(n.href) ? "on" : ""} aria-current={activo(n.href) ? "page" : undefined}>
                <Icono d={n.i} size={20} /> {n.t}
              </Link>
            ))}
          </nav>
          <p className="sb-titulo">Herramientas</p>
          <nav aria-label="Herramientas">
            {HERRAMIENTAS.map((n) => (
              <Link key={n.href} href={n.href} className={activo(n.href) ? "on" : ""} aria-current={activo(n.href) ? "page" : undefined}>
                <Icono d={n.i} size={20} /> {n.t}
              </Link>
            ))}
          </nav>
          <p className="sb-titulo">Tu equipo</p>
          <div className="mv-equipo">{equipo("mv")}</div>
          <p className="sb-legal">Propuesta académica · Idea Creativa, Marketing Digital EAFIT. No es un sitio oficial de SLOW.</p>
        </div>
      )}

      <aside className="sidebar">
        <Link href="/" className="sb-marca">
          <span className="sb-logo">SLOW</span>
          <span className="sb-sub">Agencia de marketing</span>
        </Link>
        <div className="sb-cliente">
          <span className="sb-cliente-pill">SLOW</span>
          <span>Materiales y diseño</span>
        </div>
        <nav className="sb-nav" aria-label="Principal">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className={activo(n.href) ? "on" : ""} aria-current={activo(n.href) ? "page" : undefined}>
              <Icono d={n.i} /> <span>{n.t}</span>
            </Link>
          ))}
        </nav>
        <nav className="sb-nav sb-herr" aria-label="Herramientas">
          <p className="sb-titulo">Herramientas</p>
          {HERRAMIENTAS.map((n) => (
            <Link key={n.href} href={n.href} className={activo(n.href) ? "on" : ""} aria-current={activo(n.href) ? "page" : undefined}>
              <Icono d={n.i} /> <span>{n.t}</span>
            </Link>
          ))}
        </nav>
        <div className="sb-equipo">
          <p className="sb-titulo">Tu equipo</p>
          {equipo("sb")}
        </div>
        <p className="sb-legal">Propuesta académica · Idea Creativa, Marketing Digital EAFIT. No es un sitio oficial de SLOW.</p>
      </aside>
    </>
  );
}
