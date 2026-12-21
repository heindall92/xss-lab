// XSS Lab · el motor del asistente sin navegador: contextos, avisos y acuerdo con la chuleta, que sí está probada en la caja de arena.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const rd = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const src = 'const document = {}, addEventListener = () => {};' + ['data', 'engine', 'inspector', 'drills', 'cheat'].map(f => rd(`src/${f}.js`)).join('\n');
const M = new Function('CHEAT_TXT', 'PBOX_TXT', src + '\nreturn { scanJs, coach, reflect, coachFor, SESSIONS, AUDITS, DRILLS, DRILL_ALL, DFIL, CHEAT, CHEAT_CTX };')(rd('src/cheat.txt'), '');
const at = (tpl, P, extra = {}) => { const [pre, post] = tpl.split('@@'); return M.coach({ pre, mid: P, post, P, ...extra }); };
const st = r => r.order.map(k => r.steps[k].st).join(' ');

test('reconoce el contexto en el que cae la entrada', () => {
  for (const [tpl, id] of [['<p>@@</p>', 'html'], ['<input value="@@">', 'attr-dq'], ["<input value='@@'>", 'attr-sq'], ['<input value=@@ x>', 'attr-un'], ['<a href="@@">x</a>', 'url'], ['<textarea>@@</textarea>', 'rcdata'], ['<!-- @@ -->', 'comment'],
    ["<script>var a='@@'</script>", 'js-sq'], ['<script>var a="@@"</script>', 'js-dq'], ['<script>var a=`@@`</script>', 'js-tpl'], ['<script>var a=1;// @@\n</script>', 'js-line'], ['<script>var a=@@;</script>', 'js-code'], ["<a onclick=\"f('@@')\">x</a>", 'js-sq']])
    assert.equal(at(tpl, 'x').ctx.id, id, tpl);
});

test('dice qué falta y qué estorba, paso a paso', () => {
  assert.equal(st(at('<input value="@@">', 'hola')), 'info ok miss wait wait');
  assert.equal(st(at('<input value="@@">', '" onfocus=alert(1) x="')), 'info ok ok ok ok');
  assert.match(at('<p>@@</p>', '<img onerror=alert(1)>').steps.run.t.es, /src=x/);
  assert.match(at('<p>@@</p>', '<img src=x onerror=alert>').steps.proof.t.es, /paréntesis/);
  assert.equal(at('<p>@@</p>', '<script>alert(1)</script>', { inner: true }).steps.run.st, 'extra');
  assert.equal(at('<p>@@</p>', '<script>alert(1)</script>', { csp: "script-src 'nonce-x'" }).steps.run.st, 'extra');
  assert.equal(at('<p>@@</p>', '').ready, false);
});

test('scanJs cuenta comillas, paréntesis y plantillas', () => {
  for (const [c, e] of [["f('a')", null], ["f('a", 'str'], ['f((1)', 'paren-'], ['f(1))', 'paren+'], ['`${f(1)}`', null], ['a/2/f(1)', null], ['/* x', 'block']]) assert.equal(M.scanJs(c).err, e, c);
});

test('las 64 soluciones de los retos de ataque se dan por completas; las inocentes, no', () => {
  let n = 0;
  for (const c of M.SESSIONS.flatMap(s => s.ch)) for (const k of 'ur') {
    const a = M.coachFor(c, c.ref[k], k);
    if (c.kind === 'defense') { assert.equal(a, null); continue; }
    n++; assert.ok(a?.ready, `${c.id}/${k}: ${a?.sum.es}`); assert.ok(!M.coachFor(c, 'hola-canario-123', k)?.ready, c.id);
  }
  assert.equal(n, 64);
  for (const c of M.AUDITS.flatMap(s => s.ch)) assert.equal(M.coachFor(c, 'x', 'u'), null, 'las auditorías son caja negra');
});

test('acuerdo con la chuleta: al menos el 98 % de los payloads probados', () => {
  const wrap = { eval: ['<script>var x="', '"</script>'], st: ["<script>f('", "')</script>"], fn: ['<script>return "', '"</script>'], inner: ['<div>', '</div>'], outer: ['<div>', '</div>'], adjacent: ['<div>', '</div>'], write: ['<div>', '</div>'] };
  let ok = 0, all = 0;
  for (const e of M.CHEAT) for (const c of e.c) {
    if (['info', 'text', 'cspgadget'].includes(c)) continue;
    const d = M.CHEAT_CTX[c]; let o = null;
    if (wrap[c]) o = { pre: wrap[c][0], mid: e.p, post: wrap[c][1], inner: ['inner', 'outer', 'adjacent'].includes(c) };
    else try { o = M.reflect(p => ({ body: d[2](p), csp: d[3] || '' }), e.p, 'u'); } catch { /* sin reflejo */ }
    all++; if (o && M.coach({ P: e.p, ...o }).ready === !!e.ok) ok++;
  }
  assert.ok(all > 400 && ok / all >= 0.98, `${ok} de ${all}`);
});

test('entreno: 9 niveles, 70 ejercicios, ids únicos, textos en los dos idiomas y filtros que existen', () => {
  assert.equal(M.DRILLS.length, 9); assert.equal(M.DRILL_ALL.length, 70);
  assert.equal(new Set(M.DRILL_ALL.map(x => x.id)).size, 70);
  for (const x of M.DRILL_ALL) {
    for (const k of ['t', 'd', 'h', 'w']) assert.ok(x[k]?.es && x[k]?.en, `${x.id}.${k}`);
    assert.ok(x.sol, x.id); assert.ok(x.id.startsWith(x.lv.id + '-'), x.id); if (x.fil) assert.ok(M.DFIL[x.fil], x.id);
    assert.ok(!x.h.es.includes(x.sol) || x.sol.length < 8, `${x.id}: la pista regala la solución`);
  }
});
