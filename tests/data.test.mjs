// XSS Lab · contenido: estructura de sesiones, retos y auditorías (sin navegador).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../src/data.js', import.meta.url), 'utf8');
const { SESSIONS, AUDITS, RES, RES_CORE, WSTG_T, CONTEXTS } = new Function('const F = {}; ' + src + '\nreturn { SESSIONS, AUDITS, RES, RES_CORE, WSTG_T, CONTEXTS };')();
const ALL = [...SESSIONS, ...AUDITS].flatMap(x => x.ch);
const bil = (o, where) => { assert.ok(o && typeof o.es === 'string' && o.es && typeof o.en === 'string' && o.en, `${where}: falta ES o EN`); };

test('ids únicos y numeración', () => {
  const ids = [...SESSIONS, ...AUDITS, ...ALL].map(x => x.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(SESSIONS.length >= 10 && ALL.length >= 38, `${SESSIONS.length} sesiones, ${ALL.length} retos`);
});

test('cada sesión trae teoría bilingüe, recursos válidos y pruebas WSTG conocidas', () => {
  for (const s of [...SESSIONS, ...AUDITS]) {
    bil(s.title, s.id); bil(s.goal, s.id);
    for (const t of s.theory || s.steps) bil(t, s.id);
    for (const r of s.res || []) assert.ok(RES[r], `${s.id}: recurso ${r}`);
    for (const w of s.wstg) assert.ok(WSTG_T[w], `${s.id}: WSTG-${w}`);
  }
});

test('cada reto: variantes, tres pistas, referencia, explicación, defensa y prueba WSTG', () => {
  for (const c of ALL) {
    bil(c.t, c.id); bil(c.brief, c.id); bil(c.why, c.id); bil(c.fix, c.id); bil(c.field.label, c.id);
    assert.equal(c.hints.length, 3, `${c.id}: tres pistas`); c.hints.forEach(h => bil(h, c.id));
    assert.ok(c.ref.u && c.ref.r && c.ref.u !== c.ref.r, `${c.id}: referencia de usuario y de root distintas`);
    assert.ok(c.code.u && c.code.r, `${c.id}: código de cada variante`);
    assert.ok(WSTG_T[c.wstg], `${c.id}: prueba WSTG ${c.wstg}`);
    assert.ok([1, 2, 3].includes(c.lvl), `${c.id}: nivel`);
    assert.equal(typeof c.build, 'function');
    if (c.goal) { bil(c.goal.u, c.id); bil(c.goal.r, c.id); }
  }
});

test('auditorías WSTG-INPV-01, INPV-02 y CLNT-01', () => {
  assert.deepEqual(AUDITS.map(a => a.wstg[0]), ['INPV-01', 'INPV-02', 'CLNT-01']);
});

test('recursos del curso presentes y en https', () => {
  for (const k of RES_CORE) assert.ok(RES[k], k);
  assert.equal(RES.pbox.u, 'https://github.com/payload-box/xss-payload-list');
  for (const r of Object.values(RES)) assert.match(r.u, /^https:\/\//);
  for (const c of CONTEXTS) { bil(c.n, c.id); bil(c.br, c.id); bil(c.fx, c.id); }
});

test('enlaces WSTG fijados a una versión que existe (no a «latest», que redirige a la portada)', () => {
  for (const [k, w] of Object.entries(WSTG_T)) {
    assert.doesNotMatch(w.u, /\/latest\//, `WSTG-${k} apunta a «latest»`);
    assert.match(w.u, /^https:\/\/(wstg\.owasp\.org\/v4\.2\/|github\.com\/OWASP\/wstg\/blob\/[0-9a-f]{40}\/)/, `WSTG-${k}: ${w.u}`);
  }
  assert.ok(WSTG_T['CLNT-11'], 'mensajería web (postMessage)');
});

test('postMessage: el reto s05-mensaje existe y su referencia de root usa el truco del tabulador', () => {
  const c = ALL.find(x => x.id === 's05-mensaje');
  assert.ok(c); assert.equal(c.wstg, 'CLNT-11');
  assert.match(c.ref.r, /java\\tscript:/);
});
