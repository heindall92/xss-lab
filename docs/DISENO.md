# Diseño de XSS Lab · decisiones y por qué

Este documento explica **qué se cambió en la interfaz de la v1.1 y por qué**. Cada decisión está ligada a una heurística de usabilidad de Nielsen, a un principio de las *skills* de diseño de Emil Kowalski o a un componente de Pin UI, y a la prueba automática que la protege. Si una decisión no tiene prueba, se dice.

## 1. Lo que se encontró al auditar la v1.0

Antes de añadir nada se revisó lo que ya había. Casi todos los componentes de Pin UI pedidos **ya estaban en `src/pin.css`**. Los problemas reales eran otros, y varios no se veían en una captura:

| Fallo | Efecto para quien estudia | Causa |
|---|---|---|
| Las pestañas de Sesiones y Recursos salían vacías | No se podía filtrar | `ltabsHtml` recibía tuplas `[v, label]` y esperaba objetos: `data-v="undefined"` |
| Las notas de sesión y de auditoría se perdían al recargar o importar | Se perdía trabajo propio | `cleanState` solo aceptaba ids de reto |
| Todos los enlaces WSTG llevaban a la portada | La «prueba WSTG» de cada reto no enseñaba nada | `owasp.org/…/latest/…` redirige a `wstg.owasp.org/` y la *latest* se renumeró (CONF-12 → CONF-10, CLNT-11 → CLNT-10). El comprobador seguía las redirecciones y lo daba por bueno |
| Las auditorías pedían «mira el código fuente del marco», pero no había forma de verlo | La metodología no se podía seguir | No existía ninguna vista de la respuesta |
| La tarjeta de tareas tenía su CSS, pero ninguna vista la usaba | La metodología era un párrafo | Componente a medias |
| `calEvents` fallaba con ids de auditoría | No se podían planificar auditorías | Solo buscaba en sesiones |
| El buscador no encontraba los retos de auditoría | Faltaban 3 retos en los resultados | El índice solo recorría sesiones |
| Título y metadatos del reto aparecían pegados («Hola por el hashDOM · …») | Lectura difícil | Faltaba un contenedor en bloque |
| La lista «Pruebas WSTG» del resumen se maquetaba en 3 columnas | En móvil desbordaba 17 px; en escritorio salía aplastada | Dos reglas `.cov` en conflicto, una de ellas muerta |
| De 320 a 390 px la barra superior recortaba los últimos iconos | «Acerca de» y la ayuda quedaban fuera de pantalla sin ningún aviso | Más controles que espacio, ocultos por `overflow` |
| El README decía que «con la flag de usuario se abre la de root» | Expectativa falsa | Root siempre está disponible |

## 2. Heurísticas de Nielsen aplicadas

| # | Heurística | Qué se hizo | Dónde | Prueba |
|:-:|---|---|---|---|
| 1 | **Visibilidad del estado del sistema** | La tarjeta de tareas muestra el progreso («2 de 4», barra y anillo por paso) y un estado (pendiente, en curso o hecha). Los avisos confirman cada flag. El calendario distingue sesión, auditoría y hecha con color y leyenda | `auditTaskHtml`, `calEvents`, `toast` | `ui.test` 3 y 4 |
| 2 | **Relación con el mundo real** | La pestaña **Respuesta HTML** muestra lo mismo que un pentester ve en Burp: la línea de la petición (`GET /ofertas?q=…`), el HTML devuelto y el aviso de que el fragmento `#` no viaja al servidor | `srcViewHtml` | `ui.test` 2 |
| 3 | **Control y libertad** | Los avisos se descartan deslizando y se pausan al pasar el ratón, así que nada desaparece mientras lo lees. Los pasos de una tarea se marcan y desmarcan. «Planificar hoy» se puede deshacer desde el calendario | `toastArm`, `toastPause`, `[data-step]` | `ui.test` 3 y 6 |
| 4 | **Consistencia y estándares** | Un único componente de pestañas (Liquid Tabs) para Sesiones, Recursos y Página/Respuesta. Los enlaces WSTG están fijados a una versión publicada (v4.2), con su numeración oficial | `ltabsHtml`, `WSTG_BASE` | `ui.test` 1, `data.test` WSTG |
| 5 | **Prevención de errores** | El estado importado se valida: ids que existen, índices de paso enteros y dentro de rango, sin duplicados. Un JSON manipulado no rompe la app ni inyecta pasos fantasma | `cleanState` | `state.test` |
| 6 | **Reconocer antes que recordar** | Ya no hay que recordar dónde cayó cada canario: Respuesta HTML lo resalta en **rojo** si se refleja tal cual y en **verde** si llega codificado, con una leyenda. El buscador incluye los retos de auditoría con su contexto y su prueba WSTG | `srcHighlight`, búsqueda | `ui.test` 2 |
| 7 | **Flexibilidad y eficiencia** | Atajos que ya existían (<kbd>Ctrl</kbd>+<kbd>K</kbd>, <kbd>Ctrl</kbd>+<kbd>Enter</kbd>, <kbd>?</kbd>). Lo que se hace con el teclado **no se anima** (ver §3). En cada auditoría, «Planificar hoy» la lleva al calendario de un clic | `viaKeys`, `plan-today` | `ui.test` 3 y 10 |
| 8 | **Diseño estético y minimalista** | En móvil el nombre de la marca se oculta visualmente (el héroe ya lo muestra y el enlace conserva su nombre accesible), y por debajo de 360 px «Acerca de» sale de la barra porque sigue a un toque desde Ayuda y Ajustes. La pestaña de recursos «Labs», que siempre estaba vacía, se eliminó | `.mtop .mt`, `[data-about-btn]` | `ui.test` 9 |
| 9 | **Ayudar a reconocer y recuperarse de errores** | La leyenda de Respuesta HTML explica el veredicto: «1 reflejo sin codificar», «solo codificado» o, en DOM XSS, «el servidor no lo refleja: lo lee el JavaScript del cliente». Esto evita la confusión típica de buscar en la respuesta un XSS que no está en ella | `srcViewHtml` | `ui.test` 2 |
| 10 | **Ayuda y documentación** | Los textos de las auditorías ahora remiten a la pestaña que sí existe. La ayuda se mantiene visible en móvil porque explica cómo funciona el lab, no solo los atajos | `data.js`, `openHelp` | e2e «todas las vistas» |

