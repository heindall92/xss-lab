/* XSS Lab · motor de retos.
   Cada página vulnerable se escribe dentro de sandbox.html, cargado en un <iframe sandbox="allow-scripts"> SIN
   allow-same-origin (origen opaco: ni la app, ni su localStorage, ni ventanas, formularios o navegación superior).
   Es un documento aparte y no srcdoc: un srcdoc hereda la CSP estricta de la app y no dejaría ejecutar ningún
   payload. sandbox.html trae su propia CSP, que corta TODA la red (connect, img, frame, form…).
   Delante de la página se inyecta un «gancho» que:
     · sustituye alert, confirm, prompt y print por avisos a la app y añade solved(): es la única prueba de éxito,
     · registra errores y violaciones de CSP para que veas qué se bloqueó,
     · hace de víctima: pasa el ratón, enfoca los campos y pulsa enlaces y botones. Un enlace javascript: no navega
       dentro de este marco aislado, así que el gancho reproduce lo que haría el navegador: decodifica la URL y evalúa
       el código (la CSP de cada reto lo sigue pudiendo bloquear, ya que eval exige 'unsafe-eval').
   No simula cookies, credenciales, teclado ni peticiones: no hay nada que robar ni adónde enviarlo.
   La app solo acepta mensajes de su propio iframe y con el token de la ejecución en curso. */
"use strict";
const SANDBOX_URL = "sandbox.html";
const fnv = s => { let h = 0x811c9dc5; for (const c of String(s)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619) >>> 0; } return h.toString(16).padStart(8, "0"); };
const flagOf = (id, k) => `FLAG{${id.replace(/-/g, "_")}_${k === "u" ? "user" : "root"}_${fnv("xsslab:" + id + ":" + k)}}`;
const jsStr = v => JSON.stringify(v).replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
const escA = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* Filtros «del servidor» de los retos: cada uno imita un error real. */
const F = {
  html: s => s.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])),   // htmlspecialchars(ENT_QUOTES)
  angles: s => s.replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c])),                                  // solo < > &
  noDq: s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])),                  // ENT_COMPAT: deja pasar '
  stripScript: s => s.replace(/<\/?script[^>]*>/g, ""),                    // distingue mayúsculas, una pasada
  stripScriptI: s => s.replace(/<\/?script[^>]*>/gi, ""),
  stripScriptCI: s => s.replace(/<\/?script[^>]*>/gi, ""),                 // sin mayúsculas, una pasada
  blockTags: s => s.replace(/<\/?(script|img|svg|iframe)\b[^>]*>/gi, ""),
  blockEvents: s => s.replace(/on(load|error|mouseover|focus|click|toggle|blur|input|change|pointerover|mouseenter)\s*=/gi, "x="),
  noOnSpace: s => s.replace(/\son\w+\s*=/gi, " x="),                       // quita « onXxx=» precedido de espacio
  noParens: s => s.replace(/[()]/g, ""),
  noParensTicks: s => s.replace(/[()`]/g, ""),
  noAlertWord: s => s.replace(/alert|prompt|confirm/gi, "[bloqueado]"),
  noJsOnce: s => s.replace(/javascript:/gi, ""),                           // una pasada: se rearma
  noSpaces: s => s.replace(/\s+/g, ""),
  jsEsc: s => s.replace(/\\/g, "\\\\").replace(/'/g, "\\'").replace(/"/g, '\\"'),   // addslashes: no toca < ni >
  /* Markdown mínimo: [texto](url) → enlace; el resto codificado. checkScheme = filtro de javascript: sin decodificar. */
  mdLinks: (s, checkScheme) => {
    let out = "", last = 0;
    const re = /\[([^\]\n]*)\]\((\S*?)\)(?=\s|$)/g;
    for (const m of s.matchAll(re)) {
      let url = m[2];
      if (checkScheme && /^\s*javascript:/i.test(url)) url = "#";
      out += F.html(s.slice(last, m.index)) + `<a href="${url.replace(/"/g, "&quot;").replace(/</g, "&lt;")}">${F.html(m[1])}</a>`;
      last = m.index + m[0].length;
    }
    return out + F.html(s.slice(last));
  },
};

