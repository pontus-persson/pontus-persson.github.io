// The hero map. Two artboards: a landscape one for wide screens and a portrait one for phones.
import { terrain, trailPath } from './terrain.mjs';
import { work, projects } from './content.mjs';
import { pictograms, poiPictogram } from './symbols.mjs';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export const artboards = {
  wide: {
    width: 1440,
    height: 900,
    seed: 63,
    step: 12,
    levels: 20,
    hills: [
      { x: 1290, y: 165, h: 1, s: 230 },
      { x: 760, y: 200, h: 0.55, s: 120 },
      { x: 830, y: 480, h: 0.45, s: 130 },
      { x: 380, y: 760, h: 0.3, s: 110 },
      { x: 200, y: 250, h: 0.35, s: 150 },
      { x: 1250, y: 640, h: 0.3, s: 120 },
    ],
    lakes: [
      { x: 720, y: 805, s: 62, name: 'Ludum Dare', f: 'games' },
      { x: 205, y: 640, s: 54, name: 'Playground', f: 'games' },
    ],
    trail: [[150, 905], [210, 840], [330, 810], [420, 760], [520, 700], [610, 700], [660, 640], [720, 600], [800, 500], [845, 445], [930, 420], [1000, 360], [1070, 340], [1090, 290], [1150, 250], [1230, 255], [1200, 215], [1260, 195], [1290, 165]],
    waypoints: {
      dalakraft: { at: [330, 810], side: 'l', dy: -64 },
      rusta: { at: [520, 700], side: 'r', dy: 22 },
      emma: { at: [800, 500], side: 'r', dy: 8 },
      eckero: { at: [1000, 360], side: 'r' },
      brodernaflytt: { at: [1150, 250], side: 'l', dy: -70 },
    },
    summit: { at: [1290, 165], side: 'r' },
    pois: {
      vantage: { at: [760, 195] },
      gcforge: { at: [430, 600] },
      kotodama: { at: [1250, 400] },
    },
    grid: 180,
    font: 1,
  },
  narrow: {
    width: 390,
    height: 720,
    seed: 14,
    step: 8,
    levels: 16,
    hills: [
      { x: 340, y: 70, h: 1, s: 130 },
      { x: 80, y: 140, h: 0.5, s: 80 },
      { x: 210, y: 440, h: 0.4, s: 90 },
      { x: 70, y: 600, h: 0.3, s: 80 },
      { x: 330, y: 560, h: 0.25, s: 70 },
    ],
    lakes: [
      { x: 338, y: 668, s: 42, name: 'Ludum Dare', f: 'games' },
      { x: 74, y: 285, s: 30, name: 'Playground', f: 'games' },
    ],
    trail: [[20, 720], [80, 650], [130, 585], [200, 525], [250, 460], [225, 395], [160, 335], [155, 275], [220, 210], [285, 150], [335, 75]],
    waypoints: {
      dalakraft: { at: [80, 650], side: 'r' },
      rusta: { at: [130, 585], side: 'r' },
      emma: { at: [250, 460], side: 'l', dy: -50, gap: 26 },
      eckero: { at: [160, 335], side: 'r' },
      brodernaflytt: { at: [220, 210], side: 'l' },
    },
    summit: { at: [335, 75], side: 'l' },
    pois: {
      vantage: { at: [80, 130] },
      gcforge: { at: [50, 470] },
      kotodama: { at: [335, 255] },
    },
    grid: 130,
    font: 0.82,
  },
};


// One tag: a framed label with a name and a small second line.
function tag(x, y, side, name, sub, k, dy = 6, gap = 16) {
  const w = Math.max(name.length * 10.4, sub.length * 6.6) * k + 18;
  const h = 46 * k;
  const tx = side === 'r' ? x + gap : x - gap - w;
  const ty = y + dy;
  return `<g class="tag" transform="translate(${Math.round(tx)} ${Math.round(ty)})">
<rect width="${Math.round(w)}" height="${Math.round(h)}"/>
<text x="9" y="${Math.round(21 * k)}" class="t-name" style="font-size:${(19 * k).toFixed(1)}px">${esc(name)}</text>
<text x="9" y="${Math.round(38 * k)}" class="t-sub" style="font-size:${(13 * k).toFixed(1)}px">${esc(sub)}</text>
</g>`;
}

