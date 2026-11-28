// Estudio de piezas: tipos, biblioteca de fotos de SLOW y plantillas.
// Fotos permitidas: sin alcohol ni marcas de terceros (no se usan bano.jpg ni meson.jpg).

export const FOTOS = [
  { id: "textura", src: "/img/textura.jpg", t: "Textura de cerca" },
  { id: "hero", src: "/img/hero.jpg", t: "Revestimiento en relieve, esquina con sofá" },
  { id: "sala", src: "/img/sala.jpg", t: "Pieza de revestimiento en una sala" },
  { id: "liso", src: "/img/liso.jpg", t: "Revestimiento tipo ladrillo con fibras y florero" },
  { id: "muro", src: "/img/muro.jpg", t: "Muro revestido" },
  { id: "comedor", src: "/img/comedor.jpg", t: "Mesa de comedor en concreto con fibras" },
  { id: "objetos", src: "/img/objetos.jpg", t: "Objetos: floreros y piezas pequeñas" },
] as const;
export type FotoId = (typeof FOTOS)[number]["id"];

export const PLANTILLAS = [
  { id: "foto-oscura", t: "Foto con franja oscura" },
  { id: "foto-clara", t: "Foto con franja clara" },
  { id: "oscura", t: "Fondo tinta" },
  { id: "terracota", t: "Fondo terracota" },
  { id: "papel", t: "Fondo papel" },
] as const;
export type PlantillaId = (typeof PLANTILLAS)[number]["id"];

export const FORMATOS = [
  { id: "4:5", t: "Feed 4:5", w: 1080, h: 1350 },
  { id: "1:1", t: "Cuadrado 1:1", w: 1080, h: 1080 },
  { id: "9:16", t: "Historia 9:16", w: 1080, h: 1920 },
] as const;
export type FormatoId = (typeof FORMATOS)[number]["id"];

// Ajustes de la foto: encuadre (x, y de -100 a 100; zoom de 1 a 3) y color (-50 a 50).
export type Ajuste = { x: number; y: number; zoom: number; brillo: number; contraste: number; calidez: number; saturacion: number; bn: boolean };
export const AJUSTE_BASE: Ajuste = { x: 0, y: 0, zoom: 1, brillo: 0, contraste: 0, calidez: 0, saturacion: 0, bn: false };
const entre = (v: unknown, min: number, max: number, base: number) => {
  const n = Number(v);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : base;
};
export const limpiarAjuste = (a: Partial<Ajuste> = {}): Ajuste => ({
  x: Math.round(entre(a.x, -100, 100, 0)),
  y: Math.round(entre(a.y, -100, 100, 0)),
  zoom: Math.round(entre(a.zoom, 1, 3, 1) * 100) / 100,
  brillo: Math.round(entre(a.brillo, -50, 50, 0)),
  contraste: Math.round(entre(a.contraste, -50, 50, 0)),
  calidez: Math.round(entre(a.calidez, -50, 50, 0)),
  saturacion: Math.round(entre(a.saturacion, -50, 50, 0)),
  bn: Boolean(a.bn),
});
export const CON_FOTO = new Set<string>(["foto-oscura", "foto-clara"]);

// Fotos que sube la persona (se guardan en este navegador).
export type MiFoto = { id: string; nombre: string; src: string };

export type Lamina = {
  id: string;
  ajuste?: Ajuste;
  plantilla: PlantillaId;
  foto: FotoId | "propia" | "ninguna";
  fotoPropia?: string; // dataURL de una foto subida
  etiqueta: string; // arriba a la derecha, p. ej. "Materialidad"
  titular: string;
  acento: string; // segunda parte del titular, en itálica de color
  dato: string;
  fuente: string;
  llamado: string;
};

export const nuevaLamina = (p: Partial<Lamina> = {}): Lamina => ({
  id: Math.random().toString(36).slice(2, 9),
  plantilla: "foto-oscura",
  foto: "textura",
  etiqueta: "Materialidad",
  titular: "Ninguna pieza",
  acento: "es igual a otra.",
  dato: "Acabado pulido: apto para áreas húmedas",
  fuente: "Ficha técnica de SLOW",
  llamado: "Pide tu muestra · slowreciclaje.com",
  ...p,
});

// ---- Calendario (se guarda en este navegador) ----------------------------------
export type EstadoPieza = "Idea" | "En diseño" | "Lista" | "Publicada";
export type Entrada = { id: string; fecha: string; titulo: string; canal: string; nicho: string; estado: EstadoPieza; vista?: string; subida?: boolean; tipo?: "carrusel" | "imagen" | "video" | "pdf" };
const CLAVE = "agencia-calendario-v1";

export const leerCalendario = (): Entrada[] => {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(CLAVE) ?? "[]");
  } catch {
    return [];
  }
};
export const guardarCalendario = (xs: Entrada[]) => {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(xs));
    return true;
  } catch {
    return false; // el navegador se quedó sin espacio (miniaturas)
  }
};
