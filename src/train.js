/* XSS Lab · entrenamiento (#/entreno) y panel del asistente.
   El motor está en inspector.js y los ejercicios en drills.js: aquí solo se pinta y se escucha.
   El asistente se recalcula con cada tecla, así que no lleva ninguna animación y sus cinco filas están siempre. */
"use strict";

/* ---------- asistente en vivo: el mismo panel en los retos y en los ejercicios ---------- */
const COACH_ROWS = {
  ctx: ["scan-text", () => tx("Contexto", "Context")], filter: ["filter", () => tx("Filtro", "Filter")], out: ["log-out", () => tx("Salida", "Way out")],
  run: ["zap", () => tx("Ejecución", "Execution")], proof: ["circle-check", () => tx("Prueba", "Proof")],
};
const COACH_ST = { ok: () => tx("Bien", "Good"), miss: () => tx("Falta", "Missing"), extra: () => tx("Estorba", "In the way"), info: () => tx("Ojo", "Note"), wait: () => tx("Luego", "Later") };
const coachOn = () => settings.coach !== false;
const vis = s => esc(s).replace(/\t/g, "⇥").replace(/\n/g, "↵\n");
function coachBodyHtml(r) {
  if (!r) return `<p class="muted small">${tx("Aquí el asistente no puede leer la página: usa la consola de la caja.", "The assistant cannot read this page: use the sandbox console.")}</p>`;
  if (!r.steps) return `<p class="co-sum small" data-co-sum>${esc(T(r.err || r.sum))}</p>`;
  const v = r.view, next = r.order.find(k => r.steps[k].t === r.sum);   // la fila ya lo explica: el resumen solo la señala
  return `<pre class="co-line mono" tabindex="0" aria-label="${tx("Tu entrada dentro de la página", "Your input inside the page")}">${v.cutL ? "…" : ""}${vis(v.pre)}<mark class="co-in">${v.mid ? vis(v.mid) : `<span class="co-caret"></span>`}</mark>${vis(v.post)}${v.cutR ? "…" : ""}</pre>
    <ol class="co-rows">${r.order.map(k => { const s = r.steps[k], st = k === "ctx" ? "ctx" : s.st, good = st === "ok"; return `<li class="co-${st}"><span class="co-ic" aria-hidden="true">${ic(good ? "check" : COACH_ROWS[k][0], "sm")}</span><b>${COACH_ROWS[k][1]()}</b><span class="co-t">${esc(T(s.t))}</span>${st === "ctx" ? "" : `<span class="co-tag">${COACH_ST[st]()}</span>`}</li>`; }).join("")}</ol>
    <p class="co-sum small ${r.ready ? "ready" : ""}" data-co-sum>${ic(r.ready ? "zap" : "lightbulb", "sm")}<span>${next ? `${tx("Siguiente paso", "Next step")}: ${COACH_ROWS[next][1]().toLowerCase()}` : esc(T(r.sum))}</span></p>`;
}
/* r = undefined → este reto no lleva asistente (auditorías y defensas): no se pinta nada. */
function coachHtml(r) {
  const on = coachOn();
  return `<section class="coach" aria-labelledby="h-co"><div class="co-h">${ic("scan-text", "sm")}<h3 id="h-co">${tx("Asistente", "Assistant")}</h3><span class="muted small co-sub">${tx("Qué falta y qué estorba, sin ejecutar nada", "What is missing and what is in the way, without running anything")}</span>
    <button type="button" class="btn btn-ghost btn-sm" data-act="coach-toggle" aria-expanded="${on}" aria-controls="co-body">${on ? tx("Ocultar", "Hide") : tx("Mostrar", "Show")}</button></div>
    <div id="co-body" ${on ? "" : "hidden"}>${on ? coachBodyHtml(r) : ""}</div><p class="sr" role="status" data-co-live></p></section>`;
}
const parseInert = h => new DOMParser().parseFromString(h, "text/html");
const CO = { raf: 0, say: 0, cur: null };
/* Lo que se está escribiendo ahora: un reto o un ejercicio. */
function coachNow() {
  const d = $("#drill-in"), p = $("#payload");
  if (d) return drillCoach(DRILL_BY.get(d.dataset.id), d.value, parseInert);
  if (p) return coachFor(chById(p.dataset.cid), p.value, variantOf(p.dataset.cid));
  return null;
}
function coachPaint() {
  const box = $("#co-body"); if (!box || !coachOn()) return;
  const r = CO.cur = coachNow(); box.innerHTML = coachBodyHtml(r);
  const line = $(".co-line", box), m = line && $(".co-in", line);
  if (m && line.scrollWidth > line.clientWidth) line.scrollLeft = Math.max(0, m.offsetLeft - 40);
  clearTimeout(CO.say);   // al lector de pantalla solo le llega el resumen y cuando paras de escribir
  CO.say = setTimeout(() => { const l = $("[data-co-live]"); if (l && r) l.textContent = T(r.sum); }, 900);
}
function coachSoon() { cancelAnimationFrame(CO.raf); CO.raf = requestAnimationFrame(coachPaint); }
function coachToggle() {
  settings.coach = !coachOn(); saveSettings();
  const on = coachOn(), b = $('[data-act="coach-toggle"]'), box = $("#co-body"); if (!b || !box) return;
  b.setAttribute("aria-expanded", String(on)); b.textContent = on ? tx("Ocultar", "Hide") : tx("Mostrar", "Show");
  box.hidden = !on; if (on) coachPaint(); else box.innerHTML = "";
}

