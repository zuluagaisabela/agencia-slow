// Oficina isométrica y personajes · Agencia SLOW (propuesta académica).
// Portado de design_handoff_agencia_slow/oficina-slow.js: coordenadas, colores y animaciones sin cambios.
import { createElement, type ReactElement, type ReactNode } from "react";

export type H = (type: string, props?: Record<string, unknown> | null, ...children: unknown[]) => ReactElement;
export const h: H = createElement as unknown as H;
type El = ReactNode;
type Pt = [number, number];

export type Hora = "manana" | "tarde" | "noche";
export type Look = {
  piel: number;
  pelo: string;
  peinado: "bob" | "largo" | "rizado" | "mono" | "corto";
  ropa: string;
  pantalon: string;
  acento?: string;
  prenda: "cardigan" | "cuello" | "hoodie" | "blazer" | "chaleco";
  objeto?: "tablet" | "libreta" | "celular" | "resaltador" | "agenda";
  manga?: string;
  puno?: string;
  mangaCorta?: boolean;
  gafas?: boolean;
  aretes?: boolean;
  audifonos?: boolean;
  reloj?: boolean;
};
type Anim = { front?: string; back?: string; head?: string; body?: string; objB?: string; restF?: number; restB?: number };
export type Pos = { x: number; y: number; flip: boolean; ronda: number; retraso: number; paso: number; anim: Anim; lampNight?: boolean; pausaNoche?: boolean };
export type Room = { id: string; x: number; y: number; f: string; n: string; mision?: string };
export type Rotulo = { id: string; n: string; agente: string; m: string; x: number; y: number; back: boolean };
type BoxOpts = { ns?: boolean; pat?: string; l?: string; r?: string; top?: string; edge?: boolean };
export type FiguraOpts = { anim?: Anim; caminar?: boolean; ronda?: number; retraso?: number; paso?: number; flip?: boolean; mirando?: boolean; saludo?: boolean; pausa?: boolean; reduce?: boolean };
export type RetratoOpts = { uid?: string; crop?: "avatar"; reduce?: boolean };
export type AgenteEscena = { id: string; nombre: string; rol: string; look: Look };
export type EscenaOpts = {
  hora?: Hora;
  caminar?: boolean;
  hover?: string | null;
  sel?: string | null;
  saludo?: string | null;
  reduce?: boolean;
  agents?: AgenteEscena[];
  onEnter?: (id: string) => void;
  onLeave?: (id: string) => void;
  onClick?: (id: string) => void;
};

