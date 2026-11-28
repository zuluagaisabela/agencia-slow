"use client";

import { useEffect, useState } from "react";
import Subida from "./Subida";
import { guardarCodigo, leerCodigo, pesoTotal, LIMITE_PESO, type ArchivoListo, type VideoInfo } from "./archivos";

type Criterio = { criterio: string; cumple: "Sí" | "Parcial" | "No" | "No aplica"; comentario: string };
export type VeredictoSol = {
  veredicto: "Publicar" | "Ajustar" | "No publicar";
  puntaje: number;
  nicho_detectado: string;
  resumen: string;
  criterios: Criterio[];
  fortalezas: string[];
  cambios: string[];
  texto_sugerido: string;
  riesgos: string[];
  repetir_como: string;
};

const CANALES = ["Instagram · post 4:5", "Instagram · carrusel", "Instagram · reel 9:16", "Instagram · historia", "LinkedIn · post o documento", "Pauta en Meta (anuncio)"];
const NICHOS = ["Que Sol lo detecte", "Arquitectos e interioristas", "Empresas con residuo textil", "Regalos corporativos", "Personas que remodelan"];

export default function RevisorSol({ enVivo, pideCodigo }: { enVivo: boolean; pideCodigo: boolean }) {
  const [archivos, setArchivos] = useState<ArchivoListo[]>([]);
  const [video, setVideo] = useState<VideoInfo | null>(null);
  const [canal, setCanal] = useState(CANALES[0]);
  const [nicho, setNicho] = useState(NICHOS[0]);
  const [texto, setTexto] = useState("");
  const [codigo, setCodigo] = useState("");
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [res, setRes] = useState<VeredictoSol | null>(null);
  const [desdeEstudio, setDesdeEstudio] = useState(false);
  useEffect(() => {
    setCodigo(leerCodigo());
    // Láminas que manda el Estudio con "Que Sol la revise".
    try {
      const guardado = sessionStorage.getItem("agencia-revisar");
      if (!guardado) return;
      sessionStorage.removeItem("agencia-revisar");
      const j = JSON.parse(guardado) as { archivos?: ArchivoListo[]; canal?: string; nicho?: string; texto?: string; video?: VideoInfo };
      if (j.video) setVideo(j.video);
      if (j.archivos?.length) {
        setArchivos(j.archivos);
        if (j.canal && CANALES.includes(j.canal)) setCanal(j.canal);
        if (j.nicho && NICHOS.includes(j.nicho)) setNicho(j.nicho);
        if (j.texto) setTexto(j.texto);
        setDesdeEstudio(true);
      }
    } catch {
      /* si no se puede leer, se sube a mano */
    }
  }, []);

  const listo = enVivo && archivos.length > 0 && !cargando && pesoTotal(archivos) <= LIMITE_PESO && (!pideCodigo || codigo);

  async function revisar() {
    setCargando(true);
    setError(null);
    setRes(null);
    guardarCodigo(codigo);
    try {
      const r = await fetch("/api/revisar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ codigo, canal, nicho, texto, video: archivos.some((a) => a.etiqueta?.startsWith("Fotograma")) ? video : undefined, archivos: archivos.map(({ tipo, media_type, data, etiqueta }) => ({ tipo, media_type, data, etiqueta })) }),
      });
      const j = await r.json().catch(() => ({ error: "La respuesta no se pudo leer." }));
      if (!r.ok) throw new Error(j.error ?? "No se pudo revisar.");
      setRes(j as VeredictoSol);
      setTimeout(() => document.getElementById("veredicto")?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo revisar.");
    } finally {
      setCargando(false);
    }
  }

  return (
    <>
      <section className="hr-form">
        {desdeEstudio && <p className="es-nota"><strong>Lista para revisar:</strong> ya está cargada tu pieza ({archivos.length} {archivos.some((x) => x.etiqueta?.startsWith("Fotograma")) ? "cuadros del video" : archivos.length === 1 ? "imagen" : "imágenes"}){texto ? " y el texto" : ""}. Revisa el canal y pídele a Sol que la revise.</p>}
        <Subida archivos={archivos} setArchivos={setArchivos} setVideo={setVideo} ayuda="Imágenes (JPG, PNG), láminas de un carrusel, un PDF o un video MP4. Del video, Sol revisa 7 fotogramas: no oye el audio." />
        <div className="hr-campos">
          <label>
            <span>¿Dónde saldría?</span>
            <select value={canal} onChange={(e) => setCanal(e.target.value)}>{CANALES.map((c) => <option key={c}>{c}</option>)}</select>
          </label>
          <label>
            <span>¿A quién le habla?</span>
            <select value={nicho} onChange={(e) => setNicho(e.target.value)}>{NICHOS.map((c) => <option key={c}>{c}</option>)}</select>
          </label>
          <label className="ancho">
            <span>Texto de la publicación (opcional)</span>
            <textarea rows={3} value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Pega aquí el copy que acompaña la pieza." />
          </label>
          {pideCodigo && (
            <label>
              <span>Código de acceso</span>
              <input type="password" value={codigo} onChange={(e) => setCodigo(e.target.value)} autoComplete="off" />
            </label>
          )}
        </div>
        {!enVivo && <p className="hr-apagado">La revisión se enciende cuando la clave de Claude esté en Vercel. Ya está lista para usarse en la app publicada.</p>}
        <div className="hr-acciones">
          <button type="button" className="hr-boton" disabled={!listo} onClick={revisar}>{cargando ? "Sol está revisando…" : "Pedirle a Sol que la revise"}</button>
          {cargando && <span className="hr-espera">Puede tardar hasta un minuto: Sol mira cada imagen y la compara con lo que funciona en SLOW.</span>}
        </div>
        {error && <p className="hr-error">{error}</p>}
      </section>

      {res && <Veredicto r={res} />}
    </>
  );
}