/* ---------- entrenamiento ---------- */
const DRILL_SESS = { n1: "s01", n2: "s02", n3: "s02", n4: "s02", n5: "s03", n6: "s05", n7: "s06", n8: "s10", n9: "s08" };   // dónde se practica en serio
const drillDone = id => !!S.drills[id];
const lvStat = n => { const d = n.ex.filter(x => drillDone(x.id)).length; return { d, n: n.ex.length, pct: d / n.ex.length, st: d === 0 ? "todo" : d === n.ex.length ? "done" : "doing" }; };
const drillTotal = () => DRILL_ALL.filter(x => drillDone(x.id)).length;
const nextDrill = (list = DRILL_ALL) => list.find(x => !drillDone(x.id)) || null;
const drillHash = x => "#/entreno/" + x.id;
const DR = { drafts: {}, hint: {}, sol: {} };

function lvCard(n, i) {
  const s = lvStat(n), to = nextDrill(n.ex) || n.ex[0];
  return `<a class="sesc ${s.st}" href="${drillHash(to)}"><span class="top-r"><span class="n">N${i + 1}</span>${s.st === "done" ? `<span class="pill ok">${ic("circle-check", "sm")}${tx("Hecho", "Done")}</span>` : s.st === "doing" ? `<span class="pill warn">${tx("En curso", "In progress")}</span>` : ""}<span class="si">${ic(n.icon)}</span></span>
    <h3>${esc(T(n.t))}</h3><p class="small muted">${esc(T(n.g))}</p>${meter(s.pct, `N${i + 1}: ${s.d} ${tx("de", "of")} ${s.n}`)}
    <span class="meta"><span class="num">${s.d}/${s.n} ${tx("ejercicios", "exercises")}</span></span></a>`;
}
function viewTrain() {
  const d = drillTotal(), n = DRILL_ALL.length, nx = nextDrill();
  return `${head("dumbbell", tx("Práctica corta", "Short practice"), tx("Entreno", "Training"), tx(`${n} ejercicios de un minuto en ${DRILLS.length} niveles. En cada uno practicas un solo gesto: cerrar una comilla, elegir un evento, rearmar una palabra. Escribes tú el payload y el asistente te dice qué falta.`, `${n} one-minute exercises in ${DRILLS.length} levels. Each one trains a single move: closing a quote, picking an event, rebuilding a word. You type the payload and the assistant tells you what is missing.`))}
  <section class="card tr-top" aria-label="${tx("Tu avance", "Your progress")}"><div class="grow"><b class="num tr-n">${d}<span class="muted">/${n}</span></b> <span class="muted">${tx("ejercicios resueltos", "exercises solved")}</span>${meter(d / n, tx("Ejercicios resueltos", "Exercises solved"))}</div>
    ${nx ? `<a class="btn primary" href="${drillHash(nx)}">${ic("play", "sm")}${d ? tx("Continuar", "Continue") : tx("Empezar", "Start")}</a>` : `<a class="btn primary" href="#/sesiones">${ic("flag", "sm")}${tx("Ir a los retos", "Go to the challenges")}</a>`}</section>
  <div class="cycle tr-levels">${DRILLS.map(lvCard).join("")}</div>`;
}

