/* XSS Lab · vistas y eventos. Depende de data.js, engine.js, state.js, core.js y about.js. */
"use strict";

indexChallenges();
S = cleanState(store.get(DKEY));

const SC_CATS = [
  ["session", () => tx("Sesiones", "Sessions"), "layers"],
  ["challenge", () => tx("Retos", "Challenges"), "flag"],
  ["drill", () => tx("Entreno", "Training"), "dumbbell"],
  ["audit", () => tx("Auditoría", "Audit"), "crosshair"],
  ["context", () => tx("Contextos", "Contexts"), "braces"],
  ["res", () => tx("Recursos", "Resources"), "library"],
  ["wstg", () => "WSTG", "shield-check"],
  ["page", () => tx("Páginas", "Pages"), "layout-dashboard"],
  ["action", () => tx("Acciones", "Actions"), "sliders-horizontal"],
];
let scOn = new Set(SC_CATS.map(c => c[0])), scCleared = null;
const KIND_ICON = { doc: "book-open", video: "circle-play", lab: "flask-conical", wstg: "shield-check", tool: "wrench", course: "graduation-cap", src: "code" };

function scItems() {
  const it = [], add = (key, cat, icon, label, sub, run) => it.push({ key, cat, icon, label, sub, run, hay: fold(label + " " + (sub || "")) });
  PAGES.forEach(p => add("p:" + p.id, "page", p.icon, p.label(), "", () => go(p.hash)));
  SESSIONS.forEach(x => add("s:" + x.id, "session", x.icon, `${sNum(x)} · ${T(x.title)}`, T(x.goal), () => go("#/s/" + x.id)));
  SESSIONS.forEach(x => (x.ch || []).forEach(c => add("c:" + c.id, "challenge", "flag", T(c.t), `${sNum(x)} · ${kindName(c.kind)} · ${ctxName(c.ctx)} · WSTG-${c.wstg}`, () => go("#/s/" + x.id + "/c/" + c.id))));
  DRILL_ALL.forEach(x => add("d:" + x.id, "drill", x.lv.icon, T(x.t), `${tx("Nivel", "Level")} ${DRILLS.indexOf(x.lv) + 1} · ${T(x.lv.t)}`, () => go(drillHash(x))));
  AUDITS.forEach(x => { x._audit = true; add("au:" + x.id, "audit", x.icon, `${sNum(x)} · ${T(x.title)}`, T(x.goal), () => go("#/a/" + x.id));
    (x.ch || []).forEach(c => add("c:" + c.id, "audit", "flag", T(c.t), `${sNum(x)} · ${kindName(c.kind)} · WSTG-${c.wstg}`, () => go("#/a/" + x.id + "/c/" + c.id))); });
  CONTEXTS.forEach(c => add("cx:" + c.id, "context", c.icon, T(c.n), c.ex, () => go("#/contextos", { hl: c.id })));
  CHEAT_GROUPS.forEach(g => add("cg:" + g.id, "context", g.icon, `${tx("Chuleta", "Cheat sheet")} · ${T(g.n)}`, T(g.d), () => { CS.g = g.id; CS.q = ""; CS.fam = "all"; go("#/contextos", { top: 1 }); }));
  Object.entries(RES).forEach(([k, r]) => add("r:" + k, "res", KIND_ICON[r.k] || "link", T(r.t), r.s, () => window.open(r.u, "_blank", "noopener")));
  Object.entries(WSTG_T).forEach(([k, w]) => add("w:" + k, "wstg", "shield-check", `WSTG-${k} · ${T(w.n)}`, "", () => go("#/wstg", { hl: k })));
  add("act:theme", "action", settings.theme === "dark" ? "sun" : "moon", themeLabel(), "Shift+T", toggleTheme);
  add("act:lang", "action", "languages", tx("Switch to English", "Cambiar a español"), "", () => setLang(LANG === "es" ? "en" : "es"));
  add("act:export", "action", "download", tx("Exportar progreso (.json)", "Export progress (.json)"), "", exportJson);
  add("act:import", "action", "upload", tx("Importar progreso", "Import progress"), "", () => go("#/ajustes", { focusDz: true }));
  add("act:help", "action", "circle-help", tx("Ayuda y atajos de teclado", "Help and keyboard shortcuts"), "?", openHelp);
  return it;
}

const PAGES = [
  { id: "home", hash: "#/", icon: "layout-dashboard", label: () => tx("Resumen", "Overview") },
  { id: "sessions", hash: "#/sesiones", icon: "layers", label: () => tx("Sesiones", "Sessions") },
  { id: "train", hash: "#/entreno", icon: "dumbbell", label: () => tx("Entreno", "Training") },
  { id: "audits", hash: "#/auditoria", icon: "crosshair", label: () => tx("Auditoría", "Audit") },
  { id: "contexts", hash: "#/contextos", icon: "braces", label: () => tx("Chuleta", "Cheat sheet") },
  { id: "res", hash: "#/recursos", icon: "library", label: () => tx("Recursos", "Resources") },
  { id: "wstg", hash: "#/wstg", icon: "shield-check", label: () => tx("Mapa WSTG", "WSTG map") },
  { id: "settings", hash: "#/ajustes", icon: "settings", label: () => tx("Ajustes", "Settings") },
  { id: "about", hash: "#/acerca", icon: "info", label: () => tx("Acerca de", "About"), tab: false },
  { id: "profile", hash: "#/perfil", icon: "user-round", label: () => tx("Perfil", "Profile"), tab: false },
];

