"use client";

import { useEffect, useMemo, useState } from "react";
import Estudio, { type PiezaLista } from "./Estudio";
import { guardarCalendario, leerCalendario, type Entrada, type EstadoPieza } from "@/lib/estudio";
import { SubirPieza, VerPieza, claveArchivos, type ArchivoPieza, type DatosPieza } from "./PiezaSubida";
import { borrarGuardado, guardar as guardarArchivos } from "./guardado";

const DIAS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const ESTADOS: EstadoPieza[] = ["Idea", "En diseño", "Lista", "Publicada"];
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const id = () => Math.random().toString(36).slice(2, 9);

export type ParrillaItem = { titulo: string; canal: string; nicho: string; vista?: string };

// Estudio + calendario del mes. Las piezas se guardan en este navegador (no hay base de datos).
export default function Calendario({ enVivo, pideCodigo, parrilla }: { enVivo: boolean; pideCodigo: boolean; parrilla: ParrillaItem[][] }) {
  const [entradas, setEntradas] = useState<Entrada[]>([]);
  const [mes, setMes] = useState(() => {
    const h = new Date();
    return new Date(h.getFullYear(), h.getMonth(), 1);
  });
  const [aviso, setAviso] = useState<string | null>(null);
  const [viendo, setViendo] = useState<Entrada | null>(null);
  useEffect(() => setEntradas(leerCalendario()), []);

  const guardar = (xs: Entrada[]) => {
    setEntradas(xs);
    if (!guardarCalendario(xs)) setAviso("El navegador no tiene más espacio para miniaturas: borra piezas viejas.");
  };

  const agregar = (p: PiezaLista, fecha: string) => {
    guardar([...entradas, { id: id(), fecha, titulo: p.titulo, canal: p.canal, nicho: p.nicho, estado: "En diseño", vista: p.vista }]);
    const [a, m] = fecha.split("-").map(Number);
    setMes(new Date(a, m - 1, 1));
  };

  // Pieza terminada que sube el diseñador: los archivos van a IndexedDB y la entrada al calendario.
  const subirPieza = async (p: DatosPieza, archivos: ArchivoPieza[]) => {
    const nueva = id();
    if (!(await guardarArchivos(claveArchivos(nueva), archivos))) return false;
    guardar([...entradas, { id: nueva, fecha: p.fecha, titulo: p.titulo, canal: p.canal, nicho: p.nicho, estado: "Lista", vista: p.vista, subida: true, tipo: p.tipo }]);
    const [a, m] = p.fecha.split("-").map(Number);
    setMes(new Date(a, m - 1, 1));
    setAviso(`“${p.titulo}” quedó en el calendario el ${p.fecha.split("-").reverse().join("/")}.`);
    return true;
  };
  const quitar = (e: Entrada) => {
    guardar(entradas.filter((x) => x.id !== e.id));
    if (e.subida) borrarGuardado(claveArchivos(e.id));
    if (viendo?.id === e.id) setViendo(null);
  };
  const ver = (e: Entrada) => {
    setViendo(e);
    setTimeout(() => document.querySelector(".ca-ver")?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  };

  // Carga la parrilla de dos semanas de Sol desde el próximo lunes (lunes a viernes).
  const cargarParrilla = () => {
    const h = new Date();
    const lunes = new Date(h.getFullYear(), h.getMonth(), h.getDate() + ((8 - h.getDay()) % 7 || 7));
    const nuevas: Entrada[] = [];
    parrilla.forEach((semana, s) =>
      semana.forEach((p, d) => {
        const f = new Date(lunes.getFullYear(), lunes.getMonth(), lunes.getDate() + s * 7 + d);
        nuevas.push({ id: id(), fecha: iso(f), titulo: p.titulo, canal: p.canal, nicho: p.nicho, estado: "Idea", vista: p.vista });
      }),
    );
    guardar([...entradas, ...nuevas]);
    setMes(new Date(lunes.getFullYear(), lunes.getMonth(), 1));
    setAviso(`Se cargaron ${nuevas.length} piezas desde el lunes ${lunes.getDate()} de ${MESES[lunes.getMonth()]}.`);
  };

  const celdas = useMemo(() => {
    const primero = (mes.getDay() + 6) % 7;
    const dias = new Date(mes.getFullYear(), mes.getMonth() + 1, 0).getDate();
    const xs: (Date | null)[] = Array.from({ length: primero }, () => null);
    for (let d = 1; d <= dias; d++) xs.push(new Date(mes.getFullYear(), mes.getMonth(), d));
    while (xs.length % 7) xs.push(null);
    return xs;
  }, [mes]);

  const delMes = entradas.filter((e) => e.fecha.startsWith(iso(mes).slice(0, 7)));
  const hoy = iso(new Date());

  const csv = () => {
    const filas = [["Fecha", "Pieza", "Canal", "Nicho", "Estado"], ...[...entradas].sort((a, b) => a.fecha.localeCompare(b.fecha)).map((e) => [e.fecha, e.titulo, e.canal, e.nicho, e.estado])];
    const texto = filas.map((f) => f.map((c) => `"${c.replace(/"/g, '""')}"`).join(";")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["﻿" + texto], { type: "text/csv;charset=utf-8" }));
    a.download = "calendario-slow.csv";
    a.click();
  };

  return (
    <>
      <Estudio enVivo={enVivo} pideCodigo={pideCodigo} alAgregar={agregar} />

      <section className="ca">
        <div className="ca-head">
          <div>
            <p className="pg-eyebrow">Calendario de contenido</p>
            <h2 className="cp-h2">{MESES[mes.getMonth()][0].toUpperCase() + MESES[mes.getMonth()].slice(1)} <em>{mes.getFullYear()}</em></h2>
          </div>
          <div className="ca-nav">
            <button type="button" className="hr-boton claro" onClick={() => setMes(new Date(mes.getFullYear(), mes.getMonth() - 1, 1))} aria-label="Mes anterior">←</button>
            <button type="button" className="hr-boton claro" onClick={() => setMes(new Date(mes.getFullYear(), mes.getMonth() + 1, 1))} aria-label="Mes siguiente">→</button>
            <button type="button" className="hr-boton claro" onClick={cargarParrilla}>Cargar la parrilla de Sol</button>
            <button type="button" className="hr-boton claro" disabled={!entradas.length} onClick={csv}>Descargar CSV</button>
          </div>
        </div>
        <SubirPieza alSubir={subirPieza} />
        {aviso && <p className="es-hecho">{aviso}</p>}
        <div className="ca-grid" role="grid" aria-label="Calendario del mes">
          {DIAS.map((d) => <span key={d} className="ca-dia-n" role="columnheader">{d}</span>)}
          {celdas.map((d, i) => {
            if (!d) return <div key={`v${i}`} className="ca-celda vacia" aria-hidden />;
            const k = iso(d);
            const del = entradas.filter((e) => e.fecha === k);
            return (
              <div key={k} className={`ca-celda ${k === hoy ? "hoy" : ""}`} role="gridcell">
                <span className="ca-num">{d.getDate()}</span>
                {del.map((e) => (
                  <div key={e.id} className={`ca-pieza ${e.estado === "Publicada" ? "pub" : e.estado === "Lista" ? "lista" : ""}`}>
                    {e.vista && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={e.vista} alt="" />
                    )}
                    {e.subida ? (
                      <button type="button" className="ca-abrir" onClick={() => ver(e)} title={`Ver ${e.titulo}`}><strong>{e.titulo}</strong></button>
                    ) : (
                      <strong title={e.titulo}>{e.titulo}</strong>
                    )}
                    <small>{e.canal}</small>
                    <div className="ca-acc">
                      <select aria-label="Estado" value={e.estado} onChange={(ev) => guardar(entradas.map((x) => (x.id === e.id ? { ...x, estado: ev.target.value as EstadoPieza } : x)))}>
                        {ESTADOS.map((s) => <option key={s}>{s}</option>)}
                      </select>
                      <button type="button" aria-label={`Quitar ${e.titulo}`} onClick={() => quitar(e)}>×</button>
                    </div>
                  </div>
                ))}
              </div>
            );
          })}
        </div>
        <ul className="ca-lista" aria-label="Piezas del mes">
          {delMes.length === 0 && <li className="ca-vacio">No hay piezas este mes. Agrega una desde el estudio o carga la parrilla de Sol.</li>}
          {[...delMes].sort((a, b) => a.fecha.localeCompare(b.fecha)).map((e) => (
            <li key={e.id}>
              <b>{e.fecha.slice(8)}/{e.fecha.slice(5, 7)}</b> {e.titulo} <small>{e.canal} · {e.estado}</small>
              {e.subida && <button type="button" className="ca-ver-btn" onClick={() => ver(e)}>Ver pieza</button>}
            </li>
          ))}
        </ul>
        {viendo && <VerPieza key={viendo.id} entrada={viendo} alCerrar={() => setViendo(null)} />}
        <p className="cs-fuente">El calendario se guarda en este navegador: si lo abres en otro equipo, empieza vacío. Para compartirlo, descarga el CSV.</p>
      </section>
    </>
  );
}