const codeHere = s => esc(s).replaceAll("${dato}", `<mark class="here">\${dato}</mark>`);
const drillKeys = x => (x.fix ? `<kbd>${isMac ? "⌘" : "Ctrl"}</kbd>+<kbd>Enter</kbd> ${tx("para probar.", "to test.")}` : `<kbd>Enter</kbd> ${tx("para lanzar.", "to fire.")}`);
function drillWhyHtml(x) {
  const all = x.lv.ex, i = DRILL_ALL.indexOf(x), nx = DRILL_ALL[i + 1], last = all[all.length - 1] === x, s = SESSIONS.find(z => z.id === DRILL_SESS[x.lv.id]);
  return `<div class="dr-win" id="dr-win"><h3>${ic("circle-check")}${tx("Por qué funciona", "Why it works")}</h3><p>${esc(T(x.w))}</p>
    <div class="row-actions">${nx ? `<a class="btn primary" id="dr-next" href="${drillHash(nx)}">${last ? tx("Siguiente nivel", "Next level") : tx("Siguiente ejercicio", "Next exercise")}${ic("arrow-right", "sm")}</a>` : `<a class="btn primary" id="dr-next" href="#/entreno">${tx("Has llegado al final", "You reached the end")}${ic("trophy", "sm")}</a>`}
    ${last && s ? `<a class="btn btn-ghost" href="#/s/${s.id}">${ic("flag", "sm")}${tx("Pasar a los retos de", "On to the challenges of")} ${sNum(s)}</a>` : ""}</div></div>`;
}
function drillHelpHtml(x) {
  return `${DR.hint[x.id] ? `<p class="dr-hint">${ic("lightbulb", "sm")}<span>${esc(T(x.h))}</span></p>` : ""}${DR.sol[x.id] ? `<div class="dr-sol"><p class="small muted">${tx("Una solución. Escríbela tú en el campo: así se queda.", "One solution. Type it yourself in the field: that is how it sticks.")}</p><pre class="code mono">${esc(x.sol)}</pre></div>` : ""}`;
}
function viewDrill(id) {
  const x = DRILL_BY.get(id), n = x.lv, li = DRILLS.indexOf(n), i = n.ex.indexOf(x), all = DRILL_ALL.indexOf(x), prev = DRILL_ALL[all - 1], nx = DRILL_ALL[all + 1], draft = DR.drafts[id] || "", done = drillDone(id);
  const rail = n.ex.map((e, k) => `<a href="${drillHash(e)}" class="${drillDone(e.id) ? "done" : ""}" ${e === x ? 'aria-current="page"' : ""} title="${esc(T(e.t))}" aria-label="${k + 1}. ${esc(T(e.t))}${drillDone(e.id) ? tx(" (resuelto)", " (solved)") : ""}">${drillDone(e.id) && e !== x ? ic("check", "xs") : k + 1}</a>`).join("");
  return `${head(n.icon, `${tx("Nivel", "Level")} ${li + 1} · ${esc(T(n.t))}`, esc(T(x.t)), esc(T(x.d)))}
  <nav class="dr-rail" aria-label="${tx("Ejercicios del nivel", "Exercises in this level")}">${rail}<span class="grow"></span>${done ? `<span class="pill ok">${ic("circle-check", "sm")}${tx("Resuelto", "Solved")}</span>` : ""}</nav>
  <div class="lab-grid dr-grid">
    <section class="card lab-main" aria-labelledby="h-dr"><div class="h2row">${ic("code")}<h2 id="h-dr">${x.fix ? tx("Qué hay que arreglar", "What needs fixing") : tx("Qué hace la página", "What the page does")}</h2></div>
      <pre class="code mono dr-code">${codeHere(drillCode(x))}</pre>
      <div class="field"><label for="drill-in">${x.fix ? tx("Tu código", "Your code") : tx("Tu entrada", "Your input")}</label>
        <textarea id="drill-in" class="input payload mono" rows="${x.fix ? 3 : 2}" data-id="${id}" spellcheck="false" autocomplete="off" autocapitalize="off" autocorrect="off" placeholder="${esc(x.ph || "")}" aria-describedby="dr-help">${esc(draft)}</textarea>
        <p class="muted small" id="dr-help">${drillKeys(x)}</p></div>
      ${x.fix ? "" : coachHtml(coachOn() ? drillCoach(x, draft, parseInert) : null)}
      <div class="row-actions"><button type="button" class="btn primary" data-act="run-drill">${ic("play", "sm")}${x.fix ? tx("Probar", "Test") : tx("Lanzar", "Fire")}</button>
        <button type="button" class="btn btn-ghost" data-act="drill-hint" ${DR.hint[id] ? "disabled" : ""}>${ic("lightbulb", "sm")}${tx("Pista", "Hint")}</button>
        <button type="button" class="btn btn-ghost" data-act="drill-sol" ${DR.sol[id] ? "disabled" : ""}>${ic("eye", "sm")}${tx("Ver solución", "Show solution")}</button></div>
      <div id="dr-aid" aria-live="polite">${drillHelpHtml(x)}</div>
    </section>
    <aside class="stack lab-side"><div id="dr-why">${done ? drillWhyHtml(x) : ""}</div>
      <section class="card" aria-labelledby="h-pg"><div class="h2row">${ic("app-window")}<h2 id="h-pg">${tx("Página", "Page")}</h2><span class="grow"></span><span class="faint small" id="run-st" role="status"></span></div>
        <div class="sbx-wrap" id="sbx-host"><div class="sbx-ph muted">${ic("shield", "sm")}${tx("Lanza y verás aquí el resultado, en una caja sin red.", "Fire and you will see the result here, in a sandbox with no network.")}</div></div>
        <pre class="clog mono dr-log" id="clog" tabindex="0" aria-label="${tx("Consola", "Console")}">${tx("Aún no has lanzado nada.", "Nothing fired yet.")}</pre></section>
    </aside>
  </div>
  <nav class="pager" aria-label="${tx("Anterior y siguiente", "Previous and next")}">${prev ? `<a class="btn btn-ghost" href="${drillHash(prev)}">${ic("chevron-left", "sm")}${tx("Anterior", "Previous")}</a>` : "<span></span>"}<a class="btn btn-ghost" href="#/entreno">${tx("Todos los niveles", "All levels")}</a>${nx ? `<a class="btn btn-ghost" href="${drillHash(nx)}">${tx("Saltar", "Skip")}${ic("chevron-right", "sm")}</a>` : "<span></span>"}</nav>`;
}

