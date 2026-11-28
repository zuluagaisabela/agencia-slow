"use client";

// Prepara en el navegador lo que se sube a las herramientas: reduce imágenes, lee PDF
// y saca fotogramas de un video (Claude no ve video ni oye audio: ve cuadros sueltos).

export type ArchivoListo = { tipo: "imagen" | "pdf"; media_type: string; data: string; etiqueta?: string; vista?: string; nombre: string };
export type VideoInfo = { duracion: number; ancho: number; alto: number };

const aBase64 = (blob: Blob) =>
  new Promise<string>((ok, mal) => {
    const r = new FileReader();
    r.onload = () => ok(String(r.result).split(",")[1] ?? "");
    r.onerror = () => mal(new Error("No se pudo leer el archivo."));
    r.readAsDataURL(blob);
  });

const lienzoAJpeg = (c: HTMLCanvasElement, calidad: number) =>
  new Promise<Blob>((ok, mal) => c.toBlob((b) => (b ? ok(b) : mal(new Error("No se pudo convertir la imagen."))), "image/jpeg", calidad));

function dibujar(fuente: CanvasImageSource, ancho: number, alto: number, lado: number) {
  const escala = Math.min(1, lado / Math.max(ancho, alto));
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(ancho * escala));
  c.height = Math.max(1, Math.round(alto * escala));
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.drawImage(fuente, 0, 0, c.width, c.height);
  return c;
}

export async function prepararImagen(file: File, etiqueta?: string, lado = 1400): Promise<ArchivoListo> {
  const bmp = await createImageBitmap(file);
  const c = dibujar(bmp, bmp.width, bmp.height, lado);
  bmp.close();
  const blob = await lienzoAJpeg(c, 0.82);
  return { tipo: "imagen", media_type: "image/jpeg", data: await aBase64(blob), etiqueta: etiqueta ?? `Imagen: ${file.name} (${c.width}×${c.height} px)`, vista: c.toDataURL("image/jpeg", 0.6), nombre: file.name };
}

export async function prepararPdf(file: File): Promise<ArchivoListo> {
  if (file.size > 3_000_000) throw new Error("El PDF pesa más de 3 MB. Expórtalo más liviano o sube capturas de las páginas.");
  return { tipo: "pdf", media_type: "application/pdf", data: await aBase64(file), etiqueta: `Documento PDF: ${file.name}`, nombre: file.name };
}

// Fotogramas: tres en los primeros 3 segundos (el gancho) y el resto repartidos hasta el final.
export async function prepararVideo(file: File, cuantos = 7): Promise<{ cuadros: ArchivoListo[]; info: VideoInfo }> {
  const url = URL.createObjectURL(file);
  const v = document.createElement("video");
  v.muted = true;
  v.playsInline = true;
  v.preload = "auto";
  v.src = url;
  try {
    await new Promise<void>((ok, mal) => {
      v.onloadeddata = () => ok();
      v.onerror = () => mal(new Error("El navegador no pudo abrir este video. Prueba con MP4."));
    });
    const dur = Number.isFinite(v.duration) ? v.duration : 0;
    const tiempos = new Set<number>([0.3, 1.5, 2.8].filter((t) => t < dur));
    const resto = Math.max(cuantos - tiempos.size, 1);
    for (let i = 1; i <= resto; i++) tiempos.add(Math.min(dur - 0.1, 3 + ((dur - 3) * i) / resto));
    const cuadros: ArchivoListo[] = [];
    for (const t of [...tiempos].filter((t) => t >= 0).sort((a, b) => a - b)) {
      await new Promise<void>((ok) => {
        v.onseeked = () => ok();
        v.currentTime = t;
      });
      const c = dibujar(v, v.videoWidth, v.videoHeight, 900);
      const blob = await lienzoAJpeg(c, 0.75);
      cuadros.push({ tipo: "imagen", media_type: "image/jpeg", data: await aBase64(blob), etiqueta: `Fotograma del video en el segundo ${t.toFixed(1)}`, vista: c.toDataURL("image/jpeg", 0.5), nombre: `${file.name} · ${t.toFixed(1)} s` });
    }
    return { cuadros, info: { duracion: dur, ancho: v.videoWidth, alto: v.videoHeight } };
  } finally {
    URL.revokeObjectURL(url);
  }
}

export const pesoTotal = (xs: ArchivoListo[]) => xs.reduce((s, x) => s + x.data.length, 0);
export const LIMITE_PESO = 3_900_000;

// Código de acceso compartido con el chat (se guarda solo en esta pestaña).
export const leerCodigo = () => (typeof window === "undefined" ? "" : sessionStorage.getItem("agencia-codigo") ?? "");
export const guardarCodigo = (c: string) => c && sessionStorage.setItem("agencia-codigo", c);
