// Make topographic map layers (contours, lakes, forest) as SVG path data.
// The build runs this one time. The browser gets only the finished paths.

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Value noise with smooth interpolation, several octaves.
function makeNoise(seed) {
  const r = rng(seed);
  const size = 256;
  const table = Array.from({ length: size * size }, r);
  const at = (x, y) => table[((y & 255) * size + (x & 255))];
  const smooth = (t) => t * t * (3 - 2 * t);
  const base = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y);
    const xf = smooth(x - xi), yf = smooth(y - yi);
    const a = at(xi, yi), b = at(xi + 1, yi), c = at(xi, yi + 1), d = at(xi + 1, yi + 1);
    return a + (b - a) * xf + (c - a) * yf + (a - b - c + d) * xf * yf;
  };
  return (x, y, octaves = 4) => {
    let sum = 0, amp = 1, freq = 1, norm = 0;
    for (let o = 0; o < octaves; o++) {
      sum += base(x * freq, y * freq) * amp;
      norm += amp;
      amp *= 0.5;
      freq *= 2;
    }
    return sum / norm - 0.5;
  };
}

// Marching squares on a grid of values. Returns polylines where the value crosses `level`.
// The caller pads the grid with a low border, so most lines close.
function contour(grid, cols, rows, step, ox, oy, level) {
  const v = (i, j) => grid[j * cols + i];
  const segs = [];
  const point = (key) => {
    const [kind, i, j] = key;
    if (kind === 0) {
      // Horizontal edge from (i,j) to (i+1,j).
      const a = v(i, j), b = v(i + 1, j);
      const t = (level - a) / (b - a);
      return [ox + (i + t) * step, oy + j * step];
    }
    const a = v(i, j), b = v(i, j + 1);
    const t = (level - a) / (b - a);
    return [ox + i * step, oy + (j + t) * step];
  };
  for (let j = 0; j < rows - 1; j++) {
    for (let i = 0; i < cols - 1; i++) {
      const c =
        (v(i, j) > level ? 8 : 0) |
        (v(i + 1, j) > level ? 4 : 0) |
        (v(i + 1, j + 1) > level ? 2 : 0) |
        (v(i, j + 1) > level ? 1 : 0);
      if (c === 0 || c === 15) continue;
      const top = [0, i, j], right = [1, i + 1, j], bottom = [0, i, j + 1], left = [1, i, j];
      const table = {
        1: [[left, bottom]], 2: [[bottom, right]], 3: [[left, right]], 4: [[top, right]],
        5: [[left, top], [bottom, right]], 6: [[top, bottom]], 7: [[left, top]], 8: [[left, top]],
        9: [[top, bottom]], 10: [[left, bottom], [top, right]], 11: [[top, right]], 12: [[left, right]],
        13: [[bottom, right]], 14: [[left, bottom]],
      };
      for (const [a, b] of table[c]) segs.push([a, b]);
    }
  }
  // Join the segments into polylines through their shared edge keys.
  const id = (k) => k.join(',');
  const ends = new Map();
  segs.forEach((s, n) => {
    for (const k of s) {
      const key = id(k);
      if (!ends.has(key)) ends.set(key, []);
      ends.get(key).push(n);
    }
  });
  const used = new Uint8Array(segs.length);
  const lines = [];
  for (let n = 0; n < segs.length; n++) {
    if (used[n]) continue;
    used[n] = 1;
    const chain = [segs[n][0], segs[n][1]];
    for (const dir of [1, 0]) {
      for (;;) {
        const tip = dir ? chain[chain.length - 1] : chain[0];
        const next = (ends.get(id(tip)) || []).find((m) => !used[m]);
        if (next === undefined) break;
        used[next] = 1;
        const s = segs[next];
        const other = id(s[0]) === id(tip) ? s[1] : s[0];
        if (dir) chain.push(other);
        else chain.unshift(other);
      }
    }
    const closed = id(chain[0]) === id(chain[chain.length - 1]);
    lines.push({ pts: chain.map(point), closed });
  }
  return lines;
}

// Ramer-Douglas-Peucker simplification.
// A closed ring starts and ends on the same point, so split it at its farthest point first.
function simplify(pts, tol) {
  if (pts.length < 3) return pts;
  const [fx, fy] = pts[0], [lx, ly] = pts[pts.length - 1];
  if (fx === lx && fy === ly) {
    let far = 1, best = 0;
    for (let k = 1; k < pts.length - 1; k++) {
      const d = Math.hypot(pts[k][0] - fx, pts[k][1] - fy);
      if (d > best) { best = d; far = k; }
    }
    if (far < 2 || far > pts.length - 3) return pts;
    return [...rdp(pts.slice(0, far + 1), tol), ...rdp(pts.slice(far), tol).slice(1)];
  }
  return rdp(pts, tol);
}