async function runDrill() {
  const ta = $("#drill-in"), host = $("#sbx-host"); if (!ta || !host || RUNNING) return;
  const x = DRILL_BY.get(ta.dataset.id), P = ta.value;
  if (!P.trim()) { toast(tx("Escribe algo primero", "Type something first"), "triangle-alert"); ta.focus(); return; }
  const clog = $("#clog"), st = $("#run-st"), log = [];
  RUNNING = true; st.textContent = tx("Ejecutando", "Running"); clog.textContent = tx("Cargando la página…", "Loading the page…");
  const hits = await runPage(host, drillPage(x, P), { label: T(x.t), onHit: h => { const l = logLine(h); if (l) { log.push(l); clog.textContent = log.slice(-LOG_MAX).join("\n"); } } });
  RUNNING = false;
  if (!ta.isConnected) return;   // ha cambiado de ejercicio mientras corría
  const ok = drillWin(x, P, hits, parseInert);
  if (!log.length) clog.textContent = x.dom && ok ? tx("Nada que ejecutar: tu etiqueta está en la página.", "Nothing to run: your tag is in the page.") : tx("Sin ejecución, errores ni bloqueos.", "No execution, errors or blocks.");
  st.textContent = ok ? tx("Resuelto", "Solved") : tx("Todavía no", "Not yet");
  if (!ok) {
    const r = drillCoach(x, P, parseInert), co = coachOn();
    toast(x.fix ? (Hx.exec(hits) ? tx("Algún ataque se ha ejecutado: mira la consola", "Some attack ran: check the console") : tx("Nada se ejecuta, pero el dato no sale bien", "Nothing runs, but the data does not come out right"))
      : r && r.ready ? tx("Tenía buena pinta, pero no se ha ejecutado: mira la consola", "It looked right but did not run: check the console")
      : co && r ? T(r.sum) : tx("Todavía no: prueba con la pista", "Not yet: try the hint"), "triangle-alert");
    return;
  }
  const fresh = !drillDone(x.id), lvBefore = lvStat(x.lv).st;
  if (fresh) { S.drills[x.id] = Date.now(); save(); }
  $("#dr-why").innerHTML = drillWhyHtml(x); refreshShell();
  const cur = $(".dr-rail [aria-current]"); if (cur) cur.classList.add("done");
  if (fresh && lvBefore !== "done" && lvStat(x.lv).st === "done") toast(tx(`Nivel ${DRILLS.indexOf(x.lv) + 1} completado`, `Level ${DRILLS.indexOf(x.lv) + 1} complete`), "trophy");
  const nb = $("#dr-next"); if (nb) { nb.focus({ preventScroll: true }); const b = $("#dr-win").getBoundingClientRect(); if (b.bottom > innerHeight - 80 || b.top < 80) $("#dr-win").scrollIntoView({ block: "center", behavior: REDUCED.matches ? "auto" : "smooth" }); }
}
function drillAid(kind) {
  const ta = $("#drill-in"); if (!ta) return; const id = ta.dataset.id;
  DR[kind][id] = true; $("#dr-aid").innerHTML = drillHelpHtml(DRILL_BY.get(id));
  const b = $(`[data-act="drill-${kind}"]`); if (b) b.disabled = true; ta.focus();
}
document.addEventListener("input", e => {
  if (e.target.id === "drill-in") { DR.drafts[e.target.dataset.id] = e.target.value; coachSoon(); }
  else if (e.target.id === "payload") coachSoon();
});
document.addEventListener("keydown", e => {
  if (e.target.id !== "drill-in" || e.key !== "Enter" || e.isComposing || e.shiftKey) return;
  const x = DRILL_BY.get(e.target.dataset.id);
  if (!x.fix || e.ctrlKey || e.metaKey) { e.preventDefault(); runDrill(); }
});
