# Cambios

## 1.4.0 · 2026-12-21

### Añadido
- **Entreno** (`#/entreno`): 70 ejercicios de un minuto en 9 niveles, del primer `<b>` a escribir la defensa. Cada uno practica un solo gesto, tiene pista, solución y el porqué, y se juega entero con el teclado. Los niveles se enlazan desde las sesiones que preparan. No dan XP: los rangos siguen dependiendo de los retos.
- **Asistente en vivo** en los retos de ataque y en el entreno: enseña la línea de la página con tu entrada dentro y dice, en cinco pasos, en qué contexto cae, qué le hace el filtro, si has salido, si algo ejecuta y si la prueba está bien escrita. Lee el texto sin ejecutarlo. Se apaga en el propio panel o en Ajustes. No aparece en auditorías (caja negra) ni en defensas.
- Al fallar un reto, el aviso dice qué falta en lugar de un mensaje genérico.
- Logo y favicon con el camaleón del lab, en SVG.
- Ejercicios resueltos en el perfil, en el resumen y en la copia de seguridad.

### Corregido
- La pestaña «Página» enseñaba también el aviso de «Respuesta HTML»: `hidden` perdía contra `display: grid`.
- «Lanzar» tenía el mismo gris que los botones secundarios; ahora es el botón principal.
- En oscuro, el campo del payload se confundía con su tarjeta.
- Quien usa el tema claro veía un destello oscuro al abrir: el tema se aplica ahora en el `<head>`, con su propio hash en la CSP.

### Cambiado
- En móvil, «Entreno» ocupa el quinto sitio de la barra inferior; «Recursos» se abre desde la Chuleta y el buscador.
- Las pruebas de navegador corren en paralelo de dos en dos.

## 1.3.2 · 2026-12-08

Héroe nuevo con el camaleón de Yoandy, uno para cada tema, y entero en cualquier pantalla.

### Cambiado
- **Héroe según el tema**: el modo oscuro usa `src/assets/hero-dark.webp` (fondo azul marino) y el modo claro `src/assets/hero-light.webp` (fondo blanco y azul claro). Cambia al momento con el botón de tema o Shift+T, porque depende del atributo `data-theme` y no solo de `prefers-color-scheme`. Las dos imágenes están optimizadas en WebP con calidad alta.
- **Camaleón entero**: en tarjetas estrechas (móvil, o escritorio con la barra lateral, medido con container queries) el texto va arriba y el arte completo debajo, en su proporción 16:9 y sin el zoom que antes recortaba la cola. En esas anchuras también se cortaba el segundo botón; ya no.
- **Bordes fundidos**: el fondo de la tarjeta y el degradado entre el texto y el arte usan el color del borde de cada imagen (azul marino en oscuro, azul claro en claro). Sombras suaves, sin bordes y sin ocre.
- **Contraste del texto** del héroe en torno a 7:1 o más en los dos temas.

## 1.3.1 · 2026-12-08

El perfil empieza en blanco, para que cada persona ponga sus propios datos.

### Cambiado
- El nombre del perfil no trae ningún valor por defecto. El campo muestra el marcador neutro «Tu nombre» / «Your name», y la tarjeta y la barra lateral invitan a crearlo.
- Si un perfil guardado coincide con el texto fijo antiguo de la barra lateral («Yoandy Ramírez · Huelva»), se trata como vacío. Los perfiles que cada persona haya escrito se conservan.
- El campo de nombre usa `autocomplete="off"` para que el navegador no rellene un nombre guardado.
- Ajustes incluye una fila «Perfil» que abre `#/perfil`.


## 1.3.0 · 2026-12-06

La chuleta pasa de un puñado de ejemplos a una referencia de verdad, hay 11 retos más y el acento «Solar» pasa a naranja eléctrico.