function route() {
  const h = location.hash.replace(/^#\/?/, ""), [a, b, c, d] = h.split("/");
  if (a === "s" && SESSIONS.some(x => x.id === b)) {
    if (c === "c" && d && chById(d)) return { name: "challenge", sid: b, cid: d };
    return { name: "session", id: b };
  }
  if (a === "a" && AUDITS.some(x => x.id === b)) {
    if (c === "c" && d && chById(d)) return { name: "challenge", sid: b, cid: d, audit: true };
    return { name: "audit", id: b };
  }
  if (a === "entreno" && DRILL_BY.has(b)) return { name: "drill", id: b };
  if (a === "entreno" && DRILLS.some(n => n.id === b)) { const l = DRILLS.find(n => n.id === b).ex; return { name: "drill", id: (nextDrill(l) || l[0]).id }; }
  return { name: { sesiones: "sessions", entreno: "train", auditoria: "audits", contextos: "contexts", recursos: "res", wstg: "wstg", ajustes: "settings", acerca: "about", perfil: "profile" }[a] || "home" };
}
let NAV_OPTS = {}, firstRender = true;
function go(hash, opts = {}) { NAV_OPTS = opts; const cur = location.hash || "#/"; if (cur === hash) render(); else location.hash = hash; }
addEventListener("hashchange", () => render());
const UI = { sessFilter: "all", auditFilter: "all", resKind: "all", resQ: "", variant: {}, drafts: {}, outTab: "page", last: {} };

const meter = (p, label) => `<div class="meter ${p >= 1 ? "full" : ""}" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(p * 100)}" aria-label="${esc(label)}"><i data-sty="--p:${p.toFixed(3)}"></i></div>`;
const shortDate = d => parseYmd(d).toLocaleDateString(locale(), { day: "numeric", month: "short" });
const NEWTAB = () => `<span class="sr">${tx(" (se abre en otra pestaña)", " (opens in a new tab)")}</span>`;
const KIND_NAME = { doc: () => tx("Documentación", "Docs"), video: () => tx("Vídeos", "Videos"), lab: () => tx("Laboratorios", "Labs"), wstg: () => "WSTG", tool: () => tx("Herramientas", "Tools"), course: () => tx("Cursos", "Courses"), src: () => tx("Código", "Source") };
const resRow = (r, extra = "") => `<a class="lk" href="${esc(r.u)}" target="_blank" rel="noopener noreferrer"><span class="ico">${ic(KIND_ICON[r.k] || "link", "sm")}</span><span class="tx"><b>${esc(T(r.t))}</b><span>${extra}${esc(r.s)}</span></span><span class="ext">${ic("external-link", "sm")}</span>${NEWTAB()}</a>`;
const wstgLink = k => `<a class="pill mono" href="${esc(WSTG_T[k].u)}" target="_blank" rel="noopener noreferrer" title="${esc(T(WSTG_T[k].n))}">WSTG-${k}<span class="sr"> · ${esc(T(WSTG_T[k].n))}</span>${NEWTAB()}</a>`;
function wstgCov() {
  return WSTG_CATS.map(([c, name]) => {
    const ids = Object.keys(WSTG_T).filter(k => k.startsWith(c + "-"));
    const done = ids.filter(k => [...SESSIONS, ...AUDITS].some(x => (x.wstg || []).includes(k) && sStat(x).st === "done"));
    return { c, name, ids, done };
  }).filter(r => r.ids.length);
}
const head = (eyebrowIcon, eyebrow, title, lead, extra = "") => `<header class="ph"><div class="grow"><span class="eyebrow">${ic(eyebrowIcon, "sm")} ${eyebrow}</span><h1>${title}</h1>${lead ? `<p class="lead">${lead}</p>` : ""}${extra}</div></header>`;

function sessCard(x) {
  const s = sStat(x), pl = planOf(x.id).filter(d => d >= ymd(new Date()))[0];
  return `<a class="sesc ${s.st}" href="#/s/${x.id}">
    <span class="top-r"><span class="n">${sNum(x)}</span>${s.st === "done" ? `<span class="pill ok">${ic("circle-check", "sm")}${tx("Hecha", "Done")}</span>` : s.st === "doing" ? `<span class="pill warn">${tx("En curso", "In progress")}</span>` : ""}<span class="si">${ic(x.icon)}</span></span>
    <h3>${esc(T(x.title))}</h3>
    ${meter(s.pct, `${sNum(x)}: ${s.d} ${tx("de", "of")} ${s.n} ${tx("flags", "flags")}`)}
    <span class="meta"><span class="num">${s.solved}/${s.total} ${tx("retos", "challenges")}</span><span class="num">${pl ? `${ic("calendar-days", "xs")} ${esc(shortDate(pl))} · ` : ""}${x.mins} min</span></span>
  </a>`;
}
function auditCard(x) {
  x._audit = true;
  const s = sStat(x);
  return `<a class="sesc ${s.st}" href="#/a/${x.id}">
    <span class="top-r"><span class="n">${sNum(x)}</span>${s.st === "done" ? `<span class="pill ok">${ic("circle-check", "sm")}${tx("Hecha", "Done")}</span>` : s.st === "doing" ? `<span class="pill warn">${tx("En curso", "In progress")}</span>` : ""}<span class="si">${ic(x.icon)}</span></span>
    <h3>${esc(T(x.title))}</h3>
    ${meter(s.pct, `${sNum(x)}`)}
    <span class="meta"><span class="num">${s.solved}/${s.total}</span><span class="num">${x.mins} min</span></span>
  </a>`;
}

function homeDrill() {
  const d = drillTotal(), n = DRILL_ALL.length, x = nextDrill();
  return `<a class="next next-2" href="${x ? drillHash(x) : "#/entreno"}"><span class="ico">${ic("dumbbell")}</span><span class="grow"><small>${tx("Entreno", "Training")} · <span class="num">${d}/${n}</span></small><b>${x ? esc(T(x.t)) : tx("Todos los ejercicios resueltos", "Every exercise solved")}</b></span>${ic("arrow-right")}</a>`;
}
function viewHome() {
  const t = totals(), nx = nextSession(), C = 2 * Math.PI * 62, cov = wstgCov(), pct = Math.round(t.pct * 100);
  const hello = t.d === 0 ? tx("Empieza por la sesión 1: qué es XSS y tu primer payload en el cuerpo HTML.", "Start with session 1: what XSS is and your first payload in the HTML body.")
    : t.done === SESSIONS.length ? tx("Has completado las sesiones guiadas. Entra en Auditoría o repasa la chuleta de contextos.", "You finished the guided sessions. Open Audit or review the contexts cheat sheet.")
    : tx(`Llevas ${t.flags} de ${t.flagsMax} flags y ${t.xp} XP. Sigue donde lo dejaste.`, `You have ${t.flags} of ${t.flagsMax} flags and ${t.xp} XP. Pick up where you left off.`);
  return `${head("bug", "XSS Lab", tx("Aprende Cross-Site Scripting", "Learn Cross-Site Scripting"), esc(hello))}
  <div class="hero-zone">
  <section class="card hero-banner" aria-labelledby="hero-t">
    <div class="hero-copy"><span class="eyebrow">${ic("bug", "sm")} ${tx("Laboratorio · eWPT", "Lab · eWPT")}</span>
      <h2 id="hero-t">XSS Lab</h2>
      <p class="lead">${tx(`${ALL_CH.length} retos con flag de usuario y de root. Los payloads solo corren en una caja de arena aislada y la única prueba es un alert(), print() o solved(). Sin red y sin datos reales.`, `${ALL_CH.length} challenges with a user and a root flag. Payloads only run in an isolated sandbox and the only proof is an alert(), print() or solved(). No network and no real data.`)}</p>
      <div class="cta">${nx ? `<a class="btn" href="#/s/${nx.id}">${ic("play", "sm")}${sStat(nx).st === "doing" ? tx("Continuar", "Continue") : tx("Empezar", "Start")}: ${sNum(nx)}</a>` : `<a class="btn" href="#/auditoria">${ic("crosshair", "sm")}${tx("Ir a Auditoría", "Go to Audit")}</a>`}
      <a class="btn btn-ghost" href="#/contextos">${ic("braces", "sm")}${tx(`Chuleta de payloads (${CHEAT.length})`, `Payload cheat sheet (${CHEAT.length})`)}</a></div>
    </div>
    <div class="hero-art" aria-hidden="true"></div>
  </section>
  </div>
  <div class="split" data-sty="margin-top:18px">
    <div class="stack">
      <section class="card" aria-labelledby="h-prog">
        <h2 id="h-prog" class="sr">${tx("Tu progreso", "Your progress")}</h2>
        <div class="hero">
          <div class="ring" role="img" aria-label="${tx(`Progreso: ${pct} %`, `Progress: ${pct}%`)}"><svg viewBox="0 0 148 148" aria-hidden="true"><circle class="trk" cx="74" cy="74" r="62"/><circle class="val" cx="74" cy="74" r="62" stroke-dasharray="${C.toFixed(2)}" stroke-dashoffset="${(C * (1 - t.pct)).toFixed(2)}"/></svg><div class="c" aria-hidden="true"><b>${pct}%</b><span>${tx("del ciclo", "of the path")}</span></div></div>
          <div class="stats">
            <div class="stat"><b>${t.done}<span class="muted small">/${SESSIONS.length}</span></b><span>${tx("Sesiones hechas", "Sessions done")}</span></div>
            <div class="stat"><b>${t.flags}<span class="muted small">/${t.flagsMax}</span></b><span>${tx("Flags", "Flags")}</span></div>
            <div class="stat"><b class="tm">${t.xp} XP</b><span>${esc(T(t.lvl.name))}</span></div>
            <div class="stat"><b>${t.days}</b><span>${t.days === 1 ? tx("Día con actividad", "Day with activity") : tx("Días con actividad", "Days with activity")}</span></div>
          </div>
        </div>
        ${nx ? `<a class="next" href="#/s/${nx.id}"><span class="ico">${ic(nx.icon)}</span><span class="grow"><small>${sStat(nx).st === "doing" ? tx("Sigue con", "Continue with") : tx("Siguiente sesión", "Next session")} · ${sNum(nx)} · ${nx.mins} min</small><b>${esc(T(nx.title))}</b></span>${ic("arrow-right")}</a>`
          : `<p class="next"><span class="ico">${ic("trophy")}</span><b>${tx("Sesiones completas", "Sessions complete")}</b></p>`}
        ${homeDrill()}
      </section>
      <section aria-labelledby="h-cyc"><div class="h2row">${ic("layers")}<h2 id="h-cyc">${tx("Las sesiones", "The sessions")}</h2><span class="grow"></span><a class="btn btn-ghost btn-sm" href="#/sesiones">${tx("Ver todas", "View all")}${ic("chevron-right", "sm")}</a></div>
        <div class="cycle">${SESSIONS.map(sessCard).join("")}</div></section>
    </div>
    <div class="stack">
      ${calendarHtml()}
      <section class="card" aria-labelledby="h-cov"><div class="h2row">${ic("shield-check")}<h2 id="h-cov">${tx("Pruebas WSTG", "WSTG tests")}</h2></div>
        <ul class="cov">${cov.map(r => `<li><span class="grow"><b>${r.c}</b> · ${esc(T(r.name))}</span><span class="num">${r.done.length}/${r.ids.length}</span></li>`).join("")}</ul>
        <a class="btn btn-ghost btn-sm" href="#/wstg">${tx("Abrir mapa", "Open map")}${ic("chevron-right", "sm")}</a>
      </section>
    </div>
  </div>`;
}

function viewSessions() {
  const f = UI.sessFilter;
  const list = SESSIONS.filter(x => f === "all" || sStat(x).st === f);
  return `${head("layers", tx("Contenido", "Content"), tx("Sesiones", "Sessions"), tx(`${SESSIONS.length} sesiones del concepto al nivel eWPT. Cada reto da flag de usuario y de root.`, `${SESSIONS.length} sessions from the idea to eWPT level. Each challenge has a user and a root flag.`))}
  ${ltabsHtml({ id: "sf", label: tx("Filtrar sesiones", "Filter sessions"), items: [["all", tx("Todas", "All"), String(SESSIONS.length)], ["doing", tx("En curso", "In progress"), String(SESSIONS.filter(x => sStat(x).st === "doing").length)], ["done", tx("Hechas", "Done"), String(SESSIONS.filter(x => sStat(x).st === "done").length)], ["todo", tx("Por hacer", "To do"), String(SESSIONS.filter(x => sStat(x).st === "todo").length)]], cur: f, act: "sess-filter" })}
  <div class="lt-card"><div class="cycle">${list.map(sessCard).join("") || `<p class="muted">${tx("Nada en este filtro.", "Nothing in this filter.")}</p>`}</div></div>`;
}

function viewAudits() {
  AUDITS.forEach(x => { x._audit = true; });
  return `${head("crosshair", tx("Práctica", "Practice"), tx("Auditoría", "Audit"), tx("Mini-auditorías independientes al estilo WSTG, sin el andamiaje de las sesiones.", "Independent WSTG-style mini-audits, without the session scaffolding."))}
  <div class="cycle">${AUDITS.map(auditCard).join("")}</div>`;
}

function chRow(x, c, audit) {
  const f = flagsOf(c.id), href = audit ? `#/a/${x.id}/c/${c.id}` : `#/s/${x.id}/c/${c.id}`;
  const st = f.u && f.r ? "done" : (f.u || f.r) ? "doing" : "todo";
  return `<a class="chrow ${st}" href="${href}"><span class="ch-ic">${ic(f.u && f.r ? "circle-check" : "flag")}</span><span class="ch-t"><b>${esc(T(c.t))}</b><span class="muted small">${kindName(c.kind)} · ${ctxName(c.ctx)} · WSTG-${c.wstg} · ${tx("nivel", "level")} ${c.lvl}</span></span><span class="flags-mini" role="img" aria-label="${tx("Flag de usuario", "User flag")}: ${f.u ? tx("capturada", "captured") : tx("pendiente", "pending")} · Root: ${f.r ? tx("capturada", "captured") : tx("pendiente", "pending")}"><span class="${f.u ? "on" : ""}" aria-hidden="true">U</span><span class="${f.r ? "on root" : "root"}" aria-hidden="true">R</span></span></a>`;
}

/* Niveles de entreno que preparan los retos de una sesión. */
function warmHtml(x) {
  const l = DRILLS.filter(n => DRILL_SESS[n.id] === x.id); if (!l.length) return "";
  return `<section class="card" aria-labelledby="h-wm"><div class="h2row">${ic("dumbbell")}<h2 id="h-wm">${tx("Calienta antes", "Warm up first")}</h2></div><div class="chlist">${l.map(n => { const s = lvStat(n), full = s.d === s.n; return `<a class="chrow ${s.st}" href="#/entreno/${n.id}"><span class="ch-ic">${ic(full ? "circle-check" : n.icon)}</span><span class="ch-t"><b>${esc(T(n.t))}</b><span class="muted small">${esc(T(n.g))}</span></span><span class="num small">${s.d}/${s.n}</span></a>`; }).join("")}</div></section>`;
}
function viewSession(id) {
  const x = SESSIONS.find(s => s.id === id); if (!x) return viewSessions();
  const s = sStat(x), i = SESSIONS.indexOf(x), prev = SESSIONS[i - 1], next = SESSIONS[i + 1];
  return `${head(x.icon, `${tx("Sesión", "Session")} ${pad2(i + 1)} ${tx("de", "of")} ${pad2(SESSIONS.length)}`, esc(T(x.title)), esc(T(x.goal)), `<div class="ph-a">${meter(s.pct, sNum(x))}<span class="num">${s.d}/${s.n} flags · ${x.mins} min</span></div>`)}
  <div class="split">
    <div class="stack">
      <section class="card" aria-labelledby="h-th"><div class="h2row">${ic("book-open")}<h2 id="h-th">${tx("Teoría", "Theory")}</h2></div>
        ${x.theory.map(t => `<p class="theory">${esc(T(t))}</p>`).join("")}
        <div class="pills">${(x.wstg || []).map(wstgLink).join("")}</div>
      </section>
      <section class="card" aria-labelledby="h-ch"><div class="h2row">${ic("flag")}<h2 id="h-ch">${tx("Retos", "Challenges")}</h2><span class="grow"></span><span class="num">${s.solved}/${s.total}</span></div>
        <div class="chlist">${(x.ch || []).map(c => chRow(x, c, false)).join("")}</div>
      </section>
      ${(x.res || []).length ? `<section class="card" aria-labelledby="h-rs"><div class="h2row">${ic("library")}<h2 id="h-rs">${tx("Recursos de la sesión", "Session resources")}</h2></div>${x.res.map(k => RES[k] ? resRow(RES[k]) : "").join("")}</section>` : ""}
    </div>
    <div class="stack">
      ${warmHtml(x)}
      <section class="card" aria-labelledby="h-nt"><div class="h2row">${ic("notebook-pen")}<h2 id="h-nt">${tx("Notas", "Notes")}</h2><span class="grow"></span><span class="small faint" data-note-st></span></div>
        <div class="notes"><textarea data-note="${x.id}" rows="8" aria-label="${tx("Notas de la sesión", "Session notes")}" placeholder="${tx("Apuntes de esta sesión…", "Notes for this session…")}">${esc(S.notes[x.id] || "")}</textarea></div>
      </section>
    </div>
  </div>
  <nav class="pager">${prev ? `<a class="btn btn-ghost" href="#/s/${prev.id}">${ic("chevron-left", "sm")}${sNum(prev)}</a>` : `<span></span>`}${next ? `<a class="btn" href="#/s/${next.id}">${sNum(next)}${ic("chevron-right", "sm")}</a>` : `<span></span>`}</nav>`;
}

/* Task Card (Pin UI) de la metodología: pasos marcables, progreso, estado derivado y plan. Se guarda en S.steps. */
function auditState(x) {
  const s = sStat(x), d = stepsDone(x.id).length, n = (x.steps || []).length;
  if (s.st === "done") return { k: "done", tone: "green", label: tx("Hecha", "Done"), icon: "circle-check" };
  if (s.d || d) return { k: "doing", tone: "orange", label: tx("En curso", "In progress"), icon: "activity" };
  return { k: "todo", tone: "gray", label: tx("Pendiente", "Pending"), icon: "circle-dashed" };
}
function taskProgHtml(x) {
  const d = stepsDone(x.id).length, n = (x.steps || []).length, p = n ? d / n : 0, all = n && d === n;
  return `<span class="task-prog ${all ? "all" : ""}" data-task-prog role="img" aria-label="${tx(`${d} de ${n} pasos hechos`, `${d} of ${n} steps done`)}">${ic(all ? "circle-check" : "circle-dashed", "sm")}<b class="num" aria-hidden="true">${d} ${tx("de", "of")} ${n}</b><span class="task-bar" aria-hidden="true"><i data-sty="transform:scaleX(${p.toFixed(3)})"></i></span><span class="num" aria-hidden="true">${Math.round(p * 100)}%</span></span>`;
}
function taskFootHtml(x) {
  const st = auditState(x), pl = planOf(x.id).filter(d => d >= ymd(new Date()))[0];
  return `<div class="task-f" data-task-f><span class="lbl">${tx("Estado", "Status")}</span><span class="tpill tone-${st.tone}">${ic(st.icon, "xs")}<span class="tp-l">${st.label}</span></span>
    <span class="lbl">${tx("Plan", "Plan")}</span>${pl ? `<span class="tpill tone-blue">${ic("calendar-days", "xs")}<span class="tp-l">${esc(shortDate(pl))}</span></span>` : `<button type="button" class="tpill tone-gray" data-act="plan-today" data-id="${x.id}">${ic("calendar-plus", "xs")}<span class="tp-l">${tx("Planificar hoy", "Plan for today")}</span></button>`}
    <span class="grow"></span>${(x.wstg || []).map(wstgLink).join("")}</div>`;
}
function auditTaskHtml(x) {
  const done = new Set(stepsDone(x.id));
  return `<div class="task" data-task="${x.id}">
    <div class="task-h"><div class="task-t h2row">${ic("list-checks")}<h2 id="h-st">${tx("Metodología", "Method")}</h2></div>${taskProgHtml(x)}</div>
    <ul class="task-tree" aria-label="${tx("Pasos de la metodología", "Method steps")}">${(x.steps || []).map((t, i) => `<li><label class="tsub check"><input type="checkbox" data-step="${x.id}" data-i="${i}" ${done.has(i) ? "checked" : ""}><svg class="tring" viewBox="0 0 20 20" aria-hidden="true"><circle class="tr-bg" cx="10" cy="10" r="8.4"/><circle class="tr-fill" cx="10" cy="10" r="8.4" pathLength="1"/><path class="tr-tick" d="M6.4 10.3l2.4 2.4 4.8-5" pathLength="1"/></svg><span class="tsub-l"><span class="num faint">${i + 1}.</span> ${esc(T(t))}</span></label></li>`).join("")}</ul>
    ${taskFootHtml(x)}
  </div>`;
}
function refreshTask(id) {
  const x = AUDITS.find(a => a.id === id), box = $(`[data-task="${id}"]`); if (!x || !box) return;
  const tmp = document.createElement("div"); tmp.innerHTML = `${taskProgHtml(x)}${taskFootHtml(x)}`; applySty(tmp);
  const [prog, foot] = tmp.children, op = $("[data-task-prog]", box), of = $("[data-task-f]", box);
  if (op && prog) { const i = $(".task-bar i", op), ni = $(".task-bar i", prog); op.className = prog.className; op.setAttribute("aria-label", prog.getAttribute("aria-label")); op.querySelector(".ic").replaceWith(prog.querySelector(".ic")); $$(".num", op).forEach((el, k) => { el.textContent = $$(".num", prog)[k].textContent; }); if (i && ni) i.style.transform = ni.style.transform; }
  if (of && foot) of.replaceWith(foot);
}

function viewAudit(id) {
  const x = AUDITS.find(s => s.id === id); if (!x) return viewAudits();
  x._audit = true;
  const s = sStat(x);
  return `${head(x.icon, tx("Auditoría", "Audit"), esc(T(x.title)), esc(T(x.goal)))}
  <div class="split">
    <div class="stack">
      <section class="card" aria-labelledby="h-sc"><div class="h2row">${ic("target")}<h2 id="h-sc">${tx("Alcance", "Scope")}</h2></div><p>${esc(T(x.brief))}</p></section>
      <section class="card" aria-labelledby="h-ch"><div class="h2row">${ic("flag")}<h2 id="h-ch">${tx("Reto", "Challenge")}</h2><span class="grow"></span><span class="num">${s.solved}/${s.total}</span></div>
        <div class="chlist">${(x.ch || []).map(c => chRow(x, c, true)).join("")}</div>
      </section>
    </div>
    <section class="card task-card" aria-labelledby="h-st">${auditTaskHtml(x)}</section>
  </div>`;
}

/* ---------- reto: laboratorio ---------- */
const LOG_MAX = 60;
const KIND_N = { reflected: L("Reflejado", "Reflected"), stored: L("Almacenado", "Stored"), dom: L("DOM", "DOM"), defense: L("Defensa", "Defence") };
const CTX_N = { html: L("cuerpo HTML", "HTML body"), rcdata: "RCDATA", attr: L("atributo", "attribute"), url: "URL", js: L("cadena JS", "JS string"), tpl: L("plantilla JS", "JS template"), dom: L("sumidero DOM", "DOM sink"), eval: "eval", audit: L("caja negra", "black box") };
const VIC = { u: "user-round", r: "crown" };
const kindName = k => T(KIND_N[k] || k), ctxName = c => T(CTX_N[c] || c);
const variantOf = cid => UI.variant[cid] || (hasFlag(cid, "u") && !hasFlag(cid, "r") ? "r" : "u");
function flagBadge(id, k) {
  const on = hasFlag(id, k), label = k === "u" ? tx("Usuario", "User") : "Root";
  return `<div class="flagbox ${on ? "solved" : ""} ${k === "r" ? "root" : ""}"><span class="tag">${ic(VIC[k], "sm")}${label}</span>${on ? `<span class="ok">${ic("circle-check", "sm")}${tx("Capturada", "Captured")}</span><code class="mono flag-code">${esc(flagOf(id, k))}</code>` : `<span class="muted small">${tx("Pendiente", "Pending")}</span>`}</div>`;
}
function fieldHint(c) {
  const w = c.field.where;
  return {
    param: tx(`Va en la URL como ?${c.field.name}=…; no hace falta codificarlo.`, `Goes in the URL as ?${c.field.name}=…; no need to encode it.`),
    path: tx("Va en la ruta, tras la barra.", "Goes in the path, after the slash."),
    hash: tx("Va en el fragmento, tras #. No llega al servidor.", "Goes in the fragment, after #. It never reaches the server."),
    search: tx(`Va en la query (?${c.field.name}=…) y la lee el JavaScript de la página.`, `Goes in the query (?${c.field.name}=…) and the page's JavaScript reads it.`),
    form: tx("Se envía por POST y se guarda o se devuelve en la respuesta.", "Sent by POST and saved or returned in the response."),
    qs: tx("Escribe pares nombre=valor separados por &.", "Write name=value pairs separated by &."),
    code: tx("JavaScript que se ejecuta dentro de la caja de arena.", "JavaScript that runs inside the sandbox."),
    msg: tx("La página atacante lo manda tal cual con postMessage(mensaje, '*'): una cadena, sea texto, HTML o JSON.", "The attacker's page sends it as is with postMessage(message, '*'): a string, whether text, HTML or JSON."),
    csp: tx("Se aplica como <meta http-equiv=\"Content-Security-Policy\">.", "Applied as <meta http-equiv=\"Content-Security-Policy\">."),
  }[w] || "";
}
const hasCoach = c => c.kind !== "defense" && c.ctx !== "audit";   // caja negra y defensas: sin asistente
function viewChallenge(sid, cid) {
  const audit = AUDITS.some(a => a.id === sid);
  const x = audit ? AUDITS.find(a => a.id === sid) : SESSIONS.find(s => s.id === sid);
  const c = chById(cid); if (!x || !c) return audit ? viewAudits() : viewSessions();
  if (audit) x._audit = true;
  const back = audit ? `#/a/${sid}` : `#/s/${sid}`, list = x.ch, i = list.indexOf(c), nextC = list[i + 1];
  const hs = hintsSeen(c.id), hints = c.hints || [], k = variantOf(c.id), goal = c.goal || GOAL, done = hasFlag(c.id, "u") || hasFlag(c.id, "r");
  const draft = UI.drafts[c.id + ":" + k] ?? "";
  const isCode = c.field.where === "code" || c.field.where === "csp";
  return `${head("flag", `${sNum(x)} · ${kindName(c.kind)} · ${ctxName(c.ctx)}`, esc(T(c.t)), esc(T(c.brief)), `<div class="ph-a"><a class="btn btn-ghost btn-sm" href="${back}">${ic("chevron-left", "sm")}${tx("Volver", "Back")}</a>${wstgLink(c.wstg)}</div>`)}
  <div class="lab-grid">
    <section class="card lab-main" aria-labelledby="h-lab">
      <div class="h2row">${ic("app-window")}<h2 id="h-lab">${tx("Laboratorio", "Lab")}</h2><span class="grow"></span>
        <div class="seg" role="group" aria-label="${tx("Variante", "Variant")}">${["u", "r"].map(v => `<button type="button" data-act="variant" data-cid="${c.id}" data-v="${v}" aria-pressed="${k === v}">${ic(VIC[v], "sm")}${v === "u" ? tx("Usuario", "User") : "Root"}${hasFlag(c.id, v) ? ic("check", "xs") : ""}</button>`).join("")}</div></div>
      <p class="goal">${esc(T(goal[k]))}</p>
      <div class="field"><label for="payload">${esc(T(c.field.label))}</label>
        <textarea id="payload" class="input payload mono" rows="${isCode ? 5 : 2}" spellcheck="false" autocomplete="off" autocapitalize="off" placeholder="${esc(c.field.ph || "")}" data-cid="${c.id}" aria-describedby="pl-help">${esc(draft)}</textarea>
        <p class="muted small" id="pl-help">${esc(fieldHint(c))} <kbd>${isMac ? "⌘" : "Ctrl"}</kbd>+<kbd>Enter</kbd> ${tx("para lanzar.", "to fire.")}</p></div>
      ${hasCoach(c) ? coachHtml(coachOn() ? coachFor(c, draft, k) : null) : ""}
      <div class="row-actions">
        <button type="button" class="btn primary" data-act="run-ch" data-cid="${c.id}">${ic("play", "sm")}${c.kind === "defense" ? tx("Probar defensa", "Test defence") : tx("Lanzar", "Fire")}</button>
        <button type="button" class="btn btn-ghost" data-act="hint" data-cid="${c.id}" ${hs >= hints.length ? "disabled" : ""}>${ic("lightbulb", "sm")}${tx("Pista", "Hint")} <span class="num">${hs}/${hints.length}</span></button>
        <button type="button" class="btn btn-ghost" data-act="show-ref" data-cid="${c.id}">${ic("eye", "sm")}${tx("Ver solución", "Show solution")}</button>
      </div>
      ${ltabsHtml({ id: "out", label: tx("Salida del laboratorio", "Lab output"), items: [{ v: "page", label: tx("Página", "Page"), icon: "app-window" }, { v: "src", label: tx("Respuesta HTML", "HTML response"), icon: "code" }], cur: UI.outTab, act: "out-tab" })}
      <div class="lt-card out-card">
        <div class="sbx-wrap" id="sbx-host" ${UI.outTab === "src" ? "hidden" : ""}><div class="sbx-ph muted">${ic("shield", "sm")}${tx("La página simulada aparece aquí, aislada en una caja de arena sin red.", "The simulated page appears here, isolated in a sandbox with no network.")}</div></div>
        <div class="srcview" id="src-view" ${UI.outTab === "src" ? "" : "hidden"}>${srcViewHtml(c, k)}</div>
      </div>
      <section class="console" aria-labelledby="h-con"><div class="h2row">${ic("terminal", "sm")}<h3 id="h-con" class="small">${tx("Consola de la caja", "Sandbox console")}</h3><span class="grow"></span><span class="faint small" id="run-st" role="status"></span></div>
        <pre class="clog mono" id="clog" tabindex="0">${tx("Aún no has lanzado nada.", "Nothing fired yet.")}</pre></section>
    </section>
    <aside class="stack lab-side">
      <section class="card" aria-labelledby="h-fl"><div class="h2row">${ic("flag")}<h2 id="h-fl">Flags</h2><span class="grow"></span><span class="num faint small">+${chPts(c).u} / +${chPts(c).r} XP</span></div>
        ${flagBadge(c.id, "u")}${flagBadge(c.id, "r")}
        ${nextC && isSolved(c.id) ? `<a class="btn primary btn-sm" data-sty="margin-top:10px" href="${audit ? "#/a/" : "#/s/"}${x.id}/c/${nextC.id}">${tx("Siguiente reto", "Next challenge")}${ic("arrow-right", "sm")}</a>` : ""}
      </section>
      <section class="card" aria-labelledby="h-code"><div class="h2row">${ic("code")}<h2 id="h-code">${c.ctx === "audit" ? tx("Petición de partida", "Starting request") : c.kind === "defense" ? tx("Qué tienes que proteger", "What you must protect") : tx("Código vulnerable", "Vulnerable code")}</h2><span class="grow"></span><span class="pill ${k === "r" ? "warn" : ""}">${k === "u" ? tx("usuario", "user") : "root"}</span></div>
        <pre class="code mono">${esc(c.code[k])}</pre>
      </section>
      <section class="card" id="hints-box" aria-labelledby="h-hi"><div class="h2row">${ic("lightbulb")}<h2 id="h-hi">${tx("Pistas", "Hints")}</h2></div>
        ${hs ? `<ol class="hints">${hints.slice(0, hs).map(h => `<li>${esc(T(h))}</li>`).join("")}</ol>` : `<p class="muted small">${tx("Tres niveles: idea, técnica de usuario y técnica de root. Cada una te deja más cerca.", "Three levels: idea, user technique and root technique. Each one gets you closer.")}</p>`}
      </section>
      <section class="card" id="why-box" aria-labelledby="h-why" ${done ? "" : "hidden"}><div class="h2row">${ic("shield-check")}<h2 id="h-why">${tx("Por qué funciona y cómo se arregla", "Why it works and how to fix it")}</h2></div>
        <p>${esc(T(c.why))}</p>
        <h3 class="small">${ic("wrench", "sm")}${tx("Defensa", "Defence")}</h3><p>${esc(T(c.fix))}</p>
        <p class="small">${tx("Prueba WSTG", "WSTG test")}: ${wstgLink(c.wstg)} <span class="muted">${esc(T(WSTG_T[c.wstg].n))}</span></p>
        <div id="ref-box" ${done ? "" : "hidden"}><h3 class="small">${tx("Solución de referencia", "Reference solution")}</h3>
          <p class="small faint">${tx("Usuario", "User")}</p><pre class="code mono">${esc(c.ref.u)}</pre><p class="small faint">Root</p><pre class="code mono">${esc(c.ref.r)}</pre></div>
      </section>
      <section class="card" aria-labelledby="h-nt"><div class="h2row">${ic("notebook-pen")}<h2 id="h-nt">${tx("Notas del reto", "Challenge notes")}</h2><span class="grow"></span><span class="small faint" data-note-st></span></div>
        <div class="notes"><textarea data-note="${c.id}" rows="4" aria-label="${tx("Notas del reto", "Challenge notes")}" placeholder="${tx("Qué probaste, qué se filtró, la petición final…", "What you tried, what got filtered, the final request…")}">${esc(S.notes[c.id] || "")}</textarea></div>
      </section>
    </aside>
  </div>`;
}

/* «Respuesta HTML»: lo que devolvió el servidor simulado (o la página que lee el JavaScript), con tu entrada resaltada.
   Es lo que las auditorías piden mirar («localiza el canario en el código fuente») sin abrir las DevTools. */
const reEsc = t => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function srcNeedles(c, P) {
  let l = [P];
  if (c.field.where === "qs" || (c.field.where === "hash" && c.ctx === "audit")) { try { l = [...new URLSearchParams(P).values()]; } catch { l = [P]; } }
  return [...new Set(l.map(v => String(v)).filter(v => v.trim().length >= 2))].slice(0, 8);
}
function srcHighlight(text, needles) {
  const kind = new Map();
  for (const n of needles) { if (!kind.has(n)) kind.set(n, "raw"); const e = F.html(n); if (e !== n && !kind.has(e)) kind.set(e, "enc"); }
  const pats = [...kind.keys()].sort((a, b) => b.length - a.length);
  if (!pats.length) return { html: esc(text), raw: 0, enc: 0 };
  const re = new RegExp(pats.map(reEsc).join("|"), "g");
  let out = "", last = 0, raw = 0, enc = 0;
  for (const m of text.matchAll(re)) {
    const t = kind.get(m[0]); if (t === "raw") raw++; else enc++;
    out += esc(text.slice(last, m.index)) + `<mark class="hl-${t}">${esc(m[0])}</mark>`; last = m.index + m[0].length;
  }
  return { html: out + esc(text.slice(last)), raw, enc };
}
function srcViewHtml(c, k) {
  const L0 = UI.last[c.id];
  if (!L0 || L0.k !== k) return `<p class="muted small src-empty">${ic("code", "sm")} ${tx("Lanza una entrada (mejor un canario, como xss7q) y aquí verás la respuesta HTML con cada reflejo resaltado.", "Fire an input (ideally a canary such as xss7q) and the HTML response shows up here with every reflection highlighted.")}</p>`;
  const pg = L0.pg, method = c.field.where === "form" ? "POST" : "GET";
  const url = (pg.path || "/") + (pg.search ? "?" + pg.search : "") + (pg.hash ? "#" + pg.hash : "");
  const text = (pg.csp ? `Content-Security-Policy: ${pg.csp}

` : "") + String(pg.body || "").slice(0, 40000);
  const h = srcHighlight(text, srcNeedles(c, L0.P));
  const dom = c.kind === "dom" || c.field.where === "hash" || c.field.where === "search";
  const verdict = h.raw ? tx(`${h.raw} reflejo${h.raw === 1 ? "" : "s"} sin codificar`, `${h.raw} unencoded reflection${h.raw === 1 ? "" : "s"}`)
    : h.enc ? tx("Solo aparece codificada: ese contexto está protegido", "It only appears encoded: that context is protected")
    : dom ? tx("Tu entrada no está en el HTML: la lee el JavaScript del cliente (sigue la fuente hasta el sumidero)", "Your input is not in the HTML: client JavaScript reads it (follow the source to the sink)")
    : tx("Tu entrada no aparece literal: el filtro la transformó", "Your input does not appear verbatim: the filter transformed it");
  return `<div class="src-req"><span class="pill mono">${method}</span><code class="mono">${esc(url)}</code>${pg.hash ? `<span class="small faint">${tx("(el fragmento # no viaja al servidor)", "(the # fragment never reaches the server)")}</span>` : ""}</div>
    <pre class="code mono src-pre" tabindex="0" aria-label="${tx("Respuesta HTML", "HTML response")}">${h.html}</pre>
    <p class="small src-legend"><span class="${h.raw ? "bad" : h.enc ? "ok" : "muted"}">${esc(verdict)}</span>${h.enc && h.raw ? ` · ${tx(`${h.enc} codificado${h.enc === 1 ? "" : "s"}`, `${h.enc} encoded`)}` : ""}<span class="grow"></span><mark class="hl-raw">${tx("tal cual", "verbatim")}</mark><mark class="hl-enc">${tx("codificada", "encoded")}</mark></p>`;
}

function logLine(hit) {
  if (hit.k === "call") return `✔ ${hit.fn}(${hit.arg ? JSON.stringify(hit.arg).slice(0, 80) : ""})  ← ${tx("ejecución", "execution")}`;
  if (hit.k === "legit") return `• ${tx("script legítimo", "legit script")}: ${hit.arg || "ok"}`;
  if (hit.k === "error") return `✖ ${hit.msg || "Error"}`;
  if (hit.k === "csp") return `⛔ CSP ${tx("bloqueó", "blocked")} ${hit.dir}${hit.uri ? " · " + hit.uri.slice(0, 60) : ""}`;
  return "";
}
let RUNNING = false;
async function runChallenge(cid) {
  const c = chById(cid); if (!c || RUNNING) return;
  const ta = $("#payload"), P = ta ? ta.value : "", host = $("#sbx-host"), k = variantOf(cid); if (!host) return;
  if (!P.trim()) { toast(tx("Escribe algo primero", "Type something first"), "triangle-alert"); ta && ta.focus(); return; }
  let pg;
  try { pg = c.build(P, k); } catch (e) { toast(tx("No se pudo montar la página", "Could not build the page"), "triangle-alert"); return; }
  RUNNING = true;
  UI.last[cid] = { pg, P, k };
  const sv = $("#src-view"); if (sv) sv.innerHTML = srcViewHtml(c, k);
  const clog = $("#clog"), st = $("#run-st"), log = [];
  if (clog) clog.textContent = tx("Cargando la página…", "Loading the page…");
  if (st) st.textContent = tx("Ejecutando", "Running");
  const hits = await runPage(host, pg, { label: T(c.t), onHit: hit => { const l = logLine(hit); if (l) { log.push(l); if (clog) clog.textContent = log.slice(-LOG_MAX).join("\n"); } } });
  RUNNING = false;
  const ok = c.win ? !!c.win(hits, P, k) : Hx.exec(hits);
  if (!log.length && clog) clog.textContent = tx("Sin ejecución, errores ni bloqueos. Revisa el contexto en el código.", "No execution, errors or blocks. Check the context in the code.");
  if (st) st.textContent = ok ? tx("Resuelto", "Solved") : tx("Sin flag", "No flag");
  if (ok) {
    const fresh = awardFlag(cid, k), pts = chPts(c)[k];
    toast(fresh ? (k === "u" ? tx(`Flag de usuario · +${pts} XP`, `User flag · +${pts} XP`) : tx(`Flag de root · +${pts} XP`, `Root flag · +${pts} XP`)) : tx("Ya tenías esa flag", "You already had that flag"), k === "u" ? "flag" : "trophy");
    if (fresh) { if (k === "u" && !hasFlag(cid, "r")) UI.variant[cid] = "r"; rerenderChallenge(); }
  } else { const r = hasCoach(c) && coachOn() ? coachFor(c, P, k) : null; toast(r ? (r.ready ? tx("Tenía buena pinta, pero no se ha ejecutado: mira la consola", "It looked right but did not run: check the console") : T(r.sum)) : c.kind === "defense" ? tx("Aún no: algo se ejecutó o el texto no sale exacto", "Not yet: something ran or the text is not exact") : tx("Aún no: revisa el contexto y las pistas", "Not yet: check the context and the hints"), "triangle-alert"); }
}
/* Tras ganar una flag se actualiza todo menos la caja y la consola: mover un iframe lo recargaría. */
function rerenderChallenge() {
  const r = route(); if (r.name !== "challenge") return render({ keepScroll: true });
  const tmp = document.createElement("div"); tmp.innerHTML = viewChallenge(r.sid, r.cid); applySty(tmp);
  for (const sel of [".lab-side", ".lab-main .seg", ".lab-main .goal", ".lab-main .row-actions"]) { const a = $(sel), b = $(sel, tmp); if (a && b) a.replaceWith(b); }
  const ta = $("#payload"), t2 = $("#payload", tmp); if (ta && t2) { ta.placeholder = t2.placeholder; }
  coachPaint();
  refreshShell();
}

/* ---------- chuleta de payloads (v1.2): buscar, filtrar por grupo y contexto, copiar ---------- */
const CS = { tab: "lab", q: "", fam: "all", g: "all" };
const PB = { q: "" };
const PB_ROW = 56;
const csCtx = e => (e.c.length > 1 ? tx("Varios contextos", "Several contexts") : T(CHEAT_CTX[e.c[0]][1]));
const csHay = e => fold(`${e.p} ${T(e.n)} ${csCtx(e)} ${T(CHEAT_GROUPS.find(g => g.id === e.g).n)}`);
function csMatch({ ignoreGroup = false } = {}) {
  const words = fold(CS.q).split(/\s+/).filter(Boolean);
  return CHEAT.filter(e => (ignoreGroup || CS.g === "all" || e.g === CS.g)
    && (CS.fam === "all" || e.c.some(c => CHEAT_CTX[c][0] === CS.fam))
    && words.every(w => csHay(e).includes(w)));
}
function csCopyBtn(e) { return `<button type="button" class="iconbtn cs-copy" data-act="cs-copy" data-id="${e.id}" aria-label="${tx("Copiar payload", "Copy payload")}" title="${tx("Copiar", "Copy")}">${ic("copy", "sm")}</button>`; }
function csRowHtml(e) {
  return `<li class="cs-row" id="${e.id}"><div class="cs-main"><code class="cs-code">${esc(e.p)}</code><p class="cs-note">${esc(T(e.n))}</p>
    <div class="cs-meta"><span class="pill mono">${esc(csCtx(e))}</span>${e.ok ? "" : `<span class="pill warn">${tx("No se ejecuta", "Does not run")}</span>`}${e.c[0] === "info" ? `<span class="pill">${tx("Informativo", "Informational")}</span>` : ""}</div></div>${csCopyBtn(e)}</li>`;
}
function csResultsHtml() {
  const list = csMatch(), by = new Map();
  list.forEach(e => (by.get(e.g) || by.set(e.g, []).get(e.g)).push(e));
  if (!list.length) return `<div class="card cs-empty" role="status"><div class="h2row">${ic("search-x")}<h2>${tx("Sin resultados", "No results")}</h2></div><p class="muted">${tx("Prueba otra palabra, otro grupo o quita el filtro de contexto.", "Try another word, another group or clear the context filter.")}</p><button type="button" class="btn" data-act="cs-reset">${ic("rotate-ccw", "sm")}${tx("Quitar filtros", "Clear filters")}</button></div>`;
  return CHEAT_GROUPS.filter(g => by.has(g.id)).map(g => `<section class="card cs-group" id="csg-${g.id}" aria-labelledby="csh-${g.id}"><div class="h2row">${ic(g.icon)}<h2 id="csh-${g.id}">${esc(T(g.n))}</h2><span class="grow"></span><span class="pill mono">${by.get(g.id).length}</span></div>
    <p class="small muted cs-desc">${esc(T(g.d))}</p><ul class="cs-list">${by.get(g.id).map(csRowHtml).join("")}</ul></section>`).join("");
}
function csChipsHtml() {
  const base = csMatch({ ignoreGroup: true }), cnt = id => base.filter(e => e.g === id).length;
  const chip = (id, label, n) => `<button type="button" class="cs-chip" data-act="cs-group" data-v="${id}" aria-pressed="${CS.g === id}" ${n === 0 && CS.g !== id ? "data-zero" : ""}>${esc(label)} <b class="num">${n}</b></button>`;
  return chip("all", tx("Todos", "All"), base.length) + CHEAT_GROUPS.map(g => chip(g.id, T(g.n), cnt(g.id))).join("");
}
function csCountText() { const n = csMatch().length; return tx(`${n} de ${CHEAT.length} payloads`, `${n} of ${CHEAT.length} payloads`); }
function csRefresh() {
  const r = $("#cs-results"); if (!r) return;
  r.innerHTML = csResultsHtml(); $("#cs-chips").innerHTML = csChipsHtml(); $("#cs-count").textContent = csCountText();
  const clr = $("#cs-clear"); if (clr) clr.hidden = !(CS.q || CS.fam !== "all" || CS.g !== "all");
}
async function csCopy(id) {
  const e = CHEAT.find(x => x.id === id); if (!e) return;
  let ok = false;
  try { await navigator.clipboard.writeText(e.p); ok = true; } catch {
    const t = document.createElement("textarea"); t.value = e.p; t.className = "sr"; document.body.append(t); t.select();
    try { ok = document.execCommand("copy"); } catch { ok = false; } t.remove();
  }
  toast(ok ? tx("Payload copiado", "Payload copied") : tx("No se pudo copiar: selecciónalo a mano", "Could not copy: select it by hand"), ok ? "copy" : "x");
}

function pbMatch() {
  const words = fold(PB.q).split(/\s+/).filter(Boolean);
  return words.length ? PBOX.filter(e => words.every(w => fold(e.p).includes(w))) : PBOX;
}
function pbCountText() {
  const n = pbMatch().length;
  return tx(`${n} de ${PBOX.length} líneas`, `${n} of ${PBOX.length} lines`);
}
function pbPaint() {
  const view = $("#pb-view"), count = $("#pb-count"), clr = $("#pb-clear");
  if (count) count.textContent = pbCountText();
  if (clr) clr.hidden = !PB.q;
  if (!view) return;
  const list = pbMatch();
  if (!list.length) {
    const ul = $("#pb-list"); if (ul) ul.remove();
    if (!$("#pb-empty")) view.insertAdjacentHTML("beforeend", `<div class="card cs-empty" id="pb-empty" role="status"><div class="h2row">${ic("search-x")}<h2>${tx("Sin resultados", "No results")}</h2></div><p class="muted">${tx("Prueba otra palabra o quita el filtro.", "Try another word or clear the filter.")}</p><button type="button" class="btn" data-act="pb-reset">${ic("rotate-ccw", "sm")}${tx("Quitar filtro", "Clear filter")}</button></div>`);
    return;
  }
  $("#pb-empty")?.remove();
  let ul = $("#pb-list");
  if (!ul) { view.insertAdjacentHTML("beforeend", `<ul class="pb-list" id="pb-list" role="list"></ul>`); ul = $("#pb-list"); }
  const h = view.clientHeight || 400, st = view.scrollTop, over = 12;
  const i0 = Math.max(0, Math.floor(st / PB_ROW) - over);
  const i1 = Math.min(list.length, Math.ceil((st + h) / PB_ROW) + over);
  ul.style.height = (list.length * PB_ROW) + "px";
  ul.innerHTML = list.slice(i0, i1).map((e, k) => `<li class="pb-row" role="listitem" data-id="${e.id}" data-sty="transform:translateY(${(i0 + k) * PB_ROW}px)"><code class="pb-code" title="${esc(e.p)}">${esc(e.p)}</code><button type="button" class="iconbtn cs-copy" data-act="pb-copy" data-id="${e.id}" aria-label="${tx("Copiar payload", "Copy payload")}" title="${tx("Copiar", "Copy")}">${ic("copy", "sm")}</button></li>`).join("");
}
function pbMount() {
  pbPaint();
  const view = $("#pb-view");
  if (view && !view.dataset.pb) {
    view.dataset.pb = "1";
    view.addEventListener("scroll", () => pbPaint(), { passive: true });
  }
}
function csShowTab() {
  const lab = $("#cs-lab"), pro = $("#cs-profe");
  if (lab) lab.hidden = CS.tab !== "lab";
  if (pro) pro.hidden = CS.tab !== "profe";
  if (CS.tab === "profe") requestAnimationFrame(() => { pbMount(); ltMount(); });
}
async function pbCopy(id) {
  const e = PBOX.find(x => x.id === id); if (!e) return;
  let ok = false;
  try { await navigator.clipboard.writeText(e.p); ok = true; } catch {
    const ta = document.createElement("textarea"); ta.value = e.p; ta.className = "sr"; document.body.append(ta); ta.select();
    try { ok = document.execCommand("copy"); } catch { ok = false; } ta.remove();
  }
  toast(ok ? tx("Payload copiado", "Payload copied") : tx("No se pudo copiar: selecciónalo a mano", "Could not copy: select it by hand"), ok ? "copy" : "x");
}

function viewContexts() {
  const groups = CHEAT_GROUPS.length;
  const tabs = ltabsHtml({ id: "cs", label: tx("Lista", "List"), items: [
    { v: "lab", label: tx("Chuleta del laboratorio", "Lab cheat sheet"), icon: "braces", count: String(CHEAT.length) },
    { v: "profe", label: tx("Lista del profe (payload-box)", "Instructor list (payload-box)"), icon: "file-text", count: String(PBOX.length) }
  ], cur: CS.tab, act: "cs-tab" });
  return `${head("braces", tx("Referencia", "Reference"), tx("Chuleta de payloads", "Payload cheat sheet"), tx(`${CHEAT.length} payloads propios en ${groups} grupos, más las ${PBOX.length} líneas de la lista del curso. La chuleta del laboratorio está probada en la caja de arena; la lista del profe se muestra solo como texto.`, `${CHEAT.length} lab payloads in ${groups} groups, plus the ${PBOX.length} lines of the course list. The lab cheat sheet is tested in the sandbox; the instructor list is shown as text only.`))}
  ${tabs}
  <div id="cs-lab" class="cs-panel" ${CS.tab === "lab" ? "" : "hidden"}>
  <aside class="callout info cs-source" aria-label="${tx("Fuente y licencia", "Source and licence")}">${ic("info")}<div><p><b>${tx("Chuleta del laboratorio:", "Lab cheat sheet:")}</b> ${tx(`${CHEAT.length} payloads escritos de nuevo para este lab, agrupados por contexto y técnica, y probados en la caja de arena. Solo disparan alert, print, confirm, prompt o solved().`, `${CHEAT.length} payloads written for this lab, grouped by context and technique, and tested in the sandbox. They only fire alert, print, confirm, prompt or solved().`)}</p>
    <p class="small muted">${tx("La lista original del curso está en la pestaña «Lista del profe (payload-box)», con su atribución.", "The original course list is in the «Instructor list (payload-box)» tab, with its attribution.")}</p></div></aside>
  <section class="card cs-bar" aria-label="${tx("Buscar y filtrar", "Search and filter")}">
    <div class="cs-tools"><label class="cs-search">${ic("search", "sm")}<span class="sr">${tx("Buscar payloads", "Search payloads")}</span><input class="input" id="cs-q" type="search" value="${esc(CS.q)}" placeholder="${tx("Buscar: onerror, svg, sin paréntesis, javascript:…", "Search: onerror, svg, no parentheses, javascript:…")}" autocomplete="off" spellcheck="false"></label>
      <label class="cs-fam"><span class="sr">${tx("Contexto", "Context")}</span><select class="input" id="cs-fam"><option value="all">${tx("Todos los contextos", "All contexts")}</option>${CHEAT_FAMS.map(([k, l]) => `<option value="${k}" ${CS.fam === k ? "selected" : ""}>${esc(T(l))}</option>`).join("")}</select></label>
      <button type="button" class="btn btn-ghost" id="cs-clear" data-act="cs-reset" ${CS.q || CS.fam !== "all" || CS.g !== "all" ? "" : "hidden"}>${ic("x", "sm")}${tx("Quitar filtros", "Clear filters")}</button></div>
    <div class="cs-chips" id="cs-chips" role="group" aria-label="${tx("Grupos", "Groups")}">${csChipsHtml()}</div>
    <p class="small muted" id="cs-count" role="status" aria-live="polite">${csCountText()}</p></section>
  <div id="cs-results" class="cs-results">${csResultsHtml()}</div>
  <h2 class="cs-h2">${tx("Contextos: dónde cae tu entrada", "Contexts: where your input lands")}</h2>
  <div class="ctx-grid">${CONTEXTS.map(c => `<section class="card ctx" id="cx-${c.id}" aria-labelledby="cxh-${c.id}"><div class="h2row">${ic(c.icon)}<h2 id="cxh-${c.id}">${esc(T(c.n))}</h2></div>
    <pre class="code mono">${esc(c.ex)}</pre>
    <p><b>${tx("Lo rompe", "Breaks it")}:</b> ${esc(T(c.br))}</p>
    <p><b>${tx("Defensa", "Defence")}:</b> ${esc(T(c.fx))}</p></section>`).join("")}</div>
  <p class="small muted cs-foot">${tx("Más lectura:", "More reading:")} <a href="${RES.owprev.u}" target="_blank" rel="noopener noreferrer">OWASP XSS Prevention Cheat Sheet${NEWTAB()}</a> · <a href="#/recursos">${tx("todos los recursos", "all resources")}</a></p>
  </div>
  <div id="cs-profe" class="cs-panel" ${CS.tab === "profe" ? "" : "hidden"}>
  <aside class="callout info cs-source" aria-label="${tx("Fuente y licencia", "Source and licence")}">${ic("info")}<div><p><b>${tx("Lista del profe:", "Instructor list:")}</b> <a href="${RES.pbox.u}" target="_blank" rel="noopener noreferrer">payload-box/xss-payload-list${NEWTAB()}</a> (<a href="${RES.pbox.u}/blob/main/Payloads/All-In-One.txt" target="_blank" rel="noopener noreferrer">All-In-One.txt${NEWTAB()}</a>), ${tx("autor", "author")} payload-box. ${tx(`${PBOX.length} líneas, tal cual en la fuente.`, `${PBOX.length} lines, as in the source.`)}</p>
    <p class="small muted">${tx("El README de ese repositorio muestra una insignia MIT; no incluye un archivo LICENSE (la API de GitHub devuelve license: null). Se incluye con atribución y se muestra solo como texto: no se ejecuta ni se interpreta como HTML. Úsala solo en entornos autorizados.", "That repository's README shows an MIT badge; it has no LICENSE file (the GitHub API returns license: null). It is included with attribution and shown as text only: it is not executed or parsed as HTML. Use it only in authorised environments.")}</p></div></aside>
  <section class="card cs-bar" aria-label="${tx("Buscar en la lista del profe", "Search the instructor list")}">
    <div class="cs-tools"><label class="cs-search">${ic("search", "sm")}<span class="sr">${tx("Buscar en la lista", "Search the list")}</span><input class="input" id="pb-q" type="search" value="${esc(PB.q)}" placeholder="${tx("Buscar en la lista del profe…", "Search the instructor list…")}" autocomplete="off" spellcheck="false"></label>
      <button type="button" class="btn btn-ghost" id="pb-clear" data-act="pb-reset" ${PB.q ? "" : "hidden"}>${ic("x", "sm")}${tx("Quitar filtro", "Clear filter")}</button></div>
    <p class="small muted" id="pb-count" role="status" aria-live="polite">${pbCountText()}</p></section>
  <div id="pb-view" class="pb-view" tabindex="0" aria-label="${tx("Líneas de la lista del profe", "Lines of the instructor list")}"></div>
  </div>`;
}


function openHelp() {
  if (modalStack.length) return;
  const K = isMac ? "⌘" : "Ctrl", row = (keys, t) => `<li><span class="grow">${t}</span><span>${keys.map(k => `<kbd>${k}</kbd>`).join(" ")}</span></li>`;
  openModal(`${mhead(tx("Ayuda", "Help"), "circle-help")}
    <h3 class="small">${tx("Cómo funciona", "How it works")}</h3>
    <ol class="steps"><li>${tx("¿Empiezas de cero? Haz primero el entreno: ejercicios de un minuto para coger soltura.", "Starting from scratch? Do the training first: one-minute exercises to build the habit.")}</li>
    <li>${tx("Elige una sesión y un reto. Lee el código vulnerable de la variante (usuario o root).", "Pick a session and a challenge. Read the vulnerable code of the variant (user or root).")}</li>
    <li>${tx("Escribe tu entrada y pulsa Lanzar. La página simulada se carga en una caja de arena aislada y sin red.", "Type your input and press Fire. The simulated page loads in an isolated sandbox with no network.")}</li>
    <li>${tx("El asistente lee la página sin ejecutarla: te dice en qué contexto caes, qué falta y qué estorba. Se apaga en Ajustes.", "The assistant reads the page without running it: it tells you which context you are in, what is missing and what is in the way. Turn it off in Settings.")}</li>
    <li>${tx("Si consigues que ejecute alert(), print() o solved(), capturas la flag. En los retos de defensa ganas cuando nada se ejecuta.", "If you make it run alert(), print() or solved(), you capture the flag. In defence challenges you win when nothing runs.")}</li>
    <li>${tx("Al resolverlo verás por qué funciona, la defensa y la prueba WSTG.", "Once solved you see why it works, the defence and the WSTG test.")}</li></ol>
    <h3 class="small">${tx("Atajos de teclado", "Keyboard shortcuts")}</h3>
    <ul class="keys">${row([K, "K"], tx("Buscar", "Search"))}${row([K, "Enter"], tx("Lanzar el payload", "Fire the payload"))}${row(["Enter"], tx("Lanzar en el entreno", "Fire in training"))}${row(["Shift", "T"], tx("Cambiar tema", "Toggle theme"))}${row(["?"], tx("Esta ayuda", "This help"))}${row(["Esc"], tx("Cerrar", "Close"))}</ul>
    <h3 class="small">${tx("Privacidad", "Privacy")}</h3>
    <p class="muted small">${tx("Sin servidor, sin analítica y sin cookies. Tu progreso vive solo en este navegador (Ajustes → exportar o importar). Los retos no simulan cookies, contraseñas ni envíos de datos.", "No server, no analytics and no cookies. Your progress lives only in this browser (Settings → export or import). Challenges do not simulate cookies, passwords or data being sent.")}</p>
    <div class="mfoot"><a class="btn btn-ghost" href="#/acerca" data-close>${tx("Acerca de", "About")}</a><button class="btn" data-close autofocus>${tx("Entendido", "Got it")}</button></div>`, { label: tx("Ayuda", "Help") });
}

function resListHtml() {
  const q = fold(UI.resQ), k = UI.resKind;
  return Object.values(RES).filter(r => (k === "all" || r.k === k) && (!q || fold(T(r.t) + " " + r.s).includes(q))).map(r => resRow(r)).join("") || `<p class="muted">${tx("Sin resultados.", "No results.")}</p>`;
}
function viewRes() {
  return `${head("library", tx("Referencias", "References"), tx("Recursos", "Resources"), tx("Enlaces comprobados (HTTP 200) a PortSwigger, OWASP, MDN y el recurso del curso.", "Verified links (HTTP 200) to PortSwigger, OWASP, MDN and the course resource."))}
  ${ltabsHtml({ id: "rk", label: tx("Tipo", "Kind"), items: [["all", tx("Todos", "All")], ["course", tx("Cursos", "Courses")], ["doc", tx("Docs", "Docs")], ["tool", tx("Herramientas", "Tools")], ["wstg", "WSTG"], ["src", tx("Código", "Source")]].map(([v, l]) => [v, l, String(Object.values(RES).filter(r => v === "all" || r.k === v).length)]).filter(it => +it[2] > 0), cur: UI.resKind, act: "res-kind" })}
  <div class="lt-card"><input class="input" id="res-q" type="search" value="${esc(UI.resQ)}" placeholder="${tx("Filtrar recursos…", "Filter resources…")}" aria-label="${tx("Filtrar", "Filter")}"><div id="res-list" data-sty="margin-top:12px">${resListHtml()}</div></div>`;
}
function viewWstg() {
  const cov = wstgCov();
  return `${head("shield-check", "WSTG", tx("Mapa WSTG", "WSTG map"), tx("Pruebas de la guía que practicas en este lab.", "Guide tests you practise in this lab."))}
  ${cov.map(r => `<section class="card" data-sty="margin-bottom:12px"><div class="h2row"><h2>${r.c} · ${esc(T(r.name))}</h2><span class="num">${r.done.length}/${r.ids.length}</span></div>
    <ul class="wlist">${r.ids.map(k => `<li id="w-${k}">${wstgLink(k)}<span class="muted small"> ${esc(T(WSTG_T[k].n))}</span></li>`).join("")}</ul></section>`).join("")}`;
}
function viewSettings() {
  const row = (t, s, ctrl) => `<div class="set-row"><div class="grow"><b>${t}</b><p class="muted small">${s}</p></div>${ctrl}</div>`;
  return `${head("settings", "App", tx("Ajustes", "Settings"), tx("Tema, idioma, acento y copia de seguridad. Todo se queda en este navegador.", "Theme, language, accent and backup. Everything stays in this browser."))}
  <div class="card stack-gap">
    ${row(tx("Perfil", "Profile"), S.profile.name ? esc(S.profile.name) : tx("En blanco. Pon aquí tu nombre, tu tipo de perfil y tu rol.", "Blank. Set your name, profile type and role here."), `<a class="btn" href="#/perfil">${ic("user-round", "sm")}${tx("Abrir perfil", "Open profile")}</a>`)}
    ${row(tx("Tema", "Theme"), tx("Claro u oscuro. El interruptor de la barra usa gota, lluvia o fundido.", "Light or dark. The top-bar switch uses drop, rain or fade."), `<div class="seg">${[["dark", tx("Oscuro", "Dark")], ["light", tx("Claro", "Light")]].map(([v, l]) => `<button type="button" data-act="set-theme" data-set-theme="${v}" aria-pressed="${settings.theme === v}">${l}</button>`).join("")}</div>`)}
    ${row(tx("Efecto al cambiar el tema", "Theme-change effect"), "", `<div class="seg">${[["drop", tx("Gota", "Drop")], ["rain", tx("Lluvia", "Rain")], ["fade", tx("Fundido", "Fade")]].map(([v, l]) => `<button type="button" data-act="set-fx" data-v="${v}" aria-pressed="${fxKind() === v}">${l}</button>`).join("")}</div>`)}
    ${row(tx("Asistente al escribir", "Typing assistant"), tx("Te dice en vivo qué falta y qué estorba en tu payload, en los retos y en el entreno.", "Tells you live what is missing and what is in the way of your payload, in challenges and training."), `<div class="seg">${[[true, tx("Activado", "On")], [false, tx("Apagado", "Off")]].map(([v, l]) => `<button type="button" data-act="set-coach" data-v="${v}" aria-pressed="${coachOn() === v}">${l}</button>`).join("")}</div>`)}
    ${row(tx("Idioma", "Language"), "", `<div class="lang" role="group"><button type="button" data-act="lang" data-v="es" aria-pressed="${LANG === "es"}">ES</button><button type="button" data-act="lang" data-v="en" aria-pressed="${LANG === "en"}">EN</button></div>`)}
    ${row(tx("Color de acento", "Accent colour"), tx("Siete acentos; azul eléctrico por defecto.", "Seven accents; electric blue by default."), `<div class="accents">${ACCENTS.map(([k, es, en]) => `<button type="button" class="swatch" data-act="accent" data-v="${k}" data-sty="--sw:var(--accent)" title="${LANG === "es" ? es : en}" aria-label="${LANG === "es" ? es : en}" aria-pressed="${settings.accent === k}"></button>`).join("")}</div>`)}
  </div>
  <section class="card" data-sty="margin-top:16px" aria-labelledby="h-bak"><div class="h2row">${ic("download")}<h2 id="h-bak">${tx("Copia de seguridad", "Backup")}</h2></div>
    ${row(tx("Exportar", "Export"), tx("Descarga un JSON con flags, XP, notas y plan.", "Download a JSON with flags, XP, notes and plan."), `<button type="button" class="btn" data-act="export">${ic("download", "sm")}${tx("Exportar", "Export")}</button>`)}
    <div class="dzwrap">${dzHtml({ title: tx("Importar progreso", "Import progress"), hint: tx("Suelta un .json de XSS Lab o elige un archivo.", "Drop an XSS Lab .json or choose a file.") })}</div>
    ${row(tx("Borrar progreso", "Delete progress"), tx("Deja la app como nueva en este navegador.", "Resets the app in this browser."), `<button type="button" class="btn danger" data-act="reset">${ic("trash-2", "sm")}${tx("Borrar", "Delete")}</button>`)}
  </section>
  <section class="card set-about" data-sty="margin-top:16px"><div class="h2row">${ic("info")}<h2>${tx("Acerca de", "About")}</h2></div>
    ${row(`XSS Lab v${esc(APP_VERSION)}`, tx("Autor, ecosistema, privacidad y licencias.", "Author, ecosystem, privacy and licences."), `<a class="btn" href="#/acerca">${ic("info", "sm")}${tx("Ver «Acerca de»", "See “About”")}</a>`)}
  </section>`;
}

/* about.js provides viewAbout — patch XSS strings via overrides after load if needed */

function navHtml() {
  const r = route(), here = p => (r.name === p || (p === "sessions" && r.name === "session") || (p === "sessions" && r.name === "challenge" && !r.audit) || (p === "audits" && (r.name === "audit" || r.audit)) || (p === "train" && r.name === "drill") ? 'aria-current="page"' : "");
  return `${PAGES.slice(0, 7).map(p => `<a href="${p.hash}" ${here(p.id)}>${ic(p.icon)}<span class="nl">${p.label()}</span></a>`).join("")}
    <p class="nav-h">${tx("Sesiones", "Sessions")}</p>
    ${SESSIONS.map(x => { const s = sStat(x); return `<a href="#/s/${x.id}" class="${s.st === "done" ? "done" : ""}" ${r.name === "session" && r.id === x.id || (r.name === "challenge" && r.sid === x.id) ? 'aria-current="page"' : ""}><span class="sn" aria-hidden="true">${s.st === "done" ? ic("check", "xs") : pad2(SESSIONS.indexOf(x) + 1)}</span><span class="nl">${esc(T(x.title))}</span><span class="cnt num ${s.st === "done" ? "full" : ""}"><span aria-hidden="true">${s.d}/${s.n}</span></span></a>`; }).join("")}
    <p class="nav-h">${tx("Auditoría", "Audit")}</p>
    ${AUDITS.map(x => { x._audit = true; const s = sStat(x); return `<a href="#/a/${x.id}" class="${s.st === "done" ? "done" : ""}"><span class="sn">${s.st === "done" ? ic("check", "xs") : "A"}</span><span class="nl">${esc(T(x.title))}</span><span class="cnt num">${s.d}/${s.n}</span></a>`; }).join("")}
    <p class="nav-h">App</p><a href="#/ajustes" ${here("settings")}>${ic("settings")}<span class="nl">${tx("Ajustes", "Settings")}</span></a>
    <a href="#/acerca" ${here("about")}>${ic("info")}<span class="nl">${tx("Acerca de", "About")}</span></a>`;
}
function crumbs() {
  const r = route(), home = `<a href="#/">XSS Lab</a>`, sep = ic("chevron-right", "xs");
  if (r.name === "home") return `<b aria-current="page">${tx("Resumen", "Overview")}</b>`;
  if (r.name === "session") { const x = SESSIONS.find(s => s.id === r.id); return `${home}${sep}<a href="#/sesiones">${tx("Sesiones", "Sessions")}</a>${sep}<b aria-current="page">${sNum(x)} · ${esc(T(x.title))}</b>`; }
  if (r.name === "audit") { const x = AUDITS.find(s => s.id === r.id); x._audit = true; return `${home}${sep}<a href="#/auditoria">${tx("Auditoría", "Audit")}</a>${sep}<b aria-current="page">${sNum(x)}</b>`; }
  if (r.name === "drill") { const x = DRILL_BY.get(r.id); return `${home}${sep}<a href="#/entreno">${tx("Entreno", "Training")}</a>${sep}<b aria-current="page">N${DRILLS.indexOf(x.lv) + 1} · ${esc(T(x.t))}</b>`; }
  if (r.name === "challenge") {
    const audit = !!r.audit || AUDITS.some(a => a.id === r.sid);
    const x = audit ? AUDITS.find(a => a.id === r.sid) : SESSIONS.find(s => s.id === r.sid); if (audit) x._audit = true;
    const c = chById(r.cid);
    return `${home}${sep}<a href="${audit ? "#/auditoria" : "#/sesiones"}">${audit ? tx("Auditoría", "Audit") : tx("Sesiones", "Sessions")}</a>${sep}<a href="${audit ? "#/a/" : "#/s/"}${x.id}">${sNum(x)}</a>${sep}<b aria-current="page">${esc(T(c.t))}</b>`;
  }
  return `${home}${sep}<b aria-current="page">${PAGES.find(p => p.id === r.name).label()}</b>`;
}
const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
function shellHtml() {
  const t = totals();
  return `<a class="skip" href="#main" data-act="skip">${tx("Saltar al contenido", "Skip to content")}</a>
  <div class="app">
    <aside class="side" aria-label="${tx("Navegación", "Navigation")}"><div class="side-in">
      <a class="brand" href="#/"><span class="logo">${LOGO}</span><span><b>XSS Lab</b><small>${tx("Estudio · eWPT", "Study · eWPT")}</small></span></a>
      <nav class="nav" id="nav" aria-label="${tx("Secciones", "Sections")}"></nav>
      <div class="side-foot">
        ${acctHtml()}
      </div>
    </div></aside>
    <div class="col">
      <header class="top"><div class="top-in">
        <a class="mtop" href="#/"><span class="logo">${LOGO}</span><span class="mt">XSS Lab</span></a>
        <nav class="crumbs" id="crumbs" aria-label="${tx("Ruta", "Breadcrumb")}"></nav>
        <span class="saved" id="saved" role="status"></span>
        <div class="tacts">
          <button type="button" class="search-pill" data-act="search" data-search-pill aria-label="${tx("Buscar…", "Search…")} ${isMac ? "⌘" : "Ctrl"} K" aria-keyshortcuts="${isMac ? "Meta+K" : "Control+K"}">${ic("search", "sm")}<span class="t">${tx("Buscar…", "Search…")}</span><kbd>${isMac ? "⌘" : "Ctrl"} K</kbd></button>
          <div class="lang" role="group" aria-label="${tx("Idioma", "Language")}"><button type="button" data-act="lang" data-v="es" aria-pressed="${LANG === "es"}" lang="es" aria-label="ES · Español">ES</button><button type="button" data-act="lang" data-v="en" aria-pressed="${LANG === "en"}" lang="en" aria-label="EN · English">EN</button></div>
          ${themeBtnHtml()}
          <button type="button" class="iconbtn" data-act="help" aria-label="${tx("Ayuda y atajos", "Help and shortcuts")}" title="${tx("Ayuda y atajos (?)", "Help and shortcuts (?)")}" aria-keyshortcuts="Shift+Slash">${ic("circle-help")}</button>
          <a class="iconbtn opt" href="#/ajustes" aria-label="${tx("Ajustes", "Settings")}" title="${tx("Ajustes", "Settings")}">${ic("settings")}</a>
          ${macctHtml()}
          <a class="iconbtn" href="#/acerca" data-about-btn aria-label="${tx("Acerca de", "About")}" title="${tx("Acerca de", "About")}">${ic("info")}</a>
        </div></div></header>
      <main id="main" tabindex="-1"></main>
    </div>
  </div>
  <nav class="tabbar" id="tabbar" aria-label="${tx("Secciones", "Sections")}"></nav>
  <div id="toasts"></div>`;
}
function refreshShell() {
  const r = route();
  $("#nav").innerHTML = navHtml(); $("#crumbs").innerHTML = crumbs();
  const ab = $("[data-about-btn]"); if (r.name === "about") ab.setAttribute("aria-current", "page"); else ab.removeAttribute("aria-current");
  $("#tabbar").innerHTML = PAGES.filter(p => p.tab !== false).slice(0, 5).map(p => `<a href="${p.hash}" ${r.name === p.id || (p.id === "sessions" && (r.name === "session" || (r.name === "challenge" && !r.audit))) || (p.id === "audits" && (r.name === "audit" || r.audit)) || (p.id === "train" && r.name === "drill") ? 'aria-current="page"' : ""}>${ic(p.icon)}<span>${p.label()}</span></a>`).join("");
  refreshAcct();
  setSave();
}
function render({ keepScroll = false } = {}) {
  const r = route(), main = $("#main"), opts = NAV_OPTS, y = scrollY;
  let html;
  if (r.name === "challenge") html = viewChallenge(r.sid, r.cid);
  else if (r.name === "session") html = viewSession(r.id);
  else if (r.name === "audit") html = viewAudit(r.id);
  else if (r.name === "sessions") html = viewSessions();
  else if (r.name === "audits") html = viewAudits();
  else if (r.name === "train") html = viewTrain();
  else if (r.name === "drill") html = viewDrill(r.id);
  else if (r.name === "contexts") html = viewContexts();
  else if (r.name === "res") html = viewRes();
  else if (r.name === "wstg") html = viewWstg();
  else if (r.name === "settings") html = viewSettings();
  else if (r.name === "about") html = viewAbout();
  else if (r.name === "profile") html = viewProfile();
  else html = viewHome();
  main.innerHTML = html;
  applySty(main);
  document.title = (r.name === "home" ? "" : ($("h1", main)?.textContent || "") + " · ") + "XSS Lab";
  refreshShell(); ltMount(main); calMount(main); if (r.name === "contexts" && CS.tab === "profe") pbMount();
  if (!REDUCED.matches && !keepScroll) { main.classList.remove("enter"); void main.offsetWidth; main.classList.add("enter"); }
  if (keepScroll) scrollTo(0, y);
  else if (!firstRender) { scrollTo(0, 0); main.focus({ preventScroll: true }); }
  if (opts.focusDz) { const z = $(".dz", main); if (z) { z.scrollIntoView({ block: "center" }); z.focus({ preventScroll: true }); } }
  if (opts.hl && r.name === "wstg") { const row = document.getElementById("w-" + opts.hl); if (row) { row.scrollIntoView({ block: "center" }); } }
  if (opts.hl && r.name === "contexts") { const row = document.getElementById("cx-" + opts.hl); if (row) row.scrollIntoView({ block: "center" }); }
  NAV_OPTS = {}; firstRender = false;
  const cur = $("#nav [aria-current='page']"); cur && cur.scrollIntoView({ block: "nearest" });
}
function setLang(l) {
  if (l === LANG) return; LANG = settings.lang = l; saveSettings(); document.documentElement.lang = l;
  const app = $("#app"); app.innerHTML = shellHtml(); applySty(app); render({ keepScroll: true });
  toast(tx("Idioma: español", "Language: English"), "languages");
}
function setAccent(k) {
  settings.accent = k; saveSettings(); document.documentElement.dataset.accent = k;
  if (route().name === "settings") render({ keepScroll: true });
}

