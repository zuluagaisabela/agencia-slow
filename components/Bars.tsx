// Barras horizontales de una sola serie: un color, etiqueta directa y detalle al pasar el cursor.
type Fila = { etiqueta: string; valor: number; texto: string; destacar?: boolean; detalle?: string };

export default function Bars({ titulo, filas, nota }: { titulo: string; filas: Fila[]; nota?: string }) {
  const max = Math.max(...filas.map((f) => f.valor), 1);
  return (
    <figure className="bars">
      <figcaption className="bars-title">{titulo}</figcaption>
      <ul>
        {filas.map((f) => (
          <li key={f.etiqueta} className={f.destacar ? "is-hot" : undefined} title={f.detalle ?? `${f.etiqueta}: ${f.texto}`} tabIndex={0}>
            <span className="bars-label">{f.etiqueta}</span>
            <span className="bars-track">
              <span className="bars-fill" style={{ width: `${Math.max((f.valor / max) * 100, 1.5)}%` }} />
            </span>
            <span className="bars-value mono">{f.texto}</span>
          </li>
        ))}
      </ul>
      {nota && <p className="bars-note muted small">{nota}</p>}
    </figure>
  );
}
