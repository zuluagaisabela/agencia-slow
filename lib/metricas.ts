import { CAMPANAS } from "./data";

// Métricas de pauta calculadas (no estimadas) y comparadas con la línea base real de SLOW (Meta Ads, 14 oct – 12 nov 2026).
export type Corrida = { gasto?: number; impresiones?: number; alcance?: number; clics?: number; resultados?: number };
export type Metrica = { nombre: string; valor: number | null; texto: string; base: string; lectura: string };

const cop = (n: number) => "COP " + Math.round(n).toLocaleString("es-CO");
const pct = (n: number) => n.toLocaleString("es-CO", { maximumFractionDigits: 2 }) + " %";

const wa = CAMPANAS.find((c) => c.nombre.startsWith("WhatsApp"))!;
const web = CAMPANAS.find((c) => c.objetivo === "Tráfico a la web")!;

export const LINEA_BASE = {
  ctrWa: wa.ctr,
  ctrWeb: web.ctr,
  cpmWa: wa.cpm,
  cpmWeb: web.cpm,
  costoConversacion: wa.costoResultado,
  frecuenciaWa: wa.frecuencia,
};

export function calcular(c: Corrida): Metrica[] {
  const ok = (n?: number) => typeof n === "number" && Number.isFinite(n) && n > 0;
  const out: Metrica[] = [];
  if (ok(c.clics) && ok(c.impresiones)) {
    const v = (c.clics! / c.impresiones!) * 100;
    out.push({
      nombre: "CTR (clics ÷ impresiones)",
      valor: v,
      texto: pct(v),
      base: `${pct(wa.ctr)} en WhatsApp revestimientos · ${pct(web.ctr)} en el carrusel de regalos`,
      lectura: v >= web.ctr ? "Al nivel del mejor anuncio de SLOW." : v > wa.ctr ? "Mejor que la campaña de WhatsApp, por debajo del carrusel." : "Igual o peor que la campaña que se llevó el 46 % de la pauta.",
    });
  }
  if (ok(c.gasto) && ok(c.impresiones)) {
    const v = (c.gasto! / c.impresiones!) * 1000;
    out.push({
      nombre: "CPM (costo por mil impresiones)",
      valor: v,
      texto: cop(v),
      base: `${cop(wa.cpm)} en WhatsApp revestimientos · ${cop(web.cpm)} en el carrusel`,
      lectura: v > wa.cpm ? "Más caro que la campaña de WhatsApp: revisa si el público es demasiado pequeño." : "Dentro del rango que ya pagó SLOW.",
    });
  }
  if (ok(c.gasto) && ok(c.resultados)) {
    const v = c.gasto! / c.resultados!;
    out.push({
      nombre: "Costo por resultado",
      valor: v,
      texto: cop(v),
      base: `${cop(wa.costoResultado)} por conversación de WhatsApp (sin saber cuántas eran compradores)`,
      lectura: "Solo vale si el resultado es un cliente con proyecto (Lead A). Cruza con las etiquetas de WhatsApp.",
    });
  }
  if (ok(c.impresiones) && ok(c.alcance)) {
    const v = c.impresiones! / c.alcance!;
    out.push({
      nombre: "Frecuencia (impresiones ÷ alcance)",
      valor: v,
      texto: v.toLocaleString("es-CO", { maximumFractionDigits: 2 }),
      base: `${wa.frecuencia.toLocaleString("es-CO")} en WhatsApp revestimientos`,
      lectura: v > 3 ? "La misma persona ve el anuncio muchas veces: cambia la pieza o amplía el público." : "Normal para una prueba.",
    });
  }
  return out;
}