export function mapSvg(key) {
  const a = artboards[key];
  const t = terrain(a);
  const k = a.font;
  const trail = trailPath(a.trail);
  const wp = work.waypoints
    .map((w) => {
      const p = a.waypoints[w.id];
      const [x, y] = p.at;
      return `<a href="#wp-${w.id}" class="wp" aria-label="${esc(w.name)}, ${esc(w.years)}">
<circle cx="${x}" cy="${y}" r="${9 * k + 1}"/>
${tag(x, y, p.side, w.name, `${w.mapYears || w.years} · ${w.tag}`, k, p.dy, p.gap)}
</a>`;
    })
    .join('\n');
  const [sx, sy] = a.summit.at;
  const summit = `<g class="summit" aria-hidden="true"><circle cx="${sx}" cy="${sy}" r="${14 * k}"/><circle cx="${sx}" cy="${sy}" r="${5 * k}" class="hole"/>
<text x="${a.summit.side === 'r' ? sx + 22 * k : sx - 22 * k}" y="${sy + 7 * k}" text-anchor="${a.summit.side === 'r' ? 'start' : 'end'}" class="t-name" style="font-size:${(19 * k).toFixed(1)}px">Today</text></g>`;
  const pois = projects
    .map((p) => {
      const q = a.pois[p.id];
      const [x, y] = q.at;
      return `<a href="#poi-${p.id}" class="poi f-poi" aria-label="${esc(p.name)}">
<g transform="translate(${x} ${y}) scale(${(1.25 * k).toFixed(2)})" class="sym"><g class="pin">${pictograms[poiPictogram[p.id]]}</g></g>
<text x="${x}" y="${y + 34 * k}" text-anchor="middle" class="t-poi" style="font-size:${(16 * k).toFixed(1)}px">${esc(p.name)}</text>
</a>`;
    })
    .join('\n');
  const lakeLabels = a.lakes
    .map(
      (l) =>
        `<a href="#games" class="f-lake" aria-label="${esc(l.name)}"><text x="${l.x}" y="${l.y + 5}" text-anchor="middle" class="t-lake" style="font-size:${(14 * k).toFixed(1)}px">${esc(l.name.toUpperCase())}</text></a>`,
    )
    .join('');
  // Grid lines and coordinate labels at the edges.
  let grid = '';
  for (let x = a.grid; x < a.width; x += a.grid) grid += `M${x} 0V${a.height}`;
  for (let y = a.grid; y < a.height; y += a.grid) grid += `M0 ${y}H${a.width}`;
  // Grid cell labels at the top and left edges, as on a printed map sheet.
  let labels = '';
  const letters = 'ABCDEFGHIJ';
  for (let c = 0; c * a.grid < a.width; c++)
    labels += `<text x="${c * a.grid + a.grid / 2}" y="${16 * k}" text-anchor="middle">${letters[c]}</text>`;
  for (let r = 0; r * a.grid < a.height; r++)
    labels += `<text x="${8 * k}" y="${r * a.grid + a.grid / 2 + 5}">${r + 1}</text>`;
  const id = `m-${key}`;
  return `<svg class="map map-${key}" viewBox="0 0 ${a.width} ${a.height}" preserveAspectRatio="xMidYMid slice" role="group" aria-label="Map of my work trail from 2010 to today">
<defs><mask id="${id}-reveal" maskUnits="userSpaceOnUse"><path d="${trail}" class="reveal" pathLength="1"/></mask></defs>
<g aria-hidden="true">
<path d="${t.forest}" class="forest" fill-rule="evenodd"/>
<path d="${t.minor}" class="contour"/>
<path d="${t.index}" class="contour index"/>
<path d="${t.water}" class="water f-lake" fill-rule="evenodd"/>
<path d="${grid}" class="grid"/>
<g class="gridlabel" style="font-size:${(13 * k).toFixed(1)}px">${labels}</g>
<path d="${trail}" class="trail f-work" mask="url(#${id}-reveal)"/>
</g>
${lakeLabels}
${pois}
<g class="f-work">${wp}</g>
${summit}
</svg>`;
}
