"use client";

import { useState } from "react";

// Barras verticales de una serie (Reportes). Al pasar el cursor o enfocar una barra, se pinta en tinta y abajo aparece su detalle.
export type Barra = { clave: string; eje: string; etiqueta: string; detalle: string; alto: number; destacar?: boolean };

export default function GraficoBarras({ titulo, nota, barras, referencia }: { titulo: string; nota?: string; barras: Barra[]; referencia?: { alto: number; texto: string } }) {
  const [sel, setSel] = useState<string | null>(null);
  const activa = barras.find((b) => b.clave === sel);
  const columnas = { gridTemplateColumns: `repeat(${barras.length}, minmax(0, 1fr))` };

  return (
    <section className="rp-grafico">
      <div className="rp-sec-head">
        <h2 className="rp-h2">{titulo}</h2>
        {nota && <span className="rp-nota">{nota}</span>}
      </div>
      <div className="rp-barras" style={columnas} onMouseLeave={() => setSel(null)}>
        {referencia && (
          <div className="rp-ref" style={{ bottom: `${referencia.alto}%` }} aria-hidden>
            <span>{referencia.texto}</span>
          </div>
        )}
        {barras.map((b) => (
          <button
            key={b.clave}
            type="button"
            className="rp-barra"
            aria-label={`${b.etiqueta}: ${b.detalle}`}
            onMouseEnter={() => setSel(b.clave)}
            onFocus={() => setSel(b.clave)}
            onBlur={() => setSel(null)}
            onClick={() => setSel(b.clave)}
          >
            <span className={`${b.destacar ? "hot" : ""} ${sel === b.clave ? "on" : ""}`} style={{ height: `${b.alto}%` }} />
          </button>
        ))}
      </div>
      <div className="rp-eje" style={columnas} aria-hidden>
        {barras.map((b) => (
          <span key={b.clave}>{b.eje}</span>
        ))}
      </div>
      <div className="rp-detalle" aria-live="polite">
        {activa ? (
          <>
            <strong>{activa.etiqueta}</strong>
            <span>{activa.detalle}</span>
          </>
        ) : (
          <em>Toca o pasa el cursor por una barra para ver el detalle.</em>
        )}
      </div>
    </section>
  );
}