const tono = (v: string) => (v === "Publicar" ? "ok" : v === "Ajustar" ? "warn" : "bad");

function Veredicto({ r }: { r: VeredictoSol }) {
  return (
    <section id="veredicto" className="hr-res">
      <div className={`hr-sello ${tono(r.veredicto)}`}>
        <span className="hr-eyebrow">Veredicto de Sol</span>
        <strong>{r.veredicto}</strong>
        <span className="hr-puntaje"><b>{r.puntaje}</b> / 100</span>
        <span className="hr-barra"><i style={{ width: `${Math.max(0, Math.min(100, r.puntaje))}%` }} /></span>
        <span className="hr-nicho">Le habla a: {r.nicho_detectado}</span>
      </div>
      <div className="hr-cuerpo">
        <p className="hr-resumen">{r.resumen}</p>
        {r.cambios.length > 0 && (
          <div>
            <h3 className="hr-h3">Qué cambiar, en este orden</h3>
            <ol className="hr-cambios">{r.cambios.map((c) => <li key={c}>{c}</li>)}</ol>
          </div>
        )}
        {r.texto_sugerido && (
          <div className="hr-sugerido">
            <span className="hr-eyebrow">Texto que propone Sol</span>
            <p>{r.texto_sugerido}</p>
          </div>
        )}
        <div className="hr-dos">
          {r.fortalezas.length > 0 && (
            <div>
              <h3 className="hr-h3">Lo que funciona</h3>
              <ul className="hr-lista ok">{r.fortalezas.map((c) => <li key={c}>{c}</li>)}</ul>
            </div>
          )}
          {r.riesgos.length > 0 && (
            <div>
              <h3 className="hr-h3">Riesgos</h3>
              <ul className="hr-lista bad">{r.riesgos.map((c) => <li key={c}>{c}</li>)}</ul>
            </div>
          )}
        </div>
        {r.repetir_como && <p className="hr-repetir"><strong>Para repetir:</strong> {r.repetir_como}</p>}
      </div>
      <div className="hr-criterios">
        <h3 className="hr-h3">Los 10 criterios</h3>
        <ul>
          {r.criterios.map((c) => (
            <li key={c.criterio}>
              <span className={`hr-chip ${c.cumple === "Sí" ? "ok" : c.cumple === "Parcial" ? "warn" : c.cumple === "No" ? "bad" : "na"}`}>{c.cumple}</span>
              <span><strong>{c.criterio}</strong><small>{c.comentario}</small></span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
