// XSS Lab · pruebas de interfaz (v1.1): regresiones de los fallos corregidos y de los componentes nuevos.
// Cada prueba nace de un fallo visto en la auditoría: pestañas vacías, notas que se perdían, filas pegadas, desbordes en móvil…
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { serve, launch, open, go, VIEWS } from './_browser.mjs';

let srv, base, browser;
before(async () => { ({ srv, url: base } = await serve()); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); });

async function fire(page, payload) {
  await page.fill('#payload', payload);
  await page.click('[data-act="run-ch"]');
  await page.waitForFunction(() => /Resuelto|Sin flag|Solved|No flag/.test(document.querySelector('#run-st')?.textContent || ''), null, { timeout: 8000 });
}

test('Liquid Tabs: las pestañas de Sesiones y Recursos tienen texto, valor y filtran', async () => {
  const { ctx, page, appErrors } = await open(browser, base);
  await go(page, '#/sesiones');
  const tabs = await page.$$eval('.lt-tab', els => els.map(e => ({ v: e.dataset.v, t: e.textContent.trim() })));
  assert.deepEqual(tabs.map(t => t.v), ['all', 'doing', 'done', 'todo']);
  assert.ok(tabs.every(t => t.t.length > 1), 'cada pestaña tiene etiqueta visible');
  await page.click('.lt-tab[data-v="done"]');
  await page.waitForFunction(() => document.querySelector('.lt-tab[data-v="done"]').getAttribute('aria-pressed') === 'true');
  assert.equal(await page.$$eval('.lt-card .sesc', l => l.length), 0, 'sin sesiones hechas al empezar');
  await go(page, '#/recursos');
  const all = await page.$$eval('#res-list .lk', l => l.length);
  await page.click('.lt-tab[data-v="tool"]');
  const tools = await page.$$eval('#res-list .lk', l => l.length);
  assert.ok(tools > 0 && tools < all, `el filtro reduce la lista (${tools} de ${all})`);
  assert.equal(await page.$$eval('.lt-tab', els => els.filter(e => e.dataset.v === 'undefined').length), 0);
  assert.deepEqual(await appErrors(), []);
  await ctx.close();
});

test('Respuesta HTML: resalta cada reflejo, distingue codificado y explica el DOM XSS', async () => {
  const { ctx, page, appErrors } = await open(browser, base);
  await go(page, '#/a/a01/c/a01-catalogo');
  await fire(page, 'q=xq1&orden=xo2&vista=xv3');
  await page.click('[data-act="out-tab"][data-v="src"]');
  assert.equal(await page.isHidden('#sbx-host'), true, 'la pestaña oculta la página');
  const raw = await page.$$eval('#src-view .src-pre mark.hl-raw', m => m.map(x => x.textContent).sort());
  assert.deepEqual(raw, ['xo2', 'xq1', 'xv3'], 'los tres canarios aparecen resaltados');
  assert.match(await page.textContent('#src-view .src-req'), /GET\s*\/catalogo\?q=xq1/);
  // Root de s02-titulo: < y " salen codificados → marca «codificada»
  await go(page, '#/s/s02/c/s02-titulo');
  await page.click('[data-act="variant"][data-v="r"]');
  await fire(page, '<b>');
  assert.ok(await page.$('#src-view mark.hl-enc'), 'la entrada codificada se marca como tal');
  assert.match(await page.textContent('#src-view .src-legend'), /codificada/);
  // DOM XSS por el fragmento: la entrada no está en el HTML y la vista lo explica
  await go(page, '#/s/s05/c/s05-hash');
  await fire(page, 'canario77');
  assert.match(await page.textContent('#src-view .src-legend'), /JavaScript del cliente/);
  assert.match(await page.textContent('#src-view .src-req'), /no viaja al servidor/);
  assert.deepEqual(await appErrors(), []);
  await ctx.close();
});