/* El gancho que va antes que la página. ES5 a propósito: corre dentro de la caja de arena. */
function hookJs(token, victim) {
  return `(function(){var T=${jsStr(token)},P=parent,V=${jsStr(victim || {})};
function send(k,o){o=o||{};o.k=k;o.tk=T;try{P.postMessage(o,"*")}catch(e){}}
function s(v){try{if(v==null)return"";if(typeof v==="string")return v;if(typeof v==="object")return JSON.stringify(v);return String(v)}catch(e){return String(v)}}
["alert","confirm","prompt","print"].forEach(function(f){var fn=function(m){send("call",{fn:f,arg:arguments.length?s(m):""});return f==="confirm"?true:f==="prompt"?"":undefined};try{Object.defineProperty(window,f,{value:fn,writable:true,configurable:true})}catch(e){window[f]=fn}});
window.solved=function(m){send("call",{fn:"solved",arg:arguments.length?s(m):""})};
window.__lab={ok:function(m){send("legit",{arg:s(m)})}};
addEventListener("error",function(e){send("error",{msg:String(e.message||"Error")})});
document.addEventListener("securitypolicyviolation",function(e){send("csp",{dir:String(e.effectiveDirective||e.violatedDirective||""),uri:String(e.blockedURI||"")})});
document.addEventListener("click",function(e){var a=e.target&&e.target.closest&&e.target.closest("a[href]");if(!a)return;e.preventDefault();var h=a.protocol===undefined?String(a.getAttribute("href")||"").replace(/^[\\u0000-\\u0020]+/,"").replace(/[\\t\\n\\r]/g,""):a.href;if(a.protocol==="javascript:"||(a.protocol===undefined&&/^javascript:/i.test(h))){var c;try{c=decodeURIComponent(h.slice(11))}catch(x){c=h.slice(11)}try{(0,eval)(c)}catch(x){setTimeout(function(){throw x})}}},true);
function bot(){var els=[].slice.call(document.querySelectorAll("body *"));
if(V.hover)els.forEach(function(el){["pointerover","pointerenter","mouseover","mouseenter"].forEach(function(t){try{el.dispatchEvent(new MouseEvent(t,{bubbles:!/enter/.test(t),cancelable:true}))}catch(e){}})});
if(V.focus)els.forEach(function(el){if(el.tabIndex>=0||el.hasAttribute("tabindex")){try{el.dispatchEvent(new FocusEvent("focus"));el.dispatchEvent(new FocusEvent("focusin",{bubbles:true}))}catch(e){}}});
if(V.click)els.forEach(function(el){if(el.matches("a[href],button,[data-victima]")){try{if(el.click)el.click();else el.dispatchEvent(new MouseEvent("click",{bubbles:true,cancelable:true}))}catch(e){}}});
if(V.synth)els.forEach(function(el){[].slice.call(el.attributes).forEach(function(a){var m=/^on(.+)$/.exec(a.name);if(m&&/^(click|dblclick|mouse(down|up|move|out|leave)|contextmenu|auxclick|wheel|pointer(down|up|move)|touchstart|key(down|up|press)|input|change|select|paste|copy|cut|invalid|submit|reset|drag\\w*|drop|scroll|focusout|blur)$/.test(m[1]))try{el.dispatchEvent(new Event(m[1],{bubbles:true,cancelable:true}))}catch(e){}})});
setTimeout(function(){send("bot",{})},450)}
addEventListener("load",function(){setTimeout(bot,60)});
})();`;
}