## 3. Principios de las *skills* de Emil Kowalski

Se leyeron las *skills* `emil-design-eng`, `animate`, `ask-sonner`, `break-ui`, `animation-performance`, `review-animations`, `gestures` y `apple-design` del repositorio `emilkowalski/skills`, y se aplicaron sus heurísticas. Estas son las que cambiaron algo:

| Principio | Aplicación concreta |
|---|---|
| **Feedback táctil al pulsar** (`emil-design-eng`) | `transform: scale(.97)` en `:active` para botones, pestañas, filas del buscador y días del calendario. Pesa poco y se ve en el momento |
| **Las acciones de teclado no se animan** (`emil-design-eng`) | La app recuerda si la última interacción fue con tecla o con puntero (`viaKeys`). Con flechas en las pestañas o en el buscador, la píldora y la selección saltan al instante; con ratón se deslizan. Se usa decenas de veces al día y animarlo con teclado solo lo haría más lento |
| **Transiciones, no keyframes, si se puede interrumpir** (`animate`) | Los avisos usan `transition` sobre variables (`--ty`, `--sc`, `--dx`). Si llega otro aviso a mitad de la animación, se reorganizan desde donde están, sin saltos |
| **Sonner: pila, pausa y deslizar** (`ask-sonner`) | Como mucho 3 visibles, apilados con `scale` y un desplazamiento de 10 px, 4 s de vida que se pausan al pasar el ratón por encima, y se descartan al deslizar más de 90 px (o con un gesto rápido de más de 0,45 px/ms) |
| **Velocidad del gesto, no solo la distancia** (`gestures`) | El umbral de descarte tiene en cuenta la velocidad: un gesto corto y rápido también cuenta, como en iOS |
| **Solo `transform` y `opacity`** (`animation-performance`) | Avisos, pestañas y anillos de tareas animan solo propiedades que la GPU compone. Ninguna animación cambia el layout |
| **Romper la interfaz a propósito** (`break-ui`) | Se probó en anchos de 320, 360, 390, 480 y 1440 px, con textos largos y en inglés. Así aparecieron la lista WSTG en 3 columnas y la barra superior recortada. `min-width: 0` en las filas flexibles y una máscara de fundido en la navegación lateral avisan de que hay más contenido |
| **Movimiento reducido** (`apple-design`) | Con `prefers-reduced-motion` los avisos solo cambian de opacidad y los anillos y pestañas no se mueven |

## 4. Componentes de Pin UI

Pin UI (Rachit Thakur, MIT) se reimplementó sin dependencias en `src/pin.css`, porque la app no usa React ni Tailwind, y la CSP con hashes no permite estilos en línea.

| Componente | Estado | Dónde | Por qué |
|---|---|---|---|
| **Theme Switch** | Ya estaba, se mantiene | Barra superior | Sol y luna con rotación y desenfoque. Responde a <kbd>Shift</kbd>+<kbd>T</kbd> |
| **Search Card** | Ampliado | <kbd>Ctrl</kbd>+<kbd>K</kbd> | Ahora indexa los retos de auditoría con su tipo, contexto y prueba WSTG |
| **Dynamic Drop Zone** | Ya estaba, se mantiene | Ajustes → Importar | La única subida de archivos del lab (progreso en JSON) usa la zona de arrastre |
| **Task Card** | **Nuevo uso** | Cada auditoría | La metodología pasa de párrafo a lista de tareas que se puede marcar, con progreso, estado, plan y enlaces WSTG. Los pasos se guardan. Se corrigió el conector del árbol para que apunte al anillo también en pasos de varias líneas |
| **Calendar Card** | Ampliado | Resumen | Ahora planifica **auditorías** además de sesiones, con leyenda de tres tonos |
| **Liquid Tabs** | **Reparado y ampliado** | Sesiones, Recursos y Página/Respuesta HTML | Salían vacías. Ahora tienen etiqueta, icono y contador, y filtran sin recargar la vista |
| **Progress Image** | **No se aplica** | — | Revela una imagen según el progreso. Con poco avance, lo normal al empezar, la imagen se ve rota, y además exige un lienzo y una imagen pesada. El anillo de progreso y la barra de XP ya informan del avance, así que no aportaba aprendizaje |

