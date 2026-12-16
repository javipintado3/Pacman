# Plan v2: menú, estilos Bits/HD, modos y opciones

Documento de decisión. **Documento vivo:** se actualiza según se decide y se construye (ver el apartado 12). Cada apartado acaba con una recomendación y, donde hace falta, una pregunta abierta. Cuando se decida, este documento pasa a ser la especificación.

Objetivo: que el juego dé ganas de volver a jugar. Palancas: **dos estilos** (Bits y HD) con mapa propio, **modos** de juego, **progreso** (skins con candado) y **fantasmas** cada vez más duros.

Base del código: ver `docs/ARQUITECTURA.md`.

---

## 1. Idea general

```
Menú principal
 ├─ Jugar ──► 1. Estilo (Bits / HD) ──► 2. Modo ──► ¡partida!
 └─ Opciones ─ Skins · Sonido · Idioma · Resolución · Tema · Controles · ...
```

Dos botones, nada más. Todo lo que es "cómo quiero jugar" va en **Jugar**; todo lo que es "cómo quiero que se vea o suene" va en **Opciones**.

---

## 2. Menú principal

- **Aspecto arcade de bits antiguos** (decidido): pantalla grande, fondo negro, fuente de píxeles (Press Start 2P), título amarillo con contorno rojo y sombra azul como el logo clásico, botones con borde azul y flecha parpadeante, y un efecto suave de líneas de monitor. Sin filtros dorados ni degradados.
- **Escena animada** en píxeles: Pac-Man cruza comiendo puntos con los cuatro fantasmas detrás, se come la bola de poder, da la vuelta y los persigue (200, 400, 800, 1600).
- Botón grande `Jugar` y botón `Opciones`.
- Debajo, una línea con lo último jugado y su récord: `Bits · Clásico — Récord 1240`, pulsable para empezar directo con eso.

### Pantalla Jugar (dos pasos)

**Paso 1 · Estilo**: dos tarjetas grandes con vista previa real.

| Estilo | Aspecto | Mapa |
|---|---|---|
| **Bits** | Arcade retro: fondo negro, paredes azules huecas, sprites de píxeles | Laberinto clásico estilo arcade (28×31) |
| **HD** | El diseño actual: formas redondeadas, colores pastel, tema claro/oscuro | El mapa actual de la v2 (21×24) |

**Paso 2 · Modo**: tarjetas con nombre, descripción y récord.

| Modo | Vidas | Reloj | Fantasmas | Puntos |
|---|---|---|---|---|
| **Clásico** | 3 | no | normales | ×1 |
| **Contrarreloj** | 3 | 90 s (+4 s por fantasma, +20 s por nivel) | normales | ×1 |
| **Una vida** | 1 | no | +10 % velocidad | ×2 |
| **Relajado** | 5 | no | −20 % velocidad | ×1 |

Los números son una primera suposición; solo se ajustan jugando.

### Decisión A: ¿el estilo cambia solo el aspecto o también el mapa?
Usted ha dicho que el mapa cambie, así que se asume **mapa propio por estilo**. Consecuencia: el récord es **uno por estilo y modo** (8 récords), porque los puntos de mapas distintos no se comparan.
- **A1 (recomendada):** como arriba.
- A2: mismo mapa en los dos estilos, récord por modo (más simple).

### Decisión B: ¿qué hace "Menú" a mitad de partida?
- **B1 (recomendada):** abandona la partida y vuelve al menú.
- B2: guarda la partida para continuar (más trabajo, poco valor en partidas cortas).

---

## 3. Opciones

Se propone agrupar así. Lo marcado con ★ lo añado yo por parecerme útil.

| Opción | Qué hace |
|---|---|
| **Skins** | Elegir Pac-Man y fantasmas (ver apartado 5) |
| **Sonido** | Volumen general con deslizador y botón de silencio |
| **Idioma** | Español / English (se recuerda; ver 3.1) |
| **Resolución** | Calidad de dibujo: Automática, Alta, Media, Baja (ver 3.2) |
| **Tema** ★ | Sistema / Claro / Oscuro (hoy es un botón suelto en la cabecera) |
| **Efectos** ★ | Partículas y animaciones: Completos / Reducidos (accesibilidad y móviles lentos) |
| **Controles** ★ | Flechas táctiles sí/no y sensibilidad del deslizar |
| **Vibración** ★ | Vibrar al perder vida o comer fantasma (solo móvil) |
| **Pantalla completa** ★ | Botón para ponerla y quitarla |
| **Borrar progreso** ★ | Pone a cero récords y desbloqueos, con confirmación |

