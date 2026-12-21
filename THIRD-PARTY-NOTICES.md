# Avisos de terceros

XSS Lab es obra de Yoandy Ramírez Delgado y no tiene licencia abierta: ver [`LICENSE`](LICENSE). Estos componentes de terceros conservan su propia licencia.

## Incluidos en la aplicación

### Simple Icons (logotipos del README)

- https://simpleicons.org, CC0 1.0. Solo en `docs/assets/stack/` (JavaScript, HTML, CSS, Node.js, Git, GitHub Actions, Lucide). Las marcas pertenecen a sus titulares. El resto de fichas de esa carpeta son iconos de Lucide.

### Lucide (iconos)

- Versión 1.87.0, https://lucide.dev. Sus trazos SVG van copiados en `vendor/lucide/` y en línea en `dist/index.html`, sin modificarlos.
- Licencia ISC: ver [`vendor/lucide/LICENSE`](vendor/lucide/LICENSE).

### Geist y Geist Mono (tipografías)

- `@fontsource-variable/geist` y `geist-mono` 5.3.0, incrustadas en `dist/index.html`. SIL Open Font License 1.1: ver [`vendor/fonts/LICENSE-OFL.txt`](vendor/fonts/LICENSE-OFL.txt).

### Pin UI (componentes)

- Theme Switch, Dynamic Drop Zone, Liquid Tabs, Calendar Card y Search Card, de Rachit Thakur (MIT), https://www.pinui.xyz/. Reescritos en CSS y JavaScript sin dependencias en `src/pin.css`, `src/core.js` y `src/app.js`.

## Recurso del curso (solo enlazado)

- [payload-box/xss-payload-list](https://github.com/payload-box/xss-payload-list). No se copia nada de su lista: aparece en «Recursos» como referencia. Las soluciones de referencia de los retos están escritas para este laboratorio.

## Solo para las pruebas (no van dentro de la aplicación)

- **Playwright** 1.65.2 (Apache-2.0), https://playwright.dev
- **lucide-static** 1.87.0 (ISC), para copiar iconos a `vendor/lucide/`.

## Marcos citados

- OWASP Web Security Testing Guide (CC BY-SA 4.0) y OWASP Cheat Sheet Series (CC BY-SA 4.0): solo códigos de prueba, nombres traducidos y enlaces.