document.addEventListener("click", e => {
  const b = e.target.closest?.("[data-act]"); if (!b) return;
  const a = b.dataset.act;
  if (a === "skip") { e.preventDefault(); $("#main").focus(); }
  else if (a === "theme") toggleTheme();
  else if (a === "set-theme") { if (settings.theme !== b.dataset.setTheme) switchTheme(b.dataset.setTheme); }
  else if (a === "set-fx") { settings.themeFx = b.dataset.v; saveSettings(); $$('[data-act="set-fx"]').forEach(x => x.setAttribute("aria-pressed", String(x === b))); }
  else if (a === "accent") setAccent(b.dataset.v);
  else if (a === "lang") setLang(b.dataset.v);
  else if (a === "search") openPalette(e);
  else if (a === "export") exportJson();
  else if (a === "reset") resetAll();
  else if (a === "pick-data") pickData(b);
  else if (a === "sess-filter") { UI.sessFilter = b.dataset.v; render({ keepScroll: true }); }
  else if (a === "res-kind") { UI.resKind = b.dataset.v; ltSelect(b); const box = $("#res-list"); if (box) box.innerHTML = resListHtml(); }
  else if (a === "out-tab") { UI.outTab = b.dataset.v; ltSelect(b); const h = $("#sbx-host"), sv = $("#src-view"); if (h) h.hidden = UI.outTab === "src"; if (sv) sv.hidden = UI.outTab !== "src"; }
  else if (a === "plan-today") { const id = b.dataset.id, d = ymd(new Date()); if (!(S.plan[d] || []).includes(id)) (S.plan[d] = S.plan[d] || []).push(id); save(); refreshTask(id); toast(tx("Planificada para hoy", "Planned for today"), "calendar-plus"); }
  else if (a === "variant") { const ta = $("#payload"); if (ta) UI.drafts[b.dataset.cid + ":" + variantOf(b.dataset.cid)] = ta.value; UI.variant[b.dataset.cid] = b.dataset.v; render({ keepScroll: true }); }
  else if (a === "help") openHelp();
  else if (a === "cs-copy") csCopy(b.dataset.id);
  else if (a === "cs-group") { CS.g = b.dataset.v; csRefresh(); }
  else if (a === "cs-reset") { CS.q = ""; CS.fam = "all"; CS.g = "all"; const q = $("#cs-q"), f = $("#cs-fam"); if (q) q.value = ""; if (f) f.value = "all"; csRefresh(); }
  else if (a === "cs-tab") { CS.tab = b.dataset.v; ltSelect(b); csShowTab(); }
  else if (a === "pb-copy") pbCopy(b.dataset.id);
  else if (a === "pb-reset") { PB.q = ""; const q = $("#pb-q"); if (q) q.value = ""; const v = $("#pb-view"); if (v) v.scrollTop = 0; pbPaint(); }
  else if (a === "run-drill") runDrill();
  else if (a === "drill-hint") drillAid("hint");
  else if (a === "drill-sol") drillAid("sol");
  else if (a === "coach-toggle") coachToggle();
  else if (a === "set-coach") { settings.coach = b.dataset.v === "true"; saveSettings(); $$('[data-act="set-coach"]').forEach(x => x.setAttribute("aria-pressed", String(x === b))); }
  else if (a === "run-ch") runChallenge(b.dataset.cid);
  else if (a === "hint") {
    const n = revealHint(b.dataset.cid); toast(tx(`Pista ${n}`, `Hint ${n}`), "lightbulb"); render({ keepScroll: true });
  }
  else if (a === "show-ref") {
    const box = $("#why-box"), rb = $("#ref-box"); if (!box) return;
    box.hidden = false; rb.hidden = false; box.scrollIntoView({ block: "nearest", behavior: REDUCED.matches ? "auto" : "smooth" });
  }
  else if (a === "cal-day") calSelect(b.dataset.d);
  else if (a === "cal-nav") { const d = +b.dataset.dir; cal.m += d; if (cal.m < 0) { cal.m = 11; cal.y--; } if (cal.m > 11) { cal.m = 0; cal.y++; } calRefresh({ dir: d }); }
  else if (a === "cal-today") calSelect(ymd(new Date()));
  else if (a === "pf-clear") profileClear();
  else if (a === "plan-del") { const l = (S.plan[cal.sel] || []).filter(i => i !== b.dataset.id); if (l.length) S.plan[cal.sel] = l; else delete S.plan[cal.sel]; save(); calRefresh(); toast(tx("Quitada del plan", "Removed from plan"), "x"); }
});
document.addEventListener("input", e => {
  const t = e.target;
  if (t.matches?.("[data-note]")) {
    const id = t.dataset.note, st = $("[data-note-st]"); if (st) st.textContent = tx("Escribiendo…", "Typing…");
    clearTimeout(noteTimer);
    noteTimer = setTimeout(() => { if (t.value.trim()) S.notes[id] = t.value; else delete S.notes[id]; save(); if (st) st.textContent = saveOk ? tx("Nota guardada", "Note saved") : tx("No se pudo guardar", "Could not save"); }, 400);
  }
  if (t.id === "cs-q") { CS.q = t.value; csRefresh(); }
  if (t.id === "pb-q") { PB.q = t.value; const v = $("#pb-view"); if (v) v.scrollTop = 0; pbPaint(); }
  if (t.id === "res-q") { UI.resQ = t.value; const box = $("#res-list"); if (box) box.innerHTML = resListHtml(); }
  if (t.id === "payload") UI.drafts[t.dataset.cid + ":" + variantOf(t.dataset.cid)] = t.value;
});
document.addEventListener("change", e => {
  const t = e.target;
  if (t.id === "cs-fam") { CS.fam = t.value; csRefresh(); return; }
  if (!t.matches?.("[data-step]")) return;
  toggleStep(t.dataset.step, +t.dataset.i, t.checked); refreshTask(t.dataset.step); refreshShell();
});
let noteTimer;
document.addEventListener("keydown", e => {
  if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === "k") { e.preventDefault(); if ($(".scard")) modalStack.at(-1)?.close(); else openPalette(); return; }
  if (e.key === "Escape" && modalStack.length) { e.preventDefault(); modalStack.at(-1).close(); return; }
  const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable;
  if (!typing && !modalStack.length && e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey && e.key.toLowerCase() === "t") { e.preventDefault(); toggleTheme(); }
  if ((e.ctrlKey || e.metaKey) && e.key === "Enter" && e.target.id === "payload") { e.preventDefault(); runChallenge(e.target.dataset.cid); }
  if (!typing && !modalStack.length && e.key === "?") { e.preventDefault(); openHelp(); }
});
addEventListener("storage", e => { if (e.key === DKEY) { S = cleanState(store.get(DKEY)); render({ keepScroll: true }); } });

(function boot() {
  AUDITS.forEach(x => { x._audit = true; });
  const root = document.documentElement;
  root.lang = LANG; root.dataset.accent = settings.accent; applyTheme(settings.theme);
  const app = $("#app"); app.innerHTML = shellHtml(); applySty(app);
  render();
})();
