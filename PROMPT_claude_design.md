# Brief para Claude Design · Agencia SLOW

## 1. Qué es
**Agencia SLOW** es una app web con 5 agentes de marketing sintéticos que trabajan para **SLOW** (Medellín). SLOW fabrica revestimientos, mobiliario y objetos en concreto con fibras textiles recuperadas, y les presta a las empresas el servicio de aprovechamiento de residuo textil.

Es una propuesta académica del equipo Idea Creativa (Marketing Digital, EAFIT, Hackathon IA, Reto 16). La van a ver el equipo, la profesora y la gente de SLOW.

**Objetivo del rediseño:** que se sienta como un producto real, premium y hecho a la medida de SLOW. Debe ser intuitivo, con poca información por pantalla, y verse bien en computador y en celular.

**Referencia de estructura:** Isa Studio, una app nuestra con oficina isométrica, menú lateral, tarjetas de agentes y reportes. Se adjuntan capturas. Hay que conservar esa lógica, pero con la identidad de SLOW: nada de rosados ni estética "kawaii".

## Dirección estética (lo más importante)
**Tiene que verse más profesional y más estético que hoy.** Pensar en un estudio de arquitectura o una marca de diseño de autor, no en una app de juego.
- **Referencias de nivel:** sitios de estudios de arquitectura, revistas de diseño editorial y marcas de materiales premium. Mucho aire, rejilla precisa, pocas cosas por pantalla y fotografía protagonista.
- **Isométrico refinado:** la oficina se mantiene, pero con trazo fino, sombras suaves, materiales realistas (concreto, madera clara, lino) y luz natural. Que parezca una maqueta de arquitectura, no un juego.
- **Personajes sobrios:** proporciones más adultas, gestos tranquilos y ropa de estudio de diseño. Sin caras exageradas.
- **Tipografía con oficio:** contraste entre Playfair grande y Poppins ligera, interlineado generoso y etiquetas en mono pequeñas.
- **Color contenido:** fondo hueso, tinta y un solo acento terracota. El color se usa para señalar, no para decorar.
- **Detalles que dan calidad:** bordes de 1 px, esquinas consistentes, sombras casi imperceptibles, íconos de línea iguales entre sí y animaciones lentas y suaves.

## 2. Problema que resuelve (el mensaje central)
> **"SLOW está pagando por la puerta equivocada."**

- El **46 %** de la pauta (COP 784.631 en un mes) se fue a WhatsApp de revestimientos, y los revestimientos son solo el **0,9 %** de las ventas.
- El **61,6 %** de las ventas viene de empresas que entregan residuo textil, y ninguna campaña les habla.
- El **92 %** de las visualizaciones de un anuncio salió en el feed de Facebook, no donde están los arquitectos.
- Hay **177** prospectos B2B en la base, y solo uno figura como contactado.

La app separa a los públicos: empresas con residuo textil (por LinkedIn), arquitectos e interioristas (por Instagram, con destino la web de SLOW) y personas que quieren regalar ropa (sin pauta).

## 3. Identidad visual (tomada de slowreciclaje.com)
| Token | Valor | Uso |
|---|---|---|
| Fondo | `#EFEDE7` | hueso, color base de la web de SLOW |
| Superficie | `#F8F6F2` | tarjetas |
| Tinta | `#1D1F1E` | texto y bloques oscuros |
| Tinta 2 | `#54534F` | texto secundario |
| Línea | `#DCD8D0` | bordes |
| Acento | `#B4563A` | terracota (de los posts del equipo) |
| Acento suave | `#EFE0D6` | estados activos |
| Salvia | `#8C9A7E` | apoyo |
| Arena | `#D8C3A5` | apoyo |
| Concreto | `#9A968E` | apoyo |
| OK / Alerta / Error | `#3F6B4A` / `#9A6A12` / `#A3392F` | estados |

