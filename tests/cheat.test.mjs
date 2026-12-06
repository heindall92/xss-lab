// XSS Lab · chuleta de payloads: contenido, seguridad del texto y banco de pruebas en la caja de arena.
// Cada entrada se lanza en su contexto dentro de sandbox.html: debe ejecutar (o no ejecutar, si es un ejemplo negativo).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { serve, launch, open } from './_browser.mjs';

const rd = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const txt = rd('src/cheat.txt');
const { CHEAT, CHEAT_GROUPS, CHEAT_CTX, CHEAT_FAMS } = new Function('const F = {}, escA = s => s, jsStr = s => s; const CHEAT_TXT = arguments[0]; ' + rd('src/data.js') + '\n' + rd('src/cheat.js') + '\nreturn { CHEAT, CHEAT_GROUPS, CHEAT_CTX, CHEAT_FAMS };')(txt);

test('chuleta: cientos de entradas, bilingües, sin duplicados y en grupos conocidos', () => {
  assert.ok(CHEAT.length >= 300, `solo ${CHEAT.length} entradas`);
  const gids = new Set(CHEAT_GROUPS.map(g => g.id));
  for (const g of CHEAT_GROUPS) { assert.ok(g.n.es && g.n.en && g.d.es && g.d.en, g.id); assert.ok(CHEAT.some(e => e.g === g.id), `grupo vacío: ${g.id}`); }
  const seen = new Set();
  for (const e of CHEAT) {
    assert.ok(gids.has(e.g), `${e.id}: grupo ${e.g}`);
    assert.ok(e.p && e.n.es && e.n.en, `${e.id}: falta payload o nota ES/EN`);
    for (const c of e.c) assert.ok(CHEAT_CTX[c], `${e.id}: contexto ${c}`);
    const k = e.g + '|' + e.c.join() + '|' + e.p + '|' + e.ok;
    assert.ok(!seen.has(k), `${e.id}: duplicado ${e.p}`); seen.add(k);
  }
  for (const [k, d] of Object.entries(CHEAT_CTX)) { assert.ok(CHEAT_FAMS.some(f => f[0] === d[0]), `${k}: familia`); assert.ok(d[1].es && d[1].en, k); }
});

test('chuleta: solo funciones de prueba; nada de cookies, red, credenciales ni teclado', () => {
  const bad = [/cookie/i, /\bfetch\b/i, /XMLHttpRequest/i, /sendBeacon/i, /WebSocket/i, /localStorage|sessionStorage/i, /\bnew\s+Image\b/i, /\.src\s*=/, /keylog|keydown.*(send|post)/i, /password|passwd|token|credential|session/i, /https?:\/\//i, /\/\/[a-z0-9-]+\.[a-z]{2,}/i, /exfil|collector|colector/i, /document\.location|window\.location|location\s*=|location\.href/i];
  for (const e of CHEAT) for (const re of bad) assert.doesNotMatch(e.p, re, `${e.id} (${re}): ${e.p}`);
  // la única «llamada» permitida en un payload ejecutable es una de las funciones de prueba (o construirlas por partes)
  for (const e of CHEAT.filter(x => x.c[0] !== 'info')) assert.match(e.p, /lert|rt\(|print|onfirm|rompt|solved|YWxlcnQ|fromCharCode|unescape|decodeURIComponent|&#|%3C|%253C|\\x28|'al'\+'ert|'con'\+'firm/i, `${e.id}: sin función de prueba: ${e.p}`);
});

test('chuleta: la atribución a payload-box está en la app y el README, y la chuleta propia no se copia', () => {
  const app = rd('src/app.js'), readme = rd('README.md');
  assert.match(app, /payload-box\/xss-payload-list/);
  assert.match(readme, /payload-box\/xss-payload-list/);
  assert.match(readme, /All-In-One\.txt/);
  assert.match(readme, /no se copia|sin copiar|no copia/i);
  assert.match(rd('src/cheat.txt'), /no se copia/);
});

test('lista del profe: se carga con atribución y no se lanza en estas pruebas', () => {
  const raw = rd('src/data/payload-box-all-in-one.txt');
  assert.match(raw, /xss-lab-source: https:\/\/github\.com\/payload-box\/xss-payload-list\/blob\/main\/Payloads\/All-In-One\.txt/);
  assert.match(raw, /xss-lab-author: payload-box/);
  assert.match(raw, /MIT/);
  assert.match(raw, /LICENSE/);
  const { PBOX } = new Function('const F = {}, escA = s => s, jsStr = s => s; const CHEAT_TXT = ""; const PBOX_TXT = arguments[0]; ' + rd('src/data.js') + '\n' + rd('src/cheat.js') + '\nreturn { PBOX };')(raw);
  assert.ok(PBOX.length >= 1000, `solo ${PBOX.length} líneas`);
  assert.ok(PBOX.every(e => e.id && e.p && !e.p.startsWith('# xss-lab-')), 'cabecera colada o línea vacía');
  assert.equal(PBOX[0].p, '<a onclick="alert(omurugur);">/');
});

let srv, base, browser;
before(async () => { ({ srv, url: base } = await serve()); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); });

test('chuleta: todas las entradas hacen lo que dicen dentro de la caja de arena', { timeout: 300000 }, async () => {
  const { ctx, page, appErrors } = await open(browser, base);
  const bad = await page.evaluate(async () => {
    const jobs = [];
    for (const e of CHEAT) for (const c of e.c) { const pg = cheatPage(e, c); if (pg) jobs.push({ e, c, pg }); }
    const fails = [];
    const box = document.createElement('div'); box.style.cssText = 'position:fixed;left:0;top:0;width:300px;height:200px;overflow:hidden;opacity:.01;pointer-events:none'; document.body.append(box);
    for (let i = 0; i < jobs.length; i += 12) {
      await Promise.all(jobs.slice(i, i + 12).map(async j => {
        const host = document.createElement('div'); box.append(host);
        const hits = await runPage(host, j.pg, { label: j.e.id });
        const ran = Hx.exec(hits);
        if (ran !== j.e.ok) fails.push(`${j.e.id} [${j.c}] ${j.e.ok ? 'no ejecuta' : 'ejecuta'}: ${j.e.p}`);
        host.remove();
      }));
    }
    return { n: jobs.length, fails };
  });
  assert.ok(bad.n >= 300, `solo ${bad.n} pruebas`);
  assert.deepEqual(bad.fails, [], `${bad.fails.length} de ${bad.n} fallan:\n` + bad.fails.join('\n'));
  // la caja de arena avisa de formularios y autofocus bloqueados (por diseño): solo cuentan los errores de la app
  assert.deepEqual((await appErrors()).filter(m => !/sandboxed|cross-origin subframe/.test(m)), []);
  await ctx.close();
});
