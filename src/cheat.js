/* XSS Lab · chuleta de payloads (v1.3).
   El texto de cada entrada propia vive en src/cheat.txt (una línea por payload) y la build lo incrusta en CHEAT_TXT.
   Esas entradas son de redacción propia y el banco de pruebas las lanza en la caja de arena: ejecutan (o no, si van
   marcadas con «!»). Solo se usan alert, print, confirm, prompt y solved(): ningún payload propio toca cookies,
   credenciales ni red.
   La lista del curso (payload-box/xss-payload-list, All-In-One.txt) se incrusta en PBOX_TXT y se muestra como texto
   inerte en una pestaña aparte: no se ejecuta ni se interpreta como HTML. */

/* Grupos (técnica) en el orden en que se muestran. */
const CHEAT_GROUPS = [
  { id: "html", icon: "code", n: L("Etiquetas que ejecutan en el cuerpo", "Tags that run in the body"), d: L("Lo primero que se prueba cuando tu entrada cae como HTML entre etiquetas.", "What you try first when your input lands as HTML between tags.") },
  { id: "events", icon: "play", n: L("Eventos que se disparan solos", "Self-firing events"), d: L("Sin que nadie pulse nada: carga, error, foco automático, animaciones.", "With nobody pressing anything: load, error, autofocus, animations.") },
  { id: "inter", icon: "hand", n: L("Eventos con interacción", "Events that wait for interaction"), d: L("Ratón, teclado, formularios y arrastre: útiles cuando el filtro conoce los eventos automáticos.", "Mouse, keyboard, forms and drag: useful when the filter knows the automatic events.") },
  { id: "rcdata", icon: "braces", n: L("Salir de textarea, title, style y comentarios", "Escaping textarea, title, style and comments"), d: L("Elementos cuyo contenido es texto: cierra la etiqueta y vuelves al HTML.", "Elements whose content is text: close the tag and you are back in HTML.") },
  { id: "attr", icon: "puzzle", n: L("Atributos entre comillas", "Quoted attributes"), d: L("Cierra las comillas, añade un evento o cierra la etiqueta entera.", "Close the quotes, add an event or close the whole tag.") },
  { id: "unq", icon: "puzzle", n: L("Atributos sin comillas", "Unquoted attributes"), d: L("El valor acaba en un espacio o en >: más fácil de romper.", "The value ends at a space or >: easier to break.") },
  { id: "url", icon: "link", n: L("URLs: href, src y esquemas", "URLs: href, src and schemes"), d: L("javascript:, data: y todas las formas de escribir el esquema que un filtro no espera.", "javascript:, data: and every way of writing the scheme a filter does not expect.") },
  { id: "js", icon: "terminal", n: L("Cadenas y código JavaScript", "JavaScript strings and code"), d: L("Tu entrada está dentro de un script o de un manejador: salir de la cadena o cerrar el bloque.", "Your input sits inside a script or a handler: leave the string or close the block.") },
  { id: "tpl", icon: "terminal", n: L("Plantillas con backticks", "Backtick templates"), d: L("${…} evalúa expresiones sin cerrar nada.", "${…} evaluates expressions without closing anything.") },
  { id: "svg", icon: "shapes", n: L("SVG y MathML", "SVG and MathML"), d: L("Espacios de nombres distintos, reglas de análisis distintas y eventos menos vigilados.", "Different namespaces, different parsing rules and less watched events.") },
  { id: "poly", icon: "layers", n: L("Políglotas", "Polyglots"), d: L("Una sola entrada que funciona en varios contextos a la vez.", "One input that works in several contexts at once.") },
  { id: "case", icon: "languages", n: L("Mayúsculas, separadores y comentarios", "Case, separators and comments"), d: L("La gramática de HTML es más tolerante que cualquier expresión regular.", "HTML grammar is more tolerant than any regular expression.") },
  { id: "filter", icon: "sliders-horizontal", n: L("Contra filtros de etiquetas, eventos y espacios", "Against tag, event and space filters"), d: L("Cada entrada indica qué filtro esquiva.", "Each entry says which filter it dodges.") },
  { id: "alt", icon: "shuffle", n: L("Sin paréntesis, sin palabras, sin comillas", "No parentheses, no words, no quotes"), d: L("Otras formas de llamar a una función cuando faltan caracteres o nombres.", "Other ways to call a function when characters or names are missing.") },
  { id: "enc", icon: "key-round", n: L("Codificaciones y entidades", "Encodings and entities"), d: L("Entidades HTML, escapes de JavaScript y decodificaciones dobles.", "HTML entities, JavaScript escapes and double decoding.") },
  { id: "dom", icon: "waypoints", n: L("Sumideros del DOM", "DOM sinks"), d: L("Qué ejecuta cada API y cuál no: innerHTML, outerHTML, document.write, eval…", "What each API runs and what it does not: innerHTML, outerHTML, document.write, eval…") },
  { id: "csp", icon: "shield", n: L("CSP: políticas débiles y sus ataques", "CSP: weak policies and their attacks"), d: L("Cómo reconocer una política que no protege y qué payload aprovecha cada fallo.", "How to spot a policy that protects nothing and which payload exploits each flaw.") },
  { id: "fw", icon: "workflow", n: L("Frameworks y plantillas del cliente", "Frameworks and client templates"), d: L("Informativo: necesita el framework en la página, que este laboratorio no carga.", "Informational: needs the framework on the page, which this lab does not load.") },
];

