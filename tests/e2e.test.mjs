// XSS Lab · pruebas de extremo a extremo: cada reto se resuelve con su solución de referencia (usuario y root),
// una entrada inocente no da flag, la app no hace peticiones fuera y no hay errores en la consola de la app.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { serve, launch, open, go, VIEWS } from './_browser.mjs';

let srv, base, browser;
before(async () => { ({ srv, url: base } = await serve()); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); });

async function fire(page, payload) {
  await page.fill('#payload', payload);
  const before = await page.evaluate(() => JSON.stringify(JSON.parse(localStorage.getItem('xsslab:v1') || '{}').flags || {}));
  await page.click('[data-act="run-ch"]');
  await page.waitForFunction(() => /Resuelto|Sin flag|Solved|No flag/.test(document.querySelector('#run-st')?.textContent || ''), null, { timeout: 8000 });
  const st = await page.textContent('#run-st');
  const log = await page.textContent('#clog');
  return { solved: /Resuelto|Solved/.test(st), log, before };
}

// Cuatro navegadores en paralelo, cada uno con su parte de los retos y su propio almacenamiento: mismas comprobaciones, un cuarto del tiempo.
test('cada reto se resuelve con su referencia y no con una entrada inocente', async () => {
  const results = [], PARTS = 4;
  const part = async n => {
    const { ctx, page, requests, appErrors } = await open(browser, base);
    const list = (await page.evaluate(() => [...SESSIONS.map(s => s.ch.map(c => ({ sid: s.id, cid: c.id, a: false, ref: c.ref }))), ...AUDITS.map(s => s.ch.map(c => ({ sid: s.id, cid: c.id, a: true, ref: c.ref })))].flat())).filter((_, i) => i % PARTS === n);
    for (const c of list) {
      await go(page, `${c.a ? '#/a/' : '#/s/'}${c.sid}/c/${c.cid}`);
      for (const k of ['u', 'r']) {
        await page.click(`[data-act="variant"][data-v="${k}"]`);
        const benign = await fire(page, 'hola-canario-123');
        assert.equal(benign.solved, false, `${c.cid}/${k}: una entrada inocente no debería resolverlo`);
        const r = await fire(page, c.ref[k]);
        results.push(`${r.solved ? 'OK ' : 'FAIL'} ${c.cid}/${k}  ${r.log.split('\n').slice(0, 2).join(' | ')}`);
        assert.ok(r.solved, `${c.cid}/${k} no se resuelve con su referencia: ${c.ref[k]}\n${r.log}`);
      }
    }
    const flags = await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('xsslab:v1')); return Object.values(s.flags).reduce((a, f) => a + (f.u ? 1 : 0) + (f.r ? 1 : 0), 0); });
    assert.equal(flags, list.length * 2, 'todas las flags capturadas');
    assert.deepEqual(requests, [], 'ninguna petición fuera del origen');
    assert.deepEqual(await appErrors(), [], 'sin errores en la consola de la app');
    await ctx.close();
    return flags;
  };
  const got = await Promise.all(Array.from({ length: PARTS }, (_, n) => part(n)));
  assert.equal(got.reduce((a, b) => a + b, 0), 76);
  console.log(results.sort().join('\n'));
});

test('todas las vistas cargan sin errores, en ES y EN', async () => {
  for (const lang of ['es', 'en']) {
    const { ctx, page, requests, appErrors } = await open(browser, base, { lang });
    for (const [h] of VIEWS) { await go(page, h); assert.ok((await page.textContent('#main h1')).trim().length > 0, h); }
    await page.keyboard.press('Control+k'); await page.waitForSelector('.scard'); await page.keyboard.type('dom'); await page.keyboard.press('Escape'); await page.keyboard.press('Escape');
    await page.keyboard.press('?'); await page.waitForSelector('.modal'); await page.keyboard.press('Escape');
    assert.deepEqual(await appErrors(), []); assert.deepEqual(requests, []);
    await ctx.close();
  }
});

test('exportar, importar y borrar con confirmación', async () => {
  const { ctx, page, appErrors } = await open(browser, base);
  await page.evaluate(() => { localStorage.setItem('xsslab:v1', JSON.stringify({ v: 1, flags: { 's01-buscar': { u: Date.now() } }, hints: {}, notes: {}, plan: {}, log: [], updated: 1 })); });
  await page.reload(); await page.waitForSelector('#main h1');
  await go(page, '#/ajustes');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('[data-act="export"]')]);
  const path = join(tmpdir(), 'xss-lab-prueba-' + Date.now() + '.json'); await dl.saveAs(path);
  assert.equal(JSON.parse(readFileSync(path, 'utf8')).app, 'xss-lab');
  await page.click('[data-act="reset"]');
  await page.waitForSelector('#cTyped');
  assert.equal(await page.isDisabled('#cOk'), true, 'el borrado exige escribir la palabra');
  await page.fill('#cTyped', 'BORRAR'); await page.click('#cOk');
  await page.waitForFunction(() => Object.keys(JSON.parse(localStorage.getItem('xsslab:v1')).flags).length === 0);
  const [fc] = await Promise.all([page.waitForEvent('filechooser'), page.click('.dz')]);
  await fc.setFiles(path);
  await page.waitForSelector('#cOk'); await page.click('#cOk');
  await page.waitForFunction(() => !!JSON.parse(localStorage.getItem('xsslab:v1')).flags['s01-buscar'], null, { timeout: 5000 }).catch(() => {});
  const back = await page.evaluate(() => !!JSON.parse(localStorage.getItem('xsslab:v1')).flags['s01-buscar']);
  assert.ok(back, 'la copia importada recupera la flag');
  assert.deepEqual(await appErrors(), []);
  await ctx.close();
});
