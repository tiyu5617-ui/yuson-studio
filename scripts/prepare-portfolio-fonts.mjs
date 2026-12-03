// Self-host official Google Fonts subsets for all text in the active app graph.
import { readFile, writeFile, access } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const visited = new Set();
const sources = [];
async function collect(file) {
  if (visited.has(file)) return;
  visited.add(file);
  const source = await readFile(file, 'utf8');
  sources.push(source);
  const imports = [...source.matchAll(/(?:from\s*|import\s*\()['"]([^'"]+)['"]/g)];
  for (const [, specifier] of imports) {
    if (!specifier.startsWith('.') && !specifier.startsWith('@/')) continue;
    const base = specifier.startsWith('@/') ? path.join(root, specifier.slice(2)) : path.resolve(path.dirname(file), specifier);
    for (const candidate of [base, `${base}.tsx`, `${base}.ts`, path.join(base, 'index.tsx'), path.join(base, 'index.ts')]) {
      if (!/\.tsx?$/.test(candidate)) continue;
      try { await access(candidate); } catch { continue; }
      await collect(candidate);
      break;
    }
  }
}
await collect(path.join(root, 'preview-entry.tsx'));
const text = [...new Set(sources.join('').match(/[\u3000-\u303f\u3400-\u9fff\uff00-\uffef]/gu))].sort().join('');
const fonts = [];
for (const weight of [400, 500, 600]) {
  const cssResponse = await fetch(`https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@${weight}&display=swap&text=${encodeURIComponent(text)}`, { signal: AbortSignal.timeout(20000) });
  if (!cssResponse.ok) throw Error(`Font CSS: ${cssResponse.status}`);
  const css = await cssResponse.text();
  const url = css.match(/url\((https:[^)]+)\)/)?.[1];
  if (!url || !url.startsWith('https://fonts.gstatic.com/')) throw Error('Official font URL missing');
  const result = await fetch(url, { signal: AbortSignal.timeout(20000) });
  if (!result.ok) throw Error(`Font: ${result.status}`);
  const bytes = Buffer.from(await result.arrayBuffer());
  if (bytes.length < 1000 || bytes.readUInt32BE(0) !== 0x00010000) throw Error('Expected a valid TrueType subset');
  fonts.push({ weight, bytes });
}
// Failed downloads leave every existing font intact.
for (const { weight, bytes } of fonts) {
  await writeFile(path.join(root, `public/fonts/NotoSansSC-${weight}-subset.ttf`), bytes);
  console.log(`Noto Sans SC ${weight}: ${text.length} characters, ${bytes.length} bytes`);
}
console.log(`Checked ${visited.size} active source files.`);
