"use client";

import { useRef, useState } from "react";
import { prepararImagen, prepararPdf, prepararVideo, pesoTotal, LIMITE_PESO, type ArchivoListo, type VideoInfo } from "./archivos";

// Zona para soltar o elegir archivos: imágenes, PDF y video. Muestra miniaturas y el peso total.
export default function Subida({
  archivos,
  setArchivos,
  setVideo,
  aceptaVideo = true,
  aceptaPdf = true,
  ayuda,
}: {
  archivos: ArchivoListo[];
  setArchivos: (a: ArchivoListo[]) => void;
  setVideo?: (v: VideoInfo | null) => void;
  aceptaVideo?: boolean;
  aceptaPdf?: boolean;
  ayuda: string;
}) {
  const entrada = useRef<HTMLInputElement>(null);
  const [preparando, setPreparando] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);
  const [encima, setEncima] = useState(false);

  const acepta = ["image/*", aceptaPdf && "application/pdf", aceptaVideo && "video/*"].filter(Boolean).join(",");

  async function agregar(lista: FileList | null) {
    if (!lista?.length) return;
    setPreparando(true);
    setAviso(null);
    const nuevos: ArchivoListo[] = [];
    try {
      for (const f of Array.from(lista)) {
        if (f.type.startsWith("image/")) nuevos.push(await prepararImagen(f, `Imagen ${archivos.length + nuevos.length + 1}: ${f.name}`));
        else if (aceptaPdf && f.type === "application/pdf") nuevos.push(await prepararPdf(f));
        else if (aceptaVideo && f.type.startsWith("video/")) {
          const { cuadros, info } = await prepararVideo(f);
          nuevos.push(...cuadros);
          setVideo?.(info);
        } else setAviso(`“${f.name}” no es un formato que se pueda revisar.`);
      }
      const todos = [...archivos, ...nuevos];
      if (pesoTotal(todos) > LIMITE_PESO) setAviso("Ya hay demasiado peso: quita algún archivo antes de enviar.");
      setArchivos(todos);
    } catch (e) {
      setAviso(e instanceof Error ? e.message : "No se pudo preparar el archivo.");
    } finally {
      setPreparando(false);
      if (entrada.current) entrada.current.value = "";
    }
  }

  const peso = pesoTotal(archivos);
  return (
    <div className="su">
      <div
        className={`su-zona ${encima ? "encima" : ""}`}
        onDragOver={(e) => {
          e.preventDefault();
          setEncima(true);
        }}
        onDragLeave={() => setEncima(false)}
        onDrop={(e) => {
          e.preventDefault();
          setEncima(false);
          agregar(e.dataTransfer.files);
        }}
      >
        <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M12 16V4m0 0-4 4m4-4 4 4M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" />
        </svg>
        <p><strong>Suelta aquí tus archivos</strong> o <button type="button" onClick={() => entrada.current?.click()}>elígelos</button></p>
        <span>{ayuda}</span>
        <input ref={entrada} type="file" accept={acepta} multiple hidden onChange={(e) => agregar(e.target.files)} />
      </div>
      {preparando && <p className="su-estado">Preparando archivos…</p>}
      {aviso && <p className="su-aviso">{aviso}</p>}
      {archivos.length > 0 && (
        <div className="su-lista">
          {archivos.map((a, i) => (
            <figure key={a.nombre + i}>
              {a.vista ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={a.vista} alt="" />
              ) : (
                <span className="su-pdf">PDF</span>
              )}
              <figcaption title={a.nombre}>{a.nombre}</figcaption>
              <button type="button" aria-label={`Quitar ${a.nombre}`} onClick={() => setArchivos(archivos.filter((_, j) => j !== i))}>×</button>
            </figure>
          ))}
          <p className="su-peso">{archivos.length} archivo{archivos.length === 1 ? "" : "s"} · {(peso / 1_330_000).toFixed(1)} de 2,9 MB</p>
        </div>
      )}
    </div>
  );
}
