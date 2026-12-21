// XSS Lab · modelo de estado (sin navegador): lo que se guarda, lo que se importa y lo que se descarta.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const rd = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const ymd = d => d.toISOString().slice(0, 10);
const M = new Function('ymd', 'const document = {}, addEventListener = () => {}; ' + ['data', 'engine', 'inspector', 'drills', 'state'].map(f => rd(`src/${f}.js`)).join('\n') + '\nindexChallenges(); return { cleanState, emptyState, cleanProfile, ALL_CH, AUDITS, SESSIONS, xpOf, XP_MAX };')(ymd);

test('cleanState conserva las notas de sesión y de auditoría, no solo las de reto', () => {
  const s = M.cleanState({ notes: { s05: 'fuente → sumidero', a01: 'canarios', 's01-buscar': 'ok', inventado: 'fuera' } });
  assert.deepEqual(Object.keys(s.notes).sort(), ['a01', 's01-buscar', 's05']);
});

test('cleanState valida los pasos de la Task Card de auditoría', () => {
  const s = M.cleanState({ steps: { a01: [0, 2, 2, 99, -1, 'x', 1.5], s01: [0], nada: [1] } });
  assert.deepEqual(s.steps, { a01: [0, 2] });
  assert.deepEqual(M.emptyState().steps, {});
});

test('cleanState acepta auditorías en el plan y descarta ids desconocidos', () => {
  const s = M.cleanState({ plan: { '2026-12-06': ['a02', 's01', 'zzz'], 'no-fecha': ['s01'] } });
  assert.deepEqual(s.plan, { '2026-12-06': ['a02', 's01'] });
});

test('XP: 38 retos y la XP máxima cuadra con los niveles', () => {
  assert.equal(M.ALL_CH.length, 38);
  const max = M.ALL_CH.reduce((a, c) => a + (5 + 5 * c.lvl) + (10 + 10 * c.lvl), 0);
  assert.equal(M.XP_MAX(), max);
});

test('el perfil se sanea: texto sin controles, longitudes máximas y valores de lista cerrada', () => {
  const p = M.cleanProfile({ name: '  Ana\u0000\u001b   María\n ' + 'x'.repeat(200), kind: 'admin', role: 'root', color: 'url(javascript:alert(1))', extra: 1 });
  assert.equal(p.name.startsWith('Ana María x'), true);
  assert.equal(p.name.length, 60);
  assert.deepEqual([p.kind, p.role, p.roleOther, p.color], ['', '', '', 'azul']);
  assert.deepEqual(Object.keys(p).sort(), ['color', 'kind', 'name', 'role', 'roleOther']);
  // roleOther solo existe con el rol «otro»
  assert.equal(M.cleanProfile({ role: 'pentester', roleOther: 'x' }).roleOther, '');
  assert.equal(M.cleanProfile({ role: 'other', roleOther: 'Red team' }).roleOther, 'Red team');
});

test('el perfil viaja en el estado: vacío por defecto y validado al importar', () => {
  assert.deepEqual(M.emptyState().profile, { name: '', kind: '', role: '', roleOther: '', color: 'azul' });
  const s = M.cleanState({ profile: { name: 'Lu', kind: 'pro', role: 'appsec', color: 'coral' } });
  assert.deepEqual(s.profile, { name: 'Lu', kind: 'pro', role: 'appsec', roleOther: '', color: 'coral' });
  assert.deepEqual(M.cleanState({ profile: 'nope' }).profile, M.emptyState().profile);
});

test('el color de avatar ámbar del perfil pasa a naranja eléctrico', () => {
  const p = M.cleanProfile({ name: 'Lu', kind: 'pro', role: 'appsec', color: 'ambar' });
  assert.equal(p.color, 'naranja');
});

test('el nombre fijo antiguo del autor no se usa como perfil por defecto', () => {
  assert.equal(M.emptyState().profile.name, '');
  assert.equal(M.cleanProfile({ name: 'Yoandy Ramírez · Huelva' }).name, '');
  assert.equal(M.cleanProfile({ name: 'Ana Ruiz' }).name, 'Ana Ruiz');
});

test('los ejercicios resueltos se validan al importar y no dan XP', () => {
  const s = M.cleanState({ drills: { 'n1-negrita': 5, inventado: 5, 'n1-imagen': 'x', 'n1-script': -1 } });
  assert.deepEqual(s.drills, { 'n1-negrita': 5 });
  assert.deepEqual(M.emptyState().drills, {});
  assert.equal(M.xpOf(s), 0);
});
