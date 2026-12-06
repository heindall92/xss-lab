// XSS Lab · garantías de seguridad del código: aislamiento, sin red y prueba de éxito inofensiva.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const rd = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8');

test('la caja de arena: allow-scripts sin allow-same-origin y CSP sin red', () => {
  const eng = rd('src/engine.js'), sbx = rd('src/sandbox.html');
  assert.match(eng, /setAttribute\("sandbox", "allow-scripts"\)/);
  assert.doesNotMatch(eng + rd("src/app.js"), /sandbox["']?,? ?["'][^"']*allow-same-origin/);
  for (const d of ["default-src 'none'", "connect-src 'none'", "frame-src 'none'", "form-action 'none'", 'img-src data:']) assert.ok(sbx.includes(d), d);
  assert.match(sbx, /e\.source !== parent/);
});

test('ningún reto toca cookies, credenciales, teclado ni red', () => {
  const code = rd('src/data.js') + rd('src/engine.js');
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
