"use client";

import { CON_FOTO, FOTOS, limpiarAjuste, type Ajuste, type Lamina } from "@/lib/estudio";

// Dibuja una lámina en un canvas con las fuentes y la paleta de SLOW, lista para descargar como PNG.

const INK = "#1D1F1E";
const PAPER = "#F8F6F2";
const ACC = "#B4563A";

const cache = new Map<string, Promise<HTMLImageElement>>();
export function cargarImagen(src: string) {
  if (!cache.has(src)) {
    cache.set(
      src,
      new Promise((ok, mal) => {
        const i = new Image();
        i.onload = () => ok(i);
        i.onerror = () => mal(new Error("No se pudo cargar la foto."));
        i.src = src;
      }),
    );
  }
  return cache.get(src)!;
}

let fuentes: { serif: string; sans: string; mono: string } | null = null;
export async function prepararFuentes() {
  if (fuentes) return fuentes;
  const cs = getComputedStyle(document.documentElement);
  const f = (v: string, alt: string) => cs.getPropertyValue(v).trim() || alt;
  fuentes = { serif: f("--f-serif", "Georgia, serif"), sans: f("--f-sans", "sans-serif"), mono: f("--f-mono", "monospace") };
  await Promise.all([
    document.fonts.load(`400 60px ${fuentes.serif}`),
    document.fonts.load(`italic 400 60px ${fuentes.serif}`),
    document.fonts.load(`400 24px ${fuentes.mono}`),
    document.fonts.load(`500 24px ${fuentes.sans}`),
  ]).catch(() => undefined);
  return fuentes;
}

function partir(ctx: CanvasRenderingContext2D, texto: string, ancho: number) {
  const lineas: string[] = [];
  for (const parrafo of texto.split("\n")) {
    let linea = "";
    for (const palabra of parrafo.split(/\s+/).filter(Boolean)) {
      const prueba = linea ? `${linea} ${palabra}` : palabra;
      if (ctx.measureText(prueba).width > ancho && linea) {
        lineas.push(linea);
        linea = palabra;
      } else linea = prueba;
    }
    if (linea) lineas.push(linea);
  }
  return lineas;
}

// Llena el formato con la foto, con zoom y encuadre (x positivo muestra más a la derecha; y positivo, más abajo).
function cubrir(ctx: CanvasRenderingContext2D, img: HTMLImageElement, w: number, h: number, a: Ajuste) {
  const e = Math.max(w / img.naturalWidth, h / img.naturalHeight) * a.zoom;
  const iw = img.naturalWidth * e;
  const ih = img.naturalHeight * e;
  const libreX = (iw - w) / 2;
  const libreY = (ih - h) / 2;
  ctx.drawImage(img, -libreX - (a.x / 100) * libreX, -libreY - (a.y / 100) * libreY, iw, ih);
  if (a.brillo || a.contraste || a.calidez || a.saturacion || a.bn) colorear(ctx, w, h, a);
}

// Color pixel a pixel (funciona igual en todos los navegadores, también en Safari).
function colorear(ctx: CanvasRenderingContext2D, w: number, h: number, a: Ajuste) {
  const img = ctx.getImageData(0, 0, w, h);
  const p = img.data;
  const b = a.brillo * 1.6;
  const c = 1 + (a.contraste / 50) * 0.6;
  const s = 1 + a.saturacion / 50;
  const t = a.calidez * 0.6;
  for (let i = 0; i < p.length; i += 4) {
    let r = (p[i] - 128) * c + 128 + b + t;
    let g = (p[i + 1] - 128) * c + 128 + b + t * 0.15;
    let bl = (p[i + 2] - 128) * c + 128 + b - t;
    const l = 0.299 * r + 0.587 * g + 0.114 * bl;
    if (a.bn) r = g = bl = l;
    else if (s !== 1) {
      r = l + (r - l) * s;
      g = l + (g - l) * s;
      bl = l + (bl - l) * s;
    }
    p[i] = r;
    p[i + 1] = g;
    p[i + 2] = bl;
  }
  ctx.putImageData(img, 0, 0);
}