test('Task Card de auditoría: marca pasos, guarda, sobrevive a la recarga y planifica', async () => {
  const { ctx, page, appErrors } = await open(browser, base);
  await go(page, '#/a/a02');
  assert.match(await page.textContent('[data-task-prog]'), /0 de 4/);
  await page.click('label.tsub >> nth=0'); await page.click('label.tsub >> nth=2');
  await page.waitForFunction(() => /2 de 4/.test(document.querySelector('[data-task-prog]').textContent));
  assert.match(await page.textContent('[data-task-f]'), /En curso/);
  await page.click('[data-act="plan-today"]');
  await page.waitForSelector('[data-task-f] .tone-blue');
  await page.reload(); await page.waitForSelector('[data-task]');
  assert.deepEqual(await page.$$eval('[data-step]', l => l.map(i => i.checked)), [true, false, true, false]);
  await go(page, '#/');
  assert.ok(await page.$('.cal-ev a[href="#/a/a02"]'), 'la auditoría aparece en la agenda de hoy');
  assert.match(await page.textContent('[data-cal-status]'), /A02/);
  assert.deepEqual(await appErrors(), []);
  await ctx.close();
});

test('el calendario planifica auditorías desde su selector', async () => {
  const { ctx, page, appErrors } = await open(browser, base);
  await page.selectOption('#plan-in', 'a03');
  await page.click('[data-cal-add] button[type="submit"]');
  await page.waitForSelector('.cal-ev a[href="#/a/a03"]');
  const plan = await page.evaluate(() => JSON.parse(localStorage.getItem('xsslab:v1')).plan);
  assert.ok(Object.values(plan).some(l => l.includes('a03')));
  assert.deepEqual(await appErrors(), []);
  await ctx.close();
});

test('las notas de sesión sobreviven a la recarga (antes cleanState las descartaba)', async () => {
  const { ctx, page } = await open(browser, base);
  await go(page, '#/s/s03');
  await page.fill('textarea[data-note="s03"]', 'Cerrar la cadena con comilla y comentar el resto');
  await page.waitForFunction(() => /guardada/.test(document.querySelector('[data-note-st]').textContent));
  await page.reload(); await page.waitForSelector('textarea[data-note="s03"]');
  assert.equal(await page.inputValue('textarea[data-note="s03"]'), 'Cerrar la cadena con comilla y comentar el resto');
  await ctx.close();
});

test('toasts apilados: como mucho 3 visibles y se pueden descartar deslizando', async () => {
  const { ctx, page } = await open(browser, base, { reduced: false });
  await page.evaluate(() => { for (let i = 1; i <= 5; i++) toast('Aviso ' + i, 'info'); });
  await page.waitForTimeout(450);
  const vis = await page.$$eval('#toasts .toast:not(.out):not(.hidden)', l => l.length);
  assert.equal(vis, 3, 'tres visibles en la pila');
  assert.equal(await page.$$eval('#toasts .toast:not(.hidden)', l => l.at(-1).textContent), 'Aviso 5', 'la más nueva delante');
  const box = await page.locator('#toasts .toast').last().boundingBox();
  await page.mouse.move(box.x + 20, box.y + box.height / 2); await page.mouse.down();
  await page.mouse.move(box.x + 200, box.y + box.height / 2, { steps: 4 }); await page.mouse.up();
  await page.waitForFunction(() => ![...document.querySelectorAll('#toasts .toast')].some(t => t.textContent === 'Aviso 5'), null, { timeout: 3000 });
  await ctx.close();
});

test('sin desbordes horizontales en móvil (390 px) ni en escritorio', async () => {
  for (const [width, height] of [[390, 844], [1440, 900]]) {
    const { ctx, page } = await open(browser, base, { width, height });
    for (const h of [...VIEWS.map(v => v[0]), '#/s/s05/c/s05-mensaje', '#/a/a01/c/a01-catalogo']) {
      await go(page, h);
      const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      assert.ok(over <= 1, `${h} a ${width}px desborda ${over}px`);
    }
    await ctx.close();
  }
});

