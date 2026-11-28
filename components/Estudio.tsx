"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AJUSTE_BASE, CON_FOTO, FOTOS, FORMATOS, PLANTILLAS, limpiarAjuste, nuevaLamina, type Ajuste, type FormatoId, type Lamina, type MiFoto } from "@/lib/estudio";
import { achicarFoto, bajarBlob, base64DeDataUrl, cargarImagen, descargar, dibujarLamina, fuenteDeFoto, laminaEnJpeg, margenFoto, miniatura, pdfDeJpegs } from "./lienzo";
import { guardarCodigo, leerCodigo } from "./archivos";
import { guardar, leerGuardado } from "./guardado";

const NICHOS = ["Arquitectos e interioristas", "Empresas con residuo textil", "Personas que remodelan", "Regalos corporativos"];
const CANALES = ["Instagram · carrusel", "Instagram · post 4:5", "Instagram · historia", "LinkedIn · documento"];
const CANAL_REVISION: Record<string, string> = {
  "Instagram · carrusel": "Instagram · carrusel",
  "Instagram · post 4:5": "Instagram · post 4:5",
  "Instagram · historia": "Instagram · historia",
  "LinkedIn · documento": "LinkedIn · post o documento",
};
const DESLIZADORES: { k: Exclude<keyof Ajuste, "bn">; t: string; min: number; max: number; paso: number }[] = [
  { k: "zoom", t: "Acercar", min: 1, max: 3, paso: 0.05 },
  { k: "x", t: "Mover a los lados", min: -100, max: 100, paso: 1 },
  { k: "y", t: "Mover arriba o abajo", min: -100, max: 100, paso: 1 },
  { k: "brillo", t: "Brillo", min: -50, max: 50, paso: 1 },
  { k: "contraste", t: "Contraste", min: -50, max: 50, paso: 1 },
  { k: "calidez", t: "Calidez", min: -50, max: 50, paso: 1 },
  { k: "saturacion", t: "Saturación", min: -50, max: 50, paso: 1 },
];
const CLAVE = "estudio-v1";
const MAX_MIAS = 12;

const inicio = () => [
  nuevaLamina(),
  nuevaLamina({ plantilla: "papel", foto: "ninguna", etiqueta: "Ficha técnica", titular: "Todo para especificarlo,", acento: "en un PDF.", dato: "2 acabados: tela expuesta y tela pulida", fuente: "Web de SLOW · Revestimientos", llamado: "" }),
  nuevaLamina({ plantilla: "foto-clara", foto: "hero", etiqueta: "Materialidad", titular: "El acabado que tus clientes", acento: "van a preguntar.", dato: "11 referencias desde COP 155.000/m²", fuente: "Web de SLOW · Revestimientos", llamado: "Pide tu muestra · slowreciclaje.com" }),
];

type Guardado = { laminas: Lamina[]; misFotos: MiFoto[]; formato: FormatoId; copy: string; nicho: string; canal: string; tema: string };
export type PiezaLista = { titulo: string; canal: string; nicho: string; vista: string };

async function pedir<T>(url: string, cuerpo: unknown): Promise<T> {
  const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(cuerpo) });
  const j = await r.json().catch(() => ({ error: "La respuesta no se pudo leer." }));
  if (!r.ok) throw new Error(j.error ?? "Sol no pudo hacerlo. Intenta de nuevo.");
  return j as T;
}

