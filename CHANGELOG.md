# Cambios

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
