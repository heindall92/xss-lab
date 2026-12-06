# Seguridad

## Cómo informar

Si encuentras un problema de seguridad en XSS Lab, escribe a **yoandyramirezdelgado@gmail.com** con los pasos para reproducirlo. Respondo en un plazo de 7 días. No abras una incidencia pública hasta que esté corregido.

## Cómo está aislado el laboratorio

- **Las páginas vulnerables son ficticias** y solo existen dentro de tu navegador. No hay servidor, cuenta ni objetivo real.
- **Caja de arena.** Cada intento se carga en un `<iframe sandbox="allow-scripts">` sin `allow-same-origin`: origen opaco, sin acceso a la app, a su `localStorage`, a ventanas emergentes, formularios ni a la navegación de la ventana superior.
- **Sin red.** `sandbox.html` lleva su propia CSP (`default-src 'none'`, `connect-src 'none'`, `img-src data:`…), así que nada de lo que escribas puede salir del equipo. La app usa otra CSP con hashes (`script-src 'sha256-…'`, `connect-src 'none'`) y solo puede enmarcar su propia `sandbox.html`. Las pruebas E2E bloquean y cuentan como fallo cualquier petición fuera del origen.
- **Prueba inofensiva.** Un reto se da por resuelto solo cuando la página ejecuta `alert()`, `print()`, `confirm()`, `prompt()` o `solved()`, que el gancho de la caja convierte en un aviso a la app. Ningún reto simula cookies, credenciales, pulsaciones ni envío de datos; el impacto se explica en prosa.
- **Mensajes acotados.** La app solo acepta mensajes de su propio iframe y con el token aleatorio de la ejecución en curso.
- **Importación hostil por defecto.** Solo JSON de XSS Lab de 2 MB como máximo; `cleanState` reconstruye el estado con los retos, fechas y notas válidos.

## Uso responsable

Las técnicas que se practican aquí sirven para auditar con permiso. Probarlas contra sistemas de terceros sin autorización por escrito es delito.
