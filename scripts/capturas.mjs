// XSS Lab · capturas de QA (claro, oscuro y móvil). Uso: npm run build && npm run capturas [-- carpeta]
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { serve, launch, open, go } from '../tests/_browser.mjs';
// Por defecto escribe en docs/img/readme, que es lo que enlaza el README.
const OUT = process.argv[2] || fileURLToPath(new URL('../docs/img/readme', import.meta.url));
mkdirSync(OUT, { recursive: true });
const { srv, url } = await serve(); const browser = await launch();
const shots = [];
// Los avisos (toasts) se ocultan solo durante la captura: tapan contenido y no son el objeto de la imagen.
const toasts = (page, v) => page.evaluate(v => { const t = document.getElementById('toasts'); if (t) t.style.visibility = v; }, v);
async function shoot(page, name) { const f = `${OUT}/${name}.png`; await toasts(page, 'hidden'); await page.screenshot({ path: f }); await toasts(page, ''); shots.push(f); }
async function solveOne(page, hash, payload, variant = 'u') {
  await go(page, hash); await page.click(`[data-act="variant"][data-v="${variant}"]`);
  await page.fill('#payload', payload); await page.click('[data-act="run-ch"]');
  await page.waitForFunction(() => /Resuelto|Sin flag|Solved|No flag/.test(document.querySelector('#run-st')?.textContent || ''));
  await page.waitForTimeout(300);
}
async function drill(page, id, text, fire) {
  await go(page, '#/entreno/' + id); await page.waitForSelector(`#drill-in[data-id="${id}"]`); await page.fill('#drill-in', text); await page.waitForTimeout(120);
  if (fire) { await page.press('#drill-in', 'Enter'); await page.waitForFunction(() => /Resuelto|Todavía no/.test(document.querySelector('#run-st')?.textContent || '')); await page.waitForTimeout(150); }
}
const jobs = [];   // cada bloque abre su propio contexto: se hacen a la vez
for (const theme of ['dark', 'light']) jobs.push(async () => {
  const { ctx, page } = await open(browser, url, { theme, reduced: true });
  await drill(page, 'n1-negrita', '<b>Ana</b>', true); await drill(page, 'n1-imagen', '<img src=x>', true);
  await solveOne(page, '#/s/s01/c/s01-buscar', '<script>alert(1)</script>');
  await solveOne(page, '#/s/s05/c/s05-hash', '<img src=x onerror=alert(1)>');
  await go(page, '#/'); await shoot(page, `${theme}-resumen`);
  await go(page, '#/s/s05'); await shoot(page, `${theme}-sesion`);
  await solveOne(page, '#/s/s02/c/s02-valor', '" onfocus=alert(1) x="', 'r'); await shoot(page, `${theme}-reto`);
  await page.click('[data-act="out-tab"][data-v="src"]'); await page.waitForSelector('#src-view:not([hidden])'); await page.waitForTimeout(250); await shoot(page, `${theme}-respuesta`);
  await go(page, '#/a/a01'); await shoot(page, `${theme}-auditoria`);
  await go(page, '#/contextos'); await shoot(page, `${theme}-contextos`);
  await page.click('.lt-tab[data-act="cs-tab"][data-v="profe"]'); await page.waitForSelector('#pb-view .pb-row, #pb-view #pb-list'); await page.waitForTimeout(250); await shoot(page, `${theme}-lista-profe`);
  await page.click('.lt-tab[data-act="cs-tab"][data-v="lab"]');
  await solveOne(page, '#/s/s10/c/s10-unicode', '<img src=x onerror=&#97;lert(1)>'); await shoot(page, `${theme}-reto-nuevo`);
  await go(page, '#/recursos'); await shoot(page, `${theme}-recursos`);
  await go(page, '#/ajustes'); await shoot(page, `${theme}-ajustes`);
  await page.keyboard.press('?'); await page.waitForSelector('.modal'); await page.waitForTimeout(250); await shoot(page, `${theme}-ayuda`); await page.keyboard.press('Escape');
  await go(page, '#/perfil'); await page.fill('#pf-name', 'Ana Ruiz'); await page.click('.pchip:has(input[value="student"])'); await page.selectOption('#pf-role', 'pentester'); await page.click('.pf-sw:has(input[value="turquesa"])'); await page.waitForTimeout(150); await shoot(page, `${theme}-perfil`);
  await go(page, '#/entreno'); await shoot(page, `${theme}-entreno`);
  await drill(page, 'n3-foco', 'x onfocus=alert(1)', true); await shoot(page, `${theme}-ejercicio`);
  await go(page, '#/s/s03/c/s03-cadena'); await page.click('[data-act="variant"][data-v="u"]'); await page.fill('#payload', "';alert(1)"); await page.waitForTimeout(200); await shoot(page, `${theme}-asistente`);
  await ctx.close();
});
// Acento naranja eléctrico (v1.3): la ficha de la chuleta con un payload filtrado, en oscuro y en claro.
for (const theme of ['dark', 'light']) jobs.push(async () => {
  const { ctx, page } = await open(browser, url, { theme, reduced: true });
  await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('xsslab:settings')); s.accent = 'naranja'; localStorage.setItem('xsslab:settings', JSON.stringify(s)); });
  await page.reload(); await page.waitForSelector('#main h1');
  await solveOne(page, '#/s/s01/c/s01-buscar', '<script>alert(1)</script>');
  await go(page, '#/contextos'); await page.fill('#cs-q', 'svg'); await page.waitForTimeout(200); await shoot(page, `${theme}-naranja`);
  await ctx.close();
});
jobs.push(async () => {
  const { ctx, page } = await open(browser, url, { theme: 'dark', width: 390, height: 844 });
  await shoot(page, 'movil-resumen');
  await go(page, '#/perfil'); await page.fill('#pf-name', 'Ana Ruiz'); await page.selectOption('#pf-role', 'pentester'); await page.evaluate(() => { document.activeElement.blur(); scrollTo(0, 0); }); await page.waitForTimeout(150); await shoot(page, 'movil-perfil');
  await solveOne(page, '#/s/s03/c/s03-cadena', "';alert(1)//"); await shoot(page, 'movil-reto');
  await page.evaluate(() => scrollTo(0, 900)); await page.waitForTimeout(200); await shoot(page, 'movil-reto-caja');
  await drill(page, 'n2-atributo', '" title=', false); await page.evaluate(() => { document.activeElement.blur(); scrollTo(0, 330); }); await page.waitForTimeout(150); await shoot(page, 'movil-asistente');
  await ctx.close();
});
jobs.push(async () => {
  const { ctx, page } = await open(browser, url, { theme: 'light', lang: 'en' });
  await go(page, '#/s/s07/c/s07-gadget'); await shoot(page, 'en-light-reto');
  await ctx.close();
});
await Promise.all(jobs.map(j => j()));
await browser.close(); srv.close();
console.log(shots.join('\n'));