Los botones `Tema` y `Sonido` de la cabecera pasan a Opciones, y la cabecera queda limpia.

### 3.1 Idioma
- Hoy los textos están escritos dentro del código. Hay que pasarlos a un diccionario (`js/i18n.js`) con una entrada por frase y una versión por idioma.
- Se empieza con **Español** (por defecto) e **English**. Añadir otro después es añadir una columna.
- Clave: `pacman-lang`.

### 3.2 Resolución
Hoy el lienzo se dibuja a un tamaño fijo y el navegador lo escala. La opción controlaría cuántos píxeles reales se dibujan:
- **Automática:** según la pantalla (recomendada por defecto).
- **Alta / Media / Baja:** más nítida o más ligera.
- En estilo **Bits** la resolución es fija a propósito (píxel grande y sin suavizado), y la opción se ignora.

### Decisión C: ¿qué ★ entran?
- **C1 (recomendada):** Tema, Efectos y Pantalla completa (casi gratis) y dejar Controles, Vibración y Borrar progreso para cuando haya móvil real probado.
- C2: todas.
- C3: solo las que pidió usted.

---

## 4. Fantasmas más duros (niveles)

Hoy hay 4 fantasmas fijos. Propuesta: empezar con **2** y que entren más por nivel, más tres tipos nuevos.

| Tipo | Comportamiento | Entra en nivel |
|---|---|---|
| Persigue | Va directo a Pac-Man | 1 |
| Embosca | Apunta 4 casillas por delante | 1 |
| Flanquea | Ataca por el lado opuesto al Persigue | 3 |
| Deambula | Persigue de cerca, huye de lejos | 4 |
| **Rabioso** *(nuevo)* | Acelera según quedan menos puntos | 6 |
| **Espejo** *(nuevo)* | Se mueve como reflejo de Pac-Man | 8 |
| **Inmune** *(nuevo)* | Las bolas de poder no lo asustan | 10 |

**Riesgo:** no se puede juzgar el equilibrio sin jugar. Todo irá en `config.js` para ajustarlo rápido.

---

## 5. Skins: desbloqueos y diseño

### 5.1 Desbloqueos
Clásico y una más vienen abiertas; el resto se gana **al alcanzar un nivel**, con aviso al conseguirlas. **La más difícil de todas es el Pac-Man Moderno.**

| Skin | Cómo se desbloquea |
|---|---|
| Pac-Man Clásico · Queso | Abiertas |
| Pac-Man Galleta | Nivel 3 |
| Pac-Man Sandía | Nivel 5 |
| Pac-Man Luna | Nivel 8 |
| **Pac-Man Moderno** | **Nivel 12 en Clásico con todas las demás skins ya desbloqueadas** |
| Fantasmas Clásico · Gatito | Abiertas |
| Fantasmas Burbuja | Nivel 3 |
| Fantasmas Robot | Nivel 6 |
| Fantasmas Calabaza | Nivel 9 |

### Sobre el Pac-Man Moderno (el de *Super Smash Bros.*)
Ese diseño es de Bandai Namco. Se dibujaría **por código, a nuestra manera**, inspirado en él (esfera amarilla con volumen y brillo, ojos, guantes y botas rojas), sin copiar imágenes ni modelos. Para un proyecto personal y sin ánimo de lucro está bien; si algún día el juego se publicara o monetizara, habría que revisarlo.

### Decisión D: ¿cuánto cuesta el Moderno?
- **D1 (recomendada):** nivel 12 en Clásico + todas las demás skins. Es raro y da un objetivo final.
- D2: solo "nivel 15" (más simple).
- D3: un reto aparte, p. ej. pasar un nivel sin perder vida.

### Decisión E: ¿en qué modos cuentan los niveles?
- **E1 (recomendada):** en todos, salvo Relajado (para que no sea un atajo).
- E2: en todos.
- E3: solo en Clásico.

Se guarda en el navegador (`pacman-unlocks`). Si se cambia de navegador o se borran los datos, se pierde.