test('el selector Usuario/Root no se parte en móvil y las filas de reto separan título y metadatos', async () => {
  const { ctx, page } = await open(browser, base, { width: 390, height: 844 });
  await go(page, '#/s/s03/c/s03-cadena');
  const tops = await page.$$eval('.lab-main .seg button', l => l.map(b => Math.round(b.getBoundingClientRect().top)));
  assert.equal(new Set(tops).size, 1, 'los dos botones en la misma línea');
  await go(page, '#/s/s05');
  const r = await page.$eval('.chrow .ch-t', el => { const [b, m] = el.children; return b.getBoundingClientRect().bottom <= m.getBoundingClientRect().top + 1; });
  assert.ok(r, 'los metadatos van debajo del título');
  await ctx.close();
});

test('la barra superior cabe entera de 320 a 480 px: ningún control queda recortado', async () => {
  for (const width of [320, 360, 390, 480]) {
    const { ctx, page } = await open(browser, base, { width, height: 800 });
    await go(page, '#/');
    const cut = await page.evaluate(() => {
      const box = document.querySelector('.top-in').getBoundingClientRect();
      return [...document.querySelectorAll('.top-in a, .top-in button, .top-in .saved')].filter(e => e.offsetParent)
        .filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > box.right + 0.5 || r.left < box.left - 0.5); })
        .map(e => e.getAttribute('aria-label') || e.className);
    });
    assert.deepEqual(cut, [], `a ${width}px quedan fuera: ${cut.join(', ')}`);
    assert.equal(await page.$eval('.mtop', a => a.textContent.trim()), 'XSS Lab', 'la marca conserva su nombre accesible');
    await ctx.close();
  }
});

test('con teclado las pestañas saltan sin animar; con ratón se animan', async () => {
  const { ctx, page } = await open(browser, base, { reduced: false });
  await go(page, '#/recursos');
  const gap = () => page.evaluate(() => {
    const r = document.querySelector('.ltabs'), b = r.querySelector('.lt-blob').getBoundingClientRect(), t = r.querySelector('.lt-tab[aria-pressed="true"]').getBoundingClientRect();
    return Math.abs(b.left - t.left) + Math.abs(b.right - t.right);
  });
  await page.focus('.ltabs .lt-tab[aria-pressed="true"]');
  await page.keyboard.press('ArrowRight');
  assert.ok(await gap() < 1, 'con flechas la píldora llega al instante');
  await page.click('.ltabs .lt-tab:last-child');
  assert.ok(await gap() > 1, 'con ratón la píldora viaja');
  await ctx.close();
});

test('Respuesta HTML pinta el payload como texto en la app: nunca se ejecuta fuera de la caja', async () => {
  const { ctx, page, appErrors } = await open(browser, base);
  await go(page, '#/s/s01/c/s01-buscar');
  await fire(page, '<img src=x id=pwn onerror="window.__pwn=1"><svg onload="window.__pwn=2">');
  await page.click('[data-act="out-tab"][data-v="src"]');
  await page.waitForTimeout(300);
  assert.equal(await page.evaluate(() => window.__pwn), undefined, 'el código no corre en el origen de la app');
  assert.equal(await page.$('#src-view img, #src-view svg:not(.ic), #pwn'), null, 'no se crean elementos a partir del payload');
  assert.match(await page.textContent('#src-view .src-pre'), /<img src=x id=pwn onerror=/);
  assert.deepEqual(await appErrors(), []);
  await ctx.close();
});