- **Tipografía:** Playfair Display para títulos (la itálica en terracota para remarcar), Poppins 300/500 para el texto y JetBrains Mono en mayúsculas espaciadas para etiquetas.
- **Personalidad:** sobria, material, cálida, de estudio de arquitectura. Es más editorial que "startup".
- **Textura:** el concreto con puntos de colores de las fibras (moteado o terrazo) puede servir como motivo gráfico sutil.

## 4. Pantallas actuales (para rediseñar)
1. **Oficina (inicio).** Saludo y titular: "Tu equipo ya revisó la pauta, Instagram y las ventas de SLOW". Debajo va la **oficina isométrica** con 5 salas y el selector de mañana, tarde y noche. Al tocar a un agente sale una tarjeta con su nombre, rol, hallazgo y los botones Abrir y Cerrar. Al final hay dos cajas: "El hallazgo" (oscura, con 3 cifras) y "Te necesitan" (pendientes con enlace).
2. **Equipo.** Una cuadrícula de 5 tarjetas con el personaje de cuerpo entero, nombre, rol, sala y estado ("Lista para trabajar" o "Te necesita").
3. **Perfil de agente.** Avatar grande, sala, nombre, rol y frase. Luego "Lo que encontré" (titular, 3 puntos y 1 acción), el **chat** con preguntas sugeridas y el informe completo plegado.
4. **Reportes.** Pestañas Instagram, Pauta en Meta y Ventas. Etiqueta de fuente: "En vivo desde Meta" o "De archivo". Debajo, 4 cifras clave y la cuadrícula de publicaciones con su múltiplo (1x es normal, 2x es un éxito) o la tabla de campañas.
5. **Campañas.** 4 tarjetas de plan "Por aprobar" (plataforma, % y COP, a quién, objetivo, pieza), una **rúbrica interactiva de 100 puntos** y el paso a paso para Meta y LinkedIn, plegado.
6. **Contenido.** Una parrilla semanal de lunes a viernes, durante 2 semanas, con piezas gráficas en miniatura y reels desplegables con su guion por escenas.
7. **Conexiones.** Tarjetas para Instagram, Meta Ads, Claude, LinkedIn, WhatsApp Business y Shopify, con su estado (Conectado, Sin conectar, Manual o Error) y los pasos plegados.

**Menú lateral:** marca, la píldora del cliente ("SLOW · Materiales y diseño"), la navegación con íconos de línea y "Tu equipo" con avatares y un punto de estado. En celular pasa a una barra superior con botón Menú.

## 5. El equipo (personajes)
| Nombre | Rol | Sala | Frase |
|---|---|---|---|
| Lina | Estratega de nicho | Sala de estrategia | "Primero a quién, después qué decirle." |
| Sol | Directora creativa | Taller creativo | "El material se cuenta de cerca." |
| Tomás | Analista de Instagram | Laboratorio de métricas | "Un guardado vale más que diez me gusta." |
| Marta | Auditora de pauta | Sala de pauta | "Cada peso tiene que traer un cliente, no un like." |
| Andrés | Planner de medios | Planeación de medios | "LinkedIn para quien decide, Instagram para quien imagina." |

La ropa usa la paleta SLOW (tinta, terracota, salvia, arena, concreto). Los personajes deben ser diversos en tono de piel y peinado, y nada infantiles.

