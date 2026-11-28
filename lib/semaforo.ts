// Semáforo de Tomás: clasifica cada publicación con reglas fijas y explicables, relativas a la propia cuenta.
// Éxito: alcance ≥ 1,5× la mediana o guardados ≥ 2× el promedio de guardados.
// Mejorar: alcance < 0,75× la mediana y ningún guardado.
// Normal: el resto.

export type Estado = "Éxito · repetir" | "Normal" | "Mejorar";
export type Lectura = { estado: Estado; porque: string; accion: string };
type Entrada = { alcance: number | null; guardados: number | null; tipo: string; pilar?: string };

export const mediana = (xs: number[]) => {
  const o = [...xs].sort((a, b) => a - b);
  return o.length ? o[Math.floor(o.length / 2)] : 0;
};

const x = (n: number) => n.toLocaleString("es-CO", { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + "x";

export function semaforo(posts: Entrada[]): Lectura[] {
  const conAlcance = posts.map((p) => p.alcance ?? 0).filter((n) => n > 0);
  const med = mediana(conAlcance);
  const conGuardados = posts.filter((p) => p.guardados !== null);
  const promG = conGuardados.length ? conGuardados.reduce((s, p) => s + (p.guardados ?? 0), 0) / conGuardados.length : 0;

  return posts.map((p) => {
    const m = med && p.alcance ? p.alcance / med : 0;
    const g = p.guardados ?? 0;
    const muchosG = p.guardados !== null && promG > 0 && g >= promG * 2;
    const material = p.pilar === "Material y piezas";
    if (m >= 1.5 || muchosG) {
      const razones = [m >= 1.5 ? `llegó a ${x(m)} lo normal de la cuenta` : "", muchosG ? `${g} guardados, el doble del promedio` : ""].filter(Boolean).join(" y ");
      return {
        estado: "Éxito · repetir",
        porque: `${razones[0].toUpperCase()}${razones.slice(1)}.`,
        accion: material
          ? `Repetir: ${p.tipo.toLowerCase()} del material de cerca. Es candidato a pauta para arquitectos e interioristas.`
          : `Repetir el formato (${p.tipo.toLowerCase()}) y llevarlo a la pauta del nicho que corresponda.`,
      };
    }
    if (m > 0 && m < 0.75 && g === 0 && p.guardados !== null) {
      return {
        estado: "Mejorar",
        porque: `Llegó a ${x(m)} lo normal y nadie la guardó.`,
        accion: "Abrir con el material de cerca y un dato corto en la primera imagen; dejar la historia del proyecto para después.",
      };
    }
    return {
      estado: "Normal",
      porque: m ? `Alcance cerca de lo normal (${x(m)})${p.guardados !== null ? ` y ${g} guardado${g === 1 ? "" : "s"}` : ""}.` : "Sin datos suficientes para compararla.",
      accion: "Probar el gancho visual en la primera imagen: textura de cerca o el espacio terminado.",
    };
  });
}

// Qué formato le funciona a la cuenta: promedio de alcance y guardados por grupo.
export function formatos<T extends { alcance: number; guardados: number }>(posts: T[], grupo: (p: T) => string) {
  const g = new Map<string, T[]>();
  for (const p of posts) g.set(grupo(p), [...(g.get(grupo(p)) ?? []), p]);
  return [...g.entries()]
    .map(([nombre, xs]) => ({
      nombre,
      n: xs.length,
      alcance: Math.round(xs.reduce((s, p) => s + p.alcance, 0) / xs.length),
      guardados: xs.reduce((s, p) => s + p.guardados, 0) / xs.length,
    }))
    .sort((a, b) => b.guardados - a.guardados || b.alcance - a.alcance);
}