const C = Math.cos(Math.PI / 6), S = 0.5, U = 22;
const P = (x: number, y: number, z = 0): Pt => [+((x - y) * C * U).toFixed(2), +((x + y) * S * U - z * U).toFixed(2)];
const pts = (a: Pt[]) => a.map((p) => p.join(",")).join(" ");
export const mix = (hex: string, amt: number, to = "#000000") => {
  const a = parseInt(hex.slice(1), 16), b = parseInt(to.slice(1), 16);
  const ch = (s: number) => Math.round(((a >> s) & 255) * (1 - amt) + ((b >> s) & 255) * amt);
  return "#" + ((1 << 24) | (ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).slice(1);
};
const K = { ink: "#1D1F1E", ink2: "#54534F", paper: "#F8F6F2", bg: "#EFEDE7", line: "#DCD8D0", acc: "#B4563A", salvia: "#8C9A7E", arena: "#D8C3A5", conc: "#9A968E", wall: "#F3F0EA" };
const ST: Record<string, unknown> = { stroke: "rgba(29,31,30,.22)", strokeWidth: 0.55, strokeLinejoin: "round" };
export const VB = { x: -325, y: -118, w: 920, h: 660 };
const FS = 1.3, TT = 1.6;

// ---------- primitivas
function box(h: H, k: string, x: number, y: number, z: number, w: number, d: number, hh: number, fill: string, o: BoxOpts = {}) {
  const fl = [P(x, y + d, z), P(x + w, y + d, z), P(x + w, y + d, z + hh), P(x, y + d, z + hh)];
  const fr = [P(x + w, y, z), P(x + w, y + d, z), P(x + w, y + d, z + hh), P(x + w, y, z + hh)];
  const tp = [P(x, y, z + hh), P(x + w, y, z + hh), P(x + w, y + d, z + hh), P(x, y + d, z + hh)];
  const s = o.ns ? {} : ST, kids: El[] = [];
  if (o.pat) {
    kids.push(h("polygon", { key: "l", points: pts(fl), fill: o.pat, ...s }));
    kids.push(h("polygon", { key: "ls", points: pts(fl), fill: K.ink, opacity: 0.05 }));
    kids.push(h("polygon", { key: "r", points: pts(fr), fill: o.pat, ...s }));
    kids.push(h("polygon", { key: "rs", points: pts(fr), fill: K.ink, opacity: 0.14 }));
  } else {
    kids.push(h("polygon", { key: "l", points: pts(fl), fill: o.l || mix(fill, 0.07), ...s }));
    kids.push(h("polygon", { key: "r", points: pts(fr), fill: o.r || mix(fill, 0.17), ...s }));
  }
  kids.push(h("polygon", { key: "t", points: pts(tp), fill: o.top || o.pat || fill, ...s }));
  if (o.edge) kids.push(h("polyline", { key: "e", points: pts([P(x, y + d, z + hh), P(x + w, y + d, z + hh), P(x + w, y, z + hh)]), fill: "none", stroke: "rgba(255,255,255,.55)", strokeWidth: 0.6 }));
  return h("g", { key: k }, kids);
}
const wallY = (x1: number, x2: number, z1: number, z2: number, y = 0) => pts([P(x1, y, z1), P(x2, y, z1), P(x2, y, z2), P(x1, y, z2)]);
const wallX = (y1: number, y2: number, z1: number, z2: number, x = 0) => pts([P(x, y1, z1), P(x, y2, z1), P(x, y2, z2), P(x, y1, z2)]);
const floorQ = (a: Pt[], z = 0.005) => pts(a.map(([x, y]) => P(x, y, z)));
function cyl(h: H, k: string, x: number, y: number, z: number, r: number, hh: number, fill: string) {
  const [cx, cy] = P(x, y, z), rp = r * U, ry = rp * 0.5, top = cy - hh * U;
  return h("g", { key: k },
    h("path", { d: `M${cx - rp},${top} L${cx - rp},${cy} A${rp},${ry} 0 0 0 ${cx + rp},${cy} L${cx + rp},${top} Z`, fill: mix(fill, 0.08), ...ST }),
    h("path", { d: `M${cx + rp * 0.25},${top + ry * 0.9} L${cx + rp * 0.25},${cy + ry * 0.95} A${rp},${ry} 0 0 0 ${cx + rp},${cy} L${cx + rp},${top} Z`, fill: K.ink, opacity: 0.08 }),
    h("ellipse", { cx, cy: top, rx: rp, ry, fill: mix(fill, 0.08, "#ffffff"), ...ST }));
}
function vase(h: H, k: string, x: number, y: number, z: number, kind: string, fill: string) {
  if (kind === "botella") return h("g", { key: k }, cyl(h, "a", x, y, z, 0.3, 0.62, fill), cyl(h, "b", x, y, z + 0.62, 0.12, 0.32, fill));
  if (kind === "bajo") return cyl(h, k, x, y, z, 0.34, 0.36, fill);
  return h("g", { key: k }, cyl(h, "a", x, y, z, 0.24, 0.95, fill),
    [0, 1, 2].map((i) => h("line", { key: i, x1: P(x, y, z)[0] - 2 + i * 2, y1: P(x, y, z)[1] - 2, x2: P(x, y, z)[0] - 2 + i * 2, y2: P(x, y, z)[1] - 0.95 * U + 3, stroke: "rgba(29,31,30,.14)", strokeWidth: 0.5 })));
}
function plant(h: H, k: string, x: number, y: number, tall: boolean) {
  const pot = tall ? 1.0 : 0.6, [cx, cy] = P(x, y, pot), G = ["#56654E", "#63725A", "#728268", "#869577"];
  const n = tall ? 22 : 11, kids: El[] = [];
  if (tall) kids.push(h("path", { key: "tr", d: `M${cx},${cy} L${cx + 1},${cy - 18} M${cx + 0.6},${cy - 10} L${cx - 6},${cy - 20} M${cx + 0.8},${cy - 14} L${cx + 7},${cy - 24}`, stroke: "#6B5A45", strokeWidth: 1.1, fill: "none", strokeLinecap: "round" }));
  const L: { lx: number; ly: number; a: number; c: string; z: number }[] = [];
  for (let i = 0; i < n; i++) {
    const a = i * 2.39996, r = (tall ? 13 : 7) * Math.sqrt((i + 0.6) / n);
    const lx = cx + Math.cos(a) * r, ly = cy - (tall ? 26 : 9) + Math.sin(a) * r * 0.72;
    L.push({ lx, ly, a, c: G[(i * 3) % 4], z: Math.sin(a) });
  }
  L.sort((p, q) => p.z - q.z).forEach((l, i) => kids.push(h("ellipse", { key: "l" + i, cx: +l.lx.toFixed(1), cy: +l.ly.toFixed(1), rx: tall ? 4.4 : 3.4, ry: tall ? 2 : 1.6, fill: l.c, stroke: "rgba(29,31,30,.16)", strokeWidth: 0.4, transform: `rotate(${((l.a * 57.3) % 180).toFixed(0)} ${l.lx.toFixed(1)} ${l.ly.toFixed(1)})` })));
  return h("g", { key: k }, cyl(h, "p", x, y, 0, tall ? 0.46 : 0.36, pot, "#CFCAC0"),
    h("ellipse", { cx, cy, rx: (tall ? 0.4 : 0.3) * U, ry: (tall ? 0.2 : 0.15) * U, fill: "#4A3F33" }), kids);
}
function table(h: H, k: string, x: number, y: number, w: number, d: number, top: number, fill: string) {
  const legs = mix(fill, 0.18);
  return h("g", { key: k }, box(h, "l1", x + 0.14, y + 0.14, 0, 0.1, d - 0.28, top, legs), box(h, "l2", x + w - 0.24, y + 0.14, 0, 0.1, d - 0.28, top, legs), box(h, "t", x, y, top, w, d, 0.1, fill, { edge: true }));
}
function chair(h: H, k: string, x: number, y: number, fab?: string) {
  const s = 0.78; fab = fab || "#6A655D";
  return h("g", { key: k },
    cyl(h, "b", x + s / 2, y + s / 2, 0, 0.34, 0.04, "#2B2A27"),
    cyl(h, "p", x + s / 2, y + s / 2, 0.04, 0.06, 0.9, "#3A3C3A"),
    box(h, "s", x, y, 0.94, s, s, 0.14, fab, { edge: true }),
    box(h, "bk", x + 0.04, y + s - 0.12, 1.08, s - 0.08, 0.12, 0.85, fab));
}
function lamp(h: H, k: string, x: number, y: number, z: number, standing?: boolean) {
  const [bx, by] = P(x, y, z), hh = standing ? 66 : 22;
  return h("g", { key: k },
    h("ellipse", { cx: bx, cy: by, rx: 3.4, ry: 1.5, fill: K.ink }),
    h("line", { x1: bx, y1: by, x2: bx, y2: by - hh, stroke: K.ink, strokeWidth: 1 }),
    h("path", { d: `M${bx - 5},${by - hh + 6} L${bx - 2.2},${by - hh - 1} L${bx + 2.2},${by - hh - 1} L${bx + 5},${by - hh + 6} Z`, fill: K.paper, stroke: K.ink, strokeWidth: 0.7 }));
}
function pendant(h: H, k: string, x: number, y: number, z: number, noche: boolean, glows: El[]) {
  const [tx, ty] = P(x, y, 5.6), [bx, by] = P(x, y, z);
  if (noche) glows.push(h("circle", { key: "pg-" + k, cx: bx, cy: by + 18, r: 46, fill: "url(#g-lamp)", style: { mixBlendMode: "screen" }, pointerEvents: "none" }));
  return h("g", { key: k, pointerEvents: "none" },
    h("line", { x1: tx, y1: ty, x2: bx, y2: by - 6, stroke: K.ink, strokeWidth: 0.6, opacity: 0.7 }),
    h("path", { d: `M${bx - 6.5},${by} Q${bx - 6.5},${by - 6.5} ${bx},${by - 7} Q${bx + 6.5},${by - 6.5} ${bx + 6.5},${by} Z`, fill: K.ink }),
    h("path", { d: `M${bx - 4.5},${by - 3} Q${bx - 3},${by - 5.6} ${bx},${by - 5.8}`, fill: "none", stroke: "rgba(255,255,255,.35)", strokeWidth: 0.7 }),
    h("ellipse", { cx: bx, cy: by, rx: 6.5, ry: 1.7, fill: noche ? "#FFE0A8" : "#EDE6DA" }));
}
function wallImg(h: H, k: string, x1: number, x2: number, z1: number, z2: number, href: string, y = 0) {
  const [tx, ty] = P(x1, y + 0.02, z2);
  return h("g", { key: k },
    h("polygon", { points: wallY(x1 - 0.1, x2 + 0.1, z1 - 0.12, z2 + 0.1, y + 0.012), fill: K.paper, ...ST }),
    h("polygon", { points: wallY(x1 - 0.1, x2 + 0.1, z1 - 0.12, z1 - 0.06, y + 0.013), fill: K.ink, opacity: 0.08 }),
    h("image", { href, x: 0, y: 0, width: (x2 - x1) * U, height: (z2 - z1) * U, preserveAspectRatio: "xMidYMid slice", transform: `matrix(${C},${S},0,1,${tx},${ty})` }),
    h("circle", { cx: P((x1 + x2) / 2, y + 0.03, z2 + 0.02)[0], cy: P((x1 + x2) / 2, y + 0.03, z2 + 0.02)[1], r: 1.1, fill: K.acc }));
}

// ---------- personajes
const SKIN = ["#EBCBB0", "#D6A47E", "#B07A55", "#7A4E33", "#5A3824"];
const LN: Record<string, unknown> = { stroke: "rgba(29,31,30,.3)", strokeWidth: 0.42, strokeLinejoin: "round" };
function hairBack(h: H, look: Look, front: boolean) {
  const c = mix(look.pelo, 0.1), f = front ? -0.9 : 0;
  if (look.peinado === "largo") return h("path", { key: "hb", d: `M${-5.6 + f},-59 Q${-8 + f},-50 ${-7 + f},-40 Q-3.4,-37.8 0.4,-40.8 L1.2,-55 Z`, fill: c, ...LN });
  if (look.peinado === "bob") return h("path", { key: "hb", d: `M${-6 + f},-58 Q${-7.6 + f},-52 ${-6.4 + f},-48.4 Q-3,-47.4 0,-49 L0.8,-56 Z`, fill: c, ...LN });
  return null;
}
function hairFront(h: H, look: Look, front: boolean) {
  const c = look.pelo, f = front ? -0.9 : 0, hi = mix(c, 0.32, "#ffffff"), out: El[] = [];
  const F = (d: string) => out.push(h("path", { key: "h" + out.length, d, fill: c, ...LN }));
  if (look.peinado === "bob") F(`M${-5.9 + f},-51 Q${-7 + f},-62.6 1,-62.8 Q7.4,-62.6 7,-56.6 L4.6,-59 Q1.4,-58.8 ${0.2 + f},-55.4 L${0 + f},-50.6 Q${-3 + f},-49.6 ${-5.9 + f},-51 Z`);
  else if (look.peinado === "largo") F(`M${-5.9 + f},-54.2 Q${-6.4 + f},-62.8 1,-62.8 Q7,-62.4 7.1,-56.8 Q3.8,-60.4 ${-0.4 + f},-58.6 L${-1.4 + f},-52.4 Z`);
  else if (look.peinado === "rizado") {
    F(`M${-5.6 + f},-53.5 Q${-6 + f},-61.8 1,-61.8 Q6.4,-61.6 6.6,-57.6 Q3,-59 ${-1.6 + f},-57.8 L${-2.6 + f},-53.4 Z`);
    [[-4.8, -59.4], [-2, -61.6], [1.2, -62.6], [4.2, -61.6], [6, -59.4], [-6, -56.2], [-5.2, -53.2]].forEach(([x, y]) => out.push(h("circle", { key: "c" + out.length, cx: x + f, cy: y, r: 2.2, fill: c, ...LN })));
  } else {
    F(`M${-5.8 + f},-53.2 Q${-6.6 + f},-62.6 1.2,-62.6 Q7.1,-62.2 6.9,-57.4 Q4,-59.8 0.6,-59.2 Q${-1.6 + f},-58.6 ${-2.6 + f},-55.6 L${-3.4 + f},-52.8 Z`);
    if (look.peinado === "mono") { out.push(h("circle", { key: "bun", cx: -5 + f, cy: -61.6, r: 2.8, fill: c, ...LN })); out.push(h("path", { key: "bl", d: `M${-6.4 + f},-62.4 Q${-5 + f},-63.6 ${-3.6 + f},-62.6`, fill: "none", stroke: hi, strokeWidth: 0.5 })); }
  }
  out.push(h("path", { key: "hl", d: `M${-3.4 + f},-60.8 Q0.8,-62.6 4.8,-61`, fill: "none", stroke: hi, strokeWidth: 0.7, strokeLinecap: "round", opacity: 0.75 }));
  out.push(h("path", { key: "hs", d: `M${-1 + f},-61.6 Q2.6,-60.8 5.2,-58.6`, fill: "none", stroke: mix(c, 0.25), strokeWidth: 0.4, opacity: 0.8 }));
  return out;
}
function objeto(h: H, kind: string) {
  const s = { stroke: "rgba(29,31,30,.45)", strokeWidth: 0.42 };
  if (kind === "tablet") return h("g", null, h("rect", { x: -1.4, y: 13.8, width: 7.8, height: 10.2, rx: 1, fill: "#2A2C2B", ...s }), h("rect", { x: -0.6, y: 14.6, width: 6.2, height: 8.6, rx: 0.4, fill: "#47524F" }), h("path", { d: "M0,21.6 L1.6,19.4 L3,20.6 L4.8,17", fill: "none", stroke: "#E39A7C", strokeWidth: 0.6 }));
  if (kind === "celular") return h("g", null, h("rect", { x: -0.9, y: 14.2, width: 3.6, height: 6.4, rx: 0.8, fill: "#2A2C2B", ...s }), h("rect", { x: -0.4, y: 14.8, width: 2.6, height: 5, rx: 0.3, fill: "#5B6A72" }));
  if (kind === "libreta") return h("g", null, h("rect", { x: -1.2, y: 14.4, width: 7.2, height: 8.8, rx: 0.5, fill: K.paper, ...s }), h("rect", { x: -1.2, y: 14.4, width: 1, height: 8.8, fill: K.acc }), h("path", { d: "M1,17.4 Q2.6,16 4.6,17.6 M1,19.6 L4,19.6", fill: "none", stroke: K.ink2, strokeWidth: 0.4 }));
  if (kind === "resaltador") return h("g", null, h("rect", { x: -1, y: 14.4, width: 2, height: 6.6, rx: 0.6, fill: "#E2B664", ...s }), h("rect", { x: -1, y: 14.4, width: 2, height: 1.6, rx: 0.5, fill: K.ink }));
  if (kind === "agenda") return h("g", null, h("rect", { x: -1.2, y: 14, width: 6.8, height: 8.6, rx: 0.5, fill: K.salvia, ...s }), h("rect", { x: 4.2, y: 14, width: 0.8, height: 8.6, fill: K.acc }), h("rect", { x: 0.4, y: 16, width: 3, height: 2, fill: K.paper, opacity: 0.85 }));
  if (kind === "taza") return h("g", null, h("rect", { x: -1.5, y: 14.4, width: 3.4, height: 3.8, rx: 0.6, fill: K.paper, ...s }), h("path", { d: "M1.9,15.2 Q3.4,15.4 3.2,16.6 Q3,17.4 1.9,17.2", fill: "none", stroke: K.ink2, strokeWidth: 0.45 }));
  return null;
}
function brazo(h: H, k: string, look: Look, sx: number, sy: number, anim: string | null | undefined, back: boolean, obj: string | undefined, rest: number) {
  const col = back ? mix(look.manga || look.ropa, 0.18) : look.manga || look.ropa, skin = SKIN[look.piel];
  return h("g", { key: k, transform: `translate(${sx} ${sy})` },
    h("g", { style: { animation: anim || "none", transform: anim ? undefined : `rotate(${rest || 0}deg)`, transformOrigin: "0 0" } },
      h("path", { d: "M-2.3,-0.8 Q0,-3 2.3,-0.8 L1.8,13.2 L-1.8,13.2 Z", fill: col, ...LN }),
      h("path", { d: "M1,0 L0.9,12.8", stroke: K.ink, strokeWidth: 1.4, opacity: 0.1 }),
      h("rect", { x: -1.95, y: 12.4, width: 3.9, height: 1.5, rx: 0.5, fill: look.puno || mix(col, 0.12), ...LN }),
      look.reloj && !back ? h("rect", { x: -1.7, y: 13.9, width: 3.4, height: 1, fill: K.ink }) : null,
      h("path", { d: "M-1.5,14 Q-1.8,17.6 0,17.8 Q1.8,17.6 1.5,14 Z", fill: back ? mix(skin, 0.1) : skin, ...LN }),
      obj ? objeto(h, obj) : null));
}
function prenda(h: H, look: Look) {
  const r = look.ropa, out: El[] = [];
  const L = (d: string, c: string, w?: number, op?: number) => out.push(h("path", { key: "p" + out.length, d, fill: "none", stroke: c, strokeWidth: w || 0.55, strokeLinecap: "round", opacity: op ?? 1 }));
  const F = (d: string, c: string, op?: number) => out.push(h("path", { key: "p" + out.length, d, fill: c, opacity: op ?? 1 }));
  if (look.prenda === "blazer") {
    F("M-1.6,-47 L1.1,-38.6 L3.8,-47 Z", K.paper);
    F("M0.4,-45.6 L1.1,-43.6 L1.8,-45.6 Z", K.acc);
    L("M-2.6,-46.6 L0.4,-37.4 L-0.2,-27.4", mix(r, 0.4, "#ffffff"), 0.5);
    L("M4.8,-46.6 L1.8,-37.4 L2.6,-27.4", mix(r, 0.4, "#ffffff"), 0.5);
    [-34.4, -31].forEach((y) => out.push(h("circle", { key: "bt" + y, cx: 1.5, cy: y, r: 0.5, fill: mix(r, 0.45, "#ffffff") })));
    F("M3.8,-41.8 L5.6,-41.8 L5.5,-41.1 L3.8,-41.1 Z", K.acc);
    L("M-4.6,-31.2 L-1.8,-31.2", mix(r, 0.4, "#ffffff"), 0.45, 0.7);
  }
  if (look.prenda === "cardigan") {
    F("M0.2,-47 L3.8,-47 L3.4,-26.8 L0.6,-26.8 Z", K.paper);
    F("M0.2,-47 Q2,-45.4 3.8,-47", mix(K.paper, 0.08));
    L("M0.3,-46.8 L0.6,-26.8", mix(r, 0.28)); L("M3.8,-46.8 L3.4,-26.8", mix(r, 0.28));
    [-41.4, -37, -32.6].forEach((y) => out.push(h("circle", { key: "b" + y, cx: 0, cy: y, r: 0.5, fill: mix(r, 0.4) })));
    L("M-5,-31.6 L-2.4,-31.6 L-2.4,-29.4", mix(r, 0.22), 0.45);
    L("M-6,-28.6 L6.4,-28.6", mix(r, 0.2), 1.2, 0.6);
  }
  if (look.prenda === "cuello") {
    out.push(h("rect", { key: "cu", x: -2.4, y: -49.2, width: 6.2, height: 3.4, rx: 1.4, fill: mix(r, 0.06), ...LN }));
    [-1.2, 0.6, 2.4].forEach((x) => L(`M${x},-48.8 L${x},-46.2`, mix(r, 0.22), 0.4));
    L("M-4,-44 Q0.8,-42 5.6,-44", mix(r, 0.14), 0.5, 0.8);
    out.push(h("path", { key: "col", d: "M-0.2,-45.4 L2.2,-45.4 L1,-38 Z", fill: "#E2B664", opacity: 0.9 }));
    out.push(h("circle", { key: "colp", cx: 1, cy: -38, r: 0.9, fill: "#E2B664" }));
  }
  if (look.prenda === "hoodie") {
    L("M1.2,-45.2 L1,-39.6", K.paper, 0.5); L("M3.1,-45.2 L3.3,-40", K.paper, 0.5);
    F("M-3,-34.2 L5,-34.2 L5.6,-28.4 L-3.6,-28.4 Z", mix(r, 0.1));
    L("M-3,-34.2 L5,-34.2", mix(r, 0.28), 0.5);
    L("M-6.2,-28.2 L6.6,-28.2", mix(r, 0.22), 1.3, 0.7);
  }
  if (look.prenda === "chaleco") {
    F("M-6.3,-46 L-0.2,-46.2 L0.8,-27.4 L-5.4,-27 Z", look.acento!);
    F("M2.4,-46.2 L6.6,-46 L5.8,-27 L2.2,-27.4 Z", look.acento!);
    F("M-0.2,-46.2 L1.3,-42.2 L2.4,-46.2 Z", mix(r, 0.05, "#ffffff"));
    [-38, -34, -30].forEach((y) => out.push(h("circle", { key: "v" + y, cx: 1.6, cy: y, r: 0.45, fill: mix(look.acento!, 0.4) })));
    L("M-4.6,-36 L-2,-36", mix(look.acento!, 0.3), 0.5);
  }
  return out;
}
export function figura(h: H, look: Look, o: FiguraOpts = {}) {
  const a = o.anim || {}, still = o.pausa || o.reduce;
  const skin = SKIN[look.piel], front = !!(o.mirando || o.saludo), sh = mix(skin, 0.14), hiS = mix(skin, 0.14, "#ffffff");
  let fA: string | null | undefined = still ? null : a.front, bA: string | null | undefined = still ? null : a.back, hA: string | null | undefined = still ? null : a.head, bodyA: string | null | undefined = still ? null : a.body;
  if (o.mirando) { fA = null; bA = null; hA = null; bodyA = null; }
  if (o.saludo && !o.reduce) fA = "a-wave .45s ease-in-out 4";
  const walk = !!o.caminar && !still && !o.mirando && !o.saludo, T = o.paso || 0.9;
  const W = T * 4;
  if (walk) bodyA = `a-shift ${W}s ease-in-out infinite`;
  const legA = (dl: number) => ({ animation: walk ? `a-step ${W}s ease-in-out ${dl}s infinite` : "none", transformOrigin: "0px -27.5px" });
  const rf = o.saludo ? -150 : o.mirando ? -10 : (a.restF ?? -18), rb = a.restB ?? -5;
  const brow = mix(look.pelo, 0.05);
  const cara = front
    ? [h("ellipse", { key: "o1", cx: -4.7, cy: -55.2, rx: 1, ry: 1.5, fill: sh, ...LN }), h("ellipse", { key: "o2", cx: 6.5, cy: -55.2, rx: 1, ry: 1.5, fill: sh, ...LN }),
       h("ellipse", { key: "f", cx: 0.9, cy: -55.6, rx: 5.6, ry: 6.3, fill: skin, ...LN }),
       h("path", { key: "fs", d: "M4.6,-60.4 Q7.4,-55.6 4.2,-50.2 Q6.2,-55.6 4.6,-60.4 Z", fill: sh, opacity: 0.6 }),
       h("ellipse", { key: "ch1", cx: -2.4, cy: -53.6, rx: 1.2, ry: 0.7, fill: "#E39A7C", opacity: 0.35 }), h("ellipse", { key: "ch2", cx: 4.2, cy: -53.6, rx: 1.2, ry: 0.7, fill: "#E39A7C", opacity: 0.35 }),
       h("ellipse", { key: "e1", cx: -1.2, cy: -55.8, rx: 0.6, ry: 0.72, fill: K.ink }), h("ellipse", { key: "e2", cx: 3, cy: -55.8, rx: 0.6, ry: 0.72, fill: K.ink }),
       h("circle", { key: "e1h", cx: -1, cy: -56.1, r: 0.2, fill: "#fff" }), h("circle", { key: "e2h", cx: 3.2, cy: -56.1, r: 0.2, fill: "#fff" }),
       h("path", { key: "b1", d: "M-2.4,-57.6 Q-1.2,-58.2 -0.1,-57.8", fill: "none", stroke: brow, strokeWidth: 0.6, strokeLinecap: "round" }), h("path", { key: "b2", d: "M2,-57.8 Q3.1,-58.2 4.2,-57.6", fill: "none", stroke: brow, strokeWidth: 0.6, strokeLinecap: "round" }),
       h("path", { key: "n", d: "M1,-55.4 L0.6,-53.6 L1.4,-53.4", fill: "none", stroke: sh, strokeWidth: 0.45, strokeLinecap: "round" }),
       h("path", { key: "m", d: o.saludo ? "M-0.2,-52.2 Q0.9,-51 2,-52.2 Z" : "M0,-52.2 Q0.9,-51.6 1.8,-52.2", fill: o.saludo ? "#8F3F27" : "none", stroke: mix(skin, 0.42), strokeWidth: 0.5, strokeLinecap: "round" })]
    : [h("ellipse", { key: "f", cx: 0.9, cy: -55.6, rx: 5.6, ry: 6.3, fill: skin, ...LN }),
       h("path", { key: "fs", d: "M-4.6,-58 Q-5.8,-53 -2.4,-49.8 Q-4.6,-53.4 -4.6,-58 Z", fill: sh, opacity: 0.55 }),
       h("path", { key: "n", d: "M6.3,-56.6 Q7.8,-54.4 6.4,-53.7 Z", fill: skin, ...LN }),
       h("ellipse", { key: "o1", cx: -0.9, cy: -55, rx: 1.1, ry: 1.6, fill: sh, ...LN }),
       h("path", { key: "o1i", d: "M-1.2,-55.8 Q-0.4,-55 -1.1,-54.2", fill: "none", stroke: mix(skin, 0.3), strokeWidth: 0.35 }),
       h("ellipse", { key: "ch", cx: 3.6, cy: -53.4, rx: 1.1, ry: 0.65, fill: "#E39A7C", opacity: 0.32 }),
       h("ellipse", { key: "e1", cx: 4.5, cy: -55.9, rx: 0.5, ry: 0.68, fill: K.ink }),
       h("path", { key: "b1", d: "M3.4,-57.8 Q4.6,-58.4 5.8,-57.9", fill: "none", stroke: brow, strokeWidth: 0.6, strokeLinecap: "round" }),
       h("path", { key: "m", d: "M4.8,-52.4 Q5.5,-52.1 6.1,-52.5", fill: "none", stroke: mix(skin, 0.42), strokeWidth: 0.45, strokeLinecap: "round" })];
  const gafas = look.gafas
    ? front
      ? [h("rect", { key: "g1", x: -2.8, y: -57.1, width: 3.2, height: 2.7, rx: 1.1, fill: "rgba(255,255,255,.12)", stroke: K.ink, strokeWidth: 0.5 }), h("rect", { key: "g2", x: 1.4, y: -57.1, width: 3.2, height: 2.7, rx: 1.1, fill: "rgba(255,255,255,.12)", stroke: K.ink, strokeWidth: 0.5 }), h("line", { key: "g3", x1: 0.4, y1: -56.1, x2: 1.4, y2: -56.1, stroke: K.ink, strokeWidth: 0.5 })]
      : [h("rect", { key: "g1", x: 3.1, y: -57.1, width: 3.1, height: 2.7, rx: 1.1, fill: "rgba(255,255,255,.12)", stroke: K.ink, strokeWidth: 0.5 }), h("line", { key: "g2", x1: 3.1, y1: -56.2, x2: -0.6, y2: -55.8, stroke: K.ink, strokeWidth: 0.5 })]
    : [];
  const aretes = look.aretes ? (front ? [h("circle", { key: "a1", cx: -4.8, cy: -53.2, r: 0.7, fill: "#E2B664" }), h("circle", { key: "a2", cx: 6.6, cy: -53.2, r: 0.7, fill: "#E2B664" })] : [h("circle", { key: "a1", cx: -0.9, cy: -53, r: 0.75, fill: "#E2B664" })]) : [];
  const audif = look.audifonos ? [h("path", { key: "au", d: "M-3.6,-46.8 Q0.9,-42.4 5.2,-46.8", fill: "none", stroke: K.ink, strokeWidth: 1.3, strokeLinecap: "round" }), h("rect", { key: "ap1", x: -4.6, y: -48.2, width: 2.2, height: 2.8, rx: 1, fill: K.ink }), h("rect", { key: "ap2", x: 4.4, y: -48.2, width: 2.2, height: 2.8, rx: 1, fill: K.ink })] : [];
  const head = h("g", { key: "head", transform: "translate(0 -49)" },
    h("g", { style: { animation: hA || "none", transformOrigin: "0 0", transform: hA ? undefined : o.pausa ? "rotate(9deg)" : undefined } },
      h("g", { transform: "translate(0 49)" },
        hairBack(h, look, front),
        h("path", { d: "M-1.7,-51 L2.1,-51 L2.2,-46 L-1.8,-46 Z", fill: sh }),
        h("path", { d: "M-1.7,-49 Q0.2,-47.6 2.1,-48.6", fill: "none", stroke: mix(skin, 0.28), strokeWidth: 0.5 }),
        cara, aretes, gafas, hairFront(h, look, front))));
  const r = look.ropa;
  const torso = h("g", { key: "torso" },
    look.prenda === "hoodie" ? h("path", { d: "M-5.6,-46.6 Q-6.4,-50.4 -1.6,-49.4 L3.8,-49.4 Q7.8,-50 6.8,-46.4 Z", fill: mix(r, 0.12), ...LN }) : null,
    h("path", { d: "M-6.2,-46.6 Q-7.3,-46.2 -7.1,-43.6 L-5.7,-28 Q-5.5,-26.8 -4.3,-26.8 L4.7,-26.8 Q5.9,-26.8 6.1,-28 L7.5,-43.6 Q7.5,-46.2 6.4,-46.6 Q0.2,-48.2 -6.2,-46.6 Z", fill: r, ...LN }),
    h("path", { d: "M3.6,-47 Q6.8,-46.6 7.4,-43.8 L6,-27.8 Q5.8,-26.8 4.6,-26.8 L3,-26.8 Z", fill: K.ink, opacity: 0.13 }),
    h("path", { d: "M-6.4,-45 L-5.1,-28.6", stroke: "#ffffff", strokeWidth: 1, opacity: 0.16 }),
    prenda(h, look), audif);
  const pt = look.pantalon;
  const piernas = h("g", { key: "legs" },
    h("g", { style: legA(-W / 2) },
      h("path", { d: "M-4.3,-27.8 L-0.2,-27.8 L-0.8,-2 L-3.7,-2 Z", fill: mix(pt, 0.16), ...LN }),
      h("path", { d: "M-4,-2.2 L-0.6,-2.2 Q2,-2 2.2,-0.5 L2.2,0 L-4,0 Z", fill: "#2B2A27" }),
      h("path", { d: "M-4,-0.25 L2.2,-0.25", stroke: "#7A7268", strokeWidth: 0.5 })),
    h("g", { style: legA(0) },
      h("path", { d: "M0.2,-27.8 L4.6,-27.8 L3.8,-2 L0.8,-2 Z", fill: pt, ...LN }),
      h("path", { d: "M2.5,-25.6 L2.3,-3.4", stroke: mix(pt, 0.28, look.pantalon === K.ink ? "#ffffff" : "#000000"), strokeWidth: 0.35, opacity: 0.7 }),
      h("path", { d: "M3.4,-27.6 L3,-2.2 L3.8,-2.2 L4.6,-27.6 Z", fill: K.ink, opacity: 0.12 }),
      h("path", { d: "M0.6,-2.2 L4,-2.2 Q6.9,-2 7.1,-0.5 L7.1,0 L0.6,0 Z", fill: "#2B2A27" }),
      h("path", { d: "M0.6,-0.25 L7.1,-0.25", stroke: "#7A7268", strokeWidth: 0.5 }),
      h("path", { d: "M1.6,-1.8 Q4.4,-2 6,-1", fill: "none", stroke: "rgba(255,255,255,.25)", strokeWidth: 0.4 })));
  const body = h("g", { style: { animation: bodyA || "none", transformOrigin: "0 0" } },
    h("g", { style: { animation: walk ? `a-bob ${W / 2}s ease-in-out infinite` : still || o.mirando ? "none" : "a-breathe 4.2s ease-in-out infinite", transformOrigin: "0 0" } },
      brazo(h, "bb", look, -3.4, -44.6, bA, true, a.objB, rb),
      piernas, torso, head,
      brazo(h, "bf", look, 3.6, -44.6, fA, false, look.objeto, rf)));
  return h("g", { transform: o.flip ? "scale(-1 1)" : undefined },
    h("g", null,
      h("ellipse", { cx: 1.2, cy: 0, rx: 9.5, ry: 3, fill: K.ink, opacity: 0.15 }),
      h("ellipse", { cx: 1.2, cy: 0, rx: 5.5, ry: 1.6, fill: K.ink, opacity: 0.12 }), body));
}
export function avatar(h: H, look: Look, extra?: FiguraOpts) {
  return h("svg", { viewBox: "-11.2 -67 24.4 24.4", width: "100%", height: "100%", style: { display: "block" }, "aria-hidden": true }, figura(h, look, { mirando: true, ...(extra || {}) }));
}
export function cuerpo(h: H, look: Look, o?: FiguraOpts) {
  return h("svg", { viewBox: "-17 -70 36 74", width: "100%", height: "100%", style: { display: "block", overflow: "visible" }, "aria-hidden": true }, figura(h, look, o));
}

// ---------- escena
export const ROOMS: Room[] = [
  { id: "estrategia", x: 0, y: 0, f: "url(#pt-madera)", n: "Sala de estrategia", mision: "Lina · Elige a quién hablarle" },
  { id: "creativo", x: 10, y: 0, f: "url(#pt-conc)", n: "Taller creativo", mision: "Sol · Diseña las piezas" },
  { id: "analisis", x: 20, y: 0, f: "url(#pt-micro)", n: "Laboratorio de métricas", mision: "Tomás · Mide Instagram" },
  { id: "recepcion", x: 0, y: 8, f: "url(#pt-terrazo)", n: "Recepción" },
  { id: "pauta", x: 10, y: 8, f: "url(#pt-madera2)", n: "Sala de pauta", mision: "Marta · Audita cada peso" },
  { id: "planeacion", x: 20, y: 8, f: "url(#pt-conc)", n: "Planeación de medios", mision: "Andrés · Reparte la inversión" },
];
export const POS: Record<string, Pos> = {
  brujula: { x: 4.3, y: 2.3, flip: false, ronda: 9, retraso: 0, paso: 0.95, anim: { front: "a-point 7s ease-in-out infinite", back: "a-sip 13s ease-in-out infinite", head: "a-nod 7s ease-in-out infinite", objB: "taza" }, lampNight: true },
  taller: { x: 14.7, y: 3.3, flip: true, ronda: 10, retraso: -3, paso: 0.85, anim: { front: "a-draw 6.4s ease-in-out infinite", back: "a-hold 6.4s ease-in-out infinite", head: "a-look-up 6.4s ease-in-out infinite", restB: -40 }, lampNight: true },
  lente: { x: 25.7, y: 3.5, flip: true, ronda: 8.5, retraso: -6, paso: 0.8, anim: { front: "a-scrollc 9s ease-in-out infinite", back: "a-celebrate 9s ease-in-out infinite", head: "a-nod 4.5s ease-in-out infinite" }, pausaNoche: true },
  auditora: { x: 16.1, y: 11.9, flip: true, ronda: 11, retraso: -2, paso: 1, anim: { front: "a-mark 6s ease-in-out infinite", back: "a-stretch 17s ease-in-out infinite", head: "a-nod 6s ease-in-out infinite" }, lampNight: true },
  planner: { x: 25.1, y: 10.9, flip: false, ronda: 9.5, retraso: -5, paso: 0.9, anim: { front: "a-cal 8s ease-in-out infinite", back: "a-sip 15s ease-in-out infinite", objB: "taza" }, pausaNoche: true },
};
export function posicion(id: string): Pt {
  const p = POS[id]; if (!p) return [50, 50];
  const [sx, sy] = P(p.x, p.y, 0);
  return [((sx - VB.x) / VB.w) * 100, ((sy - 66 * FS - 16 - VB.y) / VB.h) * 100];
}
export function rotulos(): Rotulo[] {
  const pc = (sx: number, sy: number): Pt => [+(((sx - VB.x) / VB.w) * 100).toFixed(2), +(((sy - VB.y) / VB.h) * 100).toFixed(2)];
  return ROOMS.filter((r) => r.mision).map((r) => {
    const back = r.y === 0, [sx, sy] = back ? P(r.x + 2, -0.35, 4.4) : P(r.x + 5, r.y + 8, -0.85);
    const [x, y] = pc(sx, sy), [nm, ...rest] = r.mision!.split(" · ");
    return { id: r.id, n: r.n, agente: nm, m: rest.join(" · "), x, y, back };
  });
}

function defs(h: H, hora: Hora) {
  const dots = (arr: (string | number)[][]) => arr.map(([cx, cy, r, f, op], i) => h("circle", { key: i, cx, cy, r, fill: f, opacity: op ?? 0.8 }));
  const lin = (id: string, stops: (string | number)[][], vertical = true) => h("linearGradient", { id, x1: 0, y1: 0, x2: vertical ? 0 : 1, y2: vertical ? 1 : 0 }, stops.map(([o, c, a], i) => h("stop", { key: i, offset: o, stopColor: c, stopOpacity: a ?? 1 })));
  return h("defs", { key: "defs" },
    h("pattern", { id: "pt-conc", width: 18, height: 18, patternUnits: "userSpaceOnUse" }, h("rect", { width: 18, height: 18, fill: "#DCD8D0" }), dots([[3, 4, 0.8, K.acc], [11, 2, 0.6, K.ink, 0.45], [14, 12, 0.9, K.salvia], [6, 14, 0.6, "#B79F7E"], [9, 9, 0.5, K.conc], [16, 6, 0.5, "#6E86A0", 0.5]])),
    h("pattern", { id: "pt-terrazo", width: 26, height: 26, patternUnits: "userSpaceOnUse" }, h("rect", { width: 26, height: 26, fill: "#E9E5DD" }), dots([[4, 5, 1.6, K.acc, 0.7], [15, 3, 1.1, K.ink, 0.5], [21, 14, 1.8, K.salvia], [8, 19, 1.2, "#B79F7E"], [13, 12, 0.9, K.conc], [23, 23, 1.1, "#6E86A0", 0.55], [2, 24, 0.8, K.acc, 0.5]])),
    h("pattern", { id: "pt-madera", width: 40, height: 7, patternUnits: "userSpaceOnUse", patternTransform: "rotate(30)" }, h("rect", { width: 40, height: 7, fill: "#E6D9C4" }), h("line", { x1: 0, y1: 6.6, x2: 40, y2: 6.6, stroke: "#D4C3A8", strokeWidth: 0.6 }), h("line", { x1: 26, y1: 0, x2: 26, y2: 7, stroke: "#D4C3A8", strokeWidth: 0.5 }), h("path", { d: "M4,3 Q12,2 20,3.4", stroke: "#DCCDB4", strokeWidth: 0.4, fill: "none" })),
    h("pattern", { id: "pt-madera2", width: 40, height: 7, patternUnits: "userSpaceOnUse", patternTransform: "rotate(-30)" }, h("rect", { width: 40, height: 7, fill: "#DDCBB0" }), h("line", { x1: 0, y1: 6.6, x2: 40, y2: 6.6, stroke: "#C9B493", strokeWidth: 0.6 }), h("line", { x1: 12, y1: 0, x2: 12, y2: 7, stroke: "#C9B493", strokeWidth: 0.5 }), h("path", { d: "M18,3 Q26,4 36,3", stroke: "#D2BFA0", strokeWidth: 0.4, fill: "none" })),
    h("pattern", { id: "pt-lino", width: 5, height: 5, patternUnits: "userSpaceOnUse", patternTransform: "rotate(30)" }, h("rect", { width: 5, height: 5, fill: "#ECE6DB" }), h("line", { x1: 0, y1: 0, x2: 5, y2: 0, stroke: "#DCD3C3", strokeWidth: 0.6 }), h("line", { x1: 0, y1: 0, x2: 0, y2: 5, stroke: "#E2DACB", strokeWidth: 0.5 })),
    h("pattern", { id: "pt-lana", width: 6, height: 6, patternUnits: "userSpaceOnUse", patternTransform: "rotate(-30)" }, h("rect", { width: 6, height: 6, fill: "#C9BBA6" }), h("line", { x1: 0, y1: 3, x2: 6, y2: 3, stroke: "#BCAD96", strokeWidth: 1 })),
    h("pattern", { id: "pt-micro", width: 16, height: 16, patternUnits: "userSpaceOnUse" }, h("rect", { width: 16, height: 16, fill: "#D3D6CB" }), dots([[3, 3, 0.5, "#B8BFAE"], [11, 7, 0.6, "#EEF0E9"], [6, 12, 0.5, "#AEB5A3"], [14, 14, 0.4, K.acc, 0.4]])),
    h("pattern", { id: "pt-relieve", width: 9, height: 14, patternUnits: "userSpaceOnUse" }, h("rect", { width: 9, height: 14, fill: "#EEEBE4" }), h("rect", { x: 0, y: 0, width: 3.4, height: 14, fill: "#E1DDD4" }), h("line", { x1: 3.4, y1: 0, x2: 3.4, y2: 14, stroke: "#D2CDC2", strokeWidth: 0.5 }), dots([[6, 4, 0.6, K.acc, 0.6], [1.5, 10, 0.5, K.ink, 0.35], [7, 11, 0.5, K.salvia]])),
    h("radialGradient", { id: "g-lamp" }, h("stop", { offset: "0%", stopColor: "#FFD39A", stopOpacity: 0.9 }), h("stop", { offset: "100%", stopColor: "#FFD39A", stopOpacity: 0 })),
    lin("g-sky", hora === "noche" ? [[0, "#1E2633"], [1, "#3A4558"]] : hora === "manana" ? [[0, "#D7E3E6"], [1, "#F4EFE4"]] : [[0, "#E7D9C6"], [1, "#F5E2C9"]]),
    lin("g-wall", [[0, "#ffffff", 0.35], [0.6, "#ffffff", 0], [1, "#1D1F1E", 0.06]]),
    lin("g-sun", [[0, hora === "manana" ? "#FFF8EA" : "#FFE5BF", 0.85], [1, hora === "manana" ? "#FFF8EA" : "#FFE5BF", 0]]),
    lin("g-glass", [[0, "#ffffff", 0.5], [1, "#DDE6E4", 0.15]], false),
    h("filter", { id: "f-soft", x: "-20%", y: "-20%", width: "140%", height: "140%" }, h("feGaussianBlur", { stdDeviation: 9 })));
}

export function escena(h: H, o: EscenaOpts = {}) {
  const hora = o.hora || "tarde", noche = hora === "noche";
  const under: El[] = [], fx: El[] = [], walls: El[] = [], items: { depth: number; el: El }[] = [], glows: El[] = [];
  const add = (depth: number, el: El) => items.push({ depth, el });
  const sh = (x: number, y: number, w: number, d: number, op?: number) => fx.push(h("polygon", { key: "sh" + fx.length, points: floorQ([[x + 0.1, y + 0.06], [x + w + 0.45, y + 0.06], [x + w + 0.45, y + d + 0.35], [x + 0.1, y + d + 0.35]]), fill: K.ink, opacity: op ?? 0.08 }));
  const W = (k: string, p: string, f: string, extra?: Record<string, unknown>) => walls.push(h("polygon", { key: k, points: p, fill: f, ...ST, ...(extra || {}) }));

  // base y pisos
  under.push(h("polygon", { key: "bsh", points: pts([P(0.6, 0.8, -0.85), P(31.4, 0.8, -0.85), P(31.4, 17.8, -0.85), P(0.6, 17.8, -0.85)]), fill: K.ink, opacity: 0.22, filter: "url(#f-soft)" }));
  under.push(box(h, "plinto", -0.45, -0.45, -0.95, 30.9, 16.9, 0.12, "#BFB8AC"));
  under.push(box(h, "base", -0.35, -0.35, -0.83, 30.7, 16.7, 0.58, "#D8D2C7", { top: "#D3CEC4" }));
  ROOMS.forEach((r) => under.push(box(h, "f-" + r.id, r.x + 0.06, r.y + 0.06, -0.25, 9.88, 7.88, 0.25, "#D9D4CB", { top: r.f })));
  const rug = (k: string, x: number, y: number, w: number, d: number, fill: string) => { under.push(box(h, k, x, y, 0, w, d, 0.04, "#D8D0C2", { top: fill })); under.push(h("polygon", { key: k + "b", points: floorQ([[x + 0.25, y + 0.25], [x + w - 0.25, y + 0.25], [x + w - 0.25, y + d - 0.25], [x + 0.25, y + d - 0.25]], 0.045), fill: "none", stroke: "rgba(29,31,30,.14)", strokeWidth: 0.6 })); };
  rug("rug-es", 4.3, 2.5, 5.2, 4.1, "url(#pt-lino)");
  rug("rug-rc", 1.8, 12.1, 3.2, 3.5, "url(#pt-lana)");
  rug("rug-pa", 11.4, 10.1, 4.6, 3.6, "url(#pt-lino)");
  rug("rug-pl", 21, 9.6, 7.6, 5.4, "url(#pt-lino)");
  // oclusión ambiental contra muros y tabiques
  [[0.8, 0.04], [0.4, 0.05], [0.18, 0.06]].forEach(([d, op], i) => {
    fx.push(h("polygon", { key: "aob" + i, points: floorQ([[0, 0], [30, 0], [30, d], [0, d]]), fill: K.ink, opacity: op }));
    fx.push(h("polygon", { key: "aol" + i, points: floorQ([[0, 0], [d, 0], [d, 16], [0, 16]]), fill: K.ink, opacity: op }));
  });

  // luz de ventana
  if (!noche) {
    const op = hora === "manana" ? 0.75 : 0.6, s2 = hora === "manana" ? 0 : 1.2;
    [[6.4, 9.2], [26.9, 29.5]].forEach(([a, b], i) => fx.push(h("polygon", { key: "sun" + i, points: floorQ([[a + 0.1, 0.1], [b, 0.1], [Math.min(b + 1 + s2 * 0.6, i ? 29.9 : 9.9), 4.2], [a + 1.2 + s2 * 0.6, 4.2]], 0.05), fill: "url(#g-sun)", opacity: op })));
    fx.push(h("polygon", { key: "sunL", points: floorQ([[0.1, 2.1], [0.1, 5.5], [3.4 + s2 * 0.5, 6.6], [3.4 + s2 * 0.5, 3.2]], 0.05), fill: "url(#g-sun)", opacity: op }));
  }

  // muros
  walls.push(box(h, "wb", 0, -0.35, 0, 30, 0.35, 4.4, K.wall, { l: K.wall, top: "#E2DDD4" }));
  walls.push(box(h, "wl", -0.35, 0, 0, 0.35, 16, 4.4, K.wall, { r: "#EAE6DE", top: "#E2DDD4" }));
  W("wbg", wallY(0, 30, 0, 4.4, 0.001), "url(#g-wall)", { stroke: "none" });
  W("wlg", wallX(0, 16, 0, 4.4, 0.001), "url(#g-wall)", { stroke: "none" });
  W("zb", wallY(0, 30, 0, 0.2, 0.004), "#DCD5C9");
  W("zl", wallX(0, 16, 0, 0.2, 0.004), "#D5CEC2");
  W("relieve", wallY(15.2, 19.8, 0.2, 4.4, 0.01), "url(#pt-relieve)");
  walls.push(h("polygon", { key: "relsh", points: wallY(15.2, 19.8, 0.2, 4.4, 0.012), fill: K.ink, opacity: 0.04 }));

  // ventanas con paisaje del valle
  const R1 = [0.3, 0.55, 0.46, 0.78, 0.6, 0.92, 0.55, 0.7, 0.44, 0.6, 0.34], R2 = [0.12, 0.26, 0.18, 0.34, 0.22, 0.4, 0.2, 0.3, 0.16, 0.26, 0.18];
  const ventana = (k: string, a: number, b: number, plane: "x" | "y") => {
    const z1 = 1.2, z2 = 3.95, Q = (t: number, z: number) => (plane === "y" ? P(a + (b - a) * t, 0.006, z) : P(0.006, a + (b - a) * t, z));
    const quad = (t1: number, t2: number, za: number, zb: number) => pts([Q(t1, za), Q(t2, za), Q(t2, zb), Q(t1, zb)]);
    W(k, quad(0, 1, z1, z2), "url(#g-sky)");
    walls.push(h("polygon", { key: k + "m1", points: pts([Q(0, z1), ...R1.map((r, i) => Q(i / 10, z1 + 0.5 + r * 0.9)), Q(1, z1)]), fill: noche ? "#283140" : "#B7BFAE", opacity: noche ? 1 : 0.7 }));
    walls.push(h("polygon", { key: k + "m2", points: pts([Q(0, z1), ...R2.map((r, i) => Q(i / 10, z1 + 0.2 + r * 0.9)), Q(1, z1)]), fill: noche ? "#1B222C" : "#9EA992", opacity: noche ? 1 : 0.75 }));
    if (noche) for (let i = 0; i < 18; i++) { const t = ((i * 0.618) % 1) * 0.94 + 0.03, z = z1 + 0.08 + (((i * 37) % 10) / 10) * 0.42, [cx, cy] = Q(t, z); walls.push(h("circle", { key: k + "c" + i, cx, cy, r: 0.75, fill: "#F2C97A", opacity: 0.55 + ((i * 13) % 5) / 10 })); }
    else walls.push(h("polygon", { key: k + "rf", points: pts([Q(0.15, z2), Q(0.35, z2), Q(0.1, z1 + 0.6), Q(0, z1 + 0.6)]), fill: "#fff", opacity: 0.22 }));
    walls.push(h("polygon", { key: k + "fr", points: quad(0, 1, z1, z2), fill: "none", stroke: "#8A857C", strokeWidth: 1.6 }));
    walls.push(h("polyline", { key: k + "mu", points: pts([Q(0.5, z1), Q(0.5, z2)]), fill: "none", stroke: "#8A857C", strokeWidth: 1 }));
    walls.push(h("polyline", { key: k + "tr", points: pts([Q(0, 3.2), Q(1, 3.2)]), fill: "none", stroke: "#8A857C", strokeWidth: 0.8 }));
    if (plane === "y") walls.push(box(h, k + "s", a - 0.12, 0, z1 - 0.1, b - a + 0.24, 0.24, 0.1, "#EAE5DC"));
    else walls.push(box(h, k + "s", 0, a - 0.12, z1 - 0.1, 0.24, b - a + 0.24, 0.1, "#EAE5DC"));
  };
  ventana("wv1", 6.4, 9.2, "y");
  ventana("wv2", 26.9, 29.5, "y");
  ventana("wvl", 2, 5.6, "x");

  // tablero de nichos (estrategia)
  W("pizarra", wallY(1.0, 5.8, 1.4, 3.9, 0.01), "#FBFAF7");
  walls.push(h("polygon", { key: "pzf", points: wallY(1.0, 5.8, 1.4, 3.9, 0.012), fill: "none", stroke: "#B9B2A6", strokeWidth: 1.2 }));
  [2.6, 4.2].forEach((x, i) => walls.push(h("line", { key: "pl" + i, x1: P(x, 0.01, 1.5)[0], y1: P(x, 0.01, 1.5)[1], x2: P(x, 0.01, 3.8)[0], y2: P(x, 0.01, 3.8)[1], stroke: K.line, strokeWidth: 0.6 })));
  const notas: [number, number, string][] = [[1.3, 3.1, K.acc], [1.85, 2.5, K.arena], [3, 3.2, K.salvia], [3.5, 2.35, K.acc], [4.5, 3.1, K.conc], [4.95, 2.1, K.arena], [1.5, 1.85, K.conc], [3.1, 1.7, "#E9CDBD"]];
  walls.push(h("polyline", { key: "hilo", points: pts([P(1.5, 0.02, 3.3), P(3.2, 0.02, 3.4), P(3.7, 0.02, 2.55), P(4.7, 0.02, 3.3)]), fill: "none", stroke: K.acc, strokeWidth: 0.6 }));
  notas.forEach(([x, z, f], i) => { W("ch" + i, wallY(x, x + 0.45, z, z + 0.42, 0.02), f, { strokeWidth: 0.3 }); const [px, py] = P(x + 0.22, 0.03, z + 0.36); walls.push(h("circle", { key: "pin" + i, cx: px, cy: py, r: 0.7, fill: K.ink })); });

  // moodboard con fotos de SLOW (creativo)
  W("corcho", wallY(10.7, 14.8, 1.15, 3.95, 0.008), "#E4D6C1");
  walls.push(wallImg(h, "mb1", 10.9, 11.9, 2.55, 3.75, "/img/textura.jpg"));
  walls.push(wallImg(h, "mb2", 13.1, 14.4, 2.6, 3.75, "/img/muro.jpg"));
  walls.push(wallImg(h, "mb3", 11.2, 12.3, 1.35, 2.3, "/img/objetos.jpg"));
  walls.push(wallImg(h, "mb4", 13.8, 14.6, 1.4, 2.35, "/img/sala.jpg"));
  W("sw1", wallY(12.1, 12.85, 2.2, 3.3, 0.02), K.arena); W("sw2", wallY(12.55, 13.5, 1.35, 1.95, 0.02), K.acc);

  // pantalla de métricas
  W("scrb", wallY(21.25, 26.45, 1.38, 3.72, 0.008), "#141615");
  W("scr", wallY(21.4, 26.3, 1.5, 3.6, 0.01), "#232625");
  [366, 595, 998, 418, 457, 849, 295, 464].forEach((v, i) => { const x = 21.8 + i * 0.55, z2 = 1.75 + (v / 998) * 1.45; W("bar" + i, wallY(x, x + 0.32, 1.75, z2, 0.02), v === 998 ? K.acc : "#6F6C66", { strokeWidth: 0 }); });
  walls.push(h("polyline", { key: "trend", points: pts([366, 595, 998, 418, 457, 849, 295, 464].map((v, i) => P(21.96 + i * 0.55, 0.025, 1.85 + (v / 998) * 1.45 + 0.12))), fill: "none", stroke: "#E2B664", strokeWidth: 0.7 }));
  if (noche) glows.push(h("polygon", { key: "scrg", points: floorQ([[21.2, 0.2], [26.5, 0.2], [27, 2.4], [21.6, 2.4]], 0.06), fill: "#7FA0B4", opacity: 0.12, pointerEvents: "none" }));

  // letrero recepción
  W("letrero", wallX(9.3, 14.9, 1.7, 3.7, 0.01), "#FBFAF7");
  walls.push(h("polygon", { key: "letb", points: wallX(9.3, 14.9, 1.7, 1.78, 0.012), fill: K.acc }));
  { const [tx, ty] = P(0.02, 14.4, 2.45); walls.push(h("text", { key: "slow", transform: `matrix(${C},${-S},0,1,${tx},${ty})`, fontFamily: "'Playfair Display', Georgia, serif", fontSize: 30, fill: K.ink, letterSpacing: 3 }, "SLOW")); }
  { const [ux, uy] = P(0.02, 14.4, 2.0); walls.push(h("text", { key: "ag", transform: `matrix(${C},${-S},0,1,${ux},${uy})`, fontFamily: "'JetBrains Mono', monospace", fontSize: 6.4, fill: K.ink2, letterSpacing: 1.6 }, "AGENCIA DE MARKETING")); }
  [10.4, 13.8].forEach((y, i) => { const [cx, cy] = P(0.05, y, 4.1); walls.push(h("path", { key: "wash" + i, d: `M${cx - 3},${cy} L${cx + 3},${cy - 1.6} L${cx + 3},${cy + 1} L${cx - 3},${cy + 2.6} Z`, fill: K.ink })); if (noche) glows.push(h("circle", { key: "wg" + i, cx, cy: cy + 22, r: 34, fill: "url(#g-lamp)", style: { mixBlendMode: "screen" }, pointerEvents: "none" })); });

  // tabiques bajos con remate de madera y vidrio lateral
  const wallC = "#E7E2D9", cap = "#CDBB9F";
  [[0, 3.4], [5.6, 13.4], [15.6, 23.4], [25.6, 30]].forEach(([a, b], i) => add((a + b) / 2 + 8, h("g", { key: "py" + i }, box(h, "w", a, 7.92, 0, b - a, 0.16, 1.0, wallC), box(h, "c", a - 0.02, 7.88, 1.0, b - a + 0.04, 0.24, 0.07, cap))));
  [10, 20].forEach((x) => [[0, 2.4], [4.6, 10.4], [12.6, 16]].forEach(([a, b], i) => add(x + (a + b) / 2, h("g", { key: "px" + x + i },
    box(h, "w", x - 0.08, a, 0, 0.16, b - a, 1.0, wallC), box(h, "c", x - 0.12, a - 0.02, 1.0, 0.24, b - a + 0.04, 0.07, cap),
    h("polygon", { points: wallX(a + 0.05, b - 0.05, 1.07, 2.9, x), fill: "url(#g-glass)", stroke: "rgba(255,255,255,.8)", strokeWidth: 0.6, pointerEvents: "none" }),
    h("polyline", { points: pts([P(x, a + 0.05, 2.9), P(x, b - 0.05, 2.9)]), fill: "none", stroke: "#8A857C", strokeWidth: 0.9, pointerEvents: "none" })))));

  // ---- estrategia
  const z0 = TT + 0.1;
  sh(5, 3.2, 3.4, 2);
  add(4.6 + 4.2, table(h, "t-es", 5, 3.2, 3.4, 2, TT, "#CDBB9F"));
  add(9.1, h("g", { key: "fichas" }, box(h, "hoja", 5.5, 3.5, z0, 1.9, 1.2, 0.02, K.paper), ([[5.7, 3.7, K.acc], [6.3, 3.9, K.salvia], [6.9, 3.6, K.arena], [6.0, 4.3, K.ink], [7.0, 4.2, K.acc]] as [number, number, string][]).map(([x, y, f], i) => box(h, "fi" + i, x, y, z0 + 0.02, 0.28, 0.28, 0.1, f)), cyl(h, "taza", 7.9, 3.7, z0, 0.16, 0.24, K.paper)));
  sh(5.5, 5.5, 0.8, 0.8, 0.06); add(11.4, chair(h, "ch-es1", 5.5, 5.5));
  sh(7.1, 5.5, 0.8, 0.8, 0.06); add(13, chair(h, "ch-es2", 7.1, 5.5));
  sh(0, 5.9, 0.55, 1.8);
  add(6.8, h("g", { key: "biblio" }, box(h, "bs", 0, 5.9, 0, 0.55, 1.8, 2.6, "#D9CBB4"),
    [0.12, 0.95, 1.78].map((z, si) => h("g", { key: "sf" + si },
      h("polygon", { points: wallX(5.95, 7.65, z - 0.06, z, 0.56), fill: "#C4B396" }),
      [0, 1, 2, 3, 4, 5, 6, 7].map((bi) => { const y1 = 6.02 + bi * 0.2, hb = 0.45 + ((bi * 7 + si * 3) % 4) * 0.08, col = [K.acc, K.paper, K.salvia, "#3A3C3A", K.arena, "#C9B8A6"][(bi + si * 2) % 6]; return bi === 6 && si === 1 ? null : h("polygon", { key: bi, points: wallX(y1, y1 + 0.16, z, z + hb, 0.565), fill: col, stroke: "rgba(29,31,30,.25)", strokeWidth: 0.3 }); })))));
  add(10, lamp(h, "lmp-es", 8.9, 1.1, 0, true));
  add(15.6, plant(h, "pl-es", 8.9, 6.6, true));
  add(12.5, pendant(h, "pd-es", 7.6, 4.2, 3.7, noche, glows));

  // ---- creativo
  sh(11.2, 3.4, 2.6, 1.6);
  add(12.5 + 4.2, table(h, "t-cr", 11.2, 3.4, 2.6, 1.6, TT, "#E6DCCB"));
  add(16.9, h("g", { key: "boceto" }, box(h, "sh", 11.6, 3.7, z0, 1.4, 1, 0.02, K.paper), box(h, "pz", 12.1, 3.9, z0 + 0.02, 0.5, 0.6, 0.03, K.acc), box(h, "pz2", 11.75, 3.85, z0 + 0.02, 0.3, 0.3, 0.03, K.salvia), lamp(h, "lmp-cr", 13.4, 3.7, z0)));
  sh(12.1, 5.4, 0.7, 0.7, 0.06); add(18, cyl(h, "taburete", 12.45, 5.75, 0, 0.35, 1.05, "#CDBB9F"));
  sh(16, 0.35, 3.3, 0.8);
  add(17.4 + 0.8, box(h, "estante", 16, 0.35, 0, 3.3, 0.8, 1.0, "#DAD6CE", { pat: "url(#pt-conc)" }));
  add(18.5, h("g", { key: "jarr" }, vase(h, "v1", 16.6, 0.75, 1.0, "botella", "#E4DFD6"), vase(h, "v2", 17.6, 0.75, 1.0, "alto", "#D9C1AF"), vase(h, "v3", 18.6, 0.75, 1.0, "bajo", "#C8C3B9")));
  sh(16.8, 4.4, 1.3, 0.9);
  add(22, h("g", { key: "muestras" }, box(h, "m1", 16.8, 4.4, 0, 1.3, 0.9, 0.14, "#DCD8D0", { pat: "url(#pt-conc)" }), box(h, "m2", 16.9, 4.5, 0.14, 1.1, 0.75, 0.12, "#E9E5DD", { pat: "url(#pt-terrazo)" }), box(h, "m3", 17, 4.55, 0.26, 0.95, 0.65, 0.12, "#EEEBE4", { pat: "url(#pt-relieve)" })));
  add(26, plant(h, "pl-cr", 19.2, 6.5, false));
  add(20, pendant(h, "pd-cr", 13.1, 4.2, 3.7, noche, glows));

  // ---- análisis
  sh(22.4, 3.9, 2.4, 1.3);
  add(23.6 + 4.55, table(h, "t-an", 22.4, 3.9, 2.4, 1.3, TT, "#E3D5BF"));
  add(28.4, h("g", { key: "lap" }, box(h, "lb", 22.9, 4.3, z0, 0.95, 0.62, 0.05, "#3A3C3A"), box(h, "ls", 22.9, 4.24, z0 + 0.05, 0.95, 0.06, 0.6, "#2B2E2C"), h("polygon", { points: wallY(22.97, 23.78, z0 + 0.12, z0 + 0.6, 4.31), fill: "#5B6A72" }), box(h, "nb", 24, 4.2, z0, 0.6, 0.7, 0.05, K.paper)));
  sh(23.2, 5.4, 0.8, 0.8, 0.06); add(29.3, chair(h, "ch-an", 23.2, 5.4, "#7E8C72"));
  sh(27.3, 5.6, 0.9, 0.9, 0.06); add(33.6, cyl(h, "pouf", 27.75, 6.05, 0, 0.48, 0.5, K.salvia));
  add(29.9, plant(h, "pl-an", 29, 0.9, true));
  add(31.5, pendant(h, "pd-an", 23.6, 4.6, 3.7, noche, glows));

  // ---- recepción
  sh(3, 10.6, 4.8, 1.3, 0.1);
  add(5.4 + 11.25, box(h, "meson", 3, 10.6, 0, 4.8, 1.3, 1.6, "#E2DDD3", { pat: "url(#pt-terrazo)" }));
  add(5.4 + 11.3, h("g", { key: "mesonT" }, box(h, "mt", 2.85, 10.45, 1.6, 5.1, 1.6, 0.14, "#D5CFC4", { top: "url(#pt-terrazo)", edge: true }), vase(h, "rv1", 3.6, 11.1, 1.74, "alto", "#E4DFD6"), vase(h, "rv2", 4.3, 11.4, 1.74, "bajo", "#C9B8A6"), box(h, "bandeja", 5.6, 10.8, 1.74, 1.3, 0.75, 0.06, "#BDB7AD"), cyl(h, "bo", 6.1, 11.15, 1.8, 0.2, 0.18, K.acc), box(h, "tab", 6.9, 10.9, 1.74, 0.5, 0.7, 0.05, K.ink)));
  sh(0.4, 12.4, 1.2, 2.8, 0.1);
  const fab = "#B9AE9E";
  add(14.2, h("g", { key: "sofa" }, box(h, "sb", 0.4, 12.4, 0.12, 1.2, 2.8, 0.45, fab), box(h, "sk", 0.4, 12.4, 0.57, 0.36, 2.8, 0.75, mix(fab, 0.05)), box(h, "sa1", 0.4, 12.4, 0.57, 1.2, 0.28, 0.4, fab),
    box(h, "sc1", 0.76, 12.7, 0.57, 0.84, 1.08, 0.16, "#CFC5B6", { edge: true }), box(h, "sc2", 0.76, 13.8, 0.57, 0.84, 1.1, 0.16, "#CFC5B6", { edge: true }),
    box(h, "pil", 0.78, 12.9, 0.73, 0.22, 0.6, 0.52, K.acc), box(h, "pil2", 0.78, 14.3, 0.73, 0.22, 0.55, 0.48, K.salvia), box(h, "sa2", 0.4, 14.92, 0.57, 1.2, 0.28, 0.4, fab)));
  sh(2.4, 13.1, 1.3, 1.5, 0.07);
  add(16.4, h("g", { key: "mesita" }, cyl(h, "ml1", 2.6, 13.3, 0, 0.05, 0.42, "#3A3C3A"), cyl(h, "ml2", 3.5, 14.4, 0, 0.05, 0.42, "#3A3C3A"), box(h, "mt", 2.4, 13.1, 0.42, 1.3, 1.5, 0.08, "#CDBB9F", { edge: true }), box(h, "lb1", 2.6, 13.4, 0.5, 0.65, 0.5, 0.08, K.acc), box(h, "lb2", 2.63, 13.43, 0.58, 0.58, 0.45, 0.07, K.paper), vase(h, "mv", 3.5, 14.2, 0.5, "bajo", "#E4DFD6")));
  add(24.1, plant(h, "pl-rc", 9.1, 15, true));
  add(10, plant(h, "pl-rc2", 1, 9, false));
  add(19, pendant(h, "pd-rc1", 4.3, 11.3, 3.8, noche, glows));
  add(21, pendant(h, "pd-rc2", 6.5, 11.3, 3.8, noche, glows));

  // ---- pauta
  add(13 + 8.43, box(h, "relieve2", 10.8, 8.3, 0, 4.2, 0.25, 2.8, "#ECE8E1", { pat: "url(#pt-relieve)" }));
  sh(12, 10.8, 3.4, 1.6);
  add(13.7 + 11.6, table(h, "t-pa", 12, 10.8, 3.4, 1.6, TT, "#CDBB9F"));
  add(25.7, h("g", { key: "mon" }, box(h, "monB", 12.5, 11.1, z0, 0.12, 1.1, 0.85, "#2B2E2C"),
    [0.22, 0.38, 0.54, 0.7].map((dz, i) => h("line", { key: i, x1: P(12.63, 11.25, z0 + dz)[0], y1: P(12.63, 11.25, z0 + dz)[1], x2: P(12.63, 12.05, z0 + dz)[0], y2: P(12.63, 12.05, z0 + dz)[1], stroke: i === 2 ? "#E2B664" : "rgba(248,246,242,.55)", strokeWidth: i === 2 ? 1.4 : 0.6 })),
    box(h, "recibos", 13.3, 11.7, z0, 0.7, 0.5, 0.12, K.paper), cyl(h, "m1", 14.6, 11.4, z0, 0.17, 0.22, "#C4A77C"), cyl(h, "m2", 14.95, 11.75, z0, 0.17, 0.36, "#C4A77C"), lamp(h, "lmp-pa", 15.0, 11.0, z0)));
  sh(13.4, 12.7, 0.8, 0.8, 0.06); add(26.6, chair(h, "ch-pa", 13.4, 12.7));
  sh(17.6, 8.5, 1.8, 0.7);
  add(27.2, h("g", { key: "archivo" }, box(h, "ar", 17.6, 8.5, 0, 1.8, 0.7, 1.3, "#BDB7AD", { edge: true }),
    [0.43, 0.86].map((z, i) => h("polygon", { key: "d" + i, points: wallY(17.7, 19.3, z, z + 0.03, 9.201), fill: "#8E887E" })),
    [0.62, 1.05].map((z, i) => h("polygon", { key: "hd" + i, points: wallY(18.3, 18.7, z, z + 0.07, 9.202), fill: K.ink })),
    vase(h, "av", 18.9, 8.8, 1.3, "botella", "#D9C1AF")));
  add(34, plant(h, "pl-pa", 19.1, 15.1, false));
  add(27, pendant(h, "pd-pa", 14.4, 11.6, 3.8, noche, glows));

  // ---- planeación
  add(23.6 + 8.45, h("g", { key: "cal" }, box(h, "calB", 21.3, 8.35, 0, 4.6, 0.2, 3.0, "#F4F1EB"),
    [0, 1, 2, 3, 4].flatMap((c) => [0, 1, 2].map((r) => { const x = 21.5 + c * 0.88, z = 0.9 + r * 0.66; const f = (c + r) % 4 === 0 ? K.acc : (c * r) % 3 === 1 ? K.salvia : (c + r) % 3 === 0 ? K.arena : "#E6E1D8"; return h("polygon", { key: c + "-" + r, points: wallY(x, x + 0.66, z, z + 0.46, 8.56), fill: f, ...ST, strokeWidth: 0.4 }); })),
    h("polygon", { points: wallY(21.5, 25.7, 2.95, 3.0, 8.56), fill: K.ink })));
  sh(23.2, 12, 3.6, 1.4);
  add(25 + 12.7, h("g", { key: "esc" }, table(h, "t-pl", 23.2, 12, 3.6, 1.4, TT, "#E3D5BF"), box(h, "mo1", 23.5, 12.1, z0, 1.1, 0.1, 0.75, "#2B2E2C"), h("polygon", { points: wallY(23.58, 24.52, z0 + 0.08, z0 + 0.68, 12.201), fill: "#4D5A5F" }), box(h, "mo2", 25.4, 12.1, z0, 1.1, 0.1, 0.75, "#2B2E2C"), h("polygon", { points: wallY(25.48, 26.42, z0 + 0.08, z0 + 0.68, 12.201), fill: "#4D5A5F" }),
    h("polyline", { points: pts([P(25.6, 12.202, z0 + 0.2), P(25.9, 12.202, z0 + 0.4), P(26.1, 12.202, z0 + 0.3), P(26.3, 12.202, z0 + 0.55)]), fill: "none", stroke: "#E2B664", strokeWidth: 0.7 })));
  sh(24.6, 13.9, 0.8, 0.8, 0.06); add(39.1, chair(h, "ch-pl", 24.6, 13.9, "#7E8C72"));
  add(44.5, plant(h, "pl-pl", 29.2, 15.2, true));
  add(38, pendant(h, "pd-pl", 25, 12.7, 3.8, noche, glows));

  // agentes
  (o.agents || []).forEach((ag) => {
    const p = POS[ag.id]; if (!p) return;
    const [sx, sy] = P(p.x, p.y, 0);
    const pausa = noche && p.pausaNoche;
    const fig = figura(h, ag.look, { anim: p.anim, caminar: o.caminar !== false, ronda: p.ronda || 9, retraso: p.retraso || 0, paso: p.paso || 0.9, flip: p.flip && !(o.hover === ag.id || o.saludo === ag.id), mirando: o.hover === ag.id && o.saludo !== ag.id, saludo: o.saludo === ag.id, pausa, reduce: o.reduce });
    add(p.x + p.y + 0.01, h("g", {
      key: "ag-" + ag.id, transform: `translate(${sx} ${sy})`, style: { cursor: "pointer", outline: "none" }, tabIndex: 0, role: "button", "aria-label": `${ag.nombre}, ${ag.rol}`,
      onMouseEnter: () => o.onEnter && o.onEnter(ag.id), onMouseLeave: () => o.onLeave && o.onLeave(ag.id), onFocus: () => o.onEnter && o.onEnter(ag.id), onBlur: () => o.onLeave && o.onLeave(ag.id),
      onClick: (e: { stopPropagation(): void }) => { e.stopPropagation(); o.onClick && o.onClick(ag.id); }, onKeyDown: (e: { key: string; preventDefault(): void }) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); o.onClick && o.onClick(ag.id); } },
    },
      h("g", { transform: `scale(${FS})` },
        h("rect", { x: -14, y: -70, width: 28, height: 76, fill: "transparent" }),
        o.sel === ag.id || o.hover === ag.id ? h("ellipse", { cx: 1, cy: 0, rx: 13, ry: 4.6, fill: "none", stroke: K.acc, strokeWidth: 1 }) : null,
        fig)));
    if (noche && p.lampNight) glows.push(h("circle", { key: "gl-" + ag.id, cx: sx, cy: sy - 30, r: 60, fill: "url(#g-lamp)", style: { mixBlendMode: "screen", animation: o.reduce ? "none" : "a-glow 5s ease-in-out infinite" }, pointerEvents: "none" }));
  });
  items.sort((a, b) => a.depth - b.depth);
  return h("svg", { viewBox: `${VB.x} ${VB.y} ${VB.w} ${VB.h}`, width: "100%", style: { display: "block" }, role: "img", "aria-label": "Oficina isométrica de la Agencia SLOW con cinco salas y una recepción" },
    defs(h, hora), under, fx, walls, items.map((i) => i.el),
    noche ? h("rect", { key: "night", x: VB.x, y: VB.y, width: VB.w, height: VB.h, fill: "#131922", opacity: 0.4, pointerEvents: "none" }) : null,
    hora === "tarde" ? h("rect", { key: "warm", x: VB.x, y: VB.y, width: VB.w, height: VB.h, fill: "#D9A06E", opacity: 0.06, pointerEvents: "none", style: { mixBlendMode: "multiply" } }) : null,
    glows);
}


