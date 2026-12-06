// XSS Lab · capturas de QA (claro, oscuro y móvil). Uso: npm run build && node scripts/capturas.mjs [carpeta]
import { mkdirSync } from 'node:fs';
import { serve, launch, open, go } from '../tests/_browser.mjs';
const OUT = process.argv[2] || '/workspace/xss-lab-qa';
mkdirSync(OUT, { recursive: true });
const { srv, url } = await serve(); const browser = await launch();
const shots = [];
async function shoot(page, name) { const f = `${OUT}/${name}.png`; await page.screenshot({ path: f }); shots.push(f); }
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
  await go(page, '#/a/a01'); await shoot(page, `${theme}-auditoria`);
  await go(page, '#/contextos'); await shoot(page, `${theme}-contextos`);
  await go(page, '#/recursos'); await shoot(page, `${theme}-recursos`);
  await go(page, '#/ajustes'); await shoot(page, `${theme}-ajustes`);
  await page.keyboard.press('?'); await page.waitForSelector('.modal'); await page.waitForTimeout(250); await shoot(page, `${theme}-ayuda`); await page.keyboard.press('Escape');
  await ctx.close();
}
{
  const { ctx, page } = await open(browser, url, { theme: 'dark', width: 390, height: 844 });
  await shoot(page, 'movil-resumen');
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
