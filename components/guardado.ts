"use client";

// Guarda el trabajo del Estudio en este navegador (IndexedDB aguanta fotos; localStorage no).
const BASE = "agencia-estudio";
const TABLA = "trabajo";

function abrir() {
  return new Promise<IDBDatabase>((ok, mal) => {
    const r = indexedDB.open(BASE, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(TABLA);
    r.onsuccess = () => ok(r.result);
    r.onerror = () => mal(r.error);
  });
}

export async function leerGuardado<T>(clave: string): Promise<T | undefined> {
  try {
    const db = await abrir();
    return await new Promise<T | undefined>((ok, mal) => {
      const r = db.transaction(TABLA, "readonly").objectStore(TABLA).get(clave);
      r.onsuccess = () => ok(r.result as T | undefined);
      r.onerror = () => mal(r.error);
    });
  } catch {
    return undefined;
  }
}

export async function guardar(clave: string, valor: unknown) {
  try {
    const db = await abrir();
    await new Promise<void>((ok, mal) => {
      const t = db.transaction(TABLA, "readwrite");
      t.objectStore(TABLA).put(valor, clave);
      t.oncomplete = () => ok();
      t.onerror = () => mal(t.error);
    });
    return true;
  } catch {
    return false;
  }
}

export async function borrarGuardado(clave: string) {
  try {
    const db = await abrir();
    db.transaction(TABLA, "readwrite").objectStore(TABLA).delete(clave);
  } catch {
    /* nada que borrar */
  }
}