## 6. Qué queremos potenciar
- **Oficina isométrica con alma SLOW:** muros y pisos de concreto con el moteado de fibras, piezas reales de SLOW como decoración (floreros, bandejas, revestimiento con relieve en una pared, una barra o mesón), plantas y luz cálida de Medellín. Cada sala debe distinguirse por su material y no solo por el color.
- **Personajes que trabajan en su sala:** cada agente se mueve en un ciclo corto (4 a 8 segundos, en bucle suave) haciendo la tarea de su rol:
  - **Lina (estrategia):** mueve fichas en un tablero de nichos y señala la pizarra con la tablet.
  - **Sol (taller creativo):** dibuja en una libreta o tableta, mira una pieza contra la luz y la pega en el muro de referencias.
  - **Tomás (métricas):** se desplaza por el celular, mira la pantalla y, de vez en cuando, celebra un pico en la gráfica.
  - **Marta (pauta):** revisa una tabla en el monitor, marca algo con un resaltador y apila monedas o recibos.
  - **Andrés (planeación):** pasa hojas de la agenda, mueve tarjetas en el calendario de la pared y se gira entre dos pantallas (LinkedIn e Instagram).
  - **Detalles de vida:** pequeños tiempos muertos (tomar tinto, estirarse) para que no se vea mecánico. De noche, algunos con lámpara encendida y otros ya en pausa.
  - **Al pasar el cursor**, el agente deja lo que hace y mira hacia el usuario. **Al tocarlo**, saluda y se abre su tarjeta.
  - **Técnica:** animación por partes del SVG (brazos, cabeza, objeto) con CSS o una sola línea de tiempo, liviana y sin videos. Con "reducir movimiento" activado, quietos.
- **Microinteracciones:** hover con globo y frase, agente que "trabaja" (pequeña animación), transición suave al abrir la tarjeta y un estado "Te necesita" visible pero elegante.
- **Jerarquía clara:** una idea principal por pantalla. Las cifras grandes van en Playfair y el resto queda en segundo plano.
- **Reportes más visuales:** las cifras con comparación, una gráfica de barras sobria de un solo color con detalle al pasar el cursor y la cuadrícula de publicaciones con miniatura cuando esté conectado Instagram.
- **Celular:** que la oficina se pueda recorrer cómodamente (desplazamiento horizontal o una vista de "pasillo" con las salas en lista) y que todo se pueda tocar con el dedo.
- **Estados vacíos y de conexión:** pantallas amables cuando Instagram o Meta no están conectados, con un llamado claro a "Conectar".

## 7. Reglas que no se rompen
- **Nada de cifras inventadas.** Usar solo las del punto 2 o las que aparecen en las pantallas. Si hace falta un número de ejemplo, marcarlo como "ejemplo".
- **Sin fotos con alcohol** (botellas, bares con marcas) **ni marcas de terceros visibles.**
- **"Reciclaje" no va como gancho principal** para compradores. El gancho es el acabado y el diseño ("El acabado que tus clientes van a preguntar").
- **Debe decir que es una propuesta académica, no un sitio oficial de SLOW.** No usar el logo oficial de SLOW como si fuera de ellos. Basta la palabra SLOW en Playfair.
- **Textos en español de Colombia,** cortos y sin jerga.
- **Accesibilidad:** contraste AA, foco visible, el estado nunca solo por color (siempre con texto) y respeto a "reducir movimiento".

## 8. Entregables que pedimos
1. **Las 7 pantallas** en escritorio (1440 px) y celular (375 px).
2. **La oficina isométrica rediseñada** como SVG (5 salas, 5 puestos y la recepción con el letrero "SLOW · Agencia de marketing").
3. **Los 5 personajes** en vista de cuerpo entero y avatar recortado, cada uno con su **animación de trabajo** en bucle y sus estados (trabajando, mirando al usuario, saludo y pausa de noche).
4. **Un sistema de componentes:** botones, píldoras de estado, tarjetas, cifras clave, pestañas, tabla, barras, chat, acordeón, menú lateral y barra de celular.
5. **Tokens** como variables CSS (`--bg`, `--ink`, `--accent`…), para pasarlos directo al código.

**Formato técnico:** la app está hecha en **Next.js** con CSS propio (sin Tailwind) y variables CSS. Las piezas en HTML y CSS limpios, o en React, se pueden integrar directo.

## 9. Material para adjuntar
- Capturas actuales de la Agencia SLOW (Oficina, Equipo, Perfil, Reportes, Campañas, Contenido y Conexiones).
- Capturas de Isa Studio como referencia de estructura.
- Fotos de SLOW de la carpeta `public/img/`: `textura`, `sala`, `objetos`, `muro`, `liso`, `comedor` y `hero`.
- La web de referencia: https://www.slowreciclaje.com
