/* XSS Lab · Perfil: tu nombre, tipo de perfil, rol y color de avatar, como en el resto de tools del ecosistema
   (Megalodon, Risk Manager…). Vive en el mismo estado que el progreso (localStorage de este navegador) y viaja en
   la copia exportada; nunca sale a la red. Todo lo que escribe la persona se pinta con esc().  */
"use strict";
const KIND_TXT = { student: ["Estudiante", "Student"], pro: ["Profesional", "Professional"], teacher: ["Docente", "Teacher"], self: ["Autodidacta", "Self-taught"], switch: ["Cambio de carrera", "Career switcher"] };
const ROLE_TXT = { pentester: ["Pentester", "Pentester"], bugbounty: ["Bug bounty", "Bug bounty"], appsec: ["AppSec / desarrollo seguro", "AppSec / secure development"], dev: ["Desarrollo web", "Web development"], soc: ["Analista SOC", "SOC analyst"], auditor: ["Auditoría", "Audit"], sysadmin: ["Administración de sistemas", "Systems administration"], student: ["Estudiante", "Student"], other: ["Otro", "Other"] };
const COLOR_TXT = { azul: ["Azul", "Blue"], turquesa: ["Turquesa", "Teal"], verde: ["Verde", "Green"], naranja: ["Naranja", "Orange"], coral: ["Coral", "Coral"], violeta: ["Violeta", "Violet"] };
const pt = pair => (pair ? pair[LANG === "en" ? 1 : 0] : "");
const initials = name => String(name || "").trim().split(/\s+/).filter(Boolean).slice(0, 2).map(w => Array.from(w)[0].toUpperCase()).join("");
const roleLabel = p => (p.role === "other" ? p.roleOther || pt(ROLE_TXT.other) : pt(ROLE_TXT[p.role]));
const profileLine = p => [roleLabel(p), pt(KIND_TXT[p.kind])].filter(Boolean).join(" · ");
const avatarHtml = (p, cls = "") => `<span class="av av-${p.color} ${cls}" aria-hidden="true">${initials(p.name) ? esc(initials(p.name)) : ic("user-round", "sm")}</span>`;

/* Tarjeta de cuenta (barra lateral) y botón de perfil (barra superior en móvil). */
function acctHtml() {
  const p = S.profile, t = totals(), line = profileLine(p);
  return `<a class="xp-pill acct" href="#/perfil" data-acct title="${esc(p.name ? `${tx("Perfil", "Profile")}: ${p.name}` : tx("Crea tu perfil", "Set up your profile"))}">${avatarHtml(p)}<span class="xp-t">
    <span class="xp-me"><b>${p.name ? esc(p.name) : tx("Crea tu perfil", "Set up your profile")}</b></span>
    <span class="xp-l"><b class="num">${t.xp} XP</b><span class="faint small xp-lv">${esc(T(t.lvl.name))}</span></span>
    ${meter(t.lvl.pct, tx("Progreso hasta el siguiente rango", "Progress to the next rank"))}
    <span class="faint small xp-role">${line ? esc(line) : tx("Nombre, tipo de perfil y rol", "Name, profile type and role")}</span></span>${ic("chevron-right", "sm acct-go")}</a>`;
}
const macctHtml = () => `<a class="iconbtn macct" href="#/perfil" data-macct aria-label="${esc(tx("Perfil", "Profile") + (S.profile.name ? `: ${S.profile.name}` : ""))}">${avatarHtml(S.profile, "sm")}</a>`;
function refreshAcct() {
  const a = $("[data-acct]"); if (a) { a.outerHTML = acctHtml(); applySty($(".side-foot")); }
  const m = $("[data-macct]"); if (m) m.outerHTML = macctHtml();
  const r = route().name === "profile";
  $$("[data-acct], [data-macct]").forEach(el => { if (r) el.setAttribute("aria-current", "page"); else el.removeAttribute("aria-current"); });
}