### Nuevo
- **Chuleta de payloads** (`#/contextos`): 411 payloads en 18 grupos (etiquetas, eventos, atributos con y sin comillas, URLs, JavaScript, plantillas, SVG y MathML, políglotas, filtros, codificaciones, sumideros del DOM, CSP y frameworks). Buscador, filtro por contexto, chips por grupo con su contador, botón de copiar en cada payload y estado vacío. Los 9 contextos con su defensa siguen debajo.
- **Cada payload de la chuleta está probado** en la caja de arena (`tests/cheat.test.mjs`): ejecuta lo que dice o, si está marcado como negativo, no ejecuta. Solo dispara `alert`, `print`, `confirm`, `prompt` o `solved()`; un escáner de tokens prohíbe cookies, red, almacenamiento y demás.
- **Lista del profe (payload-box)** en la misma vista, pestaña aparte: el [All-In-One.txt](https://github.com/payload-box/xss-payload-list/blob/main/Payloads/All-In-One.txt) completo (1184 líneas) se guarda en `src/data/payload-box-all-in-one.txt` con cabecera de atribución (URL, autor payload-box, y que el README muestra una insignia MIT aunque no hay archivo LICENSE). Buscador, contador, botón de copiar y lista virtualizada. Se pinta solo como texto: no se ejecuta ni se interpreta como HTML.
- **Licencia y atribución**: la chuleta de 411 es de redacción propia (no se copia de la lista). La lista del curso se incluye con atribución, porque su README declara MIT, dejando constancia de que el repositorio no trae archivo LICENSE. Atribución visible en las dos pestañas y en el README.
- **11 retos nuevos** (38 en total, 76 flags, 1920 XP), cada uno con flag de usuario y de root, tres pistas, solución, defensa y prueba WSTG:
  - S02: `s02-sincomillas` (atributo sin comillas) y `s02-entidades` (`href` con entidades HTML).
  - S03: `s03-onclick` (cadena JavaScript dentro de un manejador `onclick`).
  - S04: `s04-comentario` (salir de un comentario HTML, incluido `--!>`).
  - S05: `s05-outer` (`outerHTML`) y `s05-write` (`document.write`).
  - S06: `s06-espacios` (filtro sin espacios) y `s06-svg` (SVG y SMIL).
  - **Sesión 10 · Codificaciones y evasión avanzada**: `s10-palabras` (palabras vetadas por concatenación y `constructor`), `s10-unicode` (entidades y `\u0061`) y `s10-doble` (doble codificación de URL).
- **Acento «Naranja eléctrico»** en modo oscuro (`#ff7a1a`) y claro (`#ff6a00` en rellenos y `#a03600` para texto, con contraste de 7:1). El color de avatar «Ámbar» del perfil también pasa a naranja eléctrico.
- La caja de arena dispara también eventos de SVG y MathML con un clic sintético, y los `javascript:` de enlaces que no son HTML.

### Cambiado
- **El acento «Solar» desaparece**: se sustituye por el naranja eléctrico (quien lo tuviera elegido pasa a naranja) y los avisos, insignias y fichas de calendario usan naranja.
- Nuevo token `--accent-fill` para rellenos y anillos, separado de `--accent`, que se queda para el texto.
- La navegación llama «Chuleta» a la vista de contextos.

### Pruebas
- 76 flags en Playwright (todas con su solución de referencia y ninguna con una entrada inofensiva).
- `tests/cheat.test.mjs`: tamaño, grupos, bilingüe, sin duplicados, sin tokens prohibidos y ejecución real de cada payload.
- `tests/ui.test.mjs`: la chuleta busca, filtra, cuenta, copia el payload exacto y limpia los filtros; la lista del profe carga, busca, cuenta, copia y no se pinta como HTML.
- La lista del profe no se lanza en la caja de arena: solo se comprueba que carga y que la interfaz la trata como texto.
- `tests/repo.test.mjs`: sin el tono antiguo (también en el perfil), naranja eléctrico en los dos modos, atribución en la chuleta y el README, y versión 1.3.0.

## 1.2.0 · 2026-12-06

Perfil como en el resto del ecosistema (Megalodon, Risk Manager…).

### Nuevo
- **Perfil local** (`#/perfil`): nombre, tipo de perfil, rol (con «otro» libre) y color de avatar. Muestra XP, flags, días con actividad, un mapa de actividad de 15 semanas e insignias por sesión y auditoría completadas. Se guarda solo en este navegador, viaja en la copia exportada y se valida al importar (texto sin caracteres de control, longitudes máximas, listas cerradas).
- **Tarjeta de cuenta** en la barra lateral, con tu avatar, tu nombre, tu XP, tu rango y tu rol. Enlaza al perfil. En móvil, tu avatar va en la barra superior.
- Desde el perfil se llega a Ajustes y a Acerca de, que en móviles estrechos no caben en la barra.

### Corregido
- La barra lateral mostraba al autor («Yoandy Ramírez · Huelva») como si fuera quien estudia.
- «Borrar progreso» conserva el perfil, igual que en Megalodon.

### Pruebas
- `state.test`: saneado del perfil y su paso por importar.
- `ui.test`: editar, persistir, escapar un nombre con HTML, sobrevivir a «Borrar progreso», vaciar y el acceso móvil a 320 px.


## 1.1.0 · 2026-12-06

Pulido de diseño y de contenido. El razonamiento de cada decisión, con las heurísticas de Nielsen que resuelve, está en [docs/DISENO.md](docs/DISENO.md).

### Nuevo
- **Pestaña «Respuesta HTML»** en cada reto. Muestra la petición exacta (GET/POST y URL) y el HTML que devuelve el servidor, con cada canario resaltado en rojo si llega tal cual y en verde si llega codificado. Indica cuándo el fragmento `#` no viaja al servidor y cuándo es un DOM XSS que el servidor no refleja. Las auditorías, que remitían a un código fuente imposible de ver, ahora se pueden seguir.
- **Reto «Ofertas por postMessage»** (`s05-mensaje`, WSTG-CLNT-11, nivel 3): un receptor `message` sin comprobar `event.origin`. En root el filtro con expresión regular cae porque el parser de URL elimina tabuladores (`java\tscript:`).
- **Tarjeta de tareas** (Pin UI) en cada auditoría: pasos de la metodología que se marcan y se guardan, progreso, estado y «Planificar hoy».
- **Calendario de estudio con auditorías**, además de sesiones, con leyenda de tres tonos.
- **Avisos apilados estilo Sonner**: como mucho 3, pausa al pasar el ratón, deslizar para descartar y movimiento reducido respetado.
- El buscador indexa también los retos de auditoría.
- Las pestañas de Recursos muestran cuántos enlaces hay en cada tipo.

### Corregido
- Las pestañas de Sesiones y Recursos salían vacías (`data-v="undefined"`).
- Las notas de sesión y de auditoría se borraban al recargar o importar.
- **Enlaces WSTG**: todos los `owasp.org/…/latest/…` redirigían a la portada. Ahora apuntan a la v4.2 publicada. CONF-12 no está publicada en la v4.2, así que se enlaza a un commit fijado de OWASP/wstg.
- `scripts/links.mjs` daba por buenas las redirecciones blandas a la portada. Ahora las marca como fallo, y tiene su test.
- La lista «Pruebas WSTG» del resumen se maquetaba en tres columnas por una regla CSS muerta; en móvil desbordaba 17 px.
- De 320 a 390 px la barra superior recortaba los últimos iconos sin ningún aviso.
- El título y los metadatos de cada reto aparecían pegados.
- El conector del árbol de pasos no apuntaba al anillo en los pasos de varias líneas.
- La marca de móvil se partía en dos líneas.
- El README decía que la flag de usuario desbloquea root (root siempre está disponible), y las cifras y la WSTG de cada sesión no coincidían con los datos.
- `npm run capturas` escribía en una ruta que no existe en el repositorio. Ahora escribe en `docs/img/readme`.

### Pruebas
- `tests/state.test.mjs`: saneado del estado (notas, pasos fuera de rango, auditorías en el plan).
- `tests/ui.test.mjs`: pestañas, Respuesta HTML, tarjeta de tareas, calendario, notas, avisos, sin desbordes ni recortes de 320 a 1440 px, y teclado sin animación.
- `tests/data.test.mjs`: los enlaces WSTG están fijados (nunca `/latest/`), existe CLNT-11 y el reto postMessage tiene su referencia.

## 1.0.0

Primera versión publicada: 9 sesiones, 3 auditorías y 26 retos con flag de usuario y de root.
