"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { Entrada } from "@/lib/estudio";
import { achicarFoto } from "./lienzo";
import { prepararImagen, prepararPdf, prepararVideo, pesoTotal, LIMITE_PESO, type ArchivoListo, type VideoInfo } from "./archivos";
import { leerGuardado } from "./guardado";

// Piezas que ya diseñó otra persona (el diseñador de la empresa): se suben al calendario, se ven, se descargan y Sol las revisa.

export type ArchivoPieza = { nombre: string; tipo: "imagen" | "video" | "pdf"; blob: Blob };
export type DatosPieza = { titulo: string; fecha: string; canal: string; nicho: string; vista?: string; tipo: NonNullable<Entrada["tipo"]> };
export const claveArchivos = (id: string) => `pieza-${id}`;

// Los mismos canales y nichos que usa Sol revisa, para que la pieza llegue lista.
const CANALES = ["Instagram · carrusel", "Instagram · post 4:5", "Instagram · reel 9:16", "Instagram · historia", "LinkedIn · post o documento", "Pauta en Meta (anuncio)"];
const NICHOS = ["Arquitectos e interioristas", "Empresas con residuo textil", "Regalos corporativos", "Personas que remodelan"];
const MAX_VIDEO = 50_000_000;
const MAX_ARCHIVOS = 10;

