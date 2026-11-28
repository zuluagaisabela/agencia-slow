"use client";

import { useState } from "react";

const CRITERIOS = [
  { p: 15, t: "El conjunto de anuncios le habla a un solo nicho (no mezcla compradores y donantes)." },
  { p: 15, t: "El objetivo es clientes potenciales o conversaciones, no interacción ni alcance." },
  { p: 10, t: "Las ubicaciones se eligieron a mano según el nicho (Instagram para prescriptores, sin feed de Facebook por defecto)." },
  { p: 10, t: "Excluye intereses de donación, moda sostenible y ropa de segunda mano." },
  { p: 10, t: "Usa máximo 2 o 3 filtros, para que el público no quede demasiado pequeño." },
  { p: 10, t: "Para compradores, el anuncio engancha con el acabado y el diseño, no con el reciclaje." },
  { p: 10, t: "El destino separa públicos: página de la web con UTM o menú de WhatsApp con opciones." },
  { p: 10, t: "El enlace lleva código de origen (UTM o código en el mensaje de WhatsApp)." },
  { p: 5, t: "Las etiquetas de WhatsApp (Lead A, Lead B, Remodelación, Residuos, Anuncio) están listas." },
  { p: 5, t: "Toda cifra ambiental del anuncio tiene soporte guardado (Decreto 1369 de 2014)." },
];

// Rúbrica de segmentación: panel de puntaje fijo (en escritorio) + 10 criterios.
export default function Rubrica() {
  const [ok, setOk] = useState<boolean[]>(CRITERIOS.map(() => false));
  const total = CRITERIOS.reduce((s, c, i) => s + (ok[i] ? c.p : 0), 0);
  const nivel = total >= 85 ? "ok" : total >= 60 ? "warn" : "bad";
  const veredicto = total >= 85 ? "Lista para publicar" : total >= 60 ? "Ajusta lo que falta antes de pagar" : "No la publiques todavía";
  return (
    <div className="rb-wrap">
    <div className="rb">
      <div className={`rb-panel ${nivel}`}>
        <span className="rb-eyebrow">Puntaje</span>
        <span className="rb-total" aria-live="polite">
          <strong>{total}</strong> <span>/ 100</span>
        </span>
        <span className="rb-barra"><i style={{ width: `${total}%` }} /></span>
        <span className="rb-veredicto">{veredicto}</span>
        <button type="button" onClick={() => setOk(CRITERIOS.map(() => false))}>Reiniciar</button>
      </div>
      <ul className="rb-lista">
        {CRITERIOS.map((c, i) => (
          <li key={c.t}>
            <label>
              <input type="checkbox" checked={ok[i]} onChange={() => setOk(ok.map((v, j) => (j === i ? !v : v)))} />
              <span>{c.t}</span>
              <em>{c.p}</em>
            </label>
          </li>
        ))}
      </ul>
    </div>
    </div>
  );
}
