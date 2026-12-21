// XSS Lab · garantías de seguridad del código: aislamiento, sin red y prueba de éxito inofensiva.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';

const rd = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8');

test('la caja de arena: allow-scripts sin allow-same-origin y CSP sin red', () => {
  const eng = rd('src/engine.js'), sbx = rd('src/sandbox.html');
  assert.match(eng, /setAttribute\("sandbox", "allow-scripts"\)/);
  assert.doesNotMatch(eng + rd("src/app.js"), /sandbox["']?,? ?["'][^"']*allow-same-origin/);
  for (const d of ["default-src 'none'", "connect-src 'none'", "frame-src 'none'", "form-action 'none'", 'img-src data:']) assert.ok(sbx.includes(d), d);
  assert.match(sbx, /e\.source !== parent/);
});

test('ningún reto toca cookies, credenciales, teclado ni red', () => {
  const code = rd('src/data.js') + rd('src/engine.js') + rd('src/inspector.js') + rd('src/drills.js') + rd('src/cheat.js') + rd('src/cheat.txt');
  for (const re of [/document\.cookie/, /\bfetch\(/, /XMLHttpRequest/, /sendBeacon/, /new Image\(\)\.src\s*=/, /WebSocket/, /addEventListener\(["']key/, /localStorage\./, /colector|collector|exfil/i]) {
    const hit = code.split('\n').find(l => re.test(l) && !/^\s*(\/\/|\*|\/\*)/.test(l) && !/\bL\("/.test(l) && !/new Image\(\); i\.src/.test(l));
    assert.equal(hit, undefined, `${re} aparece en: ${hit}`);
  }
});

test('la app compila sin recursos externos y con CSP por hash', async () => {
  const { build } = await import('../scripts/build.mjs');
  const html = build();
  assert.match(html, /script-src 'sha256-/);
  assert.match(html, /connect-src 'none'/);
  // Cada <script> en línea tiene su hash en la CSP: el del tema (en el <head>) y el de la app.
  const csp = /Content-Security-Policy" content="([^"]+)"/.exec(html)[1], blocks = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
  assert.equal(blocks.length, 2);
  for (const b of blocks) assert.ok(csp.includes(createHash('sha256').update(b, 'utf8').digest('base64')), 'script sin hash');
  assert.match(html, /frame-src 'self'/);
});

test('sin restos de ZAP Lab y con la licencia propietaria', () => {
  for (const f of ['src/app.js', 'src/core.js', 'src/state.js', 'src/style.css', 'src/pin.css', 'src/index.html', 'src/sandbox.html', 'SECURITY.md', 'README.md', 'package.json', 'vercel.json']) {
    if (!existsSync(new URL('../' + f, import.meta.url))) continue;
    assert.doesNotMatch(rd(f), /zap-lab\.html|ZAP Lab ·|zaplab:/i, f);
  }
  assert.match(rd('LICENSE'), /^XSS Lab · Licencia propietaria/);
  assert.match(rd('LICENSE'), /XSS Lab · Proprietary licence/);
});

test('el comprobador de enlaces detecta redirecciones blandas a la portada', async () => {
  const { softRedirect } = await import('../scripts/links.mjs');
  const deep = 'https://owasp.org/www-project-web-security-testing-guide/latest/4-Web_Application_Security_Testing/11-Client-side_Testing/';
  assert.equal(softRedirect(deep, 'https://wstg.owasp.org/'), true);
  assert.equal(softRedirect(deep, deep), false);
  assert.equal(softRedirect('https://wstg.owasp.org/v4.2/a/b/', 'https://wstg.owasp.org/v4.2/a/b/c/'), false);
  assert.equal(softRedirect('https://portswigger.net/', 'https://portswigger.net/web-security'), false);
});

test('sin ocre: ningún tono ocre/ámbar/mostaza en estilos ni código, y el naranja eléctrico existe', () => {
  const src = ['src/style.css', 'src/pin.css', 'src/core.js', 'src/app.js', 'src/about.js', 'src/data.js', 'src/profile.js', 'src/state.js', 'src/inspector.js', 'src/drills.js', 'src/train.js'].map(rd).join('\n');
  // «ambar» solo se admite como origen de la migración del color de avatar del perfil.
  const scan = src.replace(/o\.color === "ambar" \? "naranja"/g, '');
  for (const bad of ['#ffb020', '#7a4100', '#f0c05a', '#553800', '#664400', '#ffc163', '#8a4b00', 'rgb(240 192 90', 'rgb(122 82 0', 'tone-amber', 'av-ambar', 'ocre', 'amber', 'ambar', 'ámbar', 'mostaza', 'mustard'])
    assert.ok(!scan.toLowerCase().includes(bad), `queda «${bad}»`);
  const css = rd('src/style.css');
  assert.match(css, /\[data-accent="naranja"\]\s*\{[^}]*#ff7a1a/i, 'naranja eléctrico en modo oscuro');
  assert.match(css, /\[data-theme="light"\]\[data-accent="naranja"\]\s*\{[^}]*--accent-fill:\s*#ff6a00/i, 'naranja eléctrico en modo claro');
  assert.match(rd('src/core.js'), /\["naranja", "Naranja eléctrico", "Electric orange"\]/);
});

test('la chuleta enlaza y atribuye la lista de payload-box, y el README lo dice', () => {
  const app = rd('src/app.js'), readme = rd('README.md'), txt = rd('src/cheat.txt');
  assert.match(app, /payload-box\/xss-payload-list/);
  assert.match(app, /All-In-One\.txt/);
  assert.match(readme, /payload-box\/xss-payload-list/);
  assert.match(readme, /All-In-One\.txt/);
  assert.match(readme, /licencia/i);
  assert.match(txt, /no se copia/i);
  const pbox = rd('src/data/payload-box-all-in-one.txt');
  assert.match(pbox, /xss-lab-author: payload-box/);
  assert.match(pbox, /MIT/);
  assert.match(app, /Lista del profe/);
});

test('la versión es 1.4.0 en package.json, el lock y el CHANGELOG', () => {
  const pkg = JSON.parse(rd('package.json')), lock = JSON.parse(rd('package-lock.json'));
  assert.equal(pkg.version, '1.4.0');
  assert.equal(lock.version, '1.4.0');
  assert.equal(lock.packages[''].version, '1.4.0');
  assert.match(rd('CHANGELOG.md'), /^## 1\.4\.0\b/m);
  assert.match(rd('CHANGELOG.md'), /^## 1\.2\.0\b/m);
});