async function miniaturaVideo(blob: Blob) {
  const url = URL.createObjectURL(blob);
  const v = document.createElement("video");
  v.muted = true;
  v.playsInline = true;
  v.preload = "auto";
  v.src = url;
  try {
    await new Promise<void>((ok, mal) => {
      v.onloadeddata = () => ok();
      v.onerror = () => mal(new Error("video"));
    });
    await new Promise<void>((ok) => {
      v.onseeked = () => ok();
      v.currentTime = Math.min(1, (v.duration || 2) / 2);
    });
    const c = document.createElement("canvas");
    c.width = 320;
    c.height = Math.round((320 * v.videoHeight) / (v.videoWidth || 1)) || 400;
    c.getContext("2d")!.drawImage(v, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", 0.7);
  } catch {
    return undefined;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function SubirPieza({ alSubir }: { alSubir: (p: DatosPieza, archivos: ArchivoPieza[]) => Promise<boolean> }) {
  const entrada = useRef<HTMLInputElement>(null);
  const [archivos, setArchivos] = useState<ArchivoPieza[]>([]);
  const [titulo, setTitulo] = useState("");
  const [fecha, setFecha] = useState("");
  const [canal, setCanal] = useState(CANALES[0]);
  const [nicho, setNicho] = useState(NICHOS[0]);
  const [aviso, setAviso] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState(false);

  function elegir(lista: FileList | null) {
    if (!lista?.length) return;
    setAviso(null);
    const nuevos: ArchivoPieza[] = [];
    for (const f of Array.from(lista)) {
      const tipo = f.type.startsWith("image/") ? "imagen" : f.type.startsWith("video/") ? "video" : f.type === "application/pdf" ? "pdf" : null;
      if (!tipo) setAviso(`“${f.name}” no se puede subir: usa imágenes, video o PDF.`);
      else if (tipo === "video" && f.size > MAX_VIDEO) setAviso(`“${f.name}” pesa más de 50 MB: expórtalo más liviano.`);
      else nuevos.push({ nombre: f.name, tipo, blob: f });
    }
    setArchivos([...archivos, ...nuevos].slice(0, MAX_ARCHIVOS));
    if (!titulo && nuevos[0]) setTitulo(nuevos[0].nombre.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "));
    if (entrada.current) entrada.current.value = "";
  }

  async function subir() {
    if (!archivos.length || !fecha || !titulo.trim()) return;
    setOcupado(true);
    try {
      const primero = archivos[0];
      const vista = primero.tipo === "imagen" ? await achicarFoto(primero.blob as File, 320, 0.7).catch(() => undefined) : primero.tipo === "video" ? await miniaturaVideo(primero.blob) : undefined;
      const imagenes = archivos.filter((a) => a.tipo === "imagen").length;
      const tipo = archivos.some((a) => a.tipo === "video") ? "video" : imagenes > 1 ? "carrusel" : imagenes === 1 ? "imagen" : "pdf";
      const ok = await alSubir({ titulo: titulo.trim(), fecha, canal, nicho, vista, tipo }, archivos);
      if (ok) {
        setArchivos([]);
        setTitulo("");
        setAviso(null);
      } else setAviso("El navegador no tiene espacio para guardar estos archivos. Prueba con archivos más livianos.");
    } finally {
      setOcupado(false);
    }
  }

  return (
    <details className="hr-mas ca-subir">
      <summary>Subir pieza terminada (de tu diseñador) <span>+</span></summary>
      <div className="ca-subir-cuerpo">
        <p className="es-pista">Carrusel (varias imágenes), imagen, video corto o PDF. Queda en el día que elijas y Sol la puede revisar antes de publicar.</p>
        <div className="es-botones">
          <button type="button" className="hr-boton claro" onClick={() => entrada.current?.click()}>Elegir archivos</button>
          <input ref={entrada} type="file" accept="image/*,video/*,application/pdf" multiple hidden onChange={(e) => elegir(e.target.files)} />
        </div>
        {archivos.length > 0 && (
          <ul className="ca-archivos">
            {archivos.map((a, i) => (
              <li key={a.nombre + i}>
                <b>{a.tipo === "imagen" ? "IMG" : a.tipo === "video" ? "VIDEO" : "PDF"}</b>
                <span title={a.nombre}>{a.nombre}</span>
                <button type="button" aria-label={`Quitar ${a.nombre}`} onClick={() => setArchivos(archivos.filter((_, j) => j !== i))}>×</button>
              </li>
            ))}
          </ul>
        )}
        <div className="hr-campos">
          <label className="ancho"><span>Título de la pieza</span><input value={titulo} onChange={(e) => setTitulo(e.target.value)} placeholder="Ej.: Carrusel acabado pulido" /></label>
          <label><span>Publicar el</span><input type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} /></label>
          <label><span>Canal</span><select value={canal} onChange={(e) => setCanal(e.target.value)}>{CANALES.map((x) => <option key={x}>{x}</option>)}</select></label>
          <label><span>Nicho</span><select value={nicho} onChange={(e) => setNicho(e.target.value)}>{NICHOS.map((x) => <option key={x}>{x}</option>)}</select></label>
        </div>
        {aviso && <p className="hr-error">{aviso}</p>}
        <div className="es-botones">
          <button type="button" className="hr-boton" disabled={ocupado || !archivos.length || !fecha || !titulo.trim()} onClick={subir}>{ocupado ? "Guardando…" : "Agregar al calendario"}</button>
        </div>
      </div>
    </details>
  );
}

export function VerPieza({ entrada, alCerrar }: { entrada: Entrada; alCerrar: () => void }) {
  const router = useRouter();
  const [archivos, setArchivos] = useState<(ArchivoPieza & { url: string })[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState(false);

  useEffect(() => {
    let urls: string[] = [];
    leerGuardado<ArchivoPieza[]>(claveArchivos(entrada.id)).then((xs) => {
      const lista = (xs ?? []).map((a) => ({ ...a, url: URL.createObjectURL(a.blob) }));
      urls = lista.map((a) => a.url);
      setArchivos(lista);
    });
    return () => urls.forEach((u) => URL.revokeObjectURL(u));
  }, [entrada.id]);

  async function aRevision() {
    if (!archivos?.length) return;
    setOcupado(true);
    setError(null);
    try {
      const listos: ArchivoListo[] = [];
      let video: VideoInfo | undefined;
      for (const [i, a] of archivos.entries()) {
        const file = new File([a.blob], a.nombre, { type: a.blob.type });
        if (a.tipo === "imagen") listos.push(await prepararImagen(file, `Imagen ${i + 1} de la pieza: ${a.nombre}`, 1200));
        else if (a.tipo === "pdf") listos.push(await prepararPdf(file));
        else {
          const r = await prepararVideo(file);
          listos.push(...r.cuadros);
          video = r.info;
        }
      }
      if (pesoTotal(listos) > LIMITE_PESO) throw new Error("La pieza pesa demasiado para revisarla de una vez. Revisa menos láminas.");
      sessionStorage.setItem("agencia-revisar", JSON.stringify({ archivos: listos, canal: entrada.canal, nicho: entrada.nicho, video }));
      router.push("/herramientas/revisar");
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo preparar la pieza.");
      setOcupado(false);
    }
  }

  return (
    <section className="ca-ver" aria-label={`Pieza: ${entrada.titulo}`}>
      <div className="ca-ver-head">
        <div>
          <span className="hr-campos-t">{entrada.fecha.split("-").reverse().join("/")} · {entrada.canal} · {entrada.nicho}</span>
          <h3>{entrada.titulo}</h3>
        </div>
        <button type="button" className="hr-boton claro" onClick={alCerrar}>Cerrar</button>
      </div>
      {archivos === null ? (
        <p className="es-pista">Cargando…</p>
      ) : archivos.length === 0 ? (
        <p className="es-pista">Los archivos de esta pieza no están en este navegador.</p>
      ) : (
        <div className="ca-ver-grid">
          {archivos.map((a, i) => (
            <figure key={a.url}>
              {a.tipo === "imagen" ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={a.url} alt={`${entrada.titulo}, imagen ${i + 1}`} />
              ) : a.tipo === "video" ? (
                <video src={a.url} controls playsInline />
              ) : (
                <a className="ca-ver-pdf" href={a.url} target="_blank" rel="noreferrer">Abrir PDF</a>
              )}
              <figcaption><a href={a.url} download={a.nombre}>Descargar {archivos.length > 1 ? i + 1 : ""}</a></figcaption>
            </figure>
          ))}
        </div>
      )}
      {error && <p className="hr-error">{error}</p>}
      <div className="es-botones">
        <button type="button" className="hr-boton" disabled={ocupado || !archivos?.length} onClick={aRevision}>{ocupado ? "Preparando…" : "Que Sol la revise"}</button>
      </div>
    </section>
  );
}