### 5.2 Que se vean más guapas
Hoy las skins se ven como miniaturas pequeñas en una fila. Propuesta:
- **Tarjetas más grandes**, con fondo suave en degradado y sombra bajo el personaje.
- **Animadas:** Pac-Man abre y cierra la boca, los fantasmas flotan y parpadean, todo con más energía al pasar el ratón o el dedo.
- **Vista previa en grande** de la skin elegida arriba, en el estilo activo (en Bits, en píxeles).
- **Fantasmas en grupo:** la previa muestra los 4 colores juntos persiguiendo a Pac-Man.
- **Candado bonito:** la bloqueada aparece en silueta con el candado y el requisito (`Nivel 5`), y un pequeño brillo al desbloquearse.
- **Más cuidado en los dibujos**: sombreado suave, brillo en los ojos y bordes redondeados; el Moderno con volumen y brillo de esfera.

---

## 6. Qué pasa con cada cosa al cambiar de opción

| Al cambiar... | Récord | Skins | Tema/idioma/sonido |
|---|---|---|---|
| Estilo (Bits/HD) | Se separa (un récord por estilo y modo) | Se mantienen | Se mantienen |
| Modo | Se separa | Se mantienen | Se mantienen |
| Opciones | Sin efecto | Sin efecto | Se guardan al momento |

---

## 7. Entregas propuestas (en orden)

Cada una se prueba jugando antes de empezar la siguiente.

| # | Entrega | Contenido | Riesgo |
|---|---|---|---|
| 1 | Menú y opciones (**hecha**) | Pantallas, Jugar → Estilo → Modo, Opciones (sonido, tema, idioma) y diccionario de textos | Bajo |
| 2 | Modos y fantasmas (**hecha**) | 4 modos, niveles con fantasmas nuevos | Medio (equilibrio) |
| 3 | Skins (**candados, píxeles, desafíos, Moderno y tarjetas animadas hechos**) | Candados, Moderno, tarjetas bonitas y animadas | Bajo |
| 4 | Estilo Bits y mapa | Sprites de píxeles, segundo mapa validado, resolución | **Alto** |

### Decisión F: ¿y el orden?
- **F1 (recomendada):** 1 → 2 → 3 → 4, el Bits al final porque es lo más grande.
- F2: Bits antes, si es lo que más ilusión le hace.

---

## 8. Lo que se guarda en el navegador

| Clave | Qué guarda | Estado |
|---|---|---|
| `pacman-best-score` | Récord antiguo | Existe; se migra a HD · Clásico |
| `pacman-best-scores` | Récord por estilo y modo | Nueva |
| `pacman-last-run` | Último estilo y modo | Nueva |
| `pacman-skins` | Skins elegidas | Existe |
| `pacman-unlocks` | Skins desbloqueadas | Nueva |
| `pacman-options` | Volumen, resolución, efectos, controles... | Nueva |
| `pacman-lang` | Idioma | Nueva |
| `pacman-theme` | Tema | Existe |

---

## 9. Dónde se toca cada cosa

- `index.html`: pantallas del overlay (menú, jugar, opciones, skins, mensaje) y marcador de tiempo.
- `style.css`: tarjetas de estilo y modo, deslizadores, tarjetas de skin, candados.
- `js/config.js`: modos, estilos, mapas, fantasmas por nivel, desbloqueos.
- `js/i18n.js` *(nuevo)*: textos por idioma.
- `js/game.js`: leer estilo y modo al empezar, reloj, récord por clave, fantasmas por nivel.
- `js/ui.js`: `showScreen`, opciones, candados y avisos.
- `js/render.js`: dibujo en los dos estilos y skins nuevas.

---

## 10. Qué falta por probar (a fecha de hoy)

Heredado del diseño minimalista (v2) y sin probar a mano: móvil real (deslizar y flechas), sonido, comer fantasma o fruta jugando, y partidas largas con fantasmas persiguiendo. Conviene probarlo antes de apilar más cosas encima.

---

## 11. Resumen de decisiones pendientes

| | Pregunta | Recomendada |
|---|---|---|
| A | ¿Estilo cambia también el mapa? | A1: sí, mapa y récord propios |
| B | "Menú" a mitad de partida | B1: abandonar |
| C | Opciones extra (★) | C1: Tema, Efectos, Pantalla completa |
| D | Coste del Pac-Man Moderno | D1: nivel 12 en Clásico + todas las demás |
| E | Modos en los que cuentan niveles | E1: todos menos Relajado |
| F | Orden de entregas | F1: Bits al final |

---

## 12. Registro de cambios y decisiones

Lo que se va decidiendo mientras se construye. Lo más reciente, abajo.

