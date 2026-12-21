// XSS Lab · el entreno en un navegador real: cada solución vale, una entrada inocente no, y el asistente dice lo mismo que la caja de arena.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { serve, launch, open, go } from './_browser.mjs';

let srv, base, browser;
before(async () => { ({ srv, url: base } = await serve()); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); });
const settled = page => page.waitForFunction(() => /Resuelto|Todavía no/.test(document.querySelector('#run-st')?.textContent || ''), null, { timeout: 8000 });

/* Se lanzan de cuatro en cuatro, cada una en su caja: es la misma función que usa la app, sin pasar por la pantalla. */
test('los 70 ejercicios: la solución pasa, lo inocente no, y el asistente coincide con la caja', async () => {
  const { ctx, page, requests, appErrors } = await open(browser, base);
  const bad = await page.evaluate(async () => {
    const out = [], q = DRILL_ALL.slice(), hold = document.createElement('div'); document.body.append(hold);
    const fire = async (x, P) => { const h = document.createElement('div'); hold.append(h); const hits = await runPage(h, drillPage(x, P)); h.remove(); return { ok: drillWin(x, P, hits, parseInert), log: hits.map(logLine).filter(Boolean).slice(0, 3).join(' | ') }; };
    const one = async x => {
      const tests = [[x.sol, true], [x.fix ? (x.csp ? "script-src 'self'" : 'return "";') : 'hola-canario-123', false]];
      for (const [P, want] of tests) {
        const r = await fire(x, P); if (r.ok !== want) out.push(`${x.id} ${want ? 'no pasa' : 'pasa y no debería'}: ${P} ${r.log}`);
        const c = drillCoach(x, P, parseInert);
        if (!x.fix && !c) out.push(`${x.id}: sin asistente`); else if (c && !!c.ready !== want) out.push(`${x.id}: el asistente dice ${c.ready} con ${P} (${c.sum.es})`);
      }
    };
    await Promise.all([1, 2, 3, 4].map(async () => { while (q.length) await one(q.shift()); }));
    hold.remove(); return out;
  });
  assert.deepEqual(bad, []);
  assert.deepEqual(requests, [], 'ninguna petición fuera del origen');
  assert.deepEqual(await appErrors(), []);
  await ctx.close();
});

test('se resuelve entero con el teclado, se guarda y sobrevive a la recarga', async () => {
  const { ctx, page, appErrors } = await open(browser, base);
  await go(page, '#/entreno'); await page.click('.tr-top .btn');
  await page.waitForSelector('#drill-in'); await page.focus('#drill-in');
  await page.keyboard.type('hola'); await page.keyboard.press('Enter'); await settled(page);
  assert.match(await page.textContent('#run-st'), /Todavía no/);
  await page.fill('#drill-in', '<b>Ana</b>'); await page.keyboard.press('Enter');
  await page.waitForSelector('#dr-win');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'dr-next', 'el foco pasa a «Siguiente»');
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => location.hash === '#/entreno/n1-imagen');
  await page.reload(); await page.waitForSelector('.dr-rail .done');
  await go(page, '#/entreno');
  assert.match(await page.textContent('.tr-n'), /1\/70/);
  assert.deepEqual(await appErrors(), []);
  await ctx.close();
});

test('pista y solución: aparecen al pedirlas y la solución no se escribe sola', async () => {
  const { ctx, page } = await open(browser, base);
  await go(page, '#/entreno/n2'); await page.waitForSelector('#drill-in');
  assert.equal(await page.$('.dr-hint'), null);
  await page.click('[data-act="drill-hint"]'); await page.waitForSelector('.dr-hint');
  await page.click('[data-act="drill-sol"]'); await page.waitForSelector('.dr-sol');
  assert.equal(await page.inputValue('#drill-in'), '');
  await ctx.close();
});