export const fuenteDeFoto = (l: Lamina) => (l.foto === "propia" ? l.fotoPropia : l.foto === "ninguna" ? undefined : FOTOS.find((x) => x.id === l.foto)?.src);

// Medidas para arrastrar la foto: cuánto se puede mover en cada eje (en px del formato).
export async function margenFoto(l: Lamina, w: number, h: number) {
  const src = fuenteDeFoto(l);
  if (!src) return { x: 0, y: 0 };
  const img = await cargarImagen(src);
  const e = Math.max(w / img.naturalWidth, h / img.naturalHeight) * (l.ajuste?.zoom ?? 1);
  return { x: (img.naturalWidth * e - w) / 2, y: (img.naturalHeight * e - h) / 2 };
}

const turnos = new WeakMap<HTMLCanvasElement, number>();

function pastilla(ctx: CanvasRenderingContext2D, texto: string, x: number, y: number, maxW: number, fondo: string, color: string, borde?: string) {
  const pad = 16;
  const lineas = partir(ctx, texto, maxW - pad * 2).slice(0, 3);
  const lh = 34;
  const w = Math.min(maxW, Math.max(...lineas.map((l) => ctx.measureText(l).width)) + pad * 2);
  const h = lineas.length * lh + pad * 1.2;
  ctx.fillStyle = fondo;
  ctx.fillRect(x, y, w, h);
  if (borde) {
    ctx.strokeStyle = borde;
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
  }
  ctx.fillStyle = color;
  lineas.forEach((l, i) => ctx.fillText(l, x + pad, y + pad * 0.6 + lh * (i + 0.78)));
  return h;
}