| Fecha | Decisión |
|---|---|
| 2026-12-16 | El plan se llama **v2** (la v1 es la del instituto; la reconstrucción con Phaser deja de contar como v2). |
| 2026-12-16 | Entrega 1 hecha: menú principal, Jugar → Estilo → Modo, Opciones (sonido, idioma, tema, efectos, pantalla completa) y textos en español e inglés. |
| 2026-12-16 | El menú principal ocupa todo el tablero y tiene una escena animada (Pac-Man comiendo y persiguiendo fantasmas). |
| 2026-12-16 | **El menú principal es de bits antiguos**: negro, fuente de píxeles, título estilo logo arcade, sprites de píxeles. Fuera el degradado y los destellos dorados. |
| 2026-12-16 | **Todo el juego es arcade por defecto**: menús, marcador y partida. El estilo **Bits** pasa a ser el estilo de inicio y es jugable ya (laberinto hueco azul, puntos cuadrados, sprites de píxeles; de momento con el mapa actual 21×24). |
| 2026-12-16 | **El estilo HD (el pastel de antes) se desbloquea** al llegar al **nivel 3**. Hasta entonces sale con candado ("Bloqueado · Nivel 3"). Se guarda el nivel más alto alcanzado (`pacman-unlocks`) y sale un aviso al conseguirlo. Skins y tema claro/oscuro solo existen en HD. |
| 2026-12-16 | Permiso de Javier para ir subiendo, mergeando y creando issues en el repo sin pedirlo cada vez. |
| 2026-12-16 | Entrega 2 hecha: modos **Contrarreloj** (90 s, +4 s por fantasma, +20 s por nivel, con reloj en el marcador), **Una vida** (1 vida, fantasmas +10 %, puntos ×2) y **Relajado** (5 vidas, fantasmas −20 %, sus niveles no cuentan para desbloquear). |
| 2026-12-16 | Fantasmas por nivel: 2 al principio (Persigue, Embosca), Flanquea desde el nivel 3, Deambula 4, **Rabioso** 6 (hasta +40 % de velocidad al quedar pocos puntos y no descansa nunca), **Espejo** 8 (va a la casilla opuesta a Pac-Man) e **Inmune** 10 (las bolas de poder no lo asustan). En niveles altos salen antes de la casa. |
| 2026-12-16 | **Skins en los dos estilos** (decisión de Javier): cada skin tiene versión vectorial para HD y de píxeles para Bits, y se ve la misma en la partida y en las vistas previas. |
| 2026-12-16 | **Candados de skins** por nivel más alto alcanzado: Pac-Man Clásico y Queso abiertas, Galleta 3, Sandía 5, Luna 8, **Moderno** nivel 12 en Clásico con todas las demás; fantasmas Clásico y Gatito abiertos, Burbuja 3, Robot 6, Calabaza 9. Aviso al desbloquear. El modo Relajado no desbloquea. |
| 2026-12-16 | **Nueva petición:** mapa propio para HD y más mapas según el modo (issue #13). Requiere refactorizar el laberinto, hoy fijo; es la entrega 4 junto con el mapa 28×31 de Bits (#6). |
| 2026-12-16 | **Varios mapas:** el laberinto ya no es fijo. Cada mapa se dibuja en `js/mazes.js` (mitad izquierda) y el resto (salida, fruta, túneles, esquinas) se calcula solo. Hay dos: `classic` (21×24) y `arcade` (29×30, grande). Bits usa el arcade en Clásico y alterna en Contrarreloj y Un solo punto; HD usa el clásico y el arcade en Un solo punto. Cambia cada dos niveles. |
| 2026-12-16 | **Desafíos para skins** (petición de Javier): 5 skins nuevas que se ganan jugando. Pac-Man: Pizza (4 fantasmas con una bolita), Galaxia (5000 puntos en una partida), Oro (pasar un nivel 3 o más sin perder vida). Fantasmas: Calavera (3 frutas en una partida), Llama (nivel 4 en Una vida). Relajado no cuenta. |
| 2026-12-16 | **Mapa propio de HD:** `garden` (21×24), dibujado para el estilo suave y validado. HD lo usa siempre primero y alterna con el clásico (Clásico) o el arcade (Contrarreloj y Una vida); Relajado solo usa garden. |
| 2026-12-16 | **Tarjetas de skin animadas:** con la pantalla de skins abierta, Pac-Man mastica y los fantasmas se balancean. |
| 2026-12-16 | **Mapa arcade:** se queda en 29×30 (el motor usa mapas simétricos con columna central, así que no es 28×31); laberinto propio inspirado en el arcade, validado. |
| 2026-12-16 | **Pruebas completas en Chrome:** 8 combos de estilo y modo, paso de niveles con cambio de mapa y móvil, sin errores. Falta que Javier pruebe a mano el móvil real, el sonido y el equilibrio. |
| 2026-12-16 | **Opciones extra (C1):** flechas táctiles sí/no, sensibilidad al deslizar (baja, media, alta), vibración (solo si el dispositivo puede) y Borrar progreso con dos pulsaciones (borra récords, desbloqueos y skins; conserva las opciones). |
| 2026-12-16 | **Pruebas a mano:** lista en `docs/PRUEBAS-A-MANO.md`, con lo ya comprobado en Chrome y lo que falta en móvil real. |
| 2026-12-16 | **El menú sigue al estilo y el estilo se cambia siempre** (petición de Javier): el menú principal es arcade en Bits y suave en HD (con una animación vectorial que usa las skins elegidas). Botones Bits / HD en la barra superior, con candado si HD no está desbloqueado. En los menús solo cambia el aspecto; en plena partida la primera pulsación avisa y la segunda empieza una partida nueva, porque los récords y los mapas dependen del estilo. El estilo elegido se recuerda. |
| 2026-12-16 | **HD pasa a ser neón** (a Javier no le convencía el pastel): inspirado en Pac-Man Championship Edition DX y los Pac-Man más modernos. Laberinto con tubos de luz azul que brillan, fondo oscuro con resplandor y rejilla suave, puntos y bolas con brillo, Pac-Man como esfera brillante, fantasmas con resplandor y reflejo, y tipografía Orbitron. HD es siempre oscuro, así que se quita la opción de tema claro/oscuro. |
| 2026-12-16 | **Controles fuera del menú y configurables** (petición de Javier): se quita el texto de controles del menú principal. Un botón **?** en la esquina inferior abre un panel con las teclas (y se pausa la partida si estaba en marcha). En Opciones hay una pantalla **Controles** donde se cambia cada tecla (dos por acción), con restaurar; ahí también están ahora las flechas táctiles, la sensibilidad y la vibración. Si una tecla ya estaba usada, se le quita a la otra acción. |
| 2026-12-16 | **Cómo se desbloquea HD, explicado** (petición de Javier): en la pantalla de estilo y al pulsar el HD con candado de la barra superior se muestra "llega al nivel 3 en cualquier modo (Relajado no cuenta). Tu mejor nivel: N". |
| 2026-12-16 | **Mismo tamaño de casilla en todos los mapas** (petición de Javier: HD más chico, como el antiguo): el lienzo se muestra con la casilla del mapa más grande, así que el mapa garden de HD se ve más pequeño. |
| 2026-12-16 | **Arreglos de móvil** (Javier: "en móvil se ve raro"): en pantallas de hasta 700 px cada mapa usa todo el ancho del tablero (el "mismo tamaño de casilla" solo vale en ordenador, porque en móvil dejaba el mapa diminuto); el fantasma del menú HD entra con degradado en vez de cortarse; las cifras y la ayuda de HD usan la letra normal. |

### Pendiente de decidir

- La escena del menú usa los colores y sprites clásicos y no respeta las skins elegidas.
- Los umbrales de nivel de las skins son una primera suposición.
- Más mapas: añadir uno es dibujarlo en `mazes.js`, validarlo y apuntarlo en `MAP_PLAN`.
- La escena del menú podría usar las skins elegidas (ahora usa las clásicas).
- El nivel 3 para desbloquear HD es una primera suposición.
- **Equilibrio** (solo se juzga jugando): velocidades de los modos, el +40 % del Rabioso y los niveles en los que entra cada fantasma. Todo está en `js/config.js` (`MODES`, `GHOST_TYPES`, `GHOST_RELEASE_MS`).

### Issues en GitHub

Cada trozo tiene su issue en `javipintado3/Pacman`: #1 modos de juego, #2 fantasmas más duros, #3 skins con candado (cerrada), #12 skins de píxeles (cerrada), #13 mapa propio para HD y más mapas por modo, #4 tarjetas de skin (cerrada), #5 estilo Bits en la partida, #6 mapa arcade (cerrada), #7 pantallas en aspecto arcade (cerrada), #8 opciones extra, #9 pruebas a mano.
