import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Regenerate the self-hosted Google Fonts subsets in public/fonts/.
 * Run when icon names or display font weights change:
 *   npm run generate:fonts
 *
 * Source fonts:
 * - Charis SIL (SIL Open Font License 1.1), latin subset, weights 400/700 + italics
 * - Material Symbols Outlined (Apache License 2.0), subset to ICON_NAMES below
 */
const ROOT = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const OUT = path.join(ROOT, 'public', 'fonts');

// Keep in sync with Material Symbols icon names rendered by the app.
const ICON_NAMES = [
  'add',
  'alternate_email',
  'arrow_downward',
  'arrow_upward',
  'chat_bubble',
  'check_circle',
  'close',
  'code',
  'deployed_code',
  'description',
  'dns',
  'download',
  'emoji_events',
  'error',
  'fullscreen',
  'fullscreen_exit',
  'home',
  'key',
  'layers',
  'lock',
  'mail',
  'menu',
  'north_east',
  'open_in_new',
  'person',
  'phone',
  'progress_activity',
  'school',
  'sell',
  'send',
  'task_alt',
  'upload',
  'visibility',
  'visibility_off',
  'work',
];

const USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36';

async function fetchText(url) {
  const response = await fetch(url, { headers: { 'User-Agent': USER_AGENT } });
  if (!response.ok) throw new Error(`Request failed (${response.status}): ${url}`);
  return response.text();
}

async function download(url, filename) {
  const response = await fetch(url, { headers: { 'User-Agent': USER_AGENT } });
  if (!response.ok) throw new Error(`Download failed (${response.status}): ${url}`);
  const data = Buffer.from(await response.arrayBuffer());
  await fs.writeFile(path.join(OUT, filename), data);
  return data.length;
}

await fs.mkdir(OUT, { recursive: true });

const materialCssUrl =
  'https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200' +
  `&icon_names=${ICON_NAMES.toSorted().join(',')}&display=block`;
const materialCss = await fetchText(materialCssUrl);
const materialFontUrl = materialCss.match(/url\((https:[^)]+)\)/)?.[1];
if (!materialFontUrl) throw new Error('Material Symbols font URL not found');
const materialBytes = await download(materialFontUrl, 'material-symbols-outlined.woff2');
const materialRules = materialCss.slice(materialCss.indexOf('.material-symbols-outlined')).trim();

const materialLocalCss = `@font-face {
  font-family: 'Material Symbols Outlined';
  font-style: normal;
  font-weight: 100 700;
  font-display: block;
  src: url('/fonts/material-symbols-outlined.woff2') format('woff2');
}

${materialRules}
`;

const charisUrl =
  'https://fonts.googleapis.com/css2?family=Charis+SIL:ital,wght@0,400;0,700;1,400;1,700&display=swap';
const charisCss = await fetchText(charisUrl);
const latinBlocks = charisCss
  .split('/*')
  .map((part) => `/*${part}`.trim())
  .filter((part) => part.startsWith('/* latin */'));

const localCharisBlocks = [];
for (const block of latinBlocks) {
  const style = block.match(/font-style:\s*(\w+)/)?.[1];
  const weight = block.match(/font-weight:\s*(\d+)/)?.[1];
  const url = block.match(/url\((https:[^)]+)\)/)?.[1];
  if (!style || !weight || !url) throw new Error('Unexpected Charis SIL @font-face block');
  const filename = `charis-sil-latin-${weight}-${style}.woff2`;
  const bytes = await download(url, filename);
  console.log(`fonts: ${filename} (${bytes.toLocaleString()} B)`);
  localCharisBlocks.push(block.replace(url, `/fonts/${filename}`));
}

const fontsCss = `${materialLocalCss}
/* Charis SIL (latin subset) — https://fonts.google.com/specimen/Charis+SIL (SIL Open Font License 1.1) */
${localCharisBlocks.join('\n')}
`;
await fs.writeFile(path.join(OUT, 'fonts.css'), fontsCss, 'utf8');
console.log(`fonts: fonts.css (${Buffer.byteLength(fontsCss).toLocaleString()} B)`);
console.log(`fonts: material-symbols-outlined.woff2 (${materialBytes.toLocaleString()} B)`);
