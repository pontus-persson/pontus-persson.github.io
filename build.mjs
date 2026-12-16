// Build the static site into docs/. Uses Node built-ins only.
// Run: node build.mjs
//
// The build writes only the files that it owns (see OWNED). It never changes the
// old projects in docs/ld38, docs/ld39 and docs/playground.
import { readFile, writeFile, mkdir, cp, rm, readdir, rename } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { homePage, notFoundPage } from './src/page.mjs';
import { site } from './src/content.mjs';
import { terrain } from './src/terrain.mjs';

const root = dirname(fileURLToPath(import.meta.url));
const src = join(root, 'src');
const out = join(root, 'docs');

const OWNED = ['index.html', '404.html', 'assets', 'favicon.ico', 'favicon-192.png', 'apple-touch-icon.png', 'robots.txt', 'sitemap.xml'];

const minifyCss = (css) =>
  css
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ')
    // Keep the space before a colon: in a selector, ".map :is()" and ".map:is()" differ.
    .replace(/\s*([{};,>])\s*/g, '$1')
    .replace(/:\s+/g, ':')
    .replace(/;}/g, '}')
    .trim();

// Give every file in assets/ a content hash in its name, e.g. barlow-400.3f2a9c1d.woff2.
// A changed file gets a new name, so a CDN can let browsers cache assets/ for a year.
// Returns a map from the plain path to the hashed path, both relative to docs/.
async function hashAssets(dir, base = 'assets') {
  const names = {};
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      Object.assign(names, await hashAssets(path, `${base}/${entry.name}`));
      continue;
    }
    const hash = createHash('sha256').update(await readFile(path)).digest('hex').slice(0, 8);
    const dot = entry.name.lastIndexOf('.');
    const hashed = `${entry.name.slice(0, dot)}.${hash}${entry.name.slice(dot)}`;
    await rename(path, join(dir, hashed));
    names[`${base}/${entry.name}`] = `${base}/${hashed}`;
  }
  return names;
}

async function main() {
  // Remove the earlier build output, then write it again.
  await rm(join(out, 'assets'), { recursive: true, force: true });
  await mkdir(join(out, 'assets'), { recursive: true });
  await cp(join(src, 'fonts'), join(out, 'assets', 'fonts'), { recursive: true });
  await cp(join(src, 'img'), join(out, 'assets', 'img'), { recursive: true, filter: (f) => !f.endsWith('.json') });
  await cp(join(src, 'og.jpg'), join(out, 'assets', 'og.jpg')).catch(() => {});
  // The favicon set: the kanji 歩 (walk) as a red seal.
  for (const f of ['favicon.ico', 'favicon-192.png', 'apple-touch-icon.png']) await cp(join(src, 'icons', f), join(out, f));
  await rm(join(out, 'favicon.svg'), { force: true });

  // A wide strip of contours, used as the divider between sections.
  const strip = terrain({
    width: 2400, height: 120, seed: 1910, step: 10, levels: 9, noise: 0.18,
    hills: [{ x: 300, y: 60, h: 0.5, s: 140 }, { x: 1100, y: 140, h: 0.6, s: 180 }, { x: 1900, y: 20, h: 0.45, s: 150 }],
  });
  const contours = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2400 120" width="2400" height="120"><g fill="none" stroke="#B5651D"><path d="${strip.minor}" stroke-width="1" opacity=".55"/><path d="${strip.index}" stroke-width="1.8" opacity=".8"/></g></svg>`;

  await writeFile(join(out, 'assets', 'contours.svg'), contours);

  // Hash the asset names, then point every reference at the hashed name.
  const hashed = await hashAssets(join(out, 'assets'));
  const useHashed = (text) => Object.entries(hashed).reduce((t, [plain, h]) => t.replaceAll(plain, h), text);

  const css = useHashed(minifyCss(await readFile(join(src, 'style.css'), 'utf8')));
  // The home page uses relative paths, so docs/index.html also opens from disk.
  // The 404 page shows at any path, so it needs root paths.
  const rel = (base) => ({
    css: css.replaceAll('url("/assets/', `url("${base}assets/`),
    preload: ['barlow-condensed-800', 'barlow-400'].map((f) => `${base}${hashed[`assets/fonts/${f}.woff2`]}`),
  });

  const files = {
    'index.html': homePage(rel('')),
    '404.html': notFoundPage(rel('/')),
    'robots.txt': `User-agent: *\nAllow: /\nSitemap: ${site.url}/sitemap.xml\n`,
    'sitemap.xml': `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${site.url}/</loc></url></urlset>\n`,
  };
  // Remove the whitespace between tags. Text and inline spacing stay as written.
  for (const name of ['index.html', '404.html']) files[name] = useHashed(files[name].replace(/>\s+</g, '><'));

  for (const [name, body] of Object.entries(files)) {
    if (!OWNED.includes(name)) throw new Error(`The build does not own ${name}`);
    await writeFile(join(out, name), body);
  }

  const html = files['index.html'];
  console.log(`index.html: ${(html.length / 1024).toFixed(1)} KB, gzip ${(gzipSync(html).length / 1024).toFixed(1)} KB`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
