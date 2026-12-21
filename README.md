![header](https://capsule-render.vercel.app/api?type=waving&color=gradient&customColorList=2,3,9,12&height=200&section=header&text=XSS%20LAB&fontSize=64&fontColor=fff&animation=twinkling&fontAlignY=35&desc=Cross-Site%20Scripting%20por%20contextos%20%C2%B7%2038%20retos%20%C2%B7%2070%20ejercicios&descSize=18&descAlignY=56&descAlign=50)

<p align="center">
  <b>Laboratorio de estudio para aprender Cross-Site Scripting por contextos: 70 ejercicios de un minuto para coger soltura, 38 retos con flag de usuario y de root, un asistente que te dice qué falta y qué estorba mientras escribes, la defensa de cada fallo y tres auditorías con la OWASP Web Security Testing Guide. Todo simulado y aislado en el navegador.</b>
</p>

<p align="center">
  <a href="https://xss-lab-heindall92.vercel.app"><img alt="Abrir XSS Lab" src="https://img.shields.io/badge/ABRIR-xss--lab--heindall92.vercel.app-3D74F5?style=for-the-badge"/></a>
</p>

<p align="center">
  <img alt="Versión 1.4.0" src="https://img.shields.io/badge/versi%C3%B3n-1.4.0-3D74F5?style=flat"/>
  <a href="LICENSE"><img alt="Licencia propietaria" src="https://img.shields.io/badge/LICENCIA-propietaria-B42318?style=flat"/></a>
  <img alt="OWASP WSTG v4.2" src="https://img.shields.io/badge/OWASP-WSTG%20v4.2-000000?style=flat&logo=owasp&logoColor=white"/>
  <img alt="Preparación eWPT" src="https://img.shields.io/badge/prep-eWPT-7B4FD1?style=flat"/>
  <a href="https://github.com/heindall92/xss-lab/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/heindall92/xss-lab/actions/workflows/ci.yml/badge.svg"/></a>
  <img alt="Caja de arena sin red" src="https://img.shields.io/badge/caja%20de%20arena-sin%20red-2E8B57?style=flat"/>
  <img alt="Interfaz ES/EN" src="https://img.shields.io/badge/UI-ES%20%2F%20EN-2E8B57?style=flat"/>
  <img alt="Iconos Lucide" src="https://img.shields.io/badge/iconos-Lucide-F56565?style=flat&logo=lucide&logoColor=white"/>
  <img alt="Vercel" src="https://img.shields.io/badge/despliegue-Vercel-000000?style=flat&logo=vercel&logoColor=white"/>
</p>

<p align="center">
  <img src="docs/img/readme/dark-resumen.png" alt="Resumen: flags, XP, siguiente sesión y plan de estudio" width="880"/>
</p>

XSS Lab enseña **Cross-Site Scripting** como lo pide el eWPT: entendiendo **en qué contexto** cae tu entrada y qué la rompe. Son **10 sesiones** (unas 8 horas y media) que van del primer `<script>` a CSP con `strict-dynamic`, `postMessage` y codificaciones de evasión, más **3 auditorías** tipo caja negra.

Hay dos formas de practicar, y se complementan:

- **Entreno**: 70 ejercicios de un minuto en 9 niveles. Un solo gesto cada vez (cerrar una comilla, elegir un evento, rearmar una palabra vetada), escrito por ti y con <kbd>Enter</kbd> para lanzar.
- **Retos**: 38 páginas ficticias completas, con filtro, contexto y dos dificultades.

En las dos te acompaña un **asistente en vivo** que enseña la línea de la página con tu entrada dentro y te dice, paso a paso, qué falta y qué estorba. Cada reto trae además:

- el **código vulnerable** del servidor o del cliente, en versión de usuario y en versión de root (la misma página con un filtro más duro);
- un **campo de payload** y una **página ficticia** que lo refleja, lo guarda o lo pasa a un sumidero del DOM;
- **flag de usuario y flag de root** (`FLAG{…}`) con su XP, al estilo de Hack The Box;
- **tres pistas por niveles**: idea, técnica y casi la solución;
- la pestaña **Respuesta HTML**: la petición exacta (GET/POST y URL) y el HTML que devuelve el servidor, con tu entrada resaltada en rojo si se refleja **tal cual** y en verde si llega **codificada**;
- **por qué funciona y cómo se arregla**: la defensa concreta y la prueba de la **WSTG v4.2** que corresponde.

La única prueba de éxito es que la página llame a `alert()`, `print()`, `confirm()`, `prompt()` o `solved()`. No hay robo de cookies, capturas de teclado ni exfiltración, ni siquiera simulados: el impacto real se explica con texto.

> [!IMPORTANT]
> Las páginas vulnerables son ficticias y corren dentro de una caja de arena (`<iframe sandbox="allow-scripts">`, sin `allow-same-origin`) con una CSP que corta toda la red. Lo que aprendes aquí úsalo solo en laboratorios propios o en sistemas para los que tengas permiso por escrito.

<div align="center">

## `$ cat xss-lab.yaml`

<table>
  <thead>
    <tr>
      <th colspan="2" align="left"><code>xss-lab:~$ cat xss-lab.yaml</code></th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td width="50%" valign="top"><code>├─ ⚑ practica:</code><br><br>
        <img src="docs/assets/stack/entreno.svg" height="48" alt="Entreno">
        <img src="docs/assets/stack/sesiones.svg" height="48" alt="Sesiones">
        <img src="docs/assets/stack/usuario.svg" height="48" alt="Flag de usuario">
        <img src="docs/assets/stack/root.svg" height="48" alt="Flag de root">
        <img src="docs/assets/stack/auditoria.svg" height="48" alt="Auditorías">
        <img src="docs/assets/stack/chuleta.svg" height="48" alt="Chuleta"><br>
        <sub><code>70 ejercicios en 9 niveles · 10 sesiones · 38 retos · 76 flags · 1920 XP · 3 auditorías WSTG · 411 payloads</code></sub>
      </td>
      <td width="50%" valign="top"><code>├─ ◎ ayuda:</code><br><br>
        <img src="docs/assets/stack/asistente.svg" height="48" alt="Asistente en vivo">
        <img src="docs/assets/stack/contextos.svg" height="48" alt="Contextos">
        <img src="docs/assets/stack/defensas.svg" height="48" alt="Defensas"><br>
        <sub><code>asistente en 5 pasos: contexto, filtro, salida, ejecución y prueba · 3 pistas por reto · la defensa de cada fallo</code></sub>
      </td>
    </tr>
    <tr>
      <td width="50%" valign="top"><code>├─ ✦ aplicacion:</code><br><br>
        <img src="docs/assets/stack/javascript.svg" height="48" alt="JavaScript">
        <img src="docs/assets/stack/html.svg" height="48" alt="HTML">
        <img src="docs/assets/stack/css.svg" height="48" alt="CSS">
        <img src="docs/assets/stack/lucide.svg" height="48" alt="Lucide">
        <img src="docs/assets/stack/movil.svg" height="48" alt="Móvil"><br>
        <sub><code>JavaScript sin framework · HTML · CSS · Lucide · Geist · Pin UI · ES/EN · claro y oscuro · móvil</code></sub>
      </td>
      <td width="50%" valign="top"><code>├─ ⚙ build_ci_cd:</code><br><br>
        <img src="docs/assets/stack/nodejs.svg" height="48" alt="Node.js">
        <img src="docs/assets/stack/git.svg" height="48" alt="Git">
        <img src="docs/assets/stack/githubactions.svg" height="48" alt="GitHub Actions">
        <img src="docs/assets/stack/vercel.svg" height="48" alt="Vercel"><br>
        <sub><code>Node.js · Git · GitHub Actions · Vercel</code></sub>
      </td>
    </tr>
    <tr>
      <td width="50%" valign="top"><code>├─ ◉ pruebas:</code><br><br>
        <img src="docs/assets/stack/pruebas.svg" height="48" alt="node:test">
        <img src="docs/assets/stack/e2e.svg" height="48" alt="Playwright">
        <img src="docs/assets/stack/enlaces.svg" height="48" alt="Enlaces"><br>
        <sub><code>node:test · Playwright · 76 flags y 70 ejercicios resueltos con su solución · UI en 320–1440 px · 62 enlaces</code></sub>
      </td>
      <td width="50%" valign="top"><code>╰─ ⌁ seguridad:</code><br><br>
        <img src="docs/assets/stack/sandbox.svg" height="48" alt="Caja de arena">
        <img src="docs/assets/stack/csp.svg" height="48" alt="CSP">
        <img src="docs/assets/stack/sin-red.svg" height="48" alt="Sin red"><br>
        <sub><code>iframe sandbox · CSP sin red · CSP con hashes · sin servidor · localStorage</code></sub>
      </td>
    </tr>
  </tbody>
  <tfoot>
    <tr>
      <td colspan="2"><code>version: 1.4.0&nbsp;&nbsp;·&nbsp;&nbsp;WSTG: v4.2&nbsp;&nbsp;·&nbsp;&nbsp;licencia: propietaria</code></td>
    </tr>
  </tfoot>
</table>

</div>

---

## Índice

- [Cómo se usa](#-cómo-se-usa)
- [Mapa mental](#-mapa-mental)
- [Entreno](#-entreno)
- [El asistente](#-el-asistente)
- [Sesiones](#-sesiones)
- [Auditorías](#-auditorías)
- [Vistas](#-vistas)
- [Capturas](#-capturas)
- [Arranque rápido](#-arranque-rápido)
- [Arquitectura](#-arquitectura)
- [Novedades](#-novedades)
- [Calidad](#-calidad)
- [Seguridad y privacidad](#-seguridad-y-privacidad)
- [Limitaciones conocidas](#-limitaciones-conocidas)
- [Recursos](#-recursos)
- [Estructura](#-estructura)
- [Licencia](#-licencia)
- [Autor](#-autor)

---

## <img src="docs/assets/icons/route.svg" width="20" height="20" valign="middle"/> Cómo se usa

1. **Entrena.** En **Entreno** escribes tú cada payload, de uno en uno. Los niveles siguen el orden de las sesiones y cada sesión enlaza el suyo en «Calienta antes».
2. **Lee la teoría.** Cada sesión explica el contexto (HTML, atributo, URL, JavaScript, DOM) y qué caracteres lo rompen.
3. **Mira el código vulnerable.** El reto enseña la línea que refleja tu entrada y el filtro que intenta frenarte. En las auditorías no hay código: inyecta un canario y búscalo en la pestaña **Respuesta HTML**.
4. **Escribe y mira al asistente.** Mientras tecleas ves dónde cae tu entrada, qué falta y qué estorba. Si prefieres pelearte a solas, pulsa **Ocultar**.
5. **Lanza.** Pulsa **Lanzar** (o <kbd>Ctrl</kbd>/<kbd>⌘</kbd> + <kbd>Enter</kbd>). La página ficticia se pinta en la caja de arena y la consola te dice qué ha pasado: error de sintaxis, CSP que bloquea o ejecución.
6. **Captura las dos flags.** Usuario y root son dos variantes de la misma página; la de root trae el filtro reforzado. Si te atascas, abre las pistas de una en una.
7. **Aprende la defensa.** Al resolver (o con «Ver solución») aparece por qué funciona, cómo se arregla y la prueba WSTG que lo cubre.
8. **Planifica y guarda.** Marca en el calendario qué toca cada día, tacha los pasos de cada auditoría, crea tu perfil y exporta el progreso a JSON desde Ajustes para llevarlo a otro navegador.

Atajos: <kbd>Ctrl</kbd>/<kbd>⌘</kbd> + <kbd>K</kbd> abre el buscador, <kbd>?</kbd> la ayuda, <kbd>Shift</kbd> + <kbd>T</kbd> cambia el tema y <kbd>Esc</kbd> cierra lo que esté abierto.

## <img src="docs/assets/icons/brain-circuit.svg" width="20" height="20" valign="middle"/> Mapa mental

```mermaid
mindmap
  root((XSS Lab))
    Entreno
      70 ejercicios en 9 niveles
      Un gesto por ejercicio
      Pista, solución y porqué
    Retos
      10 sesiones
      Usuario y root
      3 auditorías en caja negra
    Contextos
      Cuerpo HTML
      Atributos y URL
      Cadenas y plantillas JS
      Sumideros del DOM
    Evasión
      Filtros de una pasada
      Entidades y Unicode
      Doble codificación
      Gadgets con CSP
    Defensa
      Codificar según el contexto
      CSP con nonce
      Trusted Types
    Asistente
      Qué falta
      Qué estorba
    Aislamiento
      iframe sandbox
      Sin red
      Prueba inofensiva
```

## <img src="docs/assets/icons/dumbbell.svg" width="20" height="20" valign="middle"/> Entreno

| Nivel | Qué se practica | Ejercicios | Prepara |
|:-:|---|:-:|:-:|
| 1 | **Tu texto es HTML**: de la negrita al primer evento | 8 | S01 |
| 2 | **Atributos con comillas**: cerrar la correcta y salir, o quedarse | 7 | S02 |
| 3 | **Sin comillas y con otros eventos**: espacios, `/` y eventos poco filtrados | 7 | S02 |
| 4 | **URLs que ejecutan**: `javascript:`, entidades y tabuladores | 8 | S02 |
| 5 | **Dentro del JavaScript**: cadenas, paréntesis, plantillas y comentarios | 10 | S03 |
| 6 | **Sumideros del DOM**: `innerHTML`, `document.write`, `eval`… | 7 | S05 |
| 7 | **Romper filtros**: una pasada, mayúsculas, sin paréntesis | 9 | S06 |
| 8 | **Codificar para colarse**: entidades, Unicode, Base64 y doble URL | 7 | S10 |
| 9 | **Ahora defiende tú**: escribes el arreglo y el lab lanza los ataques | 7 | S08 |

Con <kbd>Enter</kbd> lanzas y con otro <kbd>Enter</kbd> pasas al siguiente, así que un nivel se hace sin soltar el teclado. La solución se enseña, pero no se copia sola: la idea es que la escribas. El entreno no da XP para que los rangos sigan midiendo retos resueltos.

## <img src="docs/assets/icons/scan-text.svg" width="20" height="20" valign="middle"/> El asistente

Mientras escribes, el asistente mete tu entrada en la página que devolvería el reto, ya pasada por su filtro, y la recorre con un analizador de HTML y otro de JavaScript propios. **No ejecuta nada**: solo lee.

| Paso | Qué mira | Ejemplo de aviso |
|---|---|---|
| **Contexto** | Dónde cae tu entrada: cuerpo, atributo, URL, cadena JS, comentario… | Atributo `value="…"` |
| **Filtro** | Qué caracteres llegan codificados, cambiados o borrados | Llegan codificados: `<` `>` |
| **Salida** | Si has cerrado la comilla, la etiqueta o el comentario | Falta cerrar con `"` |
| **Ejecución** | Si hay un evento que salte solo, un `<script>` o una URL `javascript:`, y si la CSP lo deja | `onerror` necesita un recurso que falle: añade `src=x` |
| **Prueba** | Si la llamada está bien escrita y no se pega a lo que viene detrás | Queda una comilla suelta |

El asistente orienta, pero **la flag solo la da la caja de arena**. Reconoce las 64 soluciones de los retos de ataque y las 63 de los ejercicios de ataque, y coincide con la caja en más del 98 % de los payloads de la chuleta. No aparece en las auditorías, que son caja negra, ni en los retos de defensa.

## <img src="docs/assets/icons/book-open.svg" width="20" height="20" valign="middle"/> Sesiones

| # | Sesión | Min | Retos | WSTG |
|:-:|---|:-:|:-:|---|
| 01 | Qué es XSS y tu primer payload | 35 | 2 | INPV-01 · CLNT-03 |
| 02 | Contextos: atributos y URL | 55 | 5 | INPV-01 · CLNT-03 |
| 03 | Contexto JavaScript | 45 | 3 | INPV-01 · CLNT-02 |
| 04 | Reflejado y almacenado | 45 | 3 | INPV-01 · INPV-02 |
| 05 | DOM XSS: fuentes y sumideros | 75 | 7 | CLNT-01 · CLNT-02 · CLNT-11 |
| 06 | Saltarse filtros débiles | 65 | 5 | INPV-01 |
| 07 | Content Security Policy (CSP) | 45 | 2 | CONF-12 · CLNT-02 |
| 08 | Defensas: codificar, CSP y Trusted Types | 50 | 3 | INPV-01 · CLNT-01 · CONF-12 · SESS-02 |
| 09 | Nivel examen | 45 | 2 | INPV-02 · INPV-01 |
| 10 | Codificaciones y evasión avanzada | 40 | 3 | INPV-01 · CLNT-03 |

La sesión 05 cierra con **«Ofertas por postMessage»**: un `message` sin comprobar `event.origin`. En root el filtro busca `javascript:` con una expresión regular, pero el parser de URL del navegador (WHATWG) elimina tabuladores y saltos de línea en cualquier punto, así que `java\tscript:` pasa el filtro y se ejecuta igual.

La sesión 10 junta lo que más se usa para saltarse filtros: construir palabras vetadas con concatenación o `constructor`, escribir la misma función con entidades o con `\u0061`, y la doble codificación de URL.

La sesión 08 da la vuelta al juego: en lugar de atacar, escribes la función de codificación, la CSP o la política de Trusted Types, y el laboratorio lanza contra ella los payloads de las sesiones anteriores.

## <img src="docs/assets/icons/shield-check.svg" width="20" height="20" valign="middle"/> Auditorías

Tres páginas en caja negra con varios parámetros. Sigues el método de la WSTG (localizar entradas, inyectar un canario, ver dónde se refleja, elegir el contexto, confirmar) y capturas usuario y root. Cada auditoría es una **tarjeta de tareas**: los pasos se tachan y se guardan, el estado pasa de pendiente a en curso y hecha, y con «Planificar hoy» entra en el calendario del resumen.

| Auditoría | Prueba | Superficie |
|---|---|---|
| Catálogo con tres parámetros | WSTG-INPV-01 | `q`, `orden` y `vista` en la query string |
| Perfil público | WSTG-INPV-02 | `nombre`, `bio` y `web` guardados y mostrados a otros |
| Panel con pestañas | WSTG-CLNT-01 | `tab` y `aviso` en el fragmento (`#`) |

## <img src="docs/assets/icons/list-checks.svg" width="20" height="20" valign="middle"/> Vistas

| Vista | Ruta | Qué hace |
|---|---|---|
| **Resumen** | `#/` | Flags, XP y rango, siguiente sesión y siguiente ejercicio, actividad y calendario de estudio (sesiones y auditorías) |
| **Sesiones** | `#/sesiones` | Las 10 sesiones con su avance y duración |
| **Entreno** | `#/entreno` · `#/entreno/n1-negrita` … | Los 9 niveles con su avance; cada ejercicio con código, campo, asistente, página y porqué |
| **Sesión** | `#/s/s01` … `#/s/s10` | Objetivo, teoría, retos y recursos de la sesión |
| **Reto** | `#/s/s01/c/s01-buscar` … | Código vulnerable, campo de payload, asistente en vivo, caja de arena con pestañas **Página / Respuesta HTML**, consola, flags, pistas y defensa |
| **Auditoría** | `#/auditoria` · `#/a/a01` … | Las tres auditorías WSTG con alcance, reto y la metodología como lista de tareas con progreso |
| **Chuleta** | `#/contextos` | Dos pestañas: 411 payloads propios en 18 grupos (búsqueda, filtro, copiar) y la lista del profe (All-In-One.txt, 1184 líneas, texto inerte, con búsqueda y copiar); debajo, los contextos y cómo se defiende cada uno |
| **Recursos** | `#/recursos` | Enlaces oficiales filtrables por tipo, con el número de enlaces en cada pestaña |
| **Mapa WSTG** | `#/wstg` | Las pruebas WSTG que cubre el laboratorio y en qué retos se practican |
| **Ajustes** | `#/ajustes` | Tema, color de acento, asistente, idioma, exportar, importar y borrar |
| **Perfil** | `#/perfil` | Tu nombre, tipo de perfil, rol y color de avatar; XP, flags, ejercicios, actividad de las últimas 15 semanas e insignias |
| **Acerca de** | `#/acerca` | Autor, ecosistema de laboratorios y herramientas, privacidad, licencias y avisos |

## <img src="docs/assets/icons/image.svg" width="20" height="20" valign="middle"/> Capturas

<table>
<tr>
<td width="50%" valign="top"><img src="docs/img/readme/light-resumen.png" alt="Resumen"/><br/><sub><b>Resumen</b> · avance, siguiente sesión, siguiente ejercicio y calendario de estudio</sub></td>
<td width="50%" valign="top"><img src="docs/img/readme/dark-entreno.png" alt="Entreno"/><br/><sub><b>Entreno</b> · nueve niveles con su avance</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="docs/img/readme/light-ejercicio.png" alt="Ejercicio"/><br/><sub><b>Ejercicio</b> · escribes, lanzas y lees por qué funciona sin cambiar de página</sub></td>
<td width="50%" valign="top"><img src="docs/img/readme/dark-asistente.png" alt="Asistente"/><br/><sub><b>Asistente</b> · todo bien menos la comilla que se queda suelta al final</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="docs/img/readme/light-reto.png" alt="Reto"/><br/><sub><b>Reto</b> · variante de root con el filtro reforzado</sub></td>
<td width="50%" valign="top"><img src="docs/img/readme/dark-respuesta.png" alt="Respuesta HTML"/><br/><sub><b>Respuesta HTML</b> · la petición exacta y tu entrada resaltada donde se refleja</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="docs/img/readme/light-auditoria.png" alt="Auditoría"/><br/><sub><b>Auditoría</b> · la metodología WSTG como lista de tareas</sub></td>
<td width="50%" valign="top"><img src="docs/img/readme/dark-contextos.png" alt="Chuleta"/><br/><sub><b>Chuleta</b> · 411 payloads probados, por contexto y técnica</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="docs/img/readme/light-perfil.png" alt="Perfil"/><br/><sub><b>Perfil</b> · XP, flags, ejercicios, actividad e insignias</sub></td>
<td width="50%" valign="top"><img src="docs/img/readme/dark-ajustes.png" alt="Ajustes"/><br/><sub><b>Ajustes</b> · tema, asistente, idioma, siete acentos y copia de seguridad</sub></td>
</tr>
</table>

**Móvil**

<p align="center">
  <img src="docs/img/readme/movil-resumen.png" width="160" alt="Resumen en móvil"/>
  <img src="docs/img/readme/movil-asistente.png" width="160" alt="Asistente en un ejercicio, en móvil"/>
  <img src="docs/img/readme/movil-reto.png" width="160" alt="Reto en móvil"/>
  <img src="docs/img/readme/movil-reto-caja.png" width="160" alt="Caja de arena y consola en móvil"/>
  <img src="docs/img/readme/movil-perfil.png" width="160" alt="Perfil en móvil"/>
</p>

<details>
<summary><b>Todas las vistas en oscuro y en claro</b></summary>

| Vista | Oscuro | Claro |
|---|---|---|
| Resumen | <img src="docs/img/readme/dark-resumen.png" width="400" alt="Resumen en tema oscuro"/> | <img src="docs/img/readme/light-resumen.png" width="400" alt="Resumen en tema claro"/> |
| Entreno | <img src="docs/img/readme/dark-entreno.png" width="400" alt="Entreno en tema oscuro"/> | <img src="docs/img/readme/light-entreno.png" width="400" alt="Entreno en tema claro"/> |
| Ejercicio | <img src="docs/img/readme/dark-ejercicio.png" width="400" alt="Ejercicio en tema oscuro"/> | <img src="docs/img/readme/light-ejercicio.png" width="400" alt="Ejercicio en tema claro"/> |
| Asistente | <img src="docs/img/readme/dark-asistente.png" width="400" alt="Asistente en tema oscuro"/> | <img src="docs/img/readme/light-asistente.png" width="400" alt="Asistente en tema claro"/> |
| Reto | <img src="docs/img/readme/dark-reto.png" width="400" alt="Reto en tema oscuro"/> | <img src="docs/img/readme/light-reto.png" width="400" alt="Reto en tema claro"/> |
| Respuesta HTML | <img src="docs/img/readme/dark-respuesta.png" width="400" alt="Pestaña Respuesta HTML en tema oscuro, con el reflejo resaltado"/> | <img src="docs/img/readme/light-respuesta.png" width="400" alt="Pestaña Respuesta HTML en tema claro, con el reflejo resaltado"/> |
| Sesión | <img src="docs/img/readme/dark-sesion.png" width="400" alt="Sesión en tema oscuro"/> | <img src="docs/img/readme/light-sesion.png" width="400" alt="Sesión en tema claro"/> |
| Auditoría | <img src="docs/img/readme/dark-auditoria.png" width="400" alt="Auditorías en tema oscuro"/> | <img src="docs/img/readme/light-auditoria.png" width="400" alt="Auditorías en tema claro"/> |
| Chuleta | <img src="docs/img/readme/dark-contextos.png" width="400" alt="Chuleta de payloads en tema oscuro"/> | <img src="docs/img/readme/light-contextos.png" width="400" alt="Chuleta de payloads en tema claro"/> |
| Lista del profe | <img src="docs/img/readme/dark-lista-profe.png" width="400" alt="Lista del profe (payload-box) en tema oscuro"/> | <img src="docs/img/readme/light-lista-profe.png" width="400" alt="Lista del profe (payload-box) en tema claro"/> |
| Reto nuevo (sesión 10) | <img src="docs/img/readme/dark-reto-nuevo.png" width="400" alt="Reto de la sesión 10 en tema oscuro, con la flag de usuario capturada"/> | <img src="docs/img/readme/light-reto-nuevo.png" width="400" alt="Reto de la sesión 10 en tema claro, con la flag de usuario capturada"/> |
| Acento naranja eléctrico | <img src="docs/img/readme/dark-naranja.png" width="400" alt="Acento naranja eléctrico en tema oscuro"/> | <img src="docs/img/readme/light-naranja.png" width="400" alt="Acento naranja eléctrico en tema claro"/> |
| Recursos | <img src="docs/img/readme/dark-recursos.png" width="400" alt="Recursos en tema oscuro"/> | <img src="docs/img/readme/light-recursos.png" width="400" alt="Recursos en tema claro"/> |
| Ajustes | <img src="docs/img/readme/dark-ajustes.png" width="400" alt="Ajustes en tema oscuro"/> | <img src="docs/img/readme/light-ajustes.png" width="400" alt="Ajustes en tema claro"/> |
| Perfil | <img src="docs/img/readme/dark-perfil.png" width="400" alt="Perfil en tema oscuro"/> | <img src="docs/img/readme/light-perfil.png" width="400" alt="Perfil en tema claro"/> |
| Ayuda | <img src="docs/img/readme/dark-ayuda.png" width="400" alt="Ayuda y atajos en tema oscuro"/> | <img src="docs/img/readme/light-ayuda.png" width="400" alt="Ayuda y atajos en tema claro"/> |

</details>

## <img src="docs/assets/icons/rocket.svg" width="20" height="20" valign="middle"/> Arranque rápido

```bash
git clone https://github.com/heindall92/xss-lab.git
cd xss-lab
npm run build                     # genera dist/index.html y dist/sandbox.html
npx serve dist                    # o cualquier servidor estático
```

La caja de arena es un documento aparte (`sandbox.html`), así que hay que servir `dist/` por HTTP; abrir el archivo con doble clic no basta.

| Comando | Qué hace |
|---|---|
| `npm run build` | Compila `src/` en `dist/index.html` (estilos, iconos y tipografías incrustados) y copia `sandbox.html` |
| `npm test` | Contenido coherente y bilingüe, saneado del estado guardado, sin código que toque cookies ni red, CSP del HTML compilado y enlaces WSTG fijados |
| `npm run test:e2e` | Playwright: cada flag y cada ejercicio con su solución, ninguna con texto inofensivo, todas las vistas, exportar/importar/borrar y los componentes de interfaz (pestañas, Respuesta HTML, tareas, calendario, avisos, sin desbordes de 320 a 1440 px) |
| `npm run links` | Comprueba que responden todos los enlaces y que ninguno es una redirección blanda a la portada (necesita red) |
| `npm run capturas` | Regenera las capturas de `docs/img/readme` |

Requisitos: Node.js 20 o posterior. Las pruebas E2E necesitan `npm ci` y Chromium (`npx playwright install chromium`). Si ya tienes Chrome y no puedes descargar el de Playwright, apunta a él con `PW_CHROMIUM=/ruta/a/chrome`.

## <img src="docs/assets/icons/network.svg" width="20" height="20" valign="middle"/> Arquitectura

```mermaid
flowchart LR
  D[src/data.js + drills.js<br/>sesiones · retos · ejercicios] --> B(scripts/build.mjs)
  I[src/inspector.js<br/>asistente: HTML y JS sin ejecutar] --> B
  E[src/engine.js<br/>filtros · caja de arena · flags] --> B
  A[src/app.js + train.js<br/>vistas · eventos] --> B
  C[src/style.css + pin.css] --> B
  B --> H[dist/index.html<br/>CSP con hashes]
  H -- postMessage --> S[dist/sandbox.html<br/>iframe sandbox · CSP sin red]
  S -- alert / print / solved --> H
  H --> L[(localStorage)]
```

- **Motor de retos.** Cada reto construye su página ficticia con el payload y un filtro (`html`, `stripScript`, `blockEvents`, `noParens`…). La app la manda por `postMessage` a `sandbox.html`, que la escribe con `document.write` dentro de un iframe `sandbox="allow-scripts"` sin `allow-same-origin`: el código inyectado tiene un origen opaco y no ve ni la app ni su almacenamiento.
- **Detección.** Un gancho envuelve `alert`, `print`, `confirm` y `prompt` y añade `solved()`. Un «bot» pasa el ratón, enfoca y pulsa cada elemento para disparar eventos como `onmouseover` u `onfocus`. La flag se deriva del reto y la variante.
- **Asistente.** `src/inspector.js` no usa el DOM: corta la página por donde entra tu texto con una marca que ningún filtro altera, y sigue el estado del analizador posición a posición. Por eso se prueba también en Node.
- **Diseño**: barra lateral, sombras suaves sin bordes, contraste de 7:1 o más, tema claro y oscuro, 7 colores de acento (azul eléctrico por defecto), español e inglés, iconos Lucide y componentes de Pin UI (interruptor de tema, buscador, pestañas líquidas, tarjeta de tareas, calendario). Los avisos se apilan (como mucho 3), se pausan al pasar el ratón y se descartan deslizando. Respeta `prefers-reduced-motion`. Las decisiones, con las heurísticas de Nielsen que resuelve cada una, están en [docs/DISENO.md](docs/DISENO.md).
- **Estado**: flags, XP, ejercicios resueltos, pistas abiertas, perfil, notas, plan del calendario, pasos de auditoría y borradores de payload en `localStorage`. Al cargar o importar, todo se valida contra los retos que existen (ids, índices de paso, tipos), con exportar, importar y borrado confirmado.

## <img src="docs/assets/icons/sparkles.svg" width="20" height="20" valign="middle"/> Novedades

**1.4.0**

- **Entreno** con 70 ejercicios en 9 niveles y progreso propio.
- **Asistente en vivo** en los retos de ataque y en el entreno, que se puede apagar.
- Camaleón como logo y favicon, botón **Lanzar** destacado, campo del payload visible en oscuro y sin destello al abrir en tema claro.
- Corregido: el aviso de «Respuesta HTML» salía también en la pestaña «Página».

El historial completo está en [CHANGELOG.md](CHANGELOG.md).

## <img src="docs/assets/icons/flask-conical.svg" width="20" height="20" valign="middle"/> Calidad

- **node:test**: cada reto tiene código, tres pistas, defensa, prueba WSTG válida y solución de referencia de usuario y de root; todos los textos están en los dos idiomas; ninguna línea toca `document.cookie`, `fetch`, `XMLHttpRequest`, `sendBeacon`, `WebSocket` ni teclado; la caja usa `allow-scripts` sin `allow-same-origin` y su CSP corta la red.
- **Playwright**: las 76 flags se capturan con su solución de referencia y ninguna con una entrada inofensiva; todas las vistas en español e inglés, buscador y ayuda sin errores; exportar, borrar escribiendo `BORRAR` e importar; ninguna petición sale del origen.
- **Entreno** (`tests/entreno.test.mjs`): las 70 soluciones pasan en Chromium, las 70 entradas inocentes no, y el asistente dice lo mismo que la caja en las dos. Además: un ejercicio entero con teclado, el progreso tras recargar, el panel sin saltos de altura al escribir y nada desbordado con payloads de 400 caracteres.
- **Asistente** (`tests/inspector.test.mjs`): contextos, avisos y acuerdo con la chuleta, sin navegador.
- **Interfaz** (`tests/ui.test.mjs`): la chuleta busca, filtra, cuenta y copia el payload exacto, las pestañas líquidas filtran de verdad, Respuesta HTML resalta cada canario, la tarjeta de tareas guarda pasos y planifica, el calendario acepta auditorías, las notas sobreviven a recargar, los avisos se apilan y se descartan deslizando, y nada desborda ni se recorta de 320 a 1440 px.
- **Enlaces**: 62 enlaces. Las pruebas WSTG apuntan a la **v4.2 fijada** (`wstg.owasp.org/v4.2/…`): las URL `…/latest/…` de owasp.org redirigen hoy a la portada y la «latest» se ha renumerado, así que un enlace sin versión acaba roto aunque responda 200. CONF-12 (CSP) no está publicada en la v4.2 y se enlaza al commit fijado de GitHub. El comprobador marca como fallo cualquier redirección blanda de una página profunda a la portada.

## <img src="docs/assets/icons/shield-check.svg" width="20" height="20" valign="middle"/> Seguridad y privacidad

- **Todo simulado.** Las páginas vulnerables son ficticias («Tienda Aurora», «Blog de Aurora»…) y no hay datos reales.
- **Caja de arena aislada**: iframe con origen opaco y CSP `default-src 'none'` con `connect-src 'none'`; el código de los retos no puede hacer peticiones, leer el almacenamiento de la app ni salir de la caja.
- **Sin servidor ni cuenta.** No hay analítica, cookies ni peticiones a terceros. La app tiene CSP estricta con hashes y, en Vercel, `frame-ancestors`, `nosniff`, `Referrer-Policy: no-referrer`, `Permissions-Policy` y COOP.
- **Sin exfiltración**: el laboratorio no incluye código que lea, guarde o envíe cookies, credenciales, pulsaciones ni datos de sesión, ni siquiera de mentira.
- **Uso ético**: lanzar payloads contra sistemas sin autorización es delito.

## <img src="docs/assets/icons/triangle-alert.svg" width="20" height="20" valign="middle"/> Limitaciones conocidas

- **El asistente no es un navegador.** No puede confirmar llamadas construidas a trozos (`window['al'+'ert'](1)`, `atob`, `constructor`): en esos casos te pide que la lances. En la chuleta falla en 7 de 423 combinaciones, la mayoría clics sobre elementos que la víctima simulada no pulsa.
- **La víctima es un guion**: pasa el ratón, enfoca y pulsa enlaces y botones. Los eventos que piden escribir o arrastrar no saltan.
- **Un solo motor.** Los payloads están probados en Chromium; Firefox y Safari pueden comportarse distinto.
- **El entreno no puntúa** ni aparece en el mapa de actividad, que cuenta flags.
- **El progreso vive en este navegador**, sin cifrar. Si borras los datos del sitio se pierde: exporta una copia desde Ajustes.
- **Hace falta HTTP**: `dist/index.html` abierto con doble clic no carga la caja de arena.

## <img src="docs/assets/icons/flag.svg" width="20" height="20" valign="middle"/> Recursos

En `#/contextos` hay dos pestañas. La **chuleta del laboratorio** son 411 payloads escritos de nuevo, agrupados por contexto y técnica, y probados en la caja de arena. La **lista del profe** es el [All-In-One.txt](https://github.com/payload-box/xss-payload-list/blob/main/Payloads/All-In-One.txt) de [payload-box/xss-payload-list](https://github.com/payload-box/xss-payload-list) (autor: payload-box), con buscador, contador y botón de copiar en cada línea. El README de ese repositorio muestra una insignia MIT, aunque **no incluye un archivo LICENSE** (la API de GitHub devuelve `license: null`); se incluye con atribución y se muestra solo como texto, sin ejecutarse ni interpretarse como HTML. La chuleta propia **no se copia** de esa lista: está escrita y verificada para este laboratorio.

- [payload-box/xss-payload-list](https://github.com/payload-box/xss-payload-list)
- [OWASP · Cross Site Scripting Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html)
- [OWASP Web Security Testing Guide](https://wstg.owasp.org/)
- [PortSwigger Web Security Academy · Cross-site scripting](https://portswigger.net/web-security/cross-site-scripting)

## <img src="docs/assets/icons/folder-tree.svg" width="20" height="20" valign="middle"/> Estructura

```
xss-lab/
├── 🧩 src/
│   ├── index.html                Plantilla con la CSP
│   ├── sandbox.html              Caja de arena: gancho de detección y CSP sin red
│   ├── data.js                   10 sesiones · 3 auditorías · 38 retos · recursos · WSTG
│   ├── data/payload-box-all-in-one.txt  Lista del curso (con cabecera de atribución)
│   ├── cheat.js · cheat.txt      Chuleta propia (411) y parser de la lista del profe
│   ├── engine.js                 Filtros, construcción de páginas, caja de arena y flags
│   ├── drills.js                 70 ejercicios del entreno y sus filtros
│   ├── inspector.js              Motor del asistente: analizadores de HTML y JS
│   ├── train.js                  Vistas del entreno y panel del asistente
│   ├── early.js                  Tema, acento e idioma antes de pintar
│   ├── app.js                    Vistas, componentes y eventos
│   ├── state.js · core.js        Progreso, XP, rangos y utilidades
│   ├── about.js                  Acerca de y privacidad
│   ├── profile.js                Perfil local: avatar, actividad e insignias
│   ├── style.css                 Tokens, temas, acentos, barra lateral y móvil
│   └── pin.css                   Componentes de Pin UI
├── 📦 vendor/                    Iconos Lucide (ISC) y tipografías Geist (OFL)
├── 🛠️ scripts/                    build.mjs · links.mjs · capturas.mjs
├── 🧪 tests/                      data · state · repo · inspector · entreno, e2e, ui y chuleta (Playwright)
├── 📄 docs/                       DISENO.md, capturas e iconos del README
├── 📝 CHANGELOG.md                Cambios por versión
├── ⚙️ .github/workflows/          ci.yml
└── ▲ vercel.json                 Build y cabeceras de seguridad
```

## <img src="docs/assets/icons/scale.svg" width="20" height="20" valign="middle"/> Licencia

Software propietario · © 2026 Yoandy Ramírez Delgado. Todos los derechos reservados. Consulta las condiciones en [LICENSE](LICENSE).

Componentes de terceros: iconos de [Lucide](https://lucide.dev) (ISC), logotipos de [Simple Icons](https://simpleicons.org) (CC0) en la tabla `xss-lab.yaml`, componentes de [Pin UI](https://www.pinui.xyz/) de Rachit Thakur (MIT) y tipografías [Geist y Geist Mono](https://vercel.com/font) (SIL OFL 1.1). OWASP, PortSwigger, INE y eWPT son marcas de sus titulares; este proyecto no está afiliado a ninguno de ellos.

## <img src="docs/assets/icons/user-round.svg" width="20" height="20" valign="middle"/> Autor

<table>
<tr>
<td align="center" width="100%" valign="top">
<img src="https://avatars.githubusercontent.com/u/238087465?v=4" alt="Yoandy Ramírez Delgado" width="110"/><br/>
<b>Yoandy Ramírez Delgado</b><br/>
<sub><b>Diseño y desarrollo de XSS Lab</b></sub><br/>
<sub>Junior Pentester · eJPTv2 · preparando eWPT · Huelva, España</sub><br/><br/>
<a href="https://www.linkedin.com/in/yoandyrd92/"><img alt="LinkedIn" src="https://img.shields.io/badge/LinkedIn-0A66C2?style=flat&logo=linkedin&logoColor=white"/></a>
<a href="https://github.com/heindall92"><img alt="GitHub" src="https://img.shields.io/badge/GitHub-181717?style=flat&logo=github&logoColor=white"/></a>
<a href="https://yoandyramirez.com"><img alt="Portafolio" src="https://img.shields.io/badge/Portafolio-3D74F5?style=flat&logo=googlechrome&logoColor=white"/></a>
<a href="https://profile.hackthebox.com/profile/019c5812-b4ca-7315-b12f-14db6d2b42fa"><img alt="HackTheBox" src="https://img.shields.io/badge/HackTheBox-9FEF00?style=flat&logo=hackthebox&logoColor=black"/></a>
</td>
</tr>
</table>

Errores, enlaces caídos o propuestas de retos: abre una *issue*.

![footer](https://capsule-render.vercel.app/api?type=waving&color=gradient&customColorList=2,3,9,12&height=120&section=footer&animation=twinkling)