## 5. Contenido técnico nuevo

- **Reto `s05-mensaje` (WSTG-CLNT-11, nivel 3).** En la variante de usuario, el `message` llega a `innerHTML` sin comprobar `event.origin`. En root se parsea JSON y el filtro bloquea `/javascript:/i` en el enlace, pero el parser de URL WHATWG elimina `\t`, `\n` y `\r` en cualquier punto, así que `java\tscript:alert(1)` pasa el filtro y se ejecuta. La defensa: comprobar `event.origin` contra una lista de orígenes permitidos y validar el esquema con `new URL(v).protocol` en lugar de una expresión regular.
- **Por qué `/404` refleja en el path:** los navegadores mandan `<` y `>` codificados en la ruta, así que el fallo existe cuando el servidor decodifica el path antes de pintarlo.

## 6. Accesibilidad

- Las pestañas son botones de alternancia (`aria-pressed`) dentro de un `role="group"` con nombre, y se recorren con flechas, <kbd>Inicio</kbd> y <kbd>Fin</kbd>. El buscador es un `listbox` con `aria-selected`. La píldora de flags de cada reto tiene `aria-label`.
- Las notas tienen `aria-label` y la marca de móvil conserva su texto accesible aunque se oculte a la vista.
- Los pasos de la tarea son `checkbox` nativos con un anillo SVG decorativo (`aria-hidden`) y foco visible.
- Los colores de resaltado (rojo y verde) siempre van con texto («tal cual» o «codificada»): la información no depende solo del color.

## 7. Perfil (v1.2)

Copia el patrón de Megalodon para que todas las tools del ecosistema se usen igual (Nielsen #4, consistencia entre productos):

- **Tarjeta de cuenta abajo en la barra lateral** con avatar, nombre, XP, rango y rol. Antes mostraba al autor; ahora muestra a quien estudia (Nielsen #2: hablar el idioma del usuario y no el del sistema).
- **Sin cuenta y sin servidor**: el perfil vive en el mismo estado que el progreso, viaja en la copia exportada y «Borrar progreso» lo respeta. Vaciarlo pide confirmación y no toca el progreso (Nielsen #3 y #5).
- **Guardado inmediato con confirmación visible** («Guardado en este navegador», `aria-live`), sin botón de guardar (Nielsen #1).
- **Móvil**: el avatar ocupa en la barra superior el sitio de «Acerca de» (≤ 480 px), y por debajo de 360 px los botones bajan a 32 px, por encima del mínimo de 24 px de WCAG 2.2. El perfil enlaza a Ajustes y Acerca de, que así siguen a un toque.
- **Seguridad**: el nombre lo escribe la persona y se pinta siempre con `esc()`. Un test mete `<img onerror>` como nombre y comprueba que no se crea ningún elemento ni se ejecuta nada.

## 8. Entreno y asistente (v1.4)

- **Un gesto por ejercicio.** El reto completo pide a la vez leer el filtro, salir del contexto y ejecutar. El entreno separa esos pasos y los repite (Nielsen #6, reconocer antes que recordar).
- **El código va encima del campo**, con el punto donde cae la entrada resaltado: se lee, se entiende y se escribe, en ese orden.
- **El asistente no se anima.** Cambia con cada tecla, y la regla es no animar lo que se repite decenas de veces. Las cinco filas están siempre y con altura fija, para que el botón «Lanzar» no se mueva mientras escribes. Un test mide que el panel no salta.
- **El color no va solo**: cada fila lleva además una palabra (Bien, Falta, Estorba, Ojo, Luego). Al lector de pantalla le llega solo el resumen, y cuando paras de escribir.
- **La solución se enseña, no se pega.** Escribirla es parte del ejercicio, así que no hay botón de copiar.
- **Flujo de teclado**: Enter lanza, el foco pasa a «Siguiente» y otro Enter avanza. En los ejercicios de defensa, que son de varias líneas, se lanza con Ctrl/⌘ + Enter.
- **Un botón principal por pantalla**: «Lanzar» lleva el acento; Pista y Ver solución quedan en segundo plano.

## 9. Cómo verificarlo

```bash
npm run build && npm test          # contenido, estado y garantías de seguridad
npm run test:e2e                   # 76 flags + 70 ejercicios + interfaz (Playwright)
npm run capturas                   # regenera docs/img/readme
npm run links                      # enlaces y redirecciones blandas (necesita red)
```
