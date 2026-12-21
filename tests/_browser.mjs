// XSS Lab · utilidades de las pruebas en navegador (Playwright + Chromium).
// Sirve dist/ en un puerto local (la caja de arena necesita http, no file://) y bloquea cualquier otra red.
import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { join, resolve, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

export const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const DIST = join(ROOT, 'dist');
export const VIEWS = [['#/', 'Resumen'], ['#/sesiones', 'Sesiones'], ['#/s/s01', 'Sesión'], ['#/entreno', 'Entreno'], ['#/entreno/n1-negrita', 'Ejercicio'], ['#/auditoria', 'Auditoría'], ['#/a/a01', 'Auditoría'], ['#/contextos', 'Contextos'], ['#/recursos', 'Recursos'], ['#/wstg', 'WSTG'], ['#/ajustes', 'Ajustes'], ['#/acerca', 'Acerca de'], ['#/perfil', 'Perfil']];

export function serve() {
  if (!existsSync(join(DIST, 'index.html'))) throw new Error('Falta dist/: ejecuta «npm run build»');
  const srv = createServer((req, res) => {
    const p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const f = join(DIST, p === '/' ? 'index.html' : p.replace(/^\/+/, ''));
    if (!f.startsWith(DIST) || !existsSync(f)) { res.writeHead(404); return res.end('404'); }
    res.writeHead(200, { 'content-type': extname(f) === '.html' ? 'text/html; charset=utf-8' : 'application/octet-stream' });
    res.end(readFileSync(f));
  });
  return new Promise(ok => srv.listen(0, '127.0.0.1', () => ok({ srv, url: `http://127.0.0.1:${srv.address().port}/` })));
}

export async function launch() {
  return chromium.launch({ headless: true, executablePath: process.env.PW_CHROMIUM || undefined });
}

/** Abre la app en un contexto nuevo. Devuelve { ctx, page, errors, requests }. */
export async function open(browser, base, { width = 1440, height = 900, theme = 'dark', lang = 'es', reduced = true } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height }, colorScheme: theme === 'light' ? 'light' : 'dark', locale: lang === 'en' ? 'en-GB' : 'es-ES', reducedMotion: reduced ? 'reduce' : 'no-preference', acceptDownloads: true });
  const requests = [];
  const origin = new URL(base).origin;
  await ctx.route(u => !String(u).startsWith(origin), r => { requests.push(r.request().url()); return r.abort(); });
  await ctx.addInitScript(([t, l]) => { if (window.top !== window) return; addEventListener('error', e => (window.__appErrors = window.__appErrors || []).push(String(e.message))); if (!localStorage.getItem('xsslab:settings')) localStorage.setItem('xsslab:settings', JSON.stringify({ theme: t, lang: l, accent: 'azul' })); }, [theme, lang]);
  const page = await ctx.newPage();
  const errors = [];
  // Solo cuentan los errores de la APP. Los de la caja de arena (sandbox.html) son parte de los retos.
  // pageerror también recoge los errores de la caja de arena (son parte de los retos): los de la app se leen de __appErrors.
  page.on('console', m => { if (m.type() !== 'error') return; const loc = m.location()?.url || ''; if (/\/sandbox(\.html)?([?#]|$)/.test(loc) || (!loc && /'unsafe-eval' data:|trusted-types|Trusted Type/.test(m.text()))) return; /* CSP de la caja de arena */ errors.push('console: ' + m.text() + ' @ ' + loc); });
  await page.goto(base);
  await page.waitForSelector('#main h1');
  const appErrors = async () => [...errors, ...(await page.evaluate(() => window.__appErrors || []))];
  return { ctx, page, errors, requests, appErrors };
}

export async function go(page, hash) {
  await page.evaluate(h => { location.hash = h; }, hash);
  await page.waitForFunction(h => (location.hash || '#/') === h && document.querySelector('#main h1'), hash);
}