// ---------- retrato editorial (Equipo, Perfil, avatares)
export function retrato(h: H, look: Look, o: RetratoOpts = {}) {
  const uid = "rt-" + (o.uid || "x"), g = (n: string) => "url(#" + uid + "-" + n + ")";
  const skin = SKIN[look.piel], skL = mix(skin, 0.16, "#ffffff"), skD = mix(skin, 0.22);
  const r = look.ropa, pt = look.pantalon, hair = look.pelo, acc = look.acento || K.acc;
  const mov = !o.reduce;
  const SK = { stroke: "rgba(29,31,30,.18)", strokeWidth: 0.7, strokeLinejoin: "round" };
  const lin = (id: string, stops: [number, string][], x2 = 1, y2 = 0) => h("linearGradient", { key: id, id: uid + "-" + id, x1: 0, y1: 0, x2, y2 }, stops.map(([of, c], i) => h("stop", { key: i, offset: of, stopColor: c })));
  const defs = h("defs", { key: "d" },
    lin("skin", [[0, skL], [0.55, skin], [1, skD]]),
    lin("top", [[0, mix(r, 0.16, "#ffffff")], [0.5, r], [1, mix(r, 0.26)]]),
    lin("bot", [[0, mix(pt, 0.14, "#ffffff")], [0.5, pt], [1, mix(pt, 0.3)]]),
    lin("acc", [[0, mix(acc, 0.14, "#ffffff")], [0.5, acc], [1, mix(acc, 0.26)]]),
    lin("hair", [[0, mix(hair, 0.26, "#ffffff")], [0.55, hair], [1, mix(hair, 0.2)]], 0, 1),
    h("filter", { id: uid + "-blur", x: "-50%", y: "-50%", width: "200%", height: "200%" }, h("feGaussianBlur", { stdDeviation: 4 })));
  const E: El[] = [], A = (el: El) => { E.push(el); };
  const path = (d: string, fill: string, extra?: Record<string, unknown>) => h("path", { key: "k" + E.length + Math.random().toString(36).slice(2, 6), d, fill, ...(extra || {}) });
  const line = (d: string, c: string, w?: number, op?: number) => path(d, "none", { stroke: c, strokeWidth: w || 1, strokeLinecap: "round", opacity: op ?? 1 });
  const pe = look.peinado, pr = look.prenda;
  const tucked = pr === "cuello" || pr === "chaleco";
  const w = pr === "hoodie" ? 4 : 0, hem = tucked ? 206 : pr === "blazer" ? 222 : 216;
  const wide = pt === K.conc;

  A(h("ellipse", { key: "fsh", cx: 100, cy: 409, rx: 48, ry: 7, fill: K.ink, opacity: 0.22, filter: g("blur") }));
  // pelo trasero
  if (pe === "bob") A(path("M76,62 Q73,26 100,25 Q127,26 124,62 L126,90 Q114,95 100,93 Q86,95 74,90 Z", g("hair")));
  if (pe === "largo") A(path("M75,60 Q72,24 100,24 Q128,24 125,60 Q132,112 127,158 Q114,166 100,158 Q86,166 73,158 Q68,112 75,60 Z", g("hair")));
  if (pe === "mono") A(h("circle", { key: "bun", cx: 100, cy: 23, r: 11.5, fill: g("hair") }));
  if (pe === "rizado") { const c: Pt[] = []; for (let i = 0; i <= 8; i++) { const t = Math.PI + (i / 8) * Math.PI; c.push([100 + 22 * Math.cos(t), 50 + 22 * Math.sin(t)]); } c.push([100, 25], [88, 28], [112, 28]); c.forEach(([x, y], i) => A(h("circle", { key: "cb" + i, cx: +x.toFixed(1), cy: +y.toFixed(1), r: 8.5, fill: g("hair"), stroke: mix(hair, 0.3), strokeWidth: 0.6 }))); }
  // cuello
  A(path("M91,82 L109,82 L110,104 Q100,111 90,104 Z", g("skin")));
  A(path("M91,86 Q100,95 109,86 L109,93 Q100,99 91,93 Z", skD, { opacity: 0.55 }));
  // pantalón
  const legs = wide ? "M73,200 Q100,196 127,200 L129,232 Q130,300 127,393 L103,393 Q103,320 101,252 L99,252 Q97,320 97,393 L73,393 Q70,300 71,232 Z" : "M73,200 Q100,196 127,200 L128,232 Q127,300 122,392 L105,392 Q104,320 101,250 L99,250 Q96,320 95,392 L78,392 Q73,300 72,232 Z";
  A(path(legs, g("bot"), SK));
  A(path("M99,250 Q97,320 96,390 L101,390 Q101,320 101,252 Z", K.ink, { opacity: 0.18 }));
  A(line(wide ? "M86,236 L85,390" : "M87,236 L86,388", mix(pt, 0.3, "#ffffff"), 0.7, 0.35));
  A(line(wide ? "M114,236 L115,390" : "M113,236 L113,388", mix(pt, 0.35), 0.7, 0.5));
  // zapatos
  const zc = pr === "hoodie" ? "#F1EEE8" : pr === "cuello" ? "#8A5A3C" : "#2A2725";
  A(path("M77,389 L96,389 Q99,402 95,408 L71,408 Q66,402 77,389 Z", zc, SK));
  A(path("M104,389 L123,389 Q134,402 130,408 L106,408 Q101,402 104,389 Z", zc, SK));
  A(line("M70,406 L96,406 M106,406 L131,406", pr === "hoodie" ? "#C9C3B8" : "#5A524A", 1.4, 0.9));
  A(line("M106,394 Q114,392 122,396", "rgba(255,255,255,.35)", 1, 1));
  // brazo trasero (relajado)
  const sleeve = look.manga || r, mc = look.mangaCorta;
  A(path(mc ? "M62,106 Q50,110 50,128 L49,162 L68,162 L71,132 Z" : "M62,106 Q50,110 50,128 L47,196 Q47,206 54,208 L64,208 Q67,200 67,192 L71,132 Z", g("top"), SK));
  if (mc) { A(path("M48,158 L69,158 L68,168 L48,168 Z", mix(sleeve, 0.1), SK)); A(path("M49,168 L67,168 L65,206 L48,206 Z", g("skin"))); }
  else A(path("M47.6,198 L66.4,198 L65,208 L48,208 Z", mix(sleeve, 0.14), { opacity: 0.9 }));
  if (look.reloj) { A(path("M48,203 L65,203 L65,208 L48,208 Z", "#1D1F1E")); A(h("circle", { key: "rl", cx: 56.5, cy: 205.5, r: 2.4, fill: "#D6B46E" })); }
  A(path("M48,206 Q56,202 64,206 L65,220 Q62,230 55,229 Q48,226 48,216 Z", g("skin"), SK));
  // torso
  A(path("M" + (66 - w) + ",104 Q100,95 " + (134 + w) + ",104 Q" + (142 + w) + ",108 " + (141 + w) + ",120 L" + (135 + w) + ",168 Q" + (131 + w) + ",190 " + (129 + w) + "," + hem + " L" + (71 - w) + "," + hem + " Q" + (69 - w) + ",190 " + (65 - w) + ",168 L" + (59 - w) + ",120 Q" + (58 - w) + ",108 " + (66 - w) + ",104 Z", g("top"), SK));
  A(line("M" + (125 + w) + ",118 Q" + (121 + w) + ",160 " + (124 + w) + "," + (hem - 6), mix(r, 0.3), 1, 0.35));
  if (tucked) { A(path("M72,200 L128,200 L128,207 L72,207 Z", "#3B302A")); A(h("rect", { key: "hb", x: 95, y: 199.3, width: 9, height: 8.4, rx: 1, fill: "none", stroke: "#C9A96A", strokeWidth: 1.6 })); }
  // prendas
  if (pr === "cardigan") {
    A(path("M91,100 Q100,108 109,100 L106,214 L94,214 Z", K.paper));
    A(path("M91,100 Q100,108 109,100 L108,106 Q100,112 92,106 Z", mix(K.paper, 0.08)));
    A(line("M91,100 L94,215", mix(r, 0.28), 1.4)); A(line("M109,100 L106,215", mix(r, 0.28), 1.4));
    [128, 150, 172, 194].forEach((y) => A(h("circle", { key: "bt" + y, cx: 92.6 + (y - 100) * 0.026, cy: y, r: 1.9, fill: mix(r, 0.42), stroke: "rgba(255,255,255,.3)", strokeWidth: 0.5 })));
    A(path("M71,206 L129,206 L129,216 L71,216 Z", mix(r, 0.1), { opacity: 0.7 }));
    for (let x = 74; x < 128; x += 4) A(line("M" + x + ",207 L" + x + ",215", mix(r, 0.25), 0.5, 0.5));
    A(line("M73,174 L88,174 L88,192", mix(r, 0.3), 0.8, 0.6));
  }
  if (pr === "cuello") {
    A(path("M88,86 Q100,82 112,86 L113,104 Q100,109 87,104 Z", g("top"), SK));
    [92, 96, 100, 104, 108].forEach((x) => A(line("M" + x + ",87 L" + x + ",104", mix(r, 0.22), 0.6, 0.6)));
    A(line("M94,106 Q100,142 106,106", "#D6B46E", 0.8));
    A(path("M100,138 L103.6,143 L100,148 L96.4,143 Z", "#E2B664", { stroke: "#B8944E", strokeWidth: 0.5 }));
    A(line("M84,140 Q86,170 84,198 M116,140 Q114,170 116,198", mix(r, 0.22), 0.8, 0.5));
  }
  if (pr === "hoodie") {
    A(path("M75,104 Q100,126 125,104 Q122,93 100,97 Q78,93 75,104 Z", mix(r, 0.2), SK));
    A(path("M80,104 Q100,120 120,104 Q114,100 100,102 Q86,100 80,104 Z", mix(r, 0.35), { opacity: 0.6 }));
    A(line("M94,113 L93,140", K.paper, 1.4)); A(line("M106,113 L107,142", K.paper, 1.4));
    A(path("M91.5,140 L94.5,140 L94.3,145 L91.7,145 Z", "#C9C3B8")); A(path("M105.5,142 L108.5,142 L108.3,147 L105.7,147 Z", "#C9C3B8"));
    A(path("M78,170 L122,170 L128,206 L72,206 Z", mix(r, 0.07), SK));
    A(line("M80,172 L74,204 M120,172 L126,204", mix(r, 0.32), 0.9));
    A(path("M" + (71 - w) + ",206 L" + (129 + w) + ",206 L" + (129 + w) + ",216 L" + (71 - w) + ",216 Z", mix(r, 0.14)));
  }
  if (pr === "blazer") {
    A(path("M90,100 Q100,106 110,100 L100,148 Z", K.paper));
    A(path("M90,100 L97,113 L92,116 Z", mix(K.paper, 0.08))); A(path("M110,100 L103,113 L108,116 Z", mix(K.paper, 0.1)));
    A(path("M90,100 L100,148 L84,128 L78,108 Q82,102 90,100 Z", mix(r, 0.16, "#ffffff"), SK));
    A(path("M110,100 L100,148 L116,128 L122,108 Q118,102 110,100 Z", mix(r, 0.06, "#ffffff"), SK));
    A(line("M100,148 L101,222", mix(r, 0.4), 1));
    A(h("circle", { key: "bb", cx: 101, cy: 168, r: 2.3, fill: mix(r, 0.3, "#ffffff") }));
    A(path("M113,131 L124,128 L123.4,134 L113,135.4 Z", acc));
    A(line("M110,135.6 L126,133", mix(r, 0.35, "#ffffff"), 0.8, 0.6));
    A(line("M72,196 L90,195 M110,195 L128,196", mix(r, 0.35, "#ffffff"), 0.8, 0.5));
  }
  if (pr === "chaleco") {
    A(path("M68,108 Q80,102 90,101 L100,150 L110,101 Q120,102 132,108 L136,122 L131,170 Q129,188 128,203 L100,209 L72,203 Q71,188 69,170 L64,122 Z", g("acc"), SK));
    A(path("M90,101 L96,115 L100,104 Z", mix(r, 0.08, "#ffffff"), SK)); A(path("M110,101 L104,115 L100,104 Z", mix(r, 0.02), SK));
    [164, 180, 196].forEach((y) => A(h("circle", { key: "vb" + y, cx: 100.6, cy: y, r: 1.7, fill: mix(acc, 0.45) })));
    A(line("M76,170 L89,169 M111,169 L124,170", mix(acc, 0.35), 1));
    A(line("M100,150 L100,208", mix(acc, 0.38), 0.9));
  }
  // cabeza
  const head: El[] = [];
  const HA = (el: El) => head.push(el);
  HA(h("ellipse", { key: "e1", cx: 81.5, cy: 60, rx: 3.6, ry: 6.2, fill: g("skin"), ...SK }));
  HA(h("ellipse", { key: "e2", cx: 118.5, cy: 60, rx: 3.6, ry: 6.2, fill: skD, ...SK }));
  HA(h("path", { key: "face", d: "M81,56 Q81,33 100,33 Q119,33 119,56 Q119,72 110,80 Q104,85.5 100,85.5 Q96,85.5 90,80 Q81,72 81,56 Z", fill: g("skin"), ...SK }));
  HA(h("path", { key: "fsd", d: "M113,40 Q122,58 111,80 Q117,60 113,40 Z", fill: skD, opacity: 0.45 }));
  HA(h("ellipse", { key: "bl1", cx: 89, cy: 66.5, rx: 4.2, ry: 2.4, fill: "#E39A7C", opacity: 0.28 }));
  HA(h("ellipse", { key: "bl2", cx: 111, cy: 66.5, rx: 4.2, ry: 2.4, fill: "#E39A7C", opacity: 0.24 }));
  const brow = mix(hair, 0.08);
  HA(h("path", { key: "br1", d: "M87,49.6 Q92,46.6 97,49.2", fill: "none", stroke: brow, strokeWidth: 1.9, strokeLinecap: "round" }));
  HA(h("path", { key: "br2", d: "M103,49.2 Q108,46.6 113,49.6", fill: "none", stroke: brow, strokeWidth: 1.9, strokeLinecap: "round" }));
  HA(h("g", { key: "eyes", style: { animation: mov ? "a-blink 6.5s ease-in-out infinite" : "none", transformOrigin: "100px 57px" } },
    ([[92, "M87.5,57 Q92,53.4 96.5,57 Q92,59.6 87.5,57 Z"], [108, "M103.5,57 Q108,53.4 112.5,57 Q108,59.6 103.5,57 Z"]] as [number, string][]).map(([cx, d], i) => h("g", { key: i },
      h("path", { d, fill: "#FBF7F2" }),
      h("circle", { cx, cy: 56.8, r: 2.3, fill: "#2B211C" }),
      h("circle", { cx: cx + 0.8, cy: 56, r: 0.65, fill: "#ffffff" }),
      h("path", { d: d.split(" Q")[0] + " Q" + d.split(" Q")[1].split(" ")[0] + " " + d.split(" Q")[1].split(" ")[1], fill: "none", stroke: "#1D1F1E", strokeWidth: 1.15, strokeLinecap: "round" })))));
  HA(h("path", { key: "nose", d: "M100.6,58 Q99.2,66 97.6,68.6 Q100,70.2 102.6,68.8", fill: "none", stroke: skD, strokeWidth: 1.05, strokeLinecap: "round" }));
  HA(h("path", { key: "nsd", d: "M101.2,60 Q103.4,65 102.6,68.6 L101.2,68.4 Z", fill: skD, opacity: 0.3 }));
  const lip = mix(skin, 0.38, "#8F3F27");
  HA(h("path", { key: "lu", d: "M94.4,75 Q97.4,73.3 100,74.4 Q102.6,73.3 105.6,75 Q100,76.3 94.4,75 Z", fill: mix(lip, 0.1) }));
  HA(h("path", { key: "ll", d: "M95,75.3 Q100,79.6 105,75.3 Q100,76.5 95,75.3 Z", fill: lip }));
  HA(h("path", { key: "llh", d: "M98.4,77.2 Q100,77.8 101.6,77.2", fill: "none", stroke: "rgba(255,255,255,.35)", strokeWidth: 0.6 }));
  // pelo frontal
  const HF = (d: string, extra?: Record<string, unknown>) => HA(h("path", { key: "hf" + head.length, d, fill: g("hair"), stroke: mix(hair, 0.3), strokeWidth: 0.6, ...(extra || {}) }));
  const HL = (d: string, op?: number) => HA(h("path", { key: "hl" + head.length, d, fill: "none", stroke: "#ffffff", strokeWidth: 1.6, strokeLinecap: "round", opacity: op ?? 0.28 }));
  if (pe === "bob") { HF("M80,60 Q78,30 100,29 Q123,30 121,62 L122,88 Q117,90 115,86 Q118,62 112,46 Q104,40 92,44 Q84,50 82,62 L82,86 Q79,90 77,88 Z"); HL("M86,40 Q98,32 112,37"); HL("M118,52 Q120,68 119,84", 0.18); }
  if (pe === "largo") { HF("M80,62 Q78,28 100,28 Q122,28 120,62 Q118,44 106,38 Q96,44 88,46 Q82,52 80,62 Z"); HF("M80,58 Q76,100 70,132 Q78,136 84,116 Q87,90 85,62 Z"); HF("M120,58 Q124,100 130,128 Q122,132 116,112 Q114,90 115,62 Z"); HL("M88,36 Q100,30 112,34"); HL("M79,72 Q77,98 73,124", 0.2); }
  if (pe === "rizado") { [[86, 39, 6], [95, 34.5, 6.5], [105, 34, 6.5], [114, 38.5, 6], [81.5, 47, 5], [118.5, 47, 5]].forEach(([x, y, rr], i) => { HA(h("circle", { key: "cf" + i, cx: x, cy: y, r: rr, fill: g("hair"), stroke: mix(hair, 0.3), strokeWidth: 0.6 })); HA(h("path", { key: "ch" + i, d: "M" + (x - rr * 0.5) + "," + (y - rr * 0.3) + " Q" + x + "," + (y - rr * 0.8) + " " + (x + rr * 0.4) + "," + (y - rr * 0.4), fill: "none", stroke: "#ffffff", strokeWidth: 0.9, opacity: 0.25 })); }); }
  if (pe === "corto") { HF("M81,58 Q79,30 100,27 Q121,30 119,58 Q118,46 112,41 Q102,44 90,41 Q83,46 81,58 Z"); HF("M86,37 Q96,20 117,30 Q108,30 100,37 Z"); HL("M90,32 Q100,25 112,29"); }
  if (pe === "mono") { HF("M81,56 Q80,30 100,30 Q120,30 119,56 Q115,40 100,38 Q85,40 81,56 Z"); HL("M88,39 Q94,32 100,31", 0.3); HL("M112,39 Q106,32 100,31", 0.22); HL("M93,16 Q100,12 107,16", 0.25); }
  if (look.gafas) { const fc = pr === "blazer" ? "#6B4A32" : "#1D1F1E"; [85.2, 101.4].forEach((x, i) => HA(h("rect", { key: "gl" + i, x, y: 51.6, width: 13.4, height: 10, rx: 4, fill: "rgba(255,255,255,.14)", stroke: fc, strokeWidth: 1.3 }))); HA(h("path", { key: "glb", d: "M98.6,55.4 Q100,54 101.4,55.4", fill: "none", stroke: fc, strokeWidth: 1.2 })); HA(h("path", { key: "glr", d: "M86.5,53 L89,52.6", stroke: "rgba(255,255,255,.6)", strokeWidth: 0.8 })); }
  if (look.aretes) { HA(h("circle", { key: "ar1", cx: 81.5, cy: 68.5, r: 1.3, fill: "#E2B664" })); HA(h("path", { key: "ar2", d: "M81.5,69.8 L79.6,75 L83.4,75 Z", fill: "#E2B664" })); }
  A(h("g", { key: "head", style: { animation: mov ? "a-tilt 7s ease-in-out infinite" : "none", transformOrigin: "100px 92px" } }, head));
  if (look.audifonos) { A(line("M82,99 Q100,118 118,99", "#2A2C2B", 4)); A(h("ellipse", { key: "ap1", cx: 81, cy: 98, rx: 5.2, ry: 7, fill: "#2A2C2B" })); A(h("ellipse", { key: "ap2", cx: 119, cy: 98, rx: 5.2, ry: 7, fill: "#2A2C2B" })); A(h("ellipse", { key: "ap3", cx: 80, cy: 96.5, rx: 2, ry: 3, fill: "#4A4D4C" })); }
  // brazo delantero (sostiene el objeto)
  A(path(mc ? "M134,106 Q147,108 148,126 L151,160 L132,162 L130,132 Z" : "M134,106 Q147,108 148,126 L152,166 Q152,180 141,182 L133,176 L130,132 Z", g("top"), SK));
  if (mc) { A(path("M131,156 L152,155 L153,166 L132,167 Z", mix(sleeve, 0.1), SK)); A(path("M152,164 Q154,180 142,184 L114,180 Q106,178 107,168 L140,160 Z", g("skin"), SK)); }
  else { A(path("M152,164 Q154,180 142,184 L114,180 Q106,178 107,168 L140,160 Z", mix(sleeve, 0.04), SK)); A(path("M120,162.6 L113,164.6 L111,180 L120,181.4 Z", mix(sleeve, 0.16))); }
  const ob = look.objeto;
  if (ob === "tablet") { A(h("rect", { key: "ob1", x: 82, y: 122, width: 36, height: 50, rx: 4, fill: "#232625", transform: "rotate(-6 100 147)" })); A(h("rect", { key: "ob2", x: 85.5, y: 126, width: 29, height: 42, rx: 1.5, fill: "#3E4A48", transform: "rotate(-6 100 147)" })); A(h("path", { key: "ob3", d: "M89,160 L95,150 L101,155 L110,138", fill: "none", stroke: "#E39A7C", strokeWidth: 1.6, strokeLinecap: "round", transform: "rotate(-6 100 147)" })); [0, 1, 2].forEach((i) => A(h("rect", { key: "obb" + i, x: 90 + i * 7, y: 162 - i * 3, width: 4, height: 3 + i * 3, fill: "#8C9A7E", transform: "rotate(-6 100 147)" }))); }
  if (ob === "libreta") { A(h("rect", { key: "ob1", x: 80, y: 124, width: 38, height: 48, rx: 2, fill: K.paper, stroke: "rgba(29,31,30,.3)", strokeWidth: 0.8, transform: "rotate(-8 100 148)" })); A(h("rect", { key: "ob2", x: 110, y: 124, width: 3, height: 48, fill: acc === K.arena ? K.acc : acc, transform: "rotate(-8 100 148)" })); A(h("path", { key: "ob3", d: "M86,140 Q94,130 104,142 Q96,152 88,148 M86,158 L102,158", fill: "none", stroke: K.ink2, strokeWidth: 1, transform: "rotate(-8 100 148)" })); A(h("rect", { key: "ob4", x: 112, y: 140, width: 2.4, height: 26, rx: 1, fill: "#C9A96A", transform: "rotate(24 113 153)" })); }
  if (ob === "celular") { A(h("rect", { key: "ob1", x: 100, y: 140, width: 15, height: 27, rx: 3, fill: "#232625", transform: "rotate(-10 107 153)" })); A(h("rect", { key: "ob2", x: 101.6, y: 143, width: 11.8, height: 20, rx: 1.4, fill: "#5B6A72", transform: "rotate(-10 107 153)" })); A(h("path", { key: "ob3", d: "M104,149 L111,149 M104,153 L109,153", stroke: "#F8F6F2", strokeWidth: 1, opacity: 0.7, transform: "rotate(-10 107 153)" })); }
  if (ob === "resaltador") { A(h("rect", { key: "ob1", x: 80, y: 124, width: 36, height: 48, rx: 2, fill: K.paper, stroke: "rgba(29,31,30,.3)", strokeWidth: 0.8, transform: "rotate(-5 98 148)" })); A(h("rect", { key: "ob0", x: 92, y: 121, width: 12, height: 5, rx: 1.4, fill: "#8A857C", transform: "rotate(-5 98 148)" })); [134, 140, 146, 152, 158].forEach((y, i) => A(h("rect", { key: "obl" + i, x: 85, y, width: i === 2 ? 20 : 24, height: 2, fill: i === 2 ? "#E2B664" : "#C9C3B8", transform: "rotate(-5 98 148)" }))); A(h("rect", { key: "ob5", x: 104, y: 150, width: 4.4, height: 18, rx: 1.4, fill: "#E2B664", transform: "rotate(30 106 159)" })); }
  if (ob === "agenda") { A(h("rect", { key: "ob1", x: 82, y: 124, width: 34, height: 46, rx: 2.5, fill: K.salvia, stroke: "rgba(29,31,30,.3)", strokeWidth: 0.8, transform: "rotate(-6 99 147)" })); A(h("rect", { key: "ob2", x: 107, y: 124, width: 3, height: 52, fill: K.acc, transform: "rotate(-6 99 147)" })); A(h("rect", { key: "ob3", x: 87, y: 132, width: 15, height: 9, rx: 1, fill: K.paper, opacity: 0.85, transform: "rotate(-6 99 147)" })); }
  A(path("M98,164 Q106,158 114,164 L115,178 Q108,184 100,180 Q96,174 98,164 Z", g("skin"), SK));
  A(line("M101,166 Q98,160 103,157.6", skD, 1.1));
  A(line("M101,173 L112,172 M101,177 L111,177", skD, 0.6, 0.6));

  const vb = o.crop === "avatar" ? "64 16 72 72" : "0 0 200 420";
  return h("svg", { viewBox: vb, width: "100%", height: "100%", style: { display: "block", overflow: o.crop ? "hidden" : "visible" }, "aria-hidden": true, preserveAspectRatio: "xMidYMax meet" },
    defs, h("g", { style: { animation: mov && !o.crop ? "a-sway 4.6s ease-in-out infinite" : "none" } }, E));
}