/* Estilo de las webs de laboratorio (dentro de la caja; no afecta a la app). */
const SITE_CSS = `*{box-sizing:border-box}body{margin:0;font:15px/1.55 system-ui,-apple-system,"Segoe UI",sans-serif;color:#14181d;background:#f6f7f9}
.bar{display:flex;align-items:center;gap:10px;padding:12px 18px;background:#14181d;color:#fff;font-weight:650;white-space:nowrap;min-width:0}.bar i{min-width:0;font-style:normal;opacity:.75;font-weight:400;font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
main{max-width:680px;margin:0 auto;padding:18px}h1{font-size:20px;margin:6px 0 10px}h2{font-size:17px;margin:4px 0 8px}
.box{background:#fff;border-radius:12px;padding:14px 16px;margin:10px 0;box-shadow:0 1px 2px rgba(0,0,0,.06),0 6px 16px rgba(0,0,0,.05)}ul.box{padding-left:34px}
input,textarea{font:inherit;padding:8px 10px;border-radius:8px;border:0;background:#eef1f4;width:100%}button{font:inherit;padding:8px 12px;border-radius:8px;border:0;background:#1643bf;color:#fff}
table{border-collapse:collapse}th{text-align:left;padding:4px 12px 4px 0;color:#4b5560;font-weight:600}td{padding:4px 0}
small,.muted{color:#4b5560}a{color:#1643bf}code{font-family:ui-monospace,Menlo,monospace;font-size:13px}`;

/* Documento completo para la caja: gancho → CSP del reto (si la hay) → página. */
function buildDoc(pg, token) {
  const csp = pg.csp ? `<meta http-equiv="Content-Security-Policy" content="${escA(pg.csp)}">` : "";
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><script>${hookJs(token, pg.victim)}</script>${csp}<title>${escA(pg.title || "Lab")}</title><style>${SITE_CSS}</style>${pg.head || ""}</head><body>${pg.site ? `<div class="bar">${escA(pg.site)}<i>${escA(pg.path || "")}</i></div>` : ""}<main>${pg.body}</main></body></html>`;
}

/* Ejecución: un iframe nuevo por intento. Se resuelve cuando la víctima termina (o a los 4 s). */
const RUNS = new Map();
addEventListener("message", e => {
  const r = RUNS.get(e.source); if (!r) return;
  const d = e.data; if (!d || typeof d !== "object") return;
  if (d.type === "xsslab:ready") { if (!r.sent) { r.sent = true; e.source.postMessage({ type: "xsslab:render", html: r.html, hash: r.hash, search: r.search }, "*"); } return; }
  if (d.tk !== r.token || typeof d.k !== "string") return;
  const hit = { k: d.k.slice(0, 20) };
  for (const f of ["fn", "arg", "msg", "dir", "uri"]) if (typeof d[f] === "string") hit[f] = d[f].slice(0, 300);
  if (r.hits.length < 200) r.hits.push(hit);
  r.onHit && r.onHit(hit, r);
  if (d.k === "bot") r.finish(150);
});
function runPage(host, pg, { label = "", onHit } = {}) {
  return new Promise(res => {
    const f = document.createElement("iframe");
    f.setAttribute("sandbox", "allow-scripts"); f.setAttribute("referrerpolicy", "no-referrer");
    f.title = label || "Página de laboratorio"; f.className = "sbx"; f.src = SANDBOX_URL;
    const token = Math.random().toString(36).slice(2) + Date.now().toString(36);
    const run = { token, hits: [], html: buildDoc(pg, token), hash: pg.hash || "", search: pg.search || "", sent: false, onHit, done: false };
    let tmo;
    run.finish = (ms = 0) => { if (run.done) return; run.done = true; clearTimeout(tmo); setTimeout(() => res(run.hits), ms); };
    host.replaceChildren(f);
    for (const [w, old] of RUNS) if (!document.contains(old.frame)) RUNS.delete(w);
    run.frame = f; RUNS.set(f.contentWindow, run);
    tmo = setTimeout(() => run.finish(0), 4000);
  });
}
const Hx = {
  exec: h => h.some(x => x.k === "call"),
  legit: h => h.some(x => x.k === "legit"),
};