function rdp(pts, tol) {
  if (pts.length < 3) return pts;
  const keep = new Uint8Array(pts.length);
  keep[0] = keep[pts.length - 1] = 1;
  const stack = [[0, pts.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop();
    const [ax, ay] = pts[a], [bx, by] = pts[b];
    const dx = bx - ax, dy = by - ay;
    const len = Math.hypot(dx, dy) || 1;
    let max = 0, idx = -1;
    for (let k = a + 1; k < b; k++) {
      const d = Math.abs(dy * pts[k][0] - dx * pts[k][1] + bx * ay - by * ax) / len;
      if (d > max) { max = d; idx = k; }
    }
    if (max > tol) {
      keep[idx] = 1;
      stack.push([a, idx], [idx, b]);
    }
  }
  return pts.filter((_, k) => keep[k]);
}

// Smooth path: quadratic curves through the midpoints of the polyline.
// The path uses relative commands with rounded numbers: short numbers compress well.
function toPath(pts, closed) {
  const r = (n) => Math.round(n);
  if (pts.length < 3) return '';
  if (closed) pts = pts.slice(0, -1);
  const n = pts.length;
  const P = pts.map(([x, y]) => [r(x), r(y)]);
  const mid = (p, q) => [r((p[0] + q[0]) / 2), r((p[1] + q[1]) / 2)];
  const num = (v) => (v < 0 ? String(v) : ` ${v}`);
  let cx, cy, d;
  const move = ([x, y]) => { cx = x; cy = y; d = `M${x} ${y}`; };
  const quad = (c, e) => {
    d += `q${num(c[0] - cx).trim()}${num(c[1] - cy)}${num(e[0] - cx)}${num(e[1] - cy)}`;
    cx = e[0]; cy = e[1];
  };
  if (closed) {
    move(mid(P[n - 1], P[0]));
    for (let k = 0; k < n; k++) quad(P[k], mid(P[k], P[(k + 1) % n]));
    return d + 'z';
  }
  move(P[0]);
  for (let k = 1; k < n - 1; k++) quad(P[k], mid(P[k], P[k + 1]));
  return d + `l${num(P[n - 1][0] - cx).trim()}${num(P[n - 1][1] - cy)}`;
}

/**
 * Make the map layers for one artboard.
 * spec: { width, height, seed, step, hills: [{x,y,h,s}], lakes: [{x,y,s}], levels, noise }
 */
export function terrain(spec) {
  const { width, height, seed, step = 10, hills, lakes = [], levels = 22, noise = 0.12 } = spec;
  const n = makeNoise(seed);
  const pad = 3;
  const cols = Math.ceil(width / step) + pad * 2 + 1;
  const rows = Math.ceil(height / step) + pad * 2 + 1;
  const ox = -pad * step, oy = -pad * step;
  const height_ = new Float64Array(cols * rows);
  const water = new Float64Array(cols * rows);
  const forest = new Float64Array(cols * rows);
  const ground = (x, y) => {
    let h = 0;
    for (const k of hills) h += k.h * Math.exp(-((x - k.x) ** 2 + (y - k.y) ** 2) / (2 * k.s * k.s));
    return h + n(x / 170, y / 170) * noise * 4;
  };
  const lakeMask = (k, x, y) =>
    Math.exp(-((x - k.x) ** 2 + (y - k.y) ** 2) / (2 * k.s * k.s)) + n(x / 60 + 40, y / 60, 3) * 0.35;
  // A lake surface is level: it sits a little below the ground at its centre.
  const lakeLevel = lakes.map((k) => ground(k.x, k.y) - 0.015);
  const smooth = (a, b, t) => Math.min(1, Math.max(0, (t - a) / (b - a)));
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const x = ox + i * step, y = oy + j * step;
      let h = ground(x, y);
      let w = -1;
      lakes.forEach((k, q) => {
        const m = lakeMask(k, x, y);
        w = Math.max(w, m);
        // Carve the lake into the ground, so no contour runs under the water.
        const t = smooth(0.3, 0.6, m);
        h += (lakeLevel[q] - h) * t;
      });
      const border = i < pad || j < pad || i >= cols - pad || j >= rows - pad;
      const idx = j * cols + i;
      height_[idx] = h;
      water[idx] = border ? -9 : w;
      forest[idx] = border ? -9 : n(x / 140 + 90, y / 140 + 30, 3) - h * 0.55;
    }
  }
  let min = Infinity, max = -Infinity;
  for (let j = pad; j < rows - pad; j++) {
    for (let i = pad; i < cols - pad; i++) {
      const h = height_[j * cols + i];
      if (h < min) min = h;
      if (h > max) max = h;
    }
  }
  const tol = step * 0.3;
  const minor = [], index = [];
  const interval = (max - min) / (levels + 1);
  for (let l = 1; l <= levels; l++) {
    const level = min + l * interval;
    for (const line of contour(height_, cols, rows, step, ox, oy, level)) {
      if (line.pts.length < 8) continue;
      const d = toPath(simplify(line.pts, tol), line.closed);
      (l % 5 === 0 ? index : minor).push(d);
    }
  }
  const fill = (grid, level) =>
    contour(grid, cols, rows, step, ox, oy, level)
      .filter((l) => l.closed && l.pts.length > 8)
      .map((l) => toPath(simplify(l.pts, tol), true))
      .join('');
  return {
    minor: minor.join(''),
    index: index.join(''),
    water: lakes.length ? fill(water, 0.55) : '',
    forest: fill(forest, 0.08),
  };
}

// Catmull-Rom spline through the points, as cubic Bezier path data.
export function trailPath(points) {
  const r = (n) => Math.round(n * 10) / 10;
  let d = `M${points[0][0]} ${points[0][1]}`;
  for (let k = 0; k < points.length - 1; k++) {
    const p0 = points[k - 1] || points[k];
    const p1 = points[k];
    const p2 = points[k + 1];
    const p3 = points[k + 2] || p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${r(c1[0])} ${r(c1[1])} ${r(c2[0])} ${r(c2[1])} ${p2[0]} ${p2[1]}`;
  }
  return d;
}
