/* XSS Lab · inspector: el motor del asistente en vivo («qué falta, qué sobra»).
   Lee la página que devolvería el reto con un analizador de HTML y otro de JavaScript propios, sin ejecutar nada, y
   dice en qué contexto cae tu entrada, qué le ha hecho el filtro, si has salido de ese contexto, si has puesto algo
   que ejecute y si la prueba (alert, print, confirm, prompt o solved) está bien escrita.
   Es una ayuda, no el juez: la flag solo la da la caja de arena. No usa el DOM, así que se prueba también en Node.
   Depende de L (data.js) y de F y page (engine.js y data.js). */
"use strict";

/* ---------- entidades: las que un navegador decodifica en atributos y que usan los retos ---------- */
const ENT = { lt: "<", gt: ">", quot: '"', apos: "'", amp: "&", Tab: "\t", NewLine: "\n", colon: ":", lpar: "(", rpar: ")", nbsp: "\u00a0", sol: "/", bsol: "\\", grave: "`", equals: "=", period: ".", comma: ",", semi: ";", num: "#", lbrack: "[", rbrack: "]", lsqb: "[", rsqb: "]" };
const cp = n => { try { return String.fromCodePoint(n); } catch { return "\ufffd"; } };
const decEnt = s => String(s).replace(/&(?:#x([0-9a-f]+);?|#(\d+);?|([a-z]+);|(lt|gt|quot|amp)(?![a-z0-9=]))/gi, (m, x, d, n, o) => x ? cp(parseInt(x, 16)) : d ? cp(+d) : ENT[n || o] ?? ENT[(n || o).toLowerCase()] ?? m);

/* ---------- analizador de HTML: el estado en cada posición y las etiquetas encontradas ---------- */
const RAW_TAGS = new Set(["script", "style", "textarea", "title", "xmp", "iframe", "noembed", "noframes", "noscript"]);
function scanHtml(h) {
  const n = h.length, st = new Array(n + 1), els = [], TEXT = { k: "text" };
  const fill = (a, b, s) => { for (let j = a; j < b; j++) st[j] = s; };
  let i = 0, raw = null, last = TEXT;
  while (i < n) {
    if (raw) {
      const re = new RegExp(`</${raw.tag}(?=[\\s/>])`, "ig"); re.lastIndex = i;
      const m = re.exec(h), e = m ? m.index : n;
      raw.end = e; raw.closed = !!m; fill(i, e + (m ? 1 : 0), raw);
      if (raw.el) { raw.el.raw = [raw.start, e]; raw.el.rawClosed = !!m; }
      last = m ? TEXT : raw; raw = null; i = e;
      if (!m) break;
    }
    const lt = h.indexOf("<", i);
    if (lt < 0) { fill(i, n, TEXT); last = TEXT; i = n; break; }
    fill(i, lt, TEXT); st[lt] ??= TEXT;
    const c = h[lt + 1] || "", d = h[lt + 2] || "";
    if (h.startsWith("<!--", lt)) {
      const s = { k: "comment", start: lt + 4 }, rest = h.slice(lt + 4), quick = /^-?>/.exec(rest), m = quick || /--!?>/.exec(rest);
      const e = m ? lt + 4 + m.index + m[0].length : n;
      fill(lt + 1, e, s); last = m ? TEXT : s; i = e;
    } else if (/[!?]/.test(c) || (c === "/" && d && !/[a-z>]/i.test(d))) {
      const gt = h.indexOf(">", lt), e = gt < 0 ? n : gt + 1, s = { k: "comment", start: lt + 2 }; fill(lt + 1, e, s); last = gt < 0 ? s : TEXT; i = e;
    } else if (/[a-z]/i.test(c) || (c === "/" && /[a-z]/i.test(d))) {
      const el = { closing: c === "/", start: lt, end: -1, attrs: [], done: false, raw: null };
      let j = lt + 1 + (el.closing ? 1 : 0), a = j;
      while (j < n && !/[\s/>]/.test(h[j])) j++;
      el.tag = h.slice(a, j).toLowerCase(); els.push(el);
      const inTag = part => ({ k: "tag", tag: el.tag, el, part });
      fill(lt + 1, j, inTag("name")); last = inTag("name");
      while (j < n) {
        const w = j; while (j < n && /[\s/]/.test(h[j])) j++;
        last = inTag("gap"); fill(w, j + 1, last);
        if (j >= n) break;
        if (h[j] === ">") { j++; el.done = true; last = TEXT; break; }
        a = j; if (h[j] === "=") j++;
        while (j < n && !/[\s/>=]/.test(h[j])) j++;
        const at = { n: h.slice(a, j).toLowerCase(), at: a, q: null, v: "", vs: -1, ve: -1, dup: false, closed: true };
        at.dup = el.attrs.some(x => x.n === at.n); el.attrs.push(at);
        last = inTag("attr"); fill(a, j + 1, last);
        let p = j; while (p < n && /\s/.test(h[p])) p++;
        if (h[p] !== "=") continue;
        fill(j, p + 1, last); p++;
        while (p < n && /\s/.test(h[p])) st[p++] = last;
        const q = h[p] === '"' || h[p] === "'" ? h[p] : "";
        at.q = q; at.vs = q ? p + 1 : p;
        const s = { k: "attr", tag: el.tag, attr: at.n, q, el, at };
        if (q) { st[p] = last; const z = h.indexOf(q, p + 1); at.closed = z >= 0; at.ve = z < 0 ? n : z; fill(p + 1, at.ve + 1, s); j = z < 0 ? n : z + 1; if (z < 0) last = s; }
        else { while (p < n && !/[\s>]/.test(h[p])) p++; at.ve = p; fill(at.vs, p + 1, s); j = p; if (p >= n) last = s; }
        at.v = h.slice(at.vs, at.ve);
      }
      el.end = j; i = j;
      if (el.done && !el.closing && RAW_TAGS.has(el.tag)) { raw = { k: "raw", tag: el.tag, start: j, end: n, el }; if (j >= n) { last = raw; } }
    } else { i = lt + 1; st[lt] = TEXT; last = TEXT; }
  }
  st[n] = last;
  return { st, els, end: last };
}

/* ---------- analizador de JavaScript: dónde hay código, dónde cadena, y si los signos cuadran ---------- */
function scanJs(src) {
  const st = [], tpl = [], open = []; let s = "code", err = null, prev = "", i = 0;
  const fail = e => { err = err || e; };
  for (; i < src.length; i++) {
    const c = src[i], d = src[i + 1]; st[i] = s;
    if (s === "code") {
      if (c === "'") s = "sq"; else if (c === '"') s = "dq"; else if (c === "`") s = "tpl";
      else if (c === "/" && d === "/") { s = "line"; } else if (src.startsWith("<!--", i)) { s = "line"; } else if (c === "/" && d === "*") { s = "block"; st[++i] = s; continue; }
      else if (c === "/" && /[(,=:[!&|?{};+\-*%~^<>]|^$/.test(prev) && !/^[>\s]/.test(d || " ")) s = "re";
      else if ("([{".includes(c)) open.push(c);
      else if (")]}".includes(c)) {
        if (c === "}" && tpl.length && open[open.length - 1] === "${") { open.pop(); tpl.pop(); s = "tpl"; }
        else if (open.pop() !== { ")": "(", "]": "[", "}": "{" }[c]) fail(c === ")" ? "paren+" : "close");
      }
      if (!/\s/.test(c)) prev = c;
    } else if (s === "sq" || s === "dq" || s === "re") {
      if (c === "\\") { st[++i] = s; continue; }
      if (c === "\n") { fail(s === "re" ? "re" : "str"); s = "code"; }
      else if (c === { sq: "'", dq: '"', re: "/" }[s]) { s = "code"; prev = "x"; }
    } else if (s === "tpl") {
      if (c === "\\") { st[++i] = s; continue; }
      if (c === "`") { s = "code"; prev = "x"; } else if (c === "$" && d === "{") { st[++i] = s; open.push("${"); tpl.push(1); s = "code"; prev = ""; }
    } else if (s === "line") { if (c === "\n") s = "code"; }
    else if (s === "block" && c === "*" && d === "/") { st[++i] = s; s = "code"; }
  }
  st[src.length] = s;
  if (["sq", "dq", "tpl"].includes(s)) fail("str"); else if (s === "block") fail("block");
  if (open.length) fail(open[open.length - 1] === "(" ? "paren-" : "open");
  return { st, end: s, err };
}

/* ---------- qué cuenta como prueba y qué evento se dispara solo ---------- */
const PROOFS = "alert|print|confirm|prompt|solved";
const unesc = s => s.replace(/\\u\{([0-9a-f]+)\}|\\u([0-9a-f]{4})/gi, (m, a, b) => cp(parseInt(a || b, 16)));
const CALLS = new RegExp(`(?:^|[^\\w$])(?:${PROOFS})\\s*(?:\\?\\.)?\\s*(?:\\(|\`)|(?:${PROOFS})["'\`]?\\]?\\s*(?:\\.\\s*(?:call|apply|bind)\\s*)?(?:\\(|\`)|=\\s*(?:${PROOFS})\\b|\\((?:[^()]*,)?\\s*(?:${PROOFS})\\)\\s*(?:\\(|\`)|[(,]\\s*(?:${PROOFS})\\s*[,)]`);
const NAMES = new RegExp(`\\b(?:${PROOFS})\\b`);
/* «built»: la llamada se construye a trozos (concatenada, codificada, con constructor…). Desde aquí no se puede confirmar. */
const BUILT = /\[\s*(?:alert|print|confirm|prompt|solved)\s*\]|\+\s*['"`]|\[\s*['"`]|constructor|fromCharCode|atob|unescape|decodeURI|\\x[0-9a-f]{2}|\beval\b|Function|setTimeout|import\s*\(|\.source|toString|\$\{/i;
function proofOf(code) {
  const c = unesc(code).replace(/\/\*.*?\*\//gs, "");
  if (CALLS.test(c)) return "yes";
  if (BUILT.test(c)) return "maybe";
  return NAMES.test(c) ? "nocall" : "no";
}
const EV_AUTO = /^on(load|error|focus|focusin|mouseover|mouseenter|pointerover|pointerenter|toggle|begin|end|repeat|animation\w*|transition\w*|webkit\w*|start|finish|bounce|scroll\w*|resize|pageshow|hashchange|message|loadstart|loadeddata|canplay\w*|play\w*|timeupdate|durationchange|loadedmetadata|cuechange|beforetoggle|contentvisibility\w*|slotchange|securitypolicyviolation|unhandledrejection|afterprint|beforeprint)$/;
const FOCUSABLE = new Set(["input", "textarea", "select", "button", "summary", "iframe", "area", "audio", "video"]);
const SRC_TAGS = new Set(["img", "script", "video", "audio", "input", "image", "source", "object", "embed", "link", "track", "iframe"]);
const URL_ATTRS = new Set(["href", "src", "action", "formaction", "xlink:href", "data", "srcdoc", "from", "to", "values", "background", "poster"]);
const cleanUrl = v => decEnt(v).replace(/^[\u0000-\u0020]+/, "").replace(/[\t\n\r]/g, "");

/* ---------- contexto de partida ---------- */
const JS_CTX = { sq: "js-sq", dq: "js-dq", tpl: "js-tpl", line: "js-line", block: "js-block", code: "js-code", re: "js-code" };
const CTX_TXT = {
  html: L("Cuerpo HTML", "HTML body"), rcdata: L("Texto de <{t}>", "Text of <{t}>"), comment: L("Comentario HTML", "HTML comment"),
  "attr-dq": L("Atributo {a}=\"…\"", "Attribute {a}=\"…\""), "attr-sq": L("Atributo {a}='…'", "Attribute {a}='…'"), "attr-un": L("Atributo {a} sin comillas", "Unquoted attribute {a}"),
  url: L("URL en {a}=\"…\"", "URL in {a}=\"…\""), tag: L("Dentro de la etiqueta <{t}>", "Inside the <{t}> tag"),
  "js-sq": L("Cadena JS '…'", "JS string '…'"), "js-dq": L("Cadena JS \"…\"", "JS string \"…\""), "js-tpl": L("Plantilla JS `…`", "JS template `…`"),
  "js-line": L("Comentario // de JS", "JS // comment"), "js-block": L("Comentario /* */ de JS", "JS /* */ comment"), "js-code": L("Código JavaScript", "JavaScript code"),
};
function ctxOf(S, h, at) {
  const s = S.st[at];
  if (s.k === "raw" && s.tag === "script") return { id: JS_CTX[scanJs(h.slice(s.start, at)).end], where: "script", s };
  if (s.k === "raw") return { id: "rcdata", t: s.tag, s };
  if (s.k === "comment") return { id: "comment", s };
  if (s.k === "tag") return { id: "tag", t: s.tag, s };
  if (s.k === "attr") {
    if (/^on./.test(s.attr)) return { id: JS_CTX[scanJs(decEnt(h.slice(s.at.vs, at))).end], where: "handler", a: s.attr, s };
    if (URL_ATTRS.has(s.attr) && s.at.vs === at) return { id: "url", a: s.attr, q: s.q, s };
    return { id: s.q === '"' ? "attr-dq" : s.q === "'" ? "attr-sq" : "attr-un", a: s.attr, q: s.q, s };
  }
  return { id: "html", s };
}
const ctxLabel = c => { const f = s => s.replace("{a}", c.a || "").replace("{t}", c.t || ""); const x = CTX_TXT[c.id]; return L(f(x.es) + (c.where === "handler" ? ` en ${c.a}` : ""), f(x.en) + (c.where === "handler" ? ` in ${c.a}` : "")); };

/* ---------- análisis: pre + tu entrada ya filtrada + post ---------- */
/* o: { pre, mid, post, P, inner (llega por innerHTML), csp } */
function inspect(o) {
  const { pre, mid, post, P } = o, h = pre + mid + post, a = pre.length, b = a + mid.length;
  const S = scanHtml(h), ctx = ctxOf(S, h, a), vec = [], notes = [];
  const mine = p => p >= a && p < b;
  /* 1 · etiquetas nuevas, eventos y URLs que has metido tú */
  for (const el of S.els) {
    const isNew = mine(el.start);
    if (el.closing) continue;
    if (el.tag === "script" && isNew) {
      const src = el.attrs.find(x => x.n === "src" || x.n === "href" || x.n === "xlink:href");
      if (!el.done) notes.push({ k: "miss", c: "open-tag", d: "<script>" });
      else if (src) { const u = cleanUrl(src.v), m = /^data:[^,]*,(.*)$/is.exec(u); vec.push({ t: "script-src", el, code: m ? (/;base64/i.test(u) ? "atob" : safeDec(m[1])) : null, url: u }); }
      else { const code = el.raw ? h.slice(...el.raw) : ""; vec.push({ t: "script", el, code, unclosed: !el.rawClosed, spill: el.raw && el.raw[1] > b }); }
    }
    for (const at of el.attrs) {
      const own = mine(at.at) || (at.vs >= 0 && at.vs < b && at.ve > a);
      if (!own || at.vs < 0) { if (own && /^on./.test(at.n) && at.vs < 0 && mine(at.at)) notes.push({ k: "miss", c: "ev-empty", d: at.n }); continue; }
      if (/^on./.test(at.n) && mine(at.at)) vec.push({ t: "event", el, at, code: decEnt(at.v), ev: at.n, isNew, spill: at.ve > b, open: !at.closed });
      else if (URL_ATTRS.has(at.n) && (el.tag !== "script")) {
        const u = cleanUrl(at.v);
        if (/^javascript:/i.test(u)) vec.push({ t: "url", el, at, code: safeDec(u.slice(11)), spill: !at.q && at.ve > b });
      }
      else if (URL_ATTRS.has(at.n) && !isNew && /^data:[^,]*,/i.test(cleanUrl(at.v))) { const u = cleanUrl(at.v), m = /^data:([^,]*),(.*)$/is.exec(u); vec.push({ t: "script-src", el, at, code: /;base64/i.test(m[1]) ? "atob" : safeDec(m[2]), url: u }); }
      else if (isNew && /^data-/.test(at.n) && /^(data|javascript):/i.test(at.v) && o.csp) vec.push({ t: "gadget", el, at, code: safeDec(at.v.replace(/^[^,:]*[,:]/, "")) });
      if (mine(at.at) && at.dup) notes.push({ k: "extra", c: "dup", d: at.n });
    }
    if (isNew && !el.done && el.tag !== "script") notes.push({ k: "miss", c: "open-tag", d: "<" + el.tag });
  }
  /* 2 · código propio dentro de un script o de un manejador que ya estaba */
  if (ctx.id.startsWith("js-")) {
    let code, x, y;
    if (ctx.where === "handler") { const v0 = ctx.s.at.vs; code = decEnt(h.slice(v0, ctx.s.at.ve)); x = decEnt(h.slice(v0, a)).length; y = x + decEnt(h.slice(a, Math.min(b, ctx.s.at.ve))).length; }
    else { code = h.slice(ctx.s.start, ctx.s.end); x = a - ctx.s.start; y = Math.min(b, ctx.s.end) - ctx.s.start; }
    const J = scanJs(code), own = [];
    for (let i = x; i < y; i++) if (J.st[i] === "code") own.push(code[i]);
    const live = own.join("").replace(/^['"`]/, "");
    if (/[\w$]/.test(live) && ctx.s.end !== b - 0.5) vec.push({ t: "js", code: live, full: code, err: J.err, cut: ctx.where !== "handler" && ctx.s.end < b && vec.length > 0 });
  }
  return { ctx, vec, notes, S, h, a, b, P, mid, o };
}
function safeDec(s) { try { return decodeURIComponent(s); } catch { return s; } }

/* ---------- los cinco pasos del asistente ---------- */
/* st: "ok" · "miss" (falta) · "extra" (sobra) · "info" · "wait" (aún no toca) */
const step = (st, es, en) => ({ st, t: L(es, en) });
const QCH = { "attr-dq": '"', "attr-sq": "'", "js-sq": "'", "js-dq": '"', "js-tpl": "`" };
const ENC = { '"': /&(quot|#0*34|#x0*22);?/i, "'": /&(apos|#0*39|#x0*27);?/i, "<": /&(lt|#0*60|#x0*3c);?/i, ">": /&(gt|#0*62|#x0*3e);?/i };
function cspBlocks(csp, v) {
  if (!csp) return null;
  const d = {}; csp.split(";").forEach(x => { const [n, ...r] = x.trim().split(/\s+/); if (n) d[n.toLowerCase()] ??= r; });
  const s = d["script-src"] || d["default-src"]; if (!s || v.t === "gadget") return null;
  const nonces = s.filter(x => /^'nonce-/.test(x)).map(x => x.slice(7, -1)), inline = s.includes("'unsafe-inline'") && !nonces.length;
  if (v.t === "script" || v.t === "script-src") {
    const n = v.el.attrs.find(x => x.n === "nonce");
    if (n && nonces.includes(n.v)) return false;
    return v.t === "script" ? !inline : !(s.includes("data:") && /^data:/i.test(v.url || "")) || s.includes("'strict-dynamic'");
  }
  return !inline;
}
function eventIssue(v) {
  const tag = v.el.tag, has = n => v.el.attrs.some(x => x.n === n), e = v.ev;
  if (e === "onerror" && SRC_TAGS.has(tag) && !["src", "href", "xlink:href", "data", "srcset"].some(has) && tag !== "source") return L(`onerror necesita un recurso que falle: añade src=x a <${tag}>.`, `onerror needs a resource that fails: add src=x to <${tag}>.`);
  if (e === "onerror" && !SRC_TAGS.has(tag)) return L(`<${tag}> no carga nada, así que onerror no salta. Prueba con otro evento o con <img src=x>.`, `<${tag}> loads nothing, so onerror never fires. Try another event or <img src=x>.`);
  if (e === "onload" && !["svg", "body", "iframe", "script", "link", "style", "img", "frameset", "object", "embed", "input"].includes(tag)) return L(`onload no salta en <${tag}>. Funciona, por ejemplo, en <svg>.`, `onload does not fire on <${tag}>. It works, for example, on <svg>.`);
  if (e === "onload" && ["img", "script", "link", "iframe"].includes(tag) && !["src", "href", "srcset", "srcdoc"].some(has) && tag !== "iframe") return L(`<${tag}> sin src no carga nada: onload no llega a saltar.`, `<${tag}> with no src loads nothing: onload never fires.`);
  if (e === "ontoggle" && tag === "details" && !has("open")) return L("ontoggle salta cuando <details> se abre: añade el atributo open.", "ontoggle fires when <details> opens: add the open attribute.");
  if (/^on(focus|focusin)$/.test(e) && !FOCUSABLE.has(tag) && !has("tabindex") && !has("contenteditable") && !(tag === "a" && has("href"))) return L(`<${tag}> no recibe el foco: añade tabindex=0 o usa un <input>.`, `<${tag}> cannot take focus: add tabindex=0 or use an <input>.`);
  if (/^on(click|mousedown|mouseup)$/.test(e) && (e !== "onclick" || !(tag === "button" || (tag === "a" && has("href"))))) return L(`La víctima solo pulsa enlaces y botones: ${e} en <${tag}> no salta.`, `The victim only clicks links and buttons: ${e} on <${tag}> does not fire.`);
  return null;
}
const ERR_TXT = {
  str: L("Queda una comilla suelta: ciérrala o comenta lo que sobra con //.", "There is a stray quote: close it or comment out the leftovers with //."),
  "paren+": L("Sobra un ).", "There is one ) too many."), "paren-": L("Falta cerrar un paréntesis: ).", "A closing ) is missing."),
  close: L("Sobra un cierre } o ].", "There is a } or ] too many."), open: L("Falta cerrar una llave o un corchete.", "A closing } or ] is missing."), block: L("El comentario /* no se cierra.", "The /* comment is never closed."), re: L("Hay una / suelta que abre una expresión regular.", "A stray / opens a regular expression."),
};
function coach(o) {
  const r = inspect(o), { ctx, vec, notes, mid, P } = r, steps = {}, lab = ctxLabel(ctx), empty = !P;
  steps.ctx = { st: "info", t: lab };
  /* filtro */
  if (empty) steps.filter = step("wait", "Escribe algo y verás qué deja pasar.", "Type something to see what gets through.");
  else if (mid === P) steps.filter = step("ok", "Tu entrada llega tal cual.", "Your input arrives verbatim.");
  else {
    const enc = Object.keys(ENC).filter(c => P.includes(c) && ENC[c].test(mid) && !ENC[c].test(P)), gone = removedBits(P, mid);
    if (!mid.trim()) steps.filter = step("extra", "El filtro lo borra todo: busca otra forma de escribirlo.", "The filter deletes everything: find another way to write it.");
    else if (enc.length) steps.filter = step("info", `Llegan codificados: ${enc.join(" ")}  Con ellos no puedes contar aquí.`, `These arrive encoded: ${enc.join(" ")}  You cannot rely on them here.`);
    else if (gone.length) steps.filter = step("info", `El filtro quita o cambia: ${gone.join(" · ")}`, `The filter removes or changes: ${gone.join(" · ")}`);
    else steps.filter = step("info", "El servidor transforma tu entrada: mira la línea de arriba.", "The server transforms your input: look at the line above.");
  }
  /* salida del contexto */
  const best = pick(vec, r), needOut = !["html", "url", "js-code"].includes(ctx.id), q = QCH[ctx.id];
  if (empty) steps.out = step("wait", needOut ? "Tendrás que salir de ahí." : "Aquí no hay que salir de nada.", needOut ? "You will have to get out of there." : "There is nothing to escape here.");
  else if (!needOut) steps.out = ctx.id === "url" && !best ? step("info", "No hace falta salir: el valor ya es una URL que la víctima pulsará. Manda el esquema.", "No need to get out: the value is already a URL the victim will click. The scheme rules.") : step("ok", "Aquí no hay que salir de nada.", "There is nothing to escape here.");
  else if (vec.length || left(r)) steps.out = step("ok", "Has salido del contexto.", "You left the context.");
  else if (q && ctx.where !== "handler" && P.includes(q) && !mid.includes(q)) steps.out = step("miss", `La comilla ${q} no llega: por ahí no sales.`, `The ${q} quote does not get through: that way is closed.`);
  else if (q && ctx.id.startsWith("js") && mid.includes("\\" + q)) steps.out = step("miss", `La comilla llega escapada (\\${q}) y no cierra la cadena. ¿Hay algo por encima del JavaScript?`, `The quote arrives escaped (\\${q}) and does not end the string. Is there anything above JavaScript?`);
  else if (ctx.id === "js-tpl") steps.out = step("miss", "Dentro de los backticks tu texto es solo texto. Hay una sintaxis que evalúa expresiones sin cerrarlos.", "Inside backticks your text is just text. There is a syntax that evaluates expressions without closing them.");
  else if (q) steps.out = step("miss", `Falta cerrar con ${q}: sigues dentro de ${lab.es}.`, `Missing ${q} to close: you are still inside ${lab.en}.`);
  else if (ctx.id === "attr-un") steps.out = step("miss", "Falta un espacio o un >: es lo que termina un valor sin comillas.", "Missing a space or a >: that is what ends an unquoted value.");
  else if (ctx.id === "rcdata") steps.out = step("miss", `Falta </${ctx.t}>: dentro, las etiquetas son texto.`, `Missing </${ctx.t}>: inside, tags are just text.`);
  else if (ctx.id === "comment") steps.out = step("miss", "Falta cerrar el comentario.", "The comment is still open.");
  else steps.out = step("miss", `Sigues dentro de ${lab.es}.`, `You are still inside ${lab.en}.`);
  /* algo que ejecute */
  let ready = false, maybe = false;
  const open = notes.find(n => n.c === "open-tag"), evEmpty = notes.find(n => n.c === "ev-empty");
  const HOW = { event: v => L(`Evento ${v.ev} en <${v.el.tag}>.`, `${v.ev} event on <${v.el.tag}>.`), script: () => L("Bloque <script>.", "<script> block."), "script-src": () => L("<script> con src.", "<script> with src."), url: () => L("URL javascript:.", "javascript: URL."), gadget: v => L(`Un ${v.at.n} que quizá lea un script de confianza.`, `A ${v.at.n} that a trusted script may read.`), js: () => L("Tu código corre dentro del script.", "Your code runs inside the script.") };
  if (empty) steps.run = step("wait", "Un evento, un <script>, una URL javascript: o código directo.", "An event, a <script>, a javascript: URL or direct code.");
  else if (!best) {
    steps.run = open ? step("miss", `La etiqueta ${open.d} no se cierra: falta >.`, `The ${open.d} tag is never closed: missing >.`)
      : evEmpty ? step("miss", `${evEmpty.d} está vacío: falta = y el código.`, `${evEmpty.d} is empty: add = and the code.`)
      : steps.out.st === "miss" ? step("wait", "Primero sal del contexto.", "Leave the context first.")
      : ctx.id === "url" ? step("miss", "Falta un esquema que ejecute código al pulsar.", "Missing a scheme that runs code when clicked.")
      : ctx.id.startsWith("js") && steps.out.st === "ok" ? step("miss", "Ya estás en código: falta una sentencia tuya.", "You are in code already: add a statement of your own.")
      : step("miss", "Nada de lo que hay ejecuta código: falta un evento, un <script> o una URL javascript:.", "Nothing here runs code: add an event, a <script> or a javascript: URL.");
  } else {
    const issue = best.t === "event" ? eventIssue(best) : null, blocked = cspBlocks(o.csp, best);
    if (best.t === "script" && o.inner) steps.run = step("extra", "innerHTML no ejecuta <script>. Usa una etiqueta con evento.", "innerHTML does not run <script>. Use a tag with an event.");
    else if (best.t === "script" && best.unclosed) steps.run = step("miss", "Falta cerrar tu <script> con </script>.", "Your <script> needs its </script>.");
    else if (best.t === "script-src" && best.code === null) steps.run = step("extra", "La caja no tiene red: ese src no se puede cargar. Prueba con data:.", "The sandbox has no network: that src cannot load. Try data:.");
    else if (blocked) steps.run = step("extra", "La CSP de la página bloquea esa vía. Lee qué permite script-src.", "The page's CSP blocks that route. Read what script-src allows.");
    else if (issue) steps.run = { st: "miss", t: issue };
    else if (best.at && best.at.dup) steps.run = step("extra", `La etiqueta ya tiene ${best.at.n} y el navegador ignora el segundo.`, `The tag already has ${best.at.n} and the browser ignores the second one.`);
    else if (open && best.spill) steps.run = step("miss", `Falta > para cerrar ${open.d}: se está tragando el resto de la página.`, `Missing > to close ${open.d}: it is swallowing the rest of the page.`);
    else { steps.run = { st: "ok", t: HOW[best.t](best) }; if (best.t === "gadget") { maybe = true; steps.run.st = "info"; } else if (best.t === "event" && !EV_AUTO.test(best.ev) && best.ev !== "onclick") { maybe = true; steps.run = step("info", `${best.ev} solo salta si alguien interactúa: aquí la víctima pasa el ratón, enfoca y pulsa enlaces.`, `${best.ev} only fires on interaction: here the victim hovers, focuses and clicks links.`); } }
  }
  /* la prueba */
  if (!best) steps.proof = step("wait", "Al final, una llamada inofensiva: alert(1), print() o solved().", "Finally, a harmless call: alert(1), print() or solved().");
  else {
    const code = best.t === "js" ? best.full : best.code || "", J = scanJs(code), err = best.t === "js" ? best.err : J.err, pr = proofOf(best.code || "");
    if (best.t === "event" && best.open) steps.proof = step("miss", `Falta cerrar la comilla ${best.at.q} que has abierto en ${best.ev}.`, `Close the ${best.at.q} quote you opened in ${best.ev}.`);
    else if (best.spill && (err || !/\/\//.test(best.code)) && best.t !== "script") steps.proof = step("miss", "Tu código se pega a lo que viene detrás: falta un espacio, un > o un // al final.", "Your code runs into what follows: add a space, a > or a // at the end.");
    else if (pr === "no") steps.proof = step("miss", "Falta la prueba: alert(1), print() o solved().", "The proof is missing: alert(1), print() or solved().");
    else if (pr === "nocall") steps.proof = step("miss", "Nombras la función pero no la llamas: faltan los paréntesis (o los backticks).", "You name the function but never call it: add parentheses (or backticks).");
    else if (err) steps.proof = { st: /\+|close/.test(err) ? "extra" : "miss", t: ERR_TXT[err] };
    else if (pr === "maybe") { steps.proof = step("info", "Construyes la llamada a trozos: lánzala para comprobarlo.", "You build the call from pieces: fire it to find out."); maybe = true; }
    else steps.proof = step("ok", "La llamada está bien escrita.", "The call is well formed.");
  }
  const order = ["ctx", "filter", "out", "run", "proof"], bad = order.map(k => steps[k]).find(s => s.st === "miss" || s.st === "extra" || s.st === "wait");
  ready = !empty && !bad && !!best;
  const sum = empty ? L("Empieza a escribir y te digo qué falta y qué sobra.", "Start typing and I will tell you what is missing and what is in the way.") : ready ? (maybe ? L("Tiene buena pinta. Lánzalo para comprobarlo.", "Looks promising. Fire it to find out.") : L("Está completo. Lánzalo.", "It is complete. Fire it.")) : (bad || steps.filter).t;
  return { steps, order, ready, maybe, sum, ctx, view: snippet(r) };
}
/* La mejor vía: la que ya lleva la prueba bien escrita; si no, la primera. */
function pick(vec, r) {
  const score = v => (proofOf(v.code || "") === "yes" ? 4 : proofOf(v.code || "") === "maybe" ? 3 : 0) + (v.t === "event" && eventIssue(v) ? -2 : 0) + (v.t === "js" ? (v.err ? -3 : 0) : scanJs(v.code || "").err ? -1 : 0) + (v.t === "script" && r.o.inner ? -4 : 0) + (v.at && v.at.dup ? -2 : 0) + (r.o.csp && cspBlocks(r.o.csp, v) ? -3 : 0);
  return vec.slice().sort((x, y) => score(y) - score(x))[0] || null;
}
/* ¿Tu entrada termina fuera del contexto en el que empezó? */
function left(r) {
  const { ctx, S, h, a, b } = r, s0 = ctx.s;
  for (let i = a; i <= b; i++) { const s = S.st[i]; if (s !== s0 && !(s.k === "text" && s0.k === "text")) return true; }
  if (ctx.id.startsWith("js-") && ctx.where !== "handler") { const J = scanJs(h.slice(s0.start, s0.end)), k = { "js-sq": "sq", "js-dq": "dq", "js-tpl": "tpl", "js-line": "line", "js-block": "block" }[ctx.id]; for (let i = a - s0.start; i <= Math.min(b, s0.end) - s0.start; i++) if (J.st[i] !== k) return true; }
  if (ctx.where === "handler") { const v = decEnt(h.slice(s0.at.vs, s0.at.ve)), J = scanJs(v), x = decEnt(h.slice(s0.at.vs, a)).length, y = x + decEnt(h.slice(a, b)).length, k = J.st[x]; for (let i = x; i <= y; i++) if (J.st[i] !== k) return true; }
  return false;
}
/* Trozos que el filtro se ha llevado (diferencia por subsecuencia común; solo entradas cortas). */
function removedBits(P, M) {
  const A = P.slice(0, 240), B = M.slice(0, 320), n = A.length, m = B.length, T = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) T[i][j] = A[i] === B[j] ? T[i + 1][j + 1] + 1 : Math.max(T[i + 1][j], T[i][j + 1]);
  const out = []; let i = 0, j = 0, cur = "";
  const flush = () => { if (cur) out.push(/^\s+$/.test(cur) ? "␣" : cur); cur = ""; };
  while (i < n) { if (j < m && A[i] === B[j]) { flush(); i++; j++; } else if (j >= m || T[i + 1][j] >= T[i][j + 1]) cur += A[i++]; else { flush(); j++; } }
  flush();
  return [...new Set(out)].slice(0, 4).map(s => (s.length > 28 ? s.slice(0, 27) + "…" : s));
}
/* La línea de la página con tu entrada en su sitio. */
function snippet(r) {
  const { h, a, b } = r; let x = Math.max(0, a - 64), y = Math.min(h.length, b + 48);
  const nl = h.lastIndexOf("\n", a - 1); if (nl >= x) x = nl + 1;
  const lt = h.lastIndexOf(r.ctx.where === "script" ? "<script" : "<", a - 1); if (lt >= x) x = lt;
  const e = h.indexOf("\n", b); if (e >= 0 && e < y) y = e;
  const g = h.indexOf(">", b); if (g >= 0 && g + 1 < y) y = g + 1;
  return { cutL: x > 0 && h[x] !== "<", pre: h.slice(x, a), mid: h.slice(a, b), post: h.slice(b, y), cutR: y < h.length && h[y - 1] !== ">" };
}

/* ---------- de un reto a pre + entrada + post ---------- */
/* DOM XSS: la entrada no está en el HTML; estas plantillas reproducen lo que el JavaScript del reto escribe en el sumidero. */
const nospec = s => safeDec(s);
const SIMS = {
  "s05-hash": (P, k) => { let n = nospec(P); if (k === "r" && /<script|onerror|onload/i.test(n)) n = "invitado"; return { pre: '<p id="hola">Hola, ', mid: n, post: "</p>", inner: true }; },
  "s05-pixel": (P, k) => ({ pre: '<img alt="" width="1" height="1" src="/pixel.gif?ref=', mid: k === "r" ? P.replace(/</g, "&lt;").replace(/>/g, "&gt;") : P, post: '">' }),
  "s05-eval": (P, k) => ({ pre: '<script>var tema = "', mid: k === "r" ? P.replace(/"/g, '\\"') : P, post: '"; aplicar(tema);</script>' }),
  "s05-volver": (P, k) => ({ pre: '<a id="volver" href="', mid: F.html(k === "r" && P.indexOf("javascript:") === 0 ? "/" : P), post: '">Volver</a>' }),
  "s05-mensaje": (P, k) => {
    if (k !== "r") return { pre: '<div id="banner">', mid: P, post: "</div>", inner: true };
    let m = null; try { m = JSON.parse(P); } catch { return { err: L("JSON.parse falla: el mensaje tiene que ser JSON válido, con comillas dobles en claves y valores.", "JSON.parse fails: the message must be valid JSON, with double quotes around keys and values.") }; }
    if (!m || m.tipo !== "cta") return { err: L("El texto del banner ya va por textContent. Mira qué hace el otro tipo de mensaje.", "The banner text now goes through textContent. Look at what the other message type does.") };
    if (typeof m.url !== "string") return { err: L("Falta el campo url.", "The url field is missing.") };
    if (/javascript:/i.test(m.url)) return { err: L("El filtro ve «javascript:» y no toca el enlace. El navegador y la expresión regular no leen igual.", "The filter sees «javascript:» and leaves the link alone. The browser and the regular expression do not read alike.") };
    return { pre: '<a id="cta" href="', mid: F.html(m.url), post: '">Ver oferta</a>', P: F.html(m.url) };
  },
  "s05-outer": (P, k) => k === "r" ? { pre: "<span class='tag ", mid: nospec(P).replace(/[<>"]/g, ""), post: "'>Etiqueta</span>", inner: true } : { pre: '<span class="tag ', mid: nospec(P), post: '">Etiqueta</span>', inner: true },
  "s05-write": (P, k) => ({ pre: "<p>Resultados para: ", mid: k === "r" ? nospec(P).replace(/<script/gi, "") : nospec(P), post: "</p>" }),
};
/* Solo caracteres de uso privado: así ningún filtro de letras (mayúsculas, palabras vetadas…) toca la marca. */
const CANARY = "\ue000\ue001\ue000";
const steady = s => String(s).replace(/nonce="[a-z0-9]+"/g, 'nonce="NONCE"').replace(/'nonce-[a-z0-9]{8,}'/g, "'nonce-NONCE'");
/* Corta la página del reto por donde entra tu texto. null = el reto no admite asistente (auditorías y defensas). */
function reflect(build, P, k) {
  const A = build(CANARY, k), parts = String(A.body).split(CANARY); if (parts.length < 2) return null;
  const B = build(P, k), fix = /nonce-aurora/.test(A.csp || "") ? String : steady, body = fix(B.body), seg = parts.map(fix);
  const fixed = seg.reduce((n, s) => n + s.length, 0), reps = seg.length - 1, len = (body.length - fixed) / reps;
  if (!Number.isInteger(len) || len < 0 || !body.startsWith(seg[0])) return null;
  const mid = body.substr(seg[0].length, len);
  if (body !== seg.join(mid)) return null;
  return { pre: seg[0], mid, post: body.slice(seg[0].length + len), csp: B.csp ? fix(B.csp) : "" };
}
function coachFor(c, P, k) {
  if (c.kind === "defense" || c.ctx === "audit") return null;
  let o; try { o = SIMS[c.id] ? SIMS[c.id](P, k) : reflect(c.build, P, k); } catch { o = null; }
  if (!o) return null;
  if (o.err) return P ? { err: o.err, sum: o.err, ready: false } : { err: L("Este reto lee un mensaje: escríbelo tal y como lo mandaría la página atacante.", "This challenge reads a message: write it as the attacking page would send it."), sum: L("", ""), ready: false };
  return coach({ P, ...o });
}