/* Actividad: flags capturadas por día en las últimas semanas (del registro de flags). */
const dayKey = d => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
function activity(weeks = 15) {
  const per = {};
  for (const e of S.log) { const k = dayKey(new Date(e.t)); per[k] = (per[k] || 0) + 1; }
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const dow = (today.getDay() + 6) % 7, start = new Date(today); start.setDate(today.getDate() - dow - (weeks - 1) * 7);
  const days = [];
  for (let d = new Date(start); d <= today; d.setDate(d.getDate() + 1)) days.push({ date: new Date(d), n: per[dayKey(d)] || 0 });
  let streak = 0;
  for (let i = days.length - 1; i >= 0; i--) { if (days[i].n) streak++; else if (i === days.length - 1) continue; else break; }
  return { days, streak, active: days.filter(d => d.n).length, total: days.reduce((s, d) => s + d.n, 0), weeks };
}
function heatmapHtml(a) {
  const fmt = new Intl.DateTimeFormat(locale(), { day: "numeric", month: "short" }), lvl = n => (n >= 6 ? 4 : n >= 4 ? 3 : n >= 2 ? 2 : n ? 1 : 0);
  const sum = tx(`${a.total} flags en las últimas ${a.weeks} semanas, ${a.active} días con actividad y una racha de ${a.streak} días.`, `${a.total} flags in the last ${a.weeks} weeks, ${a.active} active days and a ${a.streak}-day streak.`);
  return `<div class="hm" role="img" aria-label="${esc(sum)}">${a.days.map(d => `<span class="hm-c l${lvl(d.n)}" title="${esc(`${fmt.format(d.date)}: ${d.n} ${d.n === 1 ? "flag" : "flags"}`)}"></span>`).join("")}</div>
    <div class="hm-leg" aria-hidden="true"><span>${tx("Menos", "Less")}</span>${[0, 1, 2, 3, 4].map(n => `<span class="hm-c l${n}"></span>`).join("")}<span>${tx("Más", "More")}</span></div>
    <p class="small faint">${a.total ? tx(`${a.total} flags en ${a.active} ${a.active === 1 ? "día" : "días"} · racha de ${a.streak} ${a.streak === 1 ? "día" : "días"}`, `${a.total} flags over ${a.active} ${a.active === 1 ? "day" : "days"} · ${a.streak}-day streak`) : tx("Captura tu primera flag y aparecerá aquí.", "Capture your first flag and it will show up here.")}</p>`;
}

/* Insignias: una por sesión completada y una por auditoría (usuario y root de todos sus retos). */
function badgesHtml() {
  const all = [...SESSIONS.map(x => ({ x, a: false })), ...AUDITS.map(x => ({ x, a: true }))];
  return `<ul class="pf-badges">${all.map(({ x, a }) => { if (a) x._audit = true; const got = sStat(x).st === "done"; return `<li class="${got ? "got" : ""}"><span class="pf-bic" aria-hidden="true">${ic(got ? "award" : "lock", "sm")}</span><span class="grow">${sNum(x)} · ${esc(T(x.title))}</span><span class="sr">${got ? tx("conseguida", "earned") : tx("pendiente", "pending")}</span></li>`; }).join("")}</ul>`;
}
function pfCardHtml() {
  const p = S.profile, t = totals(), line = profileLine(p), done = [...SESSIONS, ...AUDITS].filter(x => sStat(x).st === "done").length;
  return `<div class="pf-hero">${avatarHtml(p, "xl")}<div class="pf-who"><p class="pf-name">${p.name ? esc(p.name) : `<span class="faint">${tx("Sin nombre todavía", "No name yet")}</span>`}</p><p class="muted small">${line ? esc(line) : tx("Elige tu tipo de perfil y tu rol", "Pick your profile type and role")}</p><span class="pf-rank">${ic("trophy", "sm")}${esc(T(t.lvl.name))}</span></div></div>
    <dl class="pf-stats"><div><dt>XP</dt><dd class="num">${t.xp}<small> / ${t.xpMax}</small></dd></div><div><dt>Flags</dt><dd class="num">${t.flags}<small> / ${t.flagsMax}</small></dd></div><div><dt>${tx("Ejercicios", "Exercises")}</dt><dd class="num">${drillTotal()}<small> / ${DRILL_ALL.length}</small></dd></div><div><dt>${tx("Insignias", "Badges")}</dt><dd class="num">${done}<small> / ${SESSIONS.length + AUDITS.length}</small></dd></div><div><dt>${tx("Días con actividad", "Active days")}</dt><dd class="num">${t.days}</dd></div></dl>`;
}
function refreshProfileCard() { const c = $("[data-pf-card]"); if (c) c.innerHTML = pfCardHtml(); }

