"use client";

import { useEffect, useState } from "react";
import Subida from "./Subida";
import { guardarCodigo, leerCodigo, pesoTotal, LIMITE_PESO, type ArchivoListo } from "./archivos";
import type { Metrica } from "@/lib/metricas";

type Hallazgo = { tema: string; estado: "Bien" | "Revisar" | "Mal"; explicacion: string; cambio: string };
type Auditoria = {
  veredicto: "Lista para pagar" | "Ajustar antes de pagar" | "No pagar así";
  puntaje: number;
  llega_al_nicho: "Sí" | "En parte" | "No";
  resumen: string;
  hallazgos: Hallazgo[];
  configuracion: Record<"objetivo" | "ubicaciones" | "edad" | "ubicacion" | "intereses" | "exclusiones" | "destino" | "presupuesto", string>;
  vigilar: { metrica: string; por_que: string; referencia: string }[];
  riesgos: string[];
  metricas: Metrica[];
};

const NICHOS = ["Arquitectos e interioristas", "Empresas con residuo textil", "Personas que remodelan", "Regalos corporativos"];
const OBJETIVOS = ["Clientes potenciales", "Mensajes / conversaciones de WhatsApp", "Tráfico a la web", "Interacción", "Reconocimiento", "Ventas"];
const UBICACIONES = ["Automáticas (Advantage+)", "Instagram feed", "Instagram reels", "Instagram historias", "Instagram explorar", "Facebook feed", "Facebook reels", "Audience Network", "Messenger"];
const DESTINOS = ["Web de SLOW con UTM", "Web de SLOW sin UTM", "WhatsApp con menú de bienvenida", "WhatsApp directo", "Formulario de Meta", "Perfil de Instagram"];

// Ejemplo real: la campaña que se llevó el 46 % de la pauta (datos de la exportación de Meta Ads de SLOW).
const EJEMPLO = {
  campana: {
    nombre: "WhatsApp · Revestimientos (oct–nov)",
    nicho: NICHOS[0],
    objetivo: OBJETIVOS[1],
    ubicaciones: [] as string[],
    edad: "",
    geo: "",
    intereses: "",
    exclusiones: "",
    destino: DESTINOS[3],
    presupuesto: "",
    copy: "",
    notas: "Según la captura “Pauta 2.1” de SLOW: 92 % de las vistas en el feed de Facebook, 8 % en Instagram y 23 % del público de 55 años o más. Todos los chats llegan al mismo WhatsApp, sin menú ni etiquetas.",
  },
  resultados: { gasto: "363867", impresiones: "21121", alcance: "10366", clics: "251", resultados: "68" },
};

