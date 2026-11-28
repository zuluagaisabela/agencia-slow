"use client";

import { h, retrato, type Look } from "@/lib/oficina/slow";
import { useReduceMotion } from "./useReduceMotion";

// Retrato editorial del rediseño: figura completa (Equipo, Perfil) o recorte de avatar (menú, tarjetas).
export default function Retrato({ look, uid, avatar = false }: { look: Look; uid: string; avatar?: boolean }) {
  const reduce = useReduceMotion();
  return retrato(h, look, { uid, crop: avatar ? "avatar" : undefined, reduce: avatar || reduce });
}