test('perfil: se edita, se guarda, se ve en la barra lateral y un nombre con HTML se pinta como texto', async () => {
  const { ctx, page, appErrors } = await open(browser, base);
  await go(page, '#/');
  assert.match(await page.textContent('[data-acct]'), /Crea tu perfil/);
  assert.doesNotMatch(await page.textContent('.side'), /Yoandy/, 'la barra lateral ya no muestra al autor como si fuera quien estudia');
  await page.click('[data-acct]');
  await page.waitForSelector('#pf-name');
  await page.fill('#pf-name', 'Ana <img src=x onerror=window.__pwn=1> Ruiz');
  await page.click('.pchip:has(input[value="pro"])');
  assert.equal(await page.isVisible('#pf-other'), false, '«¿Cuál es tu rol?» solo aparece con el rol «otro»');
  await page.selectOption('#pf-role', 'other');
  assert.equal(await page.isVisible('#pf-other'), true, 'el rol «otro» pide cuál');
  await page.fill('#pf-other', 'Red team');
  await page.click('.pf-sw:has(input[value="coral"])');
  assert.match(await page.textContent('[data-pf-saved]'), /Guardado/);
  const acct = await page.$eval('[data-acct]', a => ({ t: a.textContent.replace(/\s+/g, ' '), av: a.querySelector('.av').className, ini: a.querySelector('.av').textContent }));
  assert.match(acct.t, /Ana <img src=x onerror=window.__pwn=1> Ruiz/);
  assert.match(acct.t, /Red team · Profesional/);
  assert.match(acct.av, /av-coral/);
  assert.equal(acct.ini, 'A<');
  assert.equal(await page.evaluate(() => window.__pwn), undefined);
  assert.equal(await page.$('.side img, [data-pf-card] img'), null, 'el nombre no crea elementos');
  // persiste al recargar y sobrevive a «Borrar progreso»
  await page.reload(); await go(page, '#/perfil');
  assert.equal(await page.inputValue('#pf-name'), 'Ana <img src=x onerror=window.__pwn=1> Ruiz');
  await go(page, '#/ajustes'); await page.click('[data-act="reset"]');
  await page.fill('#cTyped', 'BORRAR'); await page.click('#cOk');
  assert.match(await page.textContent('[data-acct]'), /Ana/);
  // vaciar perfil
  await go(page, '#/perfil'); await page.click('[data-act="pf-clear"]'); await page.click('#cOk');
  assert.match(await page.textContent('[data-acct]'), /Crea tu perfil/);
  assert.deepEqual(await appErrors(), []);
  await ctx.close();
});

test('perfil en móvil: el avatar de la barra superior abre el perfil, y desde ahí se llega a Ajustes y Acerca de', async () => {
  const { ctx, page } = await open(browser, base, { width: 320, height: 700 });
  await go(page, '#/');
  await page.click('[data-macct]');
  await page.waitForSelector('#pf-name');
  assert.equal(await page.$eval('[data-macct]', a => a.getAttribute('aria-current')), 'page');
  assert.ok(await page.isVisible('.pf-links a[href="#/ajustes"]'));
  assert.ok(await page.isVisible('.pf-links a[href="#/acerca"]'));
  const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  assert.ok(over <= 1, `el perfil desborda ${over}px a 320px`);
  await ctx.close();
});

test('chuleta: busca, filtra por familia y grupo, cuenta, copia y limpia filtros', async () => {
  const { ctx, page, appErrors, requests } = await open(browser, base);
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: new URL(base).origin });
  await go(page, '#/contextos');
  const total = await page.$$eval('#cs-results .cs-row', l => l.length);
  assert.ok(total >= 300, `la chuleta lista todo (${total})`);
  assert.equal(await page.isVisible('#cs-clear'), false, 'sin filtros no hay botón de limpiar');
  const count = () => page.textContent('#cs-count');
  assert.match(await count(), new RegExp(`${total} de ${total}`));
  await page.fill('#cs-q', 'svg');
  const nSvg = await page.$$eval('#cs-results .cs-row', l => l.length);
  assert.ok(nSvg > 5 && nSvg < total, `la búsqueda reduce (${nSvg} de ${total})`);
  // La búsqueda también mira la nota en el otro idioma, así que unas pocas filas pueden no mostrar «svg» a la vista.
  const sin = await page.$$eval('#cs-results .cs-row', l => l.filter(r => !/svg/i.test(r.textContent)).length);
  assert.ok(sin <= nSvg * 0.1, `casi todas las filas muestran «svg» (${sin} sin él de ${nSvg})`);
  assert.match(await count(), new RegExp(`${nSvg} de ${total}`));
  assert.equal(await page.isVisible('#cs-clear'), true);
  await page.fill('#cs-q', 'zzzz-no-existe-zzzz');
  assert.equal(await page.$$eval('#cs-results .cs-row', l => l.length), 0);
  assert.ok((await page.textContent('#cs-results')).trim().length > 5, 'el estado vacío explica qué pasó');
  await page.click('#cs-clear');
  assert.equal(await page.$$eval('#cs-results .cs-row', l => l.length), total, 'limpiar restaura la lista');
  assert.equal(await page.inputValue('#cs-q'), '');
  const groups = await page.$$eval('#cs-chips [data-act="cs-group"]', l => l.map(b => b.dataset.v));
  assert.ok(groups.length > 10, 'hay un chip por grupo');
  await page.click(`#cs-chips [data-act="cs-group"][data-v="${groups[1]}"]`);
  const nG = await page.$$eval('#cs-results .cs-row', l => l.length);
  assert.ok(nG > 0 && nG < total, `el grupo filtra (${nG})`);
  await page.click('#cs-clear');
  const first = await page.$eval('#cs-results .cs-row', r => r.querySelector('.cs-code').textContent);
  await page.click('#cs-results .cs-row [data-act="cs-copy"]');
  await page.waitForFunction(() => /copiado|copied/i.test(document.querySelector('.toast')?.textContent || ''));
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), first, 'el portapapeles recibe el payload exacto');
  assert.deepEqual(await appErrors(), []);
  assert.deepEqual(requests, [], 'sin peticiones externas');
  await ctx.close();
});

