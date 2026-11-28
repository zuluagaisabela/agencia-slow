"use client";

import { useEffect, useRef, useState } from "react";
import Md from "./Md";
import { prepararImagen, prepararPdf, pesoTotal, LIMITE_PESO, type ArchivoListo } from "./archivos";

type Turno = { role: "user" | "assistant"; content: string; adjuntos?: string[] };
const EVENTO = "agencia-precargar";

/** Botón de acción del perfil: deja la pregunta escrita en el chat y lo trae a la vista. */
export function BotonPrecargar({ texto, className }: { texto: string; className?: string }) {
  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        window.dispatchEvent(new CustomEvent(EVENTO, { detail: texto }));
        document.getElementById("chat")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }}
    >
      {texto} →
    </button>
  );
}

// Conversación con un agente. Habla con /api/agente (app/api/agente/route.ts), que usa la clave de Claude guardada en Vercel.
export default function Chat({ agente, nombre, sugerencias }: { agente: string; nombre: string; sugerencias: string[] }) {
  const [turnos, setTurnos] = useState<Turno[]>([]);
  const [texto, setTexto] = useState("");
  const [cargando, setCargando] = useState(false);
  const [estado, setEstado] = useState<{ enVivo: boolean; pideCodigo: boolean } | null>(null);
  const [codigo, setCodigo] = useState("");
  const log = useRef<HTMLDivElement>(null);
  const entrada = useRef<HTMLInputElement>(null);
  const clip = useRef<HTMLInputElement>(null);
  const [adjuntos, setAdjuntos] = useState<ArchivoListo[]>([]);
  const [aviso, setAviso] = useState<string | null>(null);
  const [preparando, setPreparando] = useState(false);

  async function adjuntar(lista: FileList | null) {
    if (!lista?.length) return;
    setPreparando(true);
    setAviso(null);
    const nuevos: ArchivoListo[] = [];
    try {
      for (const f of Array.from(lista)) {
        if (f.type.startsWith("image/")) nuevos.push(await prepararImagen(f, `Imagen adjunta: ${f.name}`));
        else if (f.type === "application/pdf") nuevos.push(await prepararPdf(f));
        else setAviso(`“${f.name}” no se puede adjuntar: usa fotos (JPG, PNG) o PDF.`);
      }
      const todos = [...adjuntos, ...nuevos].slice(0, 6);
      if (pesoTotal(todos) > LIMITE_PESO) setAviso("Los archivos pesan demasiado: quita alguno antes de enviar.");
      setAdjuntos(todos);
    } catch (e) {
      setAviso(e instanceof Error ? e.message : "No se pudo preparar el archivo.");
    } finally {
      setPreparando(false);
      if (clip.current) clip.current.value = "";
    }
  }

  useEffect(() => {
    fetch("/api/agente")
      .then((r) => r.json())
      .then(setEstado)
      .catch(() => setEstado({ enVivo: false, pideCodigo: false }));
    setCodigo(sessionStorage.getItem("agencia-codigo") ?? "");
    const precargar = (e: Event) => {
      setTexto((e as CustomEvent<string>).detail);
      entrada.current?.focus({ preventScroll: true });
    };
    window.addEventListener(EVENTO, precargar);
    return () => window.removeEventListener(EVENTO, precargar);
  }, []);

  useEffect(() => {
    const el = log.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [turnos]);

  async function enviar(pregunta: string) {
    const archivos = adjuntos;
    const q = pregunta.trim() || (archivos.length ? "Mira lo que te adjunto y dime qué ves." : "");
    if (!q || cargando || pesoTotal(archivos) > LIMITE_PESO) return;
    const historia: Turno[] = [...turnos, { role: "user", content: q, adjuntos: archivos.map((a) => a.nombre) }];
    setAdjuntos([]);
    setAviso(null);
    // Los turnos anteriores viajan solo como texto; los archivos van con el último mensaje.
    const mensajes = historia.map((t) => ({ role: t.role, content: t.adjuntos?.length ? `${t.content}
[Adjuntó: ${t.adjuntos.join(", ")}]` : t.content }));
    setTurnos(historia);
    setTexto("");
    setCargando(true);
    if (codigo) sessionStorage.setItem("agencia-codigo", codigo);
    try {
      const res = await fetch("/api/agente", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ agente, mensajes, codigo, adjuntos: archivos.map(({ tipo, media_type, data, etiqueta }) => ({ tipo, media_type, data, etiqueta })) }),
      });
      if (!res.ok || !res.body) {
        const err = await res.json().catch(() => ({ error: "No se pudo conectar." }));
        setTurnos([...historia, { role: "assistant", content: `_${err.error}_` }]);
        return;
      }
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let acc = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        acc += dec.decode(value, { stream: true });
        setTurnos([...historia, { role: "assistant", content: acc }]);
      }
    } catch {
      setTurnos([...historia, { role: "assistant", content: "_Se perdió la conexión. Intenta de nuevo._" }]);
    } finally {
      setCargando(false);
    }
  }

  const apagado = estado !== null && !estado.enVivo;
  const escribiendo = cargando && turnos.at(-1)?.role !== "assistant";

  return (
    <section id="chat" className="ch" aria-label={`Conversación con ${nombre}`}>
      <div className="ch-head">
        <h2>Pídele algo a {nombre}</h2>
        <span className="ch-estado">
          <i style={{ background: estado === null ? "var(--muted)" : estado.enVivo ? "var(--ok)" : "var(--warn)" }} />
          {estado === null ? "Conectando…" : estado.enVivo ? "Chat en vivo" : "Modo informe · chat apagado"}
        </span>
      </div>

      {apagado && (
        <p className="ch-aviso">
          El chat se enciende cuando se configure la clave de Claude en Vercel. Mientras tanto, arriba está lo que encontré y abajo el informe completo.
        </p>
      )}

      <div className="ch-sugerencias">
        {sugerencias.map((s) => (
          <button key={s} type="button" disabled={apagado || cargando} onClick={() => enviar(s)}>
            {s}
          </button>
        ))}
      </div>

      {(turnos.length > 0 || cargando) && (
        <div className="ch-log" ref={log} aria-live="polite">
          {turnos.map((t, i) =>
            t.role === "user" ? (
              <div key={i} className="ch-yo">
                {t.content}
                {t.adjuntos?.length ? <span className="ch-adj-nota">Adjunto: {t.adjuntos.join(", ")}</span> : null}
              </div>
            ) : (
              <div key={i} className="ch-agente">
                <span className="of-eyebrow">{nombre}</span>
                <div className="ch-burbuja"><Md text={t.content} /></div>
              </div>
            ),
          )}
          {escribiendo && <span className="ch-escribiendo">{nombre} está escribiendo…</span>}
        </div>
      )}

      {(adjuntos.length > 0 || aviso || preparando) && (
        <div className="ch-adjuntos">
          {preparando && <span className="ch-escribiendo">Preparando archivo…</span>}
          {adjuntos.map((a, i) => (
            <span key={a.nombre + i} className="ch-chip">
              {a.vista ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={a.vista} alt="" />
              ) : (
                <b>PDF</b>
              )}
              <span title={a.nombre}>{a.nombre}</span>
              <button type="button" aria-label={`Quitar ${a.nombre}`} onClick={() => setAdjuntos(adjuntos.filter((_, j) => j !== i))}>×</button>
            </span>
          ))}
          {aviso && <span className="ch-adj-aviso">{aviso}</span>}
        </div>
      )}

      <form
        className="ch-form"
        onSubmit={(e) => {
          e.preventDefault();
          enviar(texto);
        }}
      >
        {estado?.pideCodigo && (
          <input
            className="ch-codigo"
            type="password"
            placeholder="Código del equipo"
            value={codigo}
            onChange={(e) => setCodigo(e.target.value)}
            aria-label="Código de acceso del equipo"
          />
        )}
        <button type="button" className="ch-clip" onClick={() => clip.current?.click()} disabled={apagado || cargando || preparando} aria-label="Adjuntar foto o PDF" title="Adjuntar foto o PDF">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="m21 11-8.6 8.6a5 5 0 0 1-7-7l8.5-8.6a3.3 3.3 0 0 1 4.7 4.7l-8.6 8.6a1.7 1.7 0 0 1-2.3-2.4l7.9-7.9" />
          </svg>
        </button>
        <input ref={clip} type="file" accept="image/*,application/pdf" multiple hidden onChange={(e) => adjuntar(e.target.files)} />
        <label className="sr-only" htmlFor="chat-in">Mensaje</label>
        <input
          id="chat-in"
          ref={entrada}
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          maxLength={2000}
          placeholder={apagado ? "Disponible cuando se encienda el chat" : adjuntos.length ? "Escribe qué quieres saber (opcional)" : "Escribe tu pregunta o adjunta una foto"}
          disabled={apagado}
          autoComplete="off"
        />
        <button type="submit" disabled={apagado || cargando || preparando || (!texto.trim() && !adjuntos.length)}>
          {cargando ? "Pensando…" : "Enviar"}
        </button>
      </form>
    </section>
  );
}