test('asistente en un reto: contexto, lo que falta, listo; sin ejecutar nada en la app; se apaga y se recuerda', async () => {
  const { ctx, page, appErrors } = await open(browser, base);
  await go(page, '#/s/s02/c/s02-valor');
  const rows = () => page.$$eval('.co-rows li', l => l.map(x => x.className));
  const type = async t => { await page.fill('#payload', t); await page.waitForFunction(v => document.querySelector('.co-in').textContent.includes(v), t.slice(-6)); };
  assert.equal((await rows()).length, 5);
  await type('hola');
  assert.deepEqual((await rows()).slice(0, 3), ['co-ctx', 'co-ok', 'co-miss']);
  const h0 = await page.$eval('.coach', e => e.offsetHeight);
  await type('"><img src=x onerror=window.__pwn=1;alert(1)>');
  assert.ok((await rows()).slice(1).every(c => c === 'co-ok'));
  assert.ok(await page.$('.co-sum.ready'));
  assert.ok(Math.abs(await page.$eval('.coach', e => e.offsetHeight) - h0) <= 2, 'el panel no salta al escribir');
  assert.equal(await page.evaluate(() => window.__pwn), undefined); assert.equal(await page.$('.coach img'), null);
  await page.click('[data-act="coach-toggle"]'); assert.equal(await page.isHidden('#co-body'), true);
  await page.reload(); await page.waitForSelector('.coach'); assert.equal(await page.isHidden('#co-body'), true, 'recuerda que está apagado');
  await go(page, '#/a/a01/c/a01-catalogo'); assert.equal(await page.$('.coach'), null, 'las auditorías son caja negra');
  assert.deepEqual(await appErrors(), []);
  await ctx.close();
});

test('el asistente reconoce cada solución de referencia de los retos y no da por buena una entrada inocente', async () => {
  const { ctx, page } = await open(browser, base);
  const bad = await page.evaluate(() => SESSIONS.flatMap(s => s.ch).filter(c => c.kind !== 'defense').flatMap(c => ['u', 'r'].flatMap(k => { const a = coachFor(c, c.ref[k], k), b = coachFor(c, 'hola-canario-123', k); return [!a || !a.ready ? `${c.id}/${k} no reconocida` : '', b && b.ready ? `${c.id}/${k} da por buena la inocente` : ''].filter(Boolean); })));
  assert.deepEqual(bad, []);
  await ctx.close();
});

test('entreno sin desbordes de 320 a 1440 px, en los dos idiomas y con texto largo', async () => {
  for (const [width, lang] of [[320, 'en'], [390, 'es'], [768, 'en'], [1440, 'es']]) {
    const { ctx, page, appErrors } = await open(browser, base, { width, height: 844, lang, theme: width === 390 ? 'light' : 'dark' });
    for (const h of ['#/entreno', '#/entreno/n5', '#/entreno/n9-csp', '#/entreno/n8-base64', '#/s/s03/c/s03-cadena']) {
      await go(page, h); await page.waitForTimeout(40);
      const f = await page.$('#drill-in, #payload'); if (f) await f.fill('"><svg onload=alert(1)>' + 'x'.repeat(400));
      await page.waitForTimeout(60);
      const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      assert.ok(over <= 1, `${h} a ${width}px desborda ${over}px`);
    }
    assert.deepEqual(await appErrors(), []);
    await ctx.close();
  }
});

test('tema claro guardado: se aplica en el <head>, antes de pintar', async () => {
  const { ctx, page } = await open(browser, base, { theme: 'light' });
  const early = await page.evaluate(async () => { const h = await (new DOMParser()).parseFromString(document.documentElement.outerHTML, 'text/html'); return [...h.head.querySelectorAll('script')].length; });
  assert.equal(early, 1);
  await page.addInitScript(() => { if (window.top === window) document.addEventListener('readystatechange', () => { window.__early = window.__early || document.documentElement.dataset.theme; }); new MutationObserver((m, o) => { if (document.body) { window.__atBody = document.documentElement.dataset.theme; o.disconnect(); } }).observe(document, { childList: true, subtree: true }); });
  await page.reload(); await page.waitForSelector('#main h1');
  assert.equal(await page.evaluate(() => window.__atBody), 'light');
  await ctx.close();
});