export default function AuditorMarta({ enVivo, pideCodigo }: { enVivo: boolean; pideCodigo: boolean }) {
  const [archivos, setArchivos] = useState<ArchivoListo[]>([]);
  const [c, setC] = useState({ nombre: "", nicho: NICHOS[0], objetivo: OBJETIVOS[0], ubicaciones: [] as string[], edad: "", geo: "", intereses: "", exclusiones: "", destino: DESTINOS[0], presupuesto: "", copy: "", notas: "" });
  const [res0, setRes0] = useState({ gasto: "", impresiones: "", alcance: "", clics: "", resultados: "" });
  const [codigo, setCodigo] = useState("");
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [res, setRes] = useState<Auditoria | null>(null);
  useEffect(() => setCodigo(leerCodigo()), []);

  const set = (k: keyof typeof c) => (e: { target: { value: string } }) => setC({ ...c, [k]: e.target.value });
  const ubic = (u: string) => setC({ ...c, ubicaciones: c.ubicaciones.includes(u) ? c.ubicaciones.filter((x) => x !== u) : [...c.ubicaciones, u] });
  const listo = enVivo && !cargando && pesoTotal(archivos) <= LIMITE_PESO && (!pideCodigo || codigo);

  async function auditar() {
    setCargando(true);
    setError(null);
    setRes(null);
    guardarCodigo(codigo);
    try {
      const r = await fetch("/api/auditar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ codigo, campana: c, resultados: res0, archivos: archivos.map(({ tipo, media_type, data, etiqueta }) => ({ tipo, media_type, data, etiqueta })) }),
      });
      const j = await r.json().catch(() => ({ error: "La respuesta no se pudo leer." }));
      if (!r.ok) throw new Error(j.error ?? "No se pudo auditar.");
      setRes(j as Auditoria);
      setTimeout(() => document.getElementById("auditoria")?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo auditar.");
    } finally {
      setCargando(false);
    }
  }

  return (
    <>
      <section className="hr-form">
        <div className="hr-acciones">
          <button type="button" className="hr-boton claro" onClick={() => { setC(EJEMPLO.campana); setRes0(EJEMPLO.resultados); }}>Cargar la campaña real de oct–nov</button>
          <span className="hr-espera">Para la demostración: llena el formulario con la campaña que se llevó el 46 % de la pauta.</span>
        </div>
        <div className="hr-campos">
          <label><span>Nombre de la campaña</span><input value={c.nombre} onChange={set("nombre")} placeholder="Ej.: Prescriptores · Materialidad" /></label>
          <label><span>¿A quién debe llegar?</span><select value={c.nicho} onChange={set("nicho")}>{NICHOS.map((x) => <option key={x}>{x}</option>)}</select></label>
          <label><span>Objetivo en Meta</span><select value={c.objetivo} onChange={set("objetivo")}>{OBJETIVOS.map((x) => <option key={x}>{x}</option>)}</select></label>
          <label><span>Destino</span><select value={c.destino} onChange={set("destino")}>{DESTINOS.map((x) => <option key={x}>{x}</option>)}</select></label>
          <fieldset className="ancho hr-checks">
            <legend>Ubicaciones</legend>
            {UBICACIONES.map((u) => (
              <label key={u}><input type="checkbox" checked={c.ubicaciones.includes(u)} onChange={() => ubic(u)} /> {u}</label>
            ))}
          </fieldset>
          <label><span>Edad</span><input value={c.edad} onChange={set("edad")} placeholder="Ej.: 25 a 50" /></label>
          <label><span>Ciudades o zona</span><input value={c.geo} onChange={set("geo")} placeholder="Ej.: Medellín + 40 km, Bogotá" /></label>
          <label><span>Intereses</span><input value={c.intereses} onChange={set("intereses")} placeholder="Ej.: Arquitectura, Diseño de interiores" /></label>
          <label><span>Exclusiones</span><input value={c.exclusiones} onChange={set("exclusiones")} placeholder="Ej.: donación, ropa de segunda mano" /></label>
          <label><span>Presupuesto diario (COP)</span><input value={c.presupuesto} onChange={set("presupuesto")} inputMode="numeric" /></label>
          <label className="ancho"><span>Texto del anuncio</span><textarea rows={3} value={c.copy} onChange={set("copy")} /></label>
          <label className="ancho"><span>Lo que sabes de cómo salió (opcional)</span><textarea rows={2} value={c.notas} onChange={set("notas")} placeholder="Ej.: dónde se vio, qué edades llegaron, qué tipo de chats entraron." /></label>
        </div>
        <details className="hr-mas" open={Boolean(res0.gasto)}>
          <summary>¿Ya corrió? Agrega sus resultados <span>+</span></summary>
          <div className="hr-campos">
            {(["gasto", "impresiones", "alcance", "clics", "resultados"] as const).map((k) => (
              <label key={k}><span>{k === "gasto" ? "Gasto (COP)" : k === "clics" ? "Clics en el enlace" : k[0].toUpperCase() + k.slice(1)}</span><input value={res0[k]} inputMode="numeric" onChange={(e) => setRes0({ ...res0, [k]: e.target.value })} /></label>
            ))}
          </div>
        </details>
        <Subida archivos={archivos} setArchivos={setArchivos} aceptaVideo={false} ayuda="Opcional: capturas del Administrador de anuncios (público, ubicaciones, resultados) o la pieza del anuncio." />
        {pideCodigo && (
          <div className="hr-campos"><label><span>Código de acceso</span><input type="password" value={codigo} onChange={(e) => setCodigo(e.target.value)} autoComplete="off" /></label></div>
        )}
        {!enVivo && <p className="hr-apagado">La auditoría se enciende cuando la clave de Claude esté en Vercel. Ya está lista en la app publicada.</p>}
        <div className="hr-acciones">
          <button type="button" className="hr-boton" disabled={!listo} onClick={auditar}>{cargando ? "Marta está auditando…" : "Pedirle a Marta la auditoría"}</button>
          {cargando && <span className="hr-espera">Puede tardar hasta un minuto.</span>}
        </div>
        {error && <p className="hr-error">{error}</p>}
      </section>

      {res && <Resultado r={res} />}
    </>
  );
}

