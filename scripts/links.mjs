// XSS Lab · comprueba que cada enlace del contenido (recursos, pruebas WSTG y el ecosistema de «Acerca de») responde 2xx o 3xx
// y que no es una «redirección blanda»: una página profunda que acaba en la portada del sitio responde 200, pero el enlace está roto.
// (Así se escondieron todos los enlaces WSTG «latest» hasta la v1.1.)
// Los perfiles del autor (LinkedIn, Hack The Box) no entran: rechazan a los robots aunque funcionen.
// Uso: node scripts/links.mjs   (necesita red; no forma parte de la compilación)
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const { RES, WSTG_T } = new Function('const F = {}; ' + readFileSync(join(ROOT, 'src/data.js'), 'utf8') + '\nreturn { RES, WSTG_T };')();
const ECO_ALL = new Function(readFileSync(join(ROOT, 'src/about.js'), 'utf8') + '\nreturn ECO_ALL;')();
const urls = [...new Set([...Object.values(RES).map(r => r.u), ...Object.values(WSTG_T).map(w => w.u), ...ECO_ALL.flatMap(x => [x.app, x.repo]).filter(Boolean)])];
const UA = { 'user-agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140 Safari/537.36' };
const depth = u => new URL(u).pathname.split('/').filter(Boolean).length;
// Redirección blanda: la URL final tiene ≤1 segmento de ruta y la pedida tenía ≥2 (p. ej. /v4.2/4-Web…/ → /).
export const softRedirect = (asked, final) => final !== asked && depth(asked) >= 2 && depth(final) <= 1;
async function check(u) {
  for (const method of ['HEAD', 'GET']) {
    try {
      const r = await fetch(u, { method, headers: UA, redirect: 'follow', signal: AbortSignal.timeout(20000) });
      if (r.ok && softRedirect(u, r.url)) return `soft→${r.url}`;
      if (r.ok) return r.status; if (method === 'GET') return r.status;
    }
    catch (e) { if (method === 'GET') return e.name; }
  }
}
// Solo se ejecuta como script; los tests importan softRedirect sin lanzar peticiones.
if (process.argv[1] === fileURLToPath(import.meta.url)) {
const bad = [];
for (let i = 0; i < urls.length; i += 8) {
  const part = urls.slice(i, i + 8), st = await Promise.all(part.map(check));
  part.forEach((u, j) => { if (!(typeof st[j] === 'number' && st[j] < 400)) bad.push(`${st[j]}  ${u}`); });
}
console.log(`${urls.length} enlaces · ${urls.length - bad.length} bien`);
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
}
