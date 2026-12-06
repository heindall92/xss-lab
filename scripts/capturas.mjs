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
for (const theme of ['dark', 'light']) {
  const { ctx, page } = await open(browser, url, { theme, reduced: true });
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
  await ctx.close();
}
// Acento naranja eléctrico (v1.3): la ficha de la chuleta con un payload filtrado, en oscuro y en claro.
for (const theme of ['dark', 'light']) {
  const { ctx, page } = await open(browser, url, { theme, reduced: true });
  await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('xsslab:settings')); s.accent = 'naranja'; localStorage.setItem('xsslab:settings', JSON.stringify(s)); });
  await page.reload(); await page.waitForSelector('#main h1');
  await solveOne(page, '#/s/s01/c/s01-buscar', '<script>alert(1)</script>');
  await go(page, '#/contextos'); await page.fill('#cs-q', 'svg'); await page.waitForTimeout(200); await shoot(page, `${theme}-naranja`);
  await ctx.close();
}
{
  const { ctx, page } = await open(browser, url, { theme: 'dark', width: 390, height: 844 });
  await shoot(page, 'movil-resumen');
  await go(page, '#/perfil'); await page.fill('#pf-name', 'Ana Ruiz'); await page.selectOption('#pf-role', 'pentester'); await page.evaluate(() => { document.activeElement.blur(); scrollTo(0, 0); }); await page.waitForTimeout(150); await shoot(page, 'movil-perfil');
  await solveOne(page, '#/s/s03/c/s03-cadena', "';alert(1)//"); await shoot(page, 'movil-reto');
  await page.evaluate(() => scrollTo(0, 900)); await page.waitForTimeout(200); await shoot(page, 'movil-reto-caja');
  await ctx.close();
}
{
  const { ctx, page } = await open(browser, url, { theme: 'light', lang: 'en' });
  await go(page, '#/s/s07/c/s07-gadget'); await shoot(page, 'en-light-reto');
  await ctx.close();
}
await browser.close(); srv.close();
console.log(shots.join('\n'));