function viewProfile() {
  const p = S.profile;
  const kinds = PROFILE_KINDS.map(k => `<label class="pchip"><input type="radio" name="pf-kind" value="${k}" data-pf="kind" ${p.kind === k ? "checked" : ""}><span>${pt(KIND_TXT[k])}</span></label>`).join("");
  const roles = PROFILE_ROLES.map(r => `<option value="${r}" ${p.role === r ? "selected" : ""}>${pt(ROLE_TXT[r])}</option>`).join("");
  const colors = PROFILE_COLORS.map(c => `<label class="pf-sw" title="${pt(COLOR_TXT[c])}"><input type="radio" name="pf-color" value="${c}" data-pf="color" ${p.color === c ? "checked" : ""}><span class="av av-${c}" aria-hidden="true"></span><span class="sr">${pt(COLOR_TXT[c])}</span></label>`).join("");
  return `${head("user-round", tx("Tu perfil", "Your profile"), tx("Perfil", "Profile"), tx("Tu nombre, tu tipo de perfil y tu rol. Se guardan solo en este navegador y viajan en la copia que exportes: nada sale de tu equipo.", "Your name, profile type and role. They are stored only in this browser and travel in the backup you export: nothing leaves your device."))}
  <div class="pf-grid">
    <div class="stack">
      <section class="card pf-card" aria-labelledby="pf-card-t"><h2 id="pf-card-t" class="sr">${tx("Tarjeta del perfil", "Profile card")}</h2><div data-pf-card>${pfCardHtml()}</div></section>
      <section class="card" aria-labelledby="pf-act-t"><div class="h2row">${ic("calendar-days")}<h2 id="pf-act-t">${tx("Actividad", "Activity")}</h2></div>${heatmapHtml(activity())}</section>
      <section class="card" aria-labelledby="pf-bd-t"><div class="h2row">${ic("award")}<h2 id="pf-bd-t">${tx("Insignias", "Badges")}</h2></div>${badgesHtml()}</section>
    </div>
    <div class="stack">
      <section class="card pf-form" aria-labelledby="pf-form-t"><div class="h2row">${ic("pencil")}<h2 id="pf-form-t">${tx("Edita tus datos", "Edit your details")}</h2></div>
        <div class="field"><label for="pf-name">${tx("Nombre", "Name")}</label><input id="pf-name" class="input" type="text" data-pf="name" maxlength="${PROFILE_MAX.name}" autocomplete="off" spellcheck="false" value="${esc(p.name)}" placeholder="${tx("Tu nombre", "Your name")}">
        <p class="small muted pf-hint" data-pf-hint>${tx("Empieza en blanco: escribe aquí tu nombre. Se guarda solo en este navegador.", "It starts blank: type your name here. It is stored only in this browser.")}</p></div>
        <fieldset class="field"><legend>${tx("Tipo de perfil", "Profile type")}</legend><div class="pchips">${kinds}</div></fieldset>
        <div class="field"><label for="pf-role">${tx("Rol", "Role")}</label><select id="pf-role" class="input" data-pf="role"><option value="" ${p.role ? "" : "selected"}>${tx("Elige tu rol", "Choose your role")}</option>${roles}</select></div>
        <div class="field" data-pf-other ${p.role === "other" ? "" : "hidden"}><label for="pf-other">${tx("¿Cuál es tu rol?", "What is your role?")}</label><input id="pf-other" class="input" type="text" data-pf="roleOther" maxlength="${PROFILE_MAX.roleOther}" spellcheck="false" value="${esc(p.roleOther)}"></div>
        <fieldset class="field"><legend>${tx("Color del avatar", "Avatar colour")}</legend><div class="pf-sws">${colors}</div></fieldset>
        <div class="pf-foot"><p class="small pf-saved" role="status" aria-live="polite" data-pf-saved></p><button type="button" class="btn btn-ghost" data-act="pf-clear">${ic("eraser", "sm")}${tx("Vaciar perfil", "Clear profile")}</button></div>
      </section>
      <section class="card" aria-labelledby="pf-app-t"><div class="h2row">${ic("settings")}<h2 id="pf-app-t">${tx("Tu app", "Your app")}</h2></div>
        <div class="pf-links"><a class="lk" href="#/ajustes"><span class="ico">${ic("settings", "sm")}</span><span class="tx"><b>${tx("Ajustes", "Settings")}</b><span>${tx("Tema, idioma, acento y copia de seguridad", "Theme, language, accent and backup")}</span></span>${ic("chevron-right", "sm")}</a>
        <a class="lk" href="#/acerca"><span class="ico">${ic("info", "sm")}</span><span class="tx"><b>${tx("Acerca de", "About")}</b><span>${tx("Autor, ecosistema, privacidad y licencias", "Author, ecosystem, privacy and licences")}</span></span>${ic("chevron-right", "sm")}</a></div>
      </section>
    </div>
  </div>`;
}
let pfSavedTimer;
function profileSet(k, v) {
  setProfile(k, v); refreshProfileCard(); refreshAcct();
  const s = $("[data-pf-saved]"); if (s) { s.innerHTML = `${ic("circle-check", "sm")}${saveOk ? tx("Guardado en este navegador", "Saved in this browser") : tx("No se pudo guardar", "Could not save")}`; clearTimeout(pfSavedTimer); pfSavedTimer = setTimeout(() => { s.textContent = ""; }, 2200); }
}
async function profileClear() {
  if (!(await confirmBox(tx("Se borran tu nombre, tu tipo de perfil, tu rol y tu color. Tu progreso (flags, XP, notas y plan) se mantiene.", "This clears your name, profile type, role and colour. Your progress (flags, XP, notes and plan) stays."), { okLabel: tx("Vaciar perfil", "Clear profile") }))) return;
  clearProfile(); render({ keepScroll: true }); toast(tx("Perfil vaciado", "Profile cleared"), "eraser");
}
document.addEventListener("input", e => {
  const t = e.target; if (!t.matches?.("[data-pf]") || t.type === "radio" || t.tagName === "SELECT") return;
  profileSet(t.dataset.pf, t.value);
});
document.addEventListener("change", e => {
  const t = e.target; if (!t.matches?.("[data-pf]") || !(t.type === "radio" || t.tagName === "SELECT")) return;
  profileSet(t.dataset.pf, t.value);
  if (t.dataset.pf === "role") { const o = $("[data-pf-other]"); if (o) { o.hidden = t.value !== "other"; if (!o.hidden) $("#pf-other").focus(); } }
});
