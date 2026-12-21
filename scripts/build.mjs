// XSS Lab · compilación: concatena data, cheat (+ cheat.txt), engine, inspector, drills, state, core, about, profile, train, app + iconos en un HTML con CSS/fuentes,
// copia sandbox.html al dist y fija la CSP con hashes. Sin dependencias: solo Node.
import { readFileSync, writeFileSync, mkdirSync, existsSync, copyFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const rd = p => readFileSync(join(ROOT, p), 'utf8');
const b64 = p => readFileSync(join(ROOT, p)).toString('base64');
const LUCIDE = 'vendor/lucide';
const FONTS = {
  __FONT_GEIST__: 'vendor/fonts/geist-latin-wght-normal.woff2',
  __FONT_GEIST_EXT__: 'vendor/fonts/geist-latin-ext-wght-normal.woff2',
  __FONT_MONO__: 'vendor/fonts/geist-mono-latin-wght-normal.woff2',
};

function iconNames(src) {
  const names = new Set(['moon', 'sun', 'fish', 'bug', 'code', 'mail', 'briefcase', 'box', 'globe', 'map-pin', 'external-link', 'check', 'x', 'trophy', 'trash-2', 'upload', 'download', 'circle-check', 'circle-dashed', 'link', 'rotate-ccw', 'list-checks', 'flag', 'eye', 'play', 'lightbulb', 'terminal', 'copy', 'chevron-right', 'chevron-left', 'arrow-right', 'calendar-plus', 'calendar-days', 'info', 'settings', 'search', 'languages', 'palette', 'layout-dashboard', 'layers', 'library', 'shield-check', 'book-open', 'waypoints', 'shuffle', 'shield', 'key-round', 'swords', 'puzzle', 'crosshair', 'database', 'radar', 'siren', 'scale', 'target', 'map', 'compass', 'activity', 'network', 'lock', 'shield-half', 'landmark', 'flask-conical', 'graduation-cap', 'wrench', 'circle-play', 'sliders-horizontal', 'triangle-alert', 'user-round', 'crown', 'braces', 'terminal', 'app-window', 'circle-help']);
  for (const m of src.matchAll(/\bic\(([^)]*)\)/g)) for (const q of m[1].matchAll(/"([a-z0-9-]+)"/g)) names.add(q[1]);
  for (const m of src.matchAll(/\bicon: "([a-z0-9-]+)"/g)) names.add(m[1]);
  for (const m of src.matchAll(/\beco\("[^"]*", "[^"]*", "([a-z0-9-]+)"/g)) names.add(m[1]);
  for (const m of src.matchAll(/\b\w+: \[\"([a-z0-9-]+)\", \(\) =>/g)) names.add(m[1]);
  for (const m of src.matchAll(/\blnk\("([a-z0-9-]+)"/g)) names.add(m[1]);
  const cats = /const SC_CATS = (.*);/.exec(src); if (cats) for (const m of cats[1].matchAll(/, "([a-z0-9-]+)"\]/g)) names.add(m[1]);
  return [...names].filter(n => !['sm', 'xs', 'lg'].includes(n)).sort();
}
function iconChunk(src) {
  const names = iconNames(src), missing = names.filter(n => !existsSync(join(ROOT, LUCIDE, n + '.svg')));
  if (missing.length) throw new Error(`Faltan iconos en vendor/lucide: ${missing.join(', ')}`);
  const icons = Object.fromEntries(names.map(n => {
    const inner = /<svg[^>]*>([\s\S]*)<\/svg>/.exec(rd(`${LUCIDE}/${n}.svg`))[1];
    return [n, inner.replace(/\s*\n\s*/g, '').replace(/ \/>/g, '/>').trim()];
  }));
  return `/* iconos: Lucide ${names.length} (ISC) */\nconst ICONS = ${JSON.stringify(icons)};\nconst CHAMELEON = ${JSON.stringify(CHAMELEON)};\nconst APP_VERSION = ${JSON.stringify(JSON.parse(rd('package.json')).version)};\n`;
}

const CHAMELEON = /<svg[^>]*>([\s\S]*)<\/svg>/.exec(rd('src/assets/camaleon.svg'))[1];
const FAVICON = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#1643bf"/><g color="#fff" transform="translate(6 7) scale(1.08)">${CHAMELEON.replaceAll('var(--e, #fff)', '#1643bf').replaceAll('currentColor', '#fff')}</g></svg>`;

export function build() {
  const files = ['src/data.js', 'src/cheat.js', 'src/engine.js', 'src/inspector.js', 'src/drills.js', 'src/state.js', 'src/core.js', 'src/about.js', 'src/profile.js', 'src/train.js', 'src/app.js'];
  const parts = files.map(f => `/* ${f} */\n${rd(f)}`);
  parts.unshift(`/* src/cheat.txt */\nconst CHEAT_TXT = ${JSON.stringify(rd('src/cheat.txt'))};\n/* src/data/payload-box-all-in-one.txt */\nconst PBOX_TXT = ${JSON.stringify(rd('src/data/payload-box-all-in-one.txt'))};`);
  const allSrc = parts.join('\n');
  // </script> dentro de cadenas del contenido cerraría el bloque en línea: se escribe <\/script (mismo valor en JS).
  const script = [iconChunk(allSrc), allSrc].join('\n').replace(/<\/(script)/gi, '<\\/$1').replace(/<!--/g, '<\\!--');
  let style = rd('src/style.css') + '\n' + rd('src/pin.css');
  // hero as data uri if referenced; si no hay arte claro, se reutiliza el oscuro
  const heroDark = existsSync(join(ROOT, 'src/assets/hero-dark.webp'));
  const heroLight = existsSync(join(ROOT, 'src/assets/hero-light.webp'));
  if (heroDark) {
    const darkUri = `data:image/webp;base64,${b64('src/assets/hero-dark.webp')}`;
    style = style.replaceAll('__HERO_WEBP__', darkUri);
    style = style.replaceAll('__HERO_LIGHT_WEBP__', heroLight ? `data:image/webp;base64,${b64('src/assets/hero-light.webp')}` : darkUri);
    const lightInk = heroLight
      ? `[data-theme="light"] .hero-banner{--hero-bg:#dfedfa;--hero-ink:#0e1216;--hero-ink-2:#1d2a3d;--hero-accent:#0b2a6b;}`
      : '/* sin hero-light.webp: el arte oscuro mantiene texto claro */';
    style = style.replaceAll('/* __HERO_LIGHT_INK__ */', lightInk);
  }
  for (const [k, p] of Object.entries(FONTS)) style = style.replaceAll(k, `data:font/woff2;base64,${b64(p)}`);
  if (/__FONT_/.test(style)) throw new Error('Falta incrustar una fuente');
  const sha = s => `'sha256-${createHash('sha256').update(s, 'utf8').digest('base64')}'`;
  // CSP: allow framing sandbox.html (same origin). Payloads never run in the app document.
  const early = rd('src/early.js').replace(/\/\*[\s\S]*?\*\/\s*/g, '').trim();   // tema, acento e idioma antes de pintar
  const csp = `default-src 'none'; script-src ${sha(early)} ${sha(script)}; style-src ${sha(style)}; font-src data:; img-src data: blob:; frame-src 'self'; base-uri 'none'; form-action 'none'; connect-src 'none'`;
  const html = rd('src/index.html')
    .replace('{{FAVICON}}', `data:image/svg+xml;base64,${Buffer.from(FAVICON).toString('base64')}`)
    .replace('{{CSP}}', csp).replace('{{EARLY}}', () => early)
    .replace('{{STYLE}}', () => style).replace('{{SCRIPT}}', () => script);
  const shell = rd('src/index.html');   // la plantilla, sin el JS ni el CSS incrustados (que sí contienen HTML de los retos)
  if (/<(script|link|img)[^>]+(src|href)=["']https?:/i.test(shell)) throw new Error('El HTML carga recursos externos');
  return html;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const html = build();
  mkdirSync(join(ROOT, 'dist'), { recursive: true });
  writeFileSync(join(ROOT, 'dist/index.html'), html);
  copyFileSync(join(ROOT, 'src/sandbox.html'), join(ROOT, 'dist/sandbox.html'));
  console.log(`dist/index.html + sandbox.html · ${(html.length / 1024).toFixed(1)} KB`);
}