const tono = (v: string) => (v === "Lista para pagar" || v === "Sí" || v === "Bien" ? "ok" : v === "Ajustar antes de pagar" || v === "En parte" || v === "Revisar" ? "warn" : "bad");
const ETIQUETAS: Record<string, string> = { objetivo: "Objetivo", ubicaciones: "Ubicaciones", edad: "Edad", ubicacion: "Ubicación", intereses: "Intereses", exclusiones: "Exclusiones", destino: "Destino", presupuesto: "Presupuesto" };

function Resultado({ r }: { r: Auditoria }) {
  return (
    <section id="auditoria" className="hr-res">
      <div className={`hr-sello ${tono(r.veredicto)}`}>
        <span className="hr-eyebrow">Auditoría de Marta</span>
        <strong>{r.veredicto}</strong>
        <span className="hr-puntaje"><b>{r.puntaje}</b> / 100</span>
        <span className="hr-barra"><i style={{ width: `${Math.max(0, Math.min(100, r.puntaje))}%` }} /></span>
        <span className="hr-nicho">¿Le llega al nicho? <b className={`hr-si ${tono(r.llega_al_nicho)}`}>{r.llega_al_nicho}</b></span>
      </div>
      <div className="hr-cuerpo">
        <p className="hr-resumen">{r.resumen}</p>
        {r.metricas?.length > 0 && (
          <div>
            <h3 className="hr-h3">Métricas calculadas frente a la línea base de SLOW</h3>
            <div className="ma-metricas">
              {r.metricas.map((m) => (
                <div key={m.nombre}>
                  <span className="of-eyebrow">{m.nombre}</span>
                  <strong>{m.texto}</strong>
                  <small>Base: {m.base}</small>
                  <em>{m.lectura}</em>
                </div>
              ))}
            </div>
          </div>
        )}
        {r.riesgos.length > 0 && (
          <div>
            <h3 className="hr-h3">Riesgos</h3>
            <ul className="hr-lista bad">{r.riesgos.map((x) => <li key={x}>{x}</li>)}</ul>
          </div>
        )}
      </div>
      <div className="hr-criterios">
        <h3 className="hr-h3">Revisión punto por punto</h3>
        <ul>
          {r.hallazgos.map((h) => (
            <li key={h.tema + h.explicacion}>
              <span className={`hr-chip ${tono(h.estado)}`}>{h.estado}</span>
              <span><strong>{h.tema}</strong><small>{h.explicacion}</small>{h.cambio && <small className="ma-cambio">Cambio: {h.cambio}</small>}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="hr-criterios ma-config">
        <h3 className="hr-h3">La configuración que pondría Marta</h3>
        <dl>
          {Object.entries(r.configuracion).map(([k, v]) => (
            <div key={k}><dt>{ETIQUETAS[k] ?? k}</dt><dd>{v}</dd></div>
          ))}
        </dl>
      </div>
      <div className="hr-criterios">
        <h3 className="hr-h3">Qué vigilar cuando arranque</h3>
        <ul>
          {r.vigilar.map((v) => (
            <li key={v.metrica} className="ma-vigilar">
              <span className="of-eyebrow">{v.referencia}</span>
              <span><strong>{v.metrica}</strong><small>{v.por_que}</small></span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