export async function dibujarLamina(canvas: HTMLCanvasElement, l: Lamina, w: number, h: number, numero?: string) {
  // Cada dibujo tiene turno: si llega otro mientras se cargan fuentes o foto, el viejo se descarta.
  const turno = (turnos.get(canvas) ?? 0) + 1;
  turnos.set(canvas, turno);
  const f = await prepararFuentes();
  const src = fuenteDeFoto(l);
  const conFoto = CON_FOTO.has(l.plantilla);
  let foto: HTMLImageElement | null = null;
  if (conFoto && src) foto = await cargarImagen(src).catch(() => null);
  if (turnos.get(canvas) !== turno) return;
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  const M = 80;
  // En historias 9:16, Instagram tapa arriba (perfil) y abajo (responder): el texto se queda en la zona visible.
  const historia = h > w * 1.5;
  const MA = historia ? 240 : M;
  const MB = historia ? 300 : M;

  // Fondo
  const fondo = { oscura: INK, terracota: ACC, papel: PAPER, "foto-oscura": INK, "foto-clara": PAPER }[l.plantilla];
  ctx.fillStyle = fondo;
  ctx.fillRect(0, 0, w, h);
  if (foto) cubrir(ctx, foto, w, h, limpiarAjuste(l.ajuste));
  const claro = l.plantilla === "foto-clara" || l.plantilla === "papel";
  const texto = claro ? INK : PAPER;
  const acento = l.plantilla === "terracota" ? INK : claro ? ACC : "#F0B49A";

  // Medidas del bloque de abajo
  const tam = Math.round(w * (h > w * 1.5 ? 0.085 : 0.078));
  ctx.font = `400 ${tam}px ${f.serif}`;
  const lt = partir(ctx, l.titular, w - M * 2);
  ctx.font = `italic 400 ${tam}px ${f.serif}`;
  const la = partir(ctx, l.acento, w - M * 2);
  const lh = tam * 1.08;
  const altoTitulo = (lt.length + la.length) * lh;
  const altoLlamado = l.llamado ? 70 : 0;
  const altoFuente = l.fuente ? 44 : 0;
  const base = h - MB;
  const arriba = base - altoFuente - altoLlamado - altoTitulo;

  // Degradado para leer sobre la foto
  if (foto) {
    const g = ctx.createLinearGradient(0, arriba - 260, 0, h);
    const c = l.plantilla === "foto-oscura" ? "29,31,30" : "248,246,242";
    g.addColorStop(0, `rgba(${c},0)`);
    g.addColorStop(0.35, `rgba(${c},${l.plantilla === "foto-oscura" ? 0.62 : 0.86})`);
    g.addColorStop(1, `rgba(${c},${l.plantilla === "foto-oscura" ? 0.9 : 0.97})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, arriba - 260, w, h - arriba + 260);
  }

  // Marca y etiqueta
  ctx.textBaseline = "alphabetic";
  const sobreFoto = Boolean(foto);
  if (sobreFoto) {
    const alto = MA + 120;
    const g = ctx.createLinearGradient(0, 0, 0, alto);
    const c = l.plantilla === "foto-oscura" ? "29,31,30" : "248,246,242";
    g.addColorStop(0, `rgba(${c},0.55)`);
    g.addColorStop(1, `rgba(${c},0)`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, alto);
  }
  ctx.fillStyle = texto;
  ctx.font = `400 46px ${f.serif}`;
  ctx.letterSpacing = "6px";
  ctx.fillText("SLOW", M, MA + 34);
  ctx.letterSpacing = "4px";
  ctx.font = `400 22px ${f.mono}`;
  ctx.textAlign = "right";
  ctx.fillText((numero ? `${numero} · ` : "") + l.etiqueta.toUpperCase(), w - M, MA + 28);
  ctx.textAlign = "left";
  ctx.letterSpacing = "0px";

  // Dato: pastilla arriba (con foto) o recuadro sobre el titular (sin foto)
  if (l.dato) {
    ctx.font = `500 26px ${f.mono}`;
    if (sobreFoto) pastilla(ctx, l.dato, M, MA + 70, w - M * 2, "rgba(248,246,242,0.94)", INK);
    else {
      const borde = claro ? "rgba(29,31,30,0.35)" : "rgba(248,246,242,0.55)";
      ctx.font = `500 26px ${f.mono}`;
      const n = partir(ctx, l.dato, w - M * 2 - 32).slice(0, 3).length;
      pastilla(ctx, l.dato, M, arriba - 40 - (n * 34 + 19), w - M * 2, "rgba(0,0,0,0)", texto, borde);
    }
  }

  // Titular y acento
  let y = arriba + tam * 0.9;
  ctx.fillStyle = texto;
  ctx.font = `400 ${tam}px ${f.serif}`;
  for (const linea of lt) {
    ctx.fillText(linea, M, y);
    y += lh;
  }
  ctx.fillStyle = acento;
  ctx.font = `italic 400 ${tam}px ${f.serif}`;
  for (const linea of la) {
    ctx.fillText(linea, M, y);
    y += lh;
  }

  // Llamado a la acción
  if (l.llamado) {
    ctx.font = `500 28px ${f.sans}`;
    ctx.fillStyle = l.plantilla === "terracota" ? INK : claro ? ACC : "#F0B49A";
    ctx.fillText(partir(ctx, l.llamado, w - M * 2)[0] ?? "", M, y + 14);
  }

  // Fuente del dato
  if (l.fuente) {
    ctx.font = `400 19px ${f.mono}`;
    ctx.fillStyle = claro ? "rgba(29,31,30,0.6)" : "rgba(248,246,242,0.7)";
    ctx.fillText(`Fuente: ${l.fuente}`.slice(0, 90), M, h - MB + 8);
  }
}

export const descargar = (canvas: HTMLCanvasElement, nombre: string) =>
  new Promise<void>((ok) =>
    canvas.toBlob((b) => {
      if (!b) return ok();
      const a = document.createElement("a");
      a.href = URL.createObjectURL(b);
      a.download = nombre;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      ok();
    }, "image/png"),
  );

export const miniatura = (canvas: HTMLCanvasElement) => {
  const c = document.createElement("canvas");
  const e = 160 / canvas.width;
  c.width = 160;
  c.height = Math.round(canvas.height * e);
  c.getContext("2d")!.drawImage(canvas, 0, 0, c.width, c.height);
  return c.toDataURL("image/jpeg", 0.7);
};

// Achica una foto subida (máx. `lado` px) y la devuelve como JPEG en dataURL.
export async function achicarFoto(fuente: File | string, lado = 2000, calidad = 0.9) {
  const bmp = typeof fuente === "string" ? await cargarImagen(fuente) : await createImageBitmap(fuente);
  const w0 = "naturalWidth" in bmp ? bmp.naturalWidth : bmp.width;
  const h0 = "naturalHeight" in bmp ? bmp.naturalHeight : bmp.height;
  const e = Math.min(1, lado / Math.max(w0, h0));
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w0 * e));
  c.height = Math.max(1, Math.round(h0 * e));
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.drawImage(bmp, 0, 0, c.width, c.height);
  if ("close" in bmp) bmp.close();
  return c.toDataURL("image/jpeg", calidad);
}

// Dibuja una lámina aparte y la devuelve en JPEG (dataURL), al ancho pedido.
export async function laminaEnJpeg(l: Lamina, w: number, h: number, numero?: string, ancho = w, calidad = 0.88) {
  const c = document.createElement("canvas");
  await dibujarLamina(c, l, w, h, numero);
  if (ancho >= w) return c.toDataURL("image/jpeg", calidad);
  const m = document.createElement("canvas");
  m.width = ancho;
  m.height = Math.round((h * ancho) / w);
  m.getContext("2d")!.drawImage(c, 0, 0, m.width, m.height);
  return m.toDataURL("image/jpeg", calidad);
}

export const base64DeDataUrl = (d: string) => d.split(",")[1] ?? "";

// PDF hecho a mano: una página por lámina, cada una con su JPEG (sirve para los documentos de LinkedIn).
export function pdfDeJpegs(paginas: { jpeg: string; w: number; h: number }[]) {
  const enc = new TextEncoder();
  const partes: Uint8Array[] = [];
  const offsets: number[] = [];
  let largo = 0;
  const poner = (x: string | Uint8Array) => {
    const b = typeof x === "string" ? enc.encode(x) : x;
    partes.push(b);
    largo += b.length;
  };
  const objeto = (n: number, cuerpo: () => void) => {
    offsets[n] = largo;
    poner(`${n} 0 obj\n`);
    cuerpo();
    poner("\nendobj\n");
  };
  poner("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");
  const n = paginas.length;
  const hijos = paginas.map((_, i) => `${3 + i * 3} 0 R`).join(" ");
  objeto(1, () => poner("<< /Type /Catalog /Pages 2 0 R >>"));
  objeto(2, () => poner(`<< /Type /Pages /Kids [${hijos}] /Count ${n} >>`));
  paginas.forEach((p, i) => {
    const pag = 3 + i * 3;
    const W = Math.round(p.w / 2);
    const H = Math.round(p.h / 2);
    const bin = Uint8Array.from(atob(base64DeDataUrl(p.jpeg)), (ch) => ch.charCodeAt(0));
    const contenido = `q ${W} 0 0 ${H} 0 0 cm /Im0 Do Q`;
    objeto(pag, () => poner(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /XObject << /Im0 ${pag + 1} 0 R >> >> /Contents ${pag + 2} 0 R >>`));
    objeto(pag + 1, () => {
      poner(`<< /Type /XObject /Subtype /Image /Width ${p.w} /Height ${p.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${bin.length} >>\nstream\n`);
      poner(bin);
      poner("\nendstream");
    });
    objeto(pag + 2, () => poner(`<< /Length ${contenido.length} >>\nstream\n${contenido}\nendstream`));
  });
  const total = 3 + n * 3;
  const xref = largo;
  poner(`xref\n0 ${total}\n0000000000 65535 f \n`);
  for (let i = 1; i < total; i++) poner(`${String(offsets[i]).padStart(10, "0")} 00000 n \n`);
  poner(`trailer\n<< /Size ${total} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);
  return new Blob(partes as BlobPart[], { type: "application/pdf" });
}

export function bajarBlob(b: Blob, nombre: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(b);
  a.download = nombre;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