export default function Estudio({ enVivo, pideCodigo, alAgregar }: { enVivo: boolean; pideCodigo: boolean; alAgregar: (p: PiezaLista, fecha: string) => void }) {
  const router = useRouter();
  const [laminas, setLaminas] = useState<Lamina[]>(inicio);
  const [misFotos, setMisFotos] = useState<MiFoto[]>([]);
  const [sel, setSel] = useState(0);
  const [formato, setFormato] = useState<FormatoId>("4:5");
  const [canal, setCanal] = useState(CANALES[0]);
  const [nicho, setNicho] = useState(NICHOS[0]);
  const [tema, setTema] = useState("");
  const [copy, setCopy] = useState("");
  const [usarMias, setUsarMias] = useState(true);
  const [avisos, setAvisos] = useState<string[]>([]);
  const [codigo, setCodigo] = useState("");
  const [ocupado, setOcupado] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [nota, setNota] = useState<string | null>(null);
  const [pedido, setPedido] = useState("");
  const [antes, setAntes] = useState<{ lamina: Lamina; i: number; que: string } | null>(null);
  const [fecha, setFecha] = useState("");
  const [hecho, setHecho] = useState<string | null>(null);
  const [cargado, setCargado] = useState(false);
  const [margen, setMargen] = useState({ x: 0, y: 0 });
  const lienzo = useRef<HTMLCanvasElement>(null);
  const subir = useRef<HTMLInputElement>(null);
  const arrastre = useRef<{ x: number; y: number; a: Ajuste; escala: number } | null>(null);

  const f = FORMATOS.find((x) => x.id === formato)!;
  const idx = Math.min(sel, laminas.length - 1);
  const l = laminas[idx];
  const numero = (i: number) => (laminas.length > 1 ? `${i + 1}/${laminas.length}` : undefined);
  const src = fuenteDeFoto(l);
  const puedeAjustar = CON_FOTO.has(l.plantilla) && Boolean(src);
  const ajuste = limpiarAjuste(l.ajuste);

  // Recupera el trabajo guardado en este navegador.
  useEffect(() => {
    setCodigo(leerCodigo());
    leerGuardado<Guardado>(CLAVE).then((g) => {
      if (g?.laminas?.length) {
        setLaminas(g.laminas);
        setMisFotos(g.misFotos ?? []);
        if (FORMATOS.some((x) => x.id === g.formato)) setFormato(g.formato);
        setCopy(g.copy ?? "");
        if (NICHOS.includes(g.nicho)) setNicho(g.nicho);
        if (CANALES.includes(g.canal)) setCanal(g.canal);
        setTema(g.tema ?? "");
      }
      setCargado(true);
    });
  }, []);

  useEffect(() => {
    if (!cargado) return;
    const t = setTimeout(() => guardar(CLAVE, { laminas, misFotos, formato, copy, nicho, canal, tema } satisfies Guardado), 600);
    return () => clearTimeout(t);
  }, [cargado, laminas, misFotos, formato, copy, nicho, canal, tema]);

  useEffect(() => {
    if (lienzo.current && l) dibujarLamina(lienzo.current, l, f.w, f.h, numero(idx));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [l, f.w, f.h, idx, laminas.length]);

  useEffect(() => {
    if (!puedeAjustar) return;
    margenFoto(l, f.w, f.h).then(setMargen).catch(() => setMargen({ x: 0, y: 0 }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [puedeAjustar, src, ajuste.zoom, f.w, f.h]);

  const ponerLamina = (i: number, x: Lamina) => setLaminas((xs) => xs.map((y, j) => (j === i ? x : y)));
  const cambiar = (k: keyof Lamina, v: string) => ponerLamina(idx, { ...l, [k]: v });
  const recordar = (que: string) => setAntes({ lamina: l, i: idx, que });
  const ponerAjuste = (a: Partial<Ajuste>) => setLaminas((xs) => xs.map((y, j) => (j === idx ? { ...y, ajuste: limpiarAjuste({ ...limpiarAjuste(y.ajuste), ...a }) } : y)));
  const elegirFoto = (cambio: Partial<Lamina>) => {
    recordar("la foto");
    ponerLamina(idx, { ...l, fotoPropia: undefined, ...cambio, ajuste: undefined });
  };
  const deshacer = () => {
    if (!antes) return;
    ponerLamina(antes.i, antes.lamina);
    setSel(antes.i);
    setAntes(null);
    setNota(null);
  };

  const mover = (d: number) => {
    const j = idx + d;
    if (j < 0 || j >= laminas.length) return;
    const xs = [...laminas];
    [xs[idx], xs[j]] = [xs[j], xs[idx]];
    setLaminas(xs);
    setSel(j);
  };

  async function subirFotos(lista: FileList | null) {
    if (!lista?.length) return;
    setOcupado("Preparando tus fotos…");
    setError(null);
    try {
      let n = misFotos.reduce((m, x) => Math.max(m, Number(x.id.replace("mia", "")) || 0), 0);
      const nuevas: MiFoto[] = [];
      for (const file of Array.from(lista)) {
        if (!file.type.startsWith("image/")) continue;
        if (misFotos.length + nuevas.length >= MAX_MIAS) {
          setError(`Puedes tener hasta ${MAX_MIAS} fotos propias. Quita alguna para subir más.`);
          break;
        }
        nuevas.push({ id: `mia${++n}`, nombre: file.name, src: await achicarFoto(file, 2000, 0.9) });
      }
      if (nuevas.length) {
        setMisFotos([...misFotos, ...nuevas]);
        elegirFoto({ foto: "propia", fotoPropia: nuevas[0].src, plantilla: CON_FOTO.has(l.plantilla) ? l.plantilla : "foto-oscura" });
      }
    } catch {
      setError("No se pudo abrir una de las fotos. Prueba con JPG o PNG.");
    } finally {
      setOcupado(null);
      if (subir.current) subir.current.value = "";
    }
  }

  async function pedirCarrusel() {
    setOcupado("Sol está armando las láminas…");
    setError(null);
    setNota(null);
    guardarCodigo(codigo);
    try {
      const mias = usarMias ? misFotos.slice(0, 8) : [];
      const pequenas = await Promise.all(mias.map(async (m) => ({ id: m.id, nombre: m.nombre, data: base64DeDataUrl(await achicarFoto(m.src, 512, 0.7)) })));
      const j = await pedir<{ laminas: (Omit<Partial<Lamina>, "foto"> & { foto?: string })[]; texto_publicacion?: string; avisos?: string[] }>("/api/carrusel", { codigo, tema, nicho, canal, laminas: 5, misFotos: pequenas });
      setLaminas(
        j.laminas.map(({ foto, ...x }) => {
          const mia = misFotos.find((m) => m.id === foto);
          return nuevaLamina({ ...x, ...(mia ? { foto: "propia", fotoPropia: mia.src } : { foto: (foto ?? "ninguna") as Lamina["foto"] }) });
        }),
      );
      setCopy(j.texto_publicacion ?? "");
      setAvisos(j.avisos ?? []);
      setSel(0);
      setAntes(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Sol no pudo armar el carrusel.");
    } finally {
      setOcupado(null);
    }
  }

  async function cambiarLamina() {
    const instruccion = pedido.trim();
    if (!instruccion) return;
    setOcupado("Sol está cambiando la lámina…");
    setError(null);
    setNota(null);
    try {
      const imagen = base64DeDataUrl(await laminaEnJpeg(l, f.w, f.h, numero(idx), 600, 0.8));
      const { fotoPropia, ajuste: _a, id: _i, ...textos } = l;
      void fotoPropia; void _a; void _i;
      const j = await pedir<{ lamina: Omit<Partial<Lamina>, "foto"> & { foto?: string }; explicacion?: string }>("/api/lamina", { codigo, instruccion, lamina: textos, imagen, nicho, canal, posicion: numero(idx) });
      const { foto, ...resto } = j.lamina;
      const conserva = foto === "actual" || !foto;
      recordar("el cambio de Sol");
      ponerLamina(idx, { ...l, ...resto, ...(conserva ? {} : { foto: foto as Lamina["foto"], fotoPropia: undefined, ajuste: undefined }) });
      setNota(j.explicacion ?? "Listo.");
      setPedido("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Sol no pudo cambiar la lámina.");
    } finally {
      setOcupado(null);
    }
  }

  async function solAjusta() {
    if (!src) return;
    setOcupado("Sol está mirando la foto…");
    setError(null);
    setNota(null);
    try {
      const img = await cargarImagen(src);
      const imagen = base64DeDataUrl(await achicarFoto(src, 1000, 0.85));
      const j = await pedir<{ ajuste: Ajuste; explicacion: string }>("/api/foto", { codigo, imagen, ancho: img.naturalWidth, alto: img.naturalHeight, formato, plantilla: l.plantilla });
      recordar("el ajuste de Sol");
      ponerAjuste(j.ajuste);
      setNota(j.explicacion);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Sol no pudo ajustar la foto.");
    } finally {
      setOcupado(null);
    }
  }

  async function bajarTodas() {
    const c = document.createElement("canvas");
    for (let i = 0; i < laminas.length; i++) {
      await dibujarLamina(c, laminas[i], f.w, f.h, numero(i));
      await descargar(c, `slow-lamina-${i + 1}.png`);
      await new Promise((ok) => setTimeout(ok, 350));
    }
  }

  async function bajarPdf() {
    setOcupado("Armando el PDF…");
    try {
      const paginas = [];
      for (let i = 0; i < laminas.length; i++) paginas.push({ jpeg: await laminaEnJpeg(laminas[i], f.w, f.h, numero(i), f.w, 0.9), w: f.w, h: f.h });
      bajarBlob(pdfDeJpegs(paginas), "slow-carrusel.pdf");
    } finally {
      setOcupado(null);
    }
  }

  async function aRevision() {
    setOcupado("Preparando las láminas para Sol…");
    setError(null);
    try {
      const archivos = [];
      for (let i = 0; i < laminas.length; i++) {
        const jpeg = await laminaEnJpeg(laminas[i], f.w, f.h, numero(i), 900, 0.82);
        archivos.push({ tipo: "imagen", media_type: "image/jpeg", data: base64DeDataUrl(jpeg), etiqueta: `Lámina ${i + 1} de ${laminas.length} (formato ${formato})`, vista: await achicarFoto(jpeg, 240, 0.6), nombre: `Lámina ${i + 1}` });
      }
      sessionStorage.setItem("agencia-revisar", JSON.stringify({ archivos, canal: CANAL_REVISION[canal], nicho, texto: copy }));
      router.push("/herramientas/revisar");
    } catch {
      setError("No se pudieron preparar las láminas. Prueba con menos láminas.");
      setOcupado(null);
    }
  }

  function nuevoCarrusel() {
    if (!window.confirm("¿Empezar un carrusel nuevo? Se borran las láminas actuales (tus fotos se quedan).")) return;
    setLaminas(inicio());
    setSel(0);
    setCopy("");
    setAvisos([]);
    setTema("");
    setAntes(null);
    setNota(null);
  }

  async function agregar() {
    if (!fecha) return;
    const c = document.createElement("canvas");
    await dibujarLamina(c, laminas[0], f.w, f.h);
    alAgregar({ titulo: `${laminas[0].titular} ${laminas[0].acento}`.trim(), canal, nicho, vista: miniatura(c) }, fecha);
    setHecho(`Agregada al calendario el ${fecha.split("-").reverse().join("/")}.`);
    setTimeout(() => setHecho(null), 3500);
  }

  // Arrastrar sobre el lienzo mueve la foto.
  const alPresionar = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!puedeAjustar || !lienzo.current) return;
    lienzo.current.setPointerCapture(e.pointerId);
    arrastre.current = { x: e.clientX, y: e.clientY, a: ajuste, escala: f.w / lienzo.current.clientWidth };
    recordar("el encuadre");
  };
  const alMover = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const d = arrastre.current;
    if (!d) return;
    const dx = (e.clientX - d.x) * d.escala;
    const dy = (e.clientY - d.y) * d.escala;
    ponerAjuste({ x: margen.x > 0 ? d.a.x - (dx / margen.x) * 100 : d.a.x, y: margen.y > 0 ? d.a.y - (dy / margen.y) * 100 : d.a.y });
  };
  const alSoltar = () => (arrastre.current = null);

  const libre = !ocupado;
  const fotoActiva = (s: string) => l.foto === "propia" && l.fotoPropia === s;

  return (
    <section className="es">
      <div className="es-sol">
        <div className="hr-campos">
          <label className="ancho"><span>¿De qué trata? Sol arma el carrusel</span><input value={tema} onChange={(e) => setTema(e.target.value)} placeholder="Ej.: por qué el acabado pulido sirve en baños y cocinas" /></label>
          <label><span>Nicho</span><select value={nicho} onChange={(e) => setNicho(e.target.value)}>{NICHOS.map((x) => <option key={x}>{x}</option>)}</select></label>
          <label><span>Canal</span><select value={canal} onChange={(e) => setCanal(e.target.value)}>{CANALES.map((x) => <option key={x}>{x}</option>)}</select></label>
          {pideCodigo && <label><span>Código de acceso</span><input type="password" value={codigo} onChange={(e) => setCodigo(e.target.value)} autoComplete="off" /></label>}
        </div>
        {misFotos.length > 0 && (
          <label className="es-check"><input type="checkbox" checked={usarMias} onChange={(e) => setUsarMias(e.target.checked)} /> Que Sol use mis fotos ({Math.min(misFotos.length, 8)})</label>
        )}
        <div className="hr-acciones">
          <button type="button" className="hr-boton" disabled={!enVivo || !tema.trim() || !libre || (pideCodigo && !codigo)} onClick={pedirCarrusel}>{ocupado === "Sol está armando las láminas…" ? ocupado : "Pedirle a Sol el carrusel"}</button>
          {!enVivo && <span className="hr-espera">Se enciende con la clave de Claude en Vercel. Mientras tanto, arma las láminas a mano.</span>}
        </div>
      </div>

      {(error || nota || (ocupado && ocupado !== "Sol está armando las láminas…")) && (
        <div className="es-mensajes" aria-live="polite">
          {ocupado && ocupado !== "Sol está armando las láminas…" && <p className="es-ocupado">{ocupado}</p>}
          {error && <p className="hr-error">{error}</p>}
          {nota && (
            <p className="es-nota">
              <strong>Sol:</strong> {nota} {antes && <button type="button" onClick={deshacer}>Deshacer</button>}
            </p>
          )}
        </div>
      )}

      <div className="es-trabajo">
        <div className="es-vista">
          <div className="es-tira" role="tablist" aria-label="Láminas">
            {laminas.map((x, i) => (
              <button key={x.id} type="button" role="tab" aria-selected={i === idx} className={i === idx ? "on" : ""} onClick={() => setSel(i)}>{i + 1}</button>
            ))}
            <button type="button" className="mas" onClick={() => { setLaminas([...laminas, nuevaLamina({ plantilla: "oscura", foto: "ninguna", titular: "Nueva lámina", acento: "", dato: "", fuente: "", llamado: "" })]); setSel(laminas.length); }} aria-label="Agregar lámina">+</button>
          </div>
          <canvas
            ref={lienzo}
            className={`es-lienzo ${puedeAjustar ? "mover" : ""}`}
            style={{ aspectRatio: `${f.w} / ${f.h}` }}
            aria-label={`Vista previa de la lámina ${idx + 1}`}
            onPointerDown={alPresionar}
            onPointerMove={alMover}
            onPointerUp={alSoltar}
            onPointerCancel={alSoltar}
          />
          {puedeAjustar && <small className="es-pista">Arrastra la foto para encuadrarla (en el celular, de lado a lado; para subir o bajar usa los ajustes).</small>}
          <div className="es-formatos">
            {FORMATOS.map((x) => <button key={x.id} type="button" className={x.id === formato ? "on" : ""} onClick={() => setFormato(x.id)}>{x.t}</button>)}
          </div>
        </div>

        <div className="es-editor">
          {enVivo && (
            <div className="es-pedido">
              <label htmlFor="es-pedido"><span>Pídele un cambio a Sol en esta lámina</span></label>
              <div>
                <input id="es-pedido" value={pedido} onChange={(e) => setPedido(e.target.value)} onKeyDown={(e) => e.key === "Enter" && libre && cambiarLamina()} placeholder="Ej.: más corto, para empresas, usa la foto del muro" maxLength={500} />
                <button type="button" className="hr-boton" disabled={!libre || !pedido.trim()} onClick={cambiarLamina}>Cambiar</button>
              </div>
            </div>
          )}

          <div className="hr-campos">
            <label><span>Plantilla</span><select value={l.plantilla} onChange={(e) => cambiar("plantilla", e.target.value)}>{PLANTILLAS.map((p) => <option key={p.id} value={p.id}>{p.t}</option>)}</select></label>
            <label><span>Etiqueta</span><input value={l.etiqueta} onChange={(e) => cambiar("etiqueta", e.target.value)} /></label>
            <label className="ancho"><span>Titular</span><input value={l.titular} onChange={(e) => cambiar("titular", e.target.value)} /></label>
            <label className="ancho"><span>Remate en itálica</span><input value={l.acento} onChange={(e) => cambiar("acento", e.target.value)} /></label>
            <label className="ancho"><span>Dato real</span><input value={l.dato} onChange={(e) => cambiar("dato", e.target.value)} placeholder="Ej.: 11 referencias desde COP 155.000/m²" /></label>
            <label><span>Fuente del dato</span><input value={l.fuente} onChange={(e) => cambiar("fuente", e.target.value)} /></label>
            <label><span>Llamado a la acción</span><input value={l.llamado} onChange={(e) => cambiar("llamado", e.target.value)} /></label>
          </div>

          <div className="es-fotos">
            <span className="hr-campos-t">Fotos de SLOW</span>
            <div>
              {FOTOS.map((p) => (
                <button key={p.id} type="button" className={l.foto === p.id ? "on" : ""} onClick={() => elegirFoto({ foto: p.id })} title={p.t} aria-label={p.t}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.src} alt="" />
                </button>
              ))}
              <button type="button" className={`txt ${l.foto === "ninguna" ? "on" : ""}`} onClick={() => elegirFoto({ foto: "ninguna" })}>Sin foto</button>
            </div>
            <span className="hr-campos-t">Tus fotos</span>
            <div>
              {misFotos.map((m) => (
                <span key={m.id} className="es-mia">
                  <button type="button" className={fotoActiva(m.src) ? "on" : ""} onClick={() => elegirFoto({ foto: "propia", fotoPropia: m.src })} title={m.nombre} aria-label={`Usar ${m.nombre}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={m.src} alt="" />
                  </button>
                  <button type="button" className="quitar" aria-label={`Quitar ${m.nombre}`} onClick={() => setMisFotos(misFotos.filter((x) => x.id !== m.id))}>×</button>
                </span>
              ))}
              <button type="button" className="txt" onClick={() => subir.current?.click()} disabled={!libre}>Subir fotos</button>
              <input ref={subir} type="file" accept="image/*" multiple hidden onChange={(e) => subirFotos(e.target.files)} />
            </div>
            <small>Sube varias a la vez. Sin alcohol, marcas de terceros ni personas reconocibles; Sol te avisa si alguna no sirve.</small>
          </div>

          {puedeAjustar ? (
            <details className="hr-mas es-ajustar" open>
              <summary>Ajustar la foto <span>+</span></summary>
              <div className="es-botones">
                {enVivo && <button type="button" className="hr-boton" disabled={!libre} onClick={solAjusta}>Sol, ajusta esta foto</button>}
                <button type="button" className="hr-boton claro" disabled={!antes} onClick={deshacer}>Deshacer</button>
                <button type="button" className="hr-boton claro" onClick={() => { recordar("los ajustes"); ponerAjuste(AJUSTE_BASE); }}>Restablecer</button>
              </div>
              <div className="es-ajustes">
                {DESLIZADORES.map((d) => (
                  <label key={d.k}>
                    <span>{d.t} <b>{d.k === "zoom" ? `${Math.round(ajuste.zoom * 100)} %` : ajuste[d.k]}</b></span>
                    <input type="range" min={d.min} max={d.max} step={d.paso} value={ajuste[d.k]} onPointerDown={() => recordar("los ajustes")} onKeyDown={() => recordar("los ajustes")} onChange={(e) => ponerAjuste({ [d.k]: Number(e.target.value) })} />
                  </label>
                ))}
                <label className="es-check"><input type="checkbox" checked={ajuste.bn} onChange={(e) => { recordar("los ajustes"); ponerAjuste({ bn: e.target.checked }); }} /> Blanco y negro</label>
              </div>
            </details>
          ) : (
            <p className="es-pista">Para ajustar la foto, elige una plantilla con foto y una foto.</p>
          )}

          <div className="es-botones">
            <button type="button" className="hr-boton claro" onClick={() => mover(-1)} disabled={idx === 0}>← Mover</button>
            <button type="button" className="hr-boton claro" onClick={() => mover(1)} disabled={idx === laminas.length - 1}>Mover →</button>
            <button type="button" className="hr-boton claro" disabled={laminas.length === 1} onClick={() => { setLaminas(laminas.filter((_, i) => i !== idx)); setSel(Math.max(0, idx - 1)); }}>Quitar lámina</button>
          </div>
          <div className="es-botones">
            <button type="button" className="hr-boton" onClick={() => lienzo.current && descargar(lienzo.current, `slow-lamina-${idx + 1}.png`)}>Descargar esta lámina</button>
            <button type="button" className="hr-boton claro" onClick={bajarTodas}>Descargar las {laminas.length}</button>
            <button type="button" className="hr-boton claro" disabled={!libre} onClick={bajarPdf}>PDF para LinkedIn</button>
          </div>
          <div className="es-botones">
            <button type="button" className="hr-boton" disabled={!libre} onClick={aRevision}>Que Sol la revise</button>
            <button type="button" className="hr-boton claro" onClick={nuevoCarrusel}>Nuevo carrusel</button>
          </div>
          <div className="es-cal">
            <label><span>Publicar el</span><input type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} /></label>
            <button type="button" className="hr-boton claro" disabled={!fecha} onClick={agregar}>Agregar al calendario</button>
            {hecho && <span className="es-hecho">{hecho}</span>}
          </div>
          {avisos.length > 0 && (
            <div className="es-avisos">
              <span className="hr-eyebrow">Sol no usó estas fotos</span>
              <ul>{avisos.map((a) => <li key={a}>{a}</li>)}</ul>
            </div>
          )}
          {copy && (
            <div className="hr-sugerido">
              <span className="hr-eyebrow">Texto de la publicación que propone Sol</span>
              <p>{copy}</p>
            </div>
          )}
          <small className="es-pista">Tu trabajo se guarda solo en este navegador.</small>
        </div>
      </div>
    </section>
  );
}