test('lista del profe: carga, busca, cuenta, copia y se pinta solo como texto', async () => {
  const { ctx, page, appErrors, requests } = await open(browser, base);
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: new URL(base).origin });
  await go(page, '#/contextos');
  await page.click('.lt-tab[data-act="cs-tab"][data-v="profe"]');
  await page.waitForSelector('#cs-profe:not([hidden])');
  await page.waitForSelector('#pb-view .pb-code');
  assert.equal(await page.isVisible('#cs-lab'), false);
  assert.equal(await page.isVisible('#cs-profe'), true);
  const src = await page.textContent('#cs-profe .cs-source');
  assert.match(src, /payload-box/);
  assert.match(src, /All-In-One/);
  assert.match(src, /MIT/);
  const totalTxt = await page.textContent('#pb-count');
  const total = Number((totalTxt.match(/(\d+)\s+de\s+(\d+)/) || [])[2]);
  assert.ok(total >= 1000, `la lista carga (${totalTxt})`);
  assert.match(totalTxt, new RegExp(`${total} de ${total}`));
  assert.equal(await page.$$eval('#pb-view img, #pb-view script, #pb-view iframe, #pb-view audio, #pb-view object', l => l.length), 0, 'no se materializan etiquetas de la lista');
  assert.equal(await page.$eval('#pb-view .pb-code', el => el.childElementCount), 0, 'cada línea es solo texto');
  const sample = await page.$eval('#pb-view .pb-code', el => el.textContent);
  assert.ok(/[<>]/.test(sample), 'un payload con markup se ve como texto');
  await page.fill('#pb-q', 'onerror');
  await page.waitForFunction(total => {
    const m = (document.querySelector('#pb-count')?.textContent || '').match(/(\d+)\s+de\s+(\d+)/);
    return m && Number(m[1]) > 0 && Number(m[1]) < total;
  }, total);
  const nOn = Number((await page.textContent('#pb-count')).match(/(\d+)/)[1]);
  assert.ok(nOn > 0 && nOn < total, `la búsqueda reduce (${nOn} de ${total})`);
  await page.fill('#pb-q', 'zzzz-no-existe-zzzz');
  await page.waitForSelector('#pb-empty');
  assert.ok((await page.textContent('#pb-empty')).trim().length > 5);
  await page.click('#pb-clear');
  await page.waitForSelector('#pb-view .pb-code');
  assert.equal(await page.inputValue('#pb-q'), '');
  assert.match(await page.textContent('#pb-count'), new RegExp(`${total} de ${total}`));
  const first = await page.$eval('#pb-view .pb-code', r => r.textContent);
  await page.click('#pb-view [data-act="pb-copy"]');
  await page.waitForFunction(() => /copiado|copied/i.test(document.querySelector('.toast')?.textContent || ''));
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), first, 'el portapapeles recibe la línea exacta');
  assert.equal(await page.$$eval('#pb-view img, #pb-view script, #pb-view iframe', l => l.length), 0);
  assert.deepEqual(await appErrors(), []);
  assert.deepEqual(requests, [], 'sin peticiones externas');
  await ctx.close();
});