/* Familias para el filtro por contexto. */
const CHEAT_FAMS = [
  ["html", L("Cuerpo HTML", "HTML body")], ["raw", L("Texto en bruto y comentarios", "Raw text and comments")], ["attr", L("Atributo", "Attribute")],
  ["url", L("URL", "URL")], ["js", L("JavaScript", "JavaScript")], ["dom", L("Sumidero del DOM", "DOM sink")],
  ["filter", L("Contra un filtro", "Against a filter")], ["csp", L("CSP", "CSP")], ["info", L("Informativo", "Informational")],
];

/* Contextos de prueba: cada uno sabe incrustar el payload en una página del laboratorio. El texto del reto no cambia: es el mismo
   que ve el banco de pruebas. F, escA y jsStr vienen de engine.js. */
const CHEAT_CTX = {
  html: ["html", L("Cuerpo HTML", "HTML body"), p => `<div>${p}</div>`],
  textarea: ["raw", L("Dentro de <textarea>", "Inside <textarea>"), p => `<textarea>${p}</textarea>`],
  title: ["raw", L("Dentro de <title>", "Inside <title>"), p => `<title>${p}</title>`],
  style: ["raw", L("Dentro de <style>", "Inside <style>"), p => `<style>${p}</style>`],
  xmp: ["raw", L("Dentro de <xmp>", "Inside <xmp>"), p => `<xmp>${p}</xmp>`],
  noscript: ["raw", L("Dentro de <noscript>", "Inside <noscript>"), p => `<noscript>${p}</noscript>`],
  iframe: ["raw", L("Dentro de <iframe>", "Inside <iframe>"), p => `<iframe>${p}</iframe>`],
  template: ["raw", L("Dentro de <template>", "Inside <template>"), p => `<template>${p}</template>`],
  cmt: ["raw", L("Dentro de un comentario <!-- -->", "Inside an <!-- --> comment"), p => `<!--${p}-->`],
  dq: ["attr", L('Atributo entre comillas "…"', 'Double-quoted attribute "…"'), p => `<input value="${p}">`],
  sq: ["attr", L("Atributo entre comillas '…'", "Single-quoted attribute '…'"), p => `<input value='${p}'>`],
  unq: ["attr", L("Atributo sin comillas", "Unquoted attribute"), p => `<input value=${p}>`],
  dqangles: ["attr", L('Atributo "…" con solo < > codificados', 'Attribute "…" with only < > encoded'), p => `<input value="${F.angles(p)}">`],
  sqnodq: ["attr", L("Atributo '…' con solo \" codificada", "Attribute '…' with only \" encoded"), p => `<input value='${F.noDq(p)}'>`],
  unqangles: ["attr", L("Atributo sin comillas con < > codificados", "Unquoted attribute with < > encoded"), p => `<input value=${F.angles(p)}>`],
  url: ["url", L("Enlace <a href>", "Link <a href>"), p => `<a href="${p}">enlace</a>`],
  scriptsrc: ["url", L("<script src>", "<script src>"), p => `<script src="${p}"></script>`],
  nojsci: ["filter", L("Filtro «javascript:» sin decodificar", "Raw «javascript:» filter"), p => `<a href="${p.replace(/javascript:/gi, "#")}">enlace</a>`],
  nojsonce: ["filter", L("Filtro que borra «javascript:» una vez", "Filter removing «javascript:» once"), p => `<a href="${F.noJsOnce(p)}">enlace</a>`],
  jssq: ["js", L("Cadena JS '…'", "JS string '…'"), p => `<script>var a='${p}';</script>`],
  jsdq: ["js", L('Cadena JS "…"', 'JS string "…"'), p => `<script>var a="${p}";</script>`],
  jssqesc: ["js", L("Cadena JS '…' con solo comillas escapadas", "JS string '…' with only quotes escaped"), p => `<script>var a='${p.replace(/'/g, "\\'")}';</script>`],
  jsdqesc: ["js", L('Cadena JS "…" con solo comillas escapadas', 'JS string "…" with only quotes escaped'), p => `<script>var a="${p.replace(/"/g, '\\"')}";</script>`],
  jsnum: ["js", L("Valor JS sin comillas", "Unquoted JS value"), p => `<script>var n=${p};</script>`],
  jsarg: ["js", L("Argumento f('…')", "Argument f('…')"), p => `<script>function f(){}f('${p}');</script>`],
  hnd: ["js", L("Manejador onclick con HTML codificado", "onclick handler with HTML encoding"), p => `<button onclick="f('${escA(p)}')">pulsa</button><script>function f(){}</script>`],
  jscmt: ["js", L("Comentario // de JS", "JS // comment"), p => `<script>// ${p}\n</script>`],
  jsblock: ["js", L("Comentario /* */ de JS", "JS /* */ comment"), p => `<script>/*${p}*/</script>`],
  tpl: ["js", L("Plantilla JS `…`", "JS template `…`"), p => `<script>var a=\`${p}\`;</script>`],
  eval: ["dom", L("eval('…' + dato)", "eval('…' + data)"), p => `<script>eval('var x="'+${jsStr(p)}+'"')</script>`],
  st: ["dom", L("setTimeout con cadena", "setTimeout with a string"), p => `<script>function f(){}setTimeout("f('"+${jsStr(p)}+"')",0)</script>`],
  fn: ["dom", L("new Function('…' + dato)", "new Function('…' + data)"), p => `<script>new Function('return "'+${jsStr(p)}+'"')()</script>`],
  inner: ["dom", L("innerHTML", "innerHTML"), p => `<div id=e></div><script>e.innerHTML=${jsStr(p)}</script>`],
  text: ["dom", L("textContent", "textContent"), p => `<div id=e></div><script>e.textContent=${jsStr(p)}</script>`],
  outer: ["dom", L("outerHTML", "outerHTML"), p => `<p id=e></p><script>e.outerHTML=${jsStr(p)}</script>`],
  adjacent: ["dom", L("insertAdjacentHTML", "insertAdjacentHTML"), p => `<div id=e></div><script>e.insertAdjacentHTML('beforeend',${jsStr(p)})</script>`],
  write: ["dom", L("document.write", "document.write"), p => `<script>document.write(${jsStr(p)})</script>`],
  nostripcs: ["filter", L("Filtro que borra <script> (distingue mayúsculas)", "Filter removing <script> (case-sensitive)"), p => `<div>${F.stripScript(p)}</div>`],
  nostrip: ["filter", L("Filtro que borra <script> una vez", "Filter removing <script> once"), p => `<div>${F.stripScriptCI(p)}</div>`],
  blocktags: ["filter", L("Lista negra de etiquetas (script, img, svg, iframe)", "Tag blocklist (script, img, svg, iframe)"), p => `<div>${F.blockTags(p)}</div>`],
  noevents: ["filter", L("Lista negra de eventos conocidos", "Blocklist of well-known events"), p => `<div>${F.blockEvents(p)}</div>`],
  noonspace: ["filter", L("Filtro de « on…=» tras un espacio", "Filter for « on…=» after a space"), p => `<div>${F.noOnSpace(p)}</div>`],
  nospace: ["filter", L("Filtro que borra los espacios", "Filter stripping spaces"), p => `<div>${F.noSpaces(p)}</div>`],
  nospaceon: ["filter", L("Sin espacios y sin «/on…=»", "No spaces and no «/on…=»"), p => `<div>${F.noSpaces(p).replace(/[\s/]on\w+\s*=/gi, "x=")}</div>`],
  noparen: ["filter", L("Filtro que borra ( y )", "Filter stripping ( and )"), p => `<div>${F.noParens(p)}</div>`],
  noparentick: ["filter", L("Filtro que borra ( ) y backticks", "Filter stripping ( ) and backticks"), p => `<div>${F.noParensTicks(p)}</div>`],
  noword: ["filter", L("Filtro de alert, prompt y confirm", "alert, prompt and confirm filter"), p => `<div>${F.noAlertWord(p)}</div>`],
  noword2: ["filter", L("Filtro de nombres de funciones y de window", "Function and window names filter"), p => `<div>${p.replace(/alert|prompt|confirm|print|solved|eval|window|self|top|globalThis|Function/gi, "[bloqueado]")}</div>`],
  noquote: ["filter", L("Filtro que borra comillas y backticks", "Filter stripping quotes and backticks"), p => `<div>${p.replace(/['"`]/g, "")}</div>`],
  dec: ["filter", L("Decodifica después de filtrar", "Decodes after filtering"), p => `<div>${decodeURIComponent(F.angles(p))}</div>`],
  dec2: ["filter", L("Decodifica dos veces después de filtrar", "Decodes twice after filtering"), p => `<div>${decodeURIComponent(decodeURIComponent(F.angles(p)))}</div>`],
  cspinline: ["csp", L("CSP con 'unsafe-inline'", "CSP with 'unsafe-inline'"), p => `<div>${p}</div>`, "script-src 'unsafe-inline'"],
  cspdata: ["csp", L("CSP con nonce y data:", "CSP with nonce and data:"), p => `<div>${p}</div>`, "script-src 'nonce-q7w8e9r0' data:"],
  cspnonce: ["csp", L("CSP con nonce fijo", "CSP with a fixed nonce"), p => `<div>${p}</div><script nonce="aurora2024">var ok=1;<\/script>`, "script-src 'nonce-aurora2024'"],
  cspgadget: ["csp", L("CSP con strict-dynamic y un cargador", "CSP with strict-dynamic and a loader"), p => `<div>${p}</div><div id="widget" data-src="/static/widget.js"></div><script nonce="q7w8e9r0">var w=document.getElementById('widget');var s=document.createElement('script');s.src=w.dataset.src;document.body.appendChild(s);<\/script>`, "script-src 'nonce-q7w8e9r0' 'strict-dynamic'"],
  info: ["info", L("Informativo", "Informational"), null],
};

/* «grupo|ctx1,ctx2[!] ::: payload ::: ES ::: EN» → objetos. */
function parseCheat(txt) {
  const out = [], per = {};
  for (const raw of String(txt || "").split("\n")) {
    const line = raw.trim();
    if (!line || line[0] === "#") continue;
    const [head, p, es, en] = line.split(" ::: ");
    const [g, cx] = head.split("|");
    const neg = cx.endsWith("!");
    per[g] = (per[g] || 0) + 1;
    out.push({ id: `${g}-${String(per[g]).padStart(3, "0")}`, g, c: cx.replace("!", "").split(","), ok: !neg, p, n: L(es, en) });
  }
  return out;
}
const CHEAT = typeof CHEAT_TXT === "string" ? parseCheat(CHEAT_TXT) : [];

/* La página de laboratorio que prueba una entrada en uno de sus contextos. */
function cheatPage(e, cx) {
  const def = CHEAT_CTX[cx || e.c[0]];
  if (!def || !def[2]) return null;
  return page({ site: "Banco de pruebas", path: "/chuleta/" + e.id, csp: def[3] || "", victim: { hover: 1, focus: 1, click: 1, synth: 1 }, body: def[2](e.p) });
}
/* Lista del curso (payload-box): solo texto. No se lanza en la caja de arena. */
function parsePbox(txt) {
  return String(txt ?? "").split(/\r?\n/).filter(l => l.trim() !== "" && !l.startsWith("# xss-lab-")).map((p, i) => ({ id: "pb-" + (i + 1), p }));
}
const PBOX = parsePbox(typeof PBOX_TXT === "string" ? PBOX_TXT : "");
