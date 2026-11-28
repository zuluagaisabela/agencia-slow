# Agencia SLOW

Oficina de marketing con 5 agentes para SLOW (Reto 16, Marketing Digital EAFIT).
Propuesta académica del equipo Idea Creativa: no es un sitio oficial de SLOW.

- `/` Oficina isométrica con los 5 agentes (Lina, Sol, Tomás, Marta y Andrés), el hallazgo y lo pendiente.
- `/equipo` y `/equipo/[agente]`: lo que encontró cada agente, su chat y el informe completo (plegado).
- `/reportes`: Instagram, pauta en Meta y ventas. En vivo si Meta está conectado; si no, con los archivos de SLOW.
- `/campanas`: plan de pauta por aprobar y rúbrica de segmentación.
- `/contenido`: parrilla de dos semanas con piezas y guiones.
- `/conexiones`: estado y pasos para conectar Instagram, Meta Ads, Claude, LinkedIn, WhatsApp y Shopify.
- `/caso`: la historia en 5 pasos: problema, causa, solución, herramientas y cómo se mide.

## Herramientas (con Claude)

- `/herramientas/revisar` · **Sol revisa piezas**: imagen, carrusel, PDF o video (7 fotogramas). Devuelve publicar / ajustar / no publicar, puntaje, 10 criterios y cambios. API: `app/api/revisar`.
- `/herramientas/auditar` · **Marta audita la pauta** de Meta antes de pagar. Calcula CTR, CPM, costo por resultado y frecuencia (`lib/metricas.ts`) y los compara con la línea base real. API: `app/api/auditar`.
- `/herramientas/estudio` · **Estudio de Sol**: carruseles con las plantillas de SLOW (`components/lienzo.ts`), fotos propias, editor de foto (encuadre, brillo, contraste, calidez), "Sol, ajusta esta foto" (`app/api/foto`), cambio de una lámina con palabras (`app/api/lamina`), carrusel completo (`app/api/carrusel`), descarga en PNG o PDF para LinkedIn. Incluye el **calendario** y la subida de piezas terminadas del diseñador. Todo se guarda en el navegador (IndexedDB).
- **Semáforo de Tomás** en `/reportes`: reglas fijas sin IA (`lib/semaforo.ts`).
- **Chat** de cada agente con archivos adjuntos (fotos y PDF): `app/api/agente`.
- `/piloto` · **Piloto simulado** de 2 semanas: resultados de un modelo con supuestos explícitos (no son datos reales), calculados con `scripts/simular_piloto.py` sobre la línea base real, más la auditoría y la conclusión de Marta sobre esa simulación (`lib/piloto.ts`).

## Cómo se construyó

- Next.js 16 (App Router) + TypeScript, CSS propio con variables (`app/globals.css`), sin librerías de interfaz.
- IA: Claude (`claude-opus-5-5`) con el SDK de Anthropic. Base común de las herramientas en `lib/juicio.ts`: salida JSON con esquema y una regla que prohíbe cifras de impacto sin verificar.
- Datos: archivos entregados por SLOW (Meta Ads, Instagram, ventas) en `lib/data.ts`, cada cifra con su fuente.
- Publicado en Vercel. La clave de Claude va solo en las variables de Vercel, nunca en el código (ver `.env.example`).
- Diseño: brief en `PROMPT_claude_design.md`.

Los datos viven en `lib/data.ts` (cada cifra con su fuente). Los agentes y sus instrucciones, en `lib/agents.ts`.

## Probar en el computador

```
npm install
npm run dev
```
Abre http://localhost:3000

## Publicar en Vercel

1. Una sola vez: `npx vercel login` (con la cuenta de Vercel del equipo).
2. Desde esta carpeta: `npx vercel` (vista previa) y luego `npx vercel --prod` (versión final).
3. En vercel.com → el proyecto → Settings → Environment Variables:
   - `ANTHROPIC_API_KEY`: la clave de la API de Claude (console.anthropic.com). Sin ella la agencia funciona en "modo informe" (todo se ve, el chat queda apagado).
   - `AGENCIA_CODIGO` (opcional): un código que el chat pide antes de responder, para que extraños no gasten la clave.
   - `META_TOKEN` y `META_CUENTA_ADS`: lectura de Instagram y Meta Ads (los pasos están en /conexiones).
4. Después de agregar variables, vuelve a publicar: `npx vercel --prod`.


La oficina isométrica y los personajes vienen de Isa Studio (`AgenciaMK/agencia-ia`), recoloreados con la paleta de SLOW, en `lib/oficina/`.
