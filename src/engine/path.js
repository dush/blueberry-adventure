// Grid path-finding over a walkable polygon minus obstacle polygons.
const CX = 4, CY = 2, W = 80, H = 70;

export function inside(poly, x, y) {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}

export function findPath(walk, blocks, from, to) {
  const free = (x, y) => inside(walk, x, y) && !blocks.some(b => inside(b, x, y));
  const ok = new Uint8Array(W * H);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) ok[j * W + i] = free(i * CX + 2, j * CY + 1) ? 1 : 0;
  const near = ([x, y]) => {
    let best = -1, bd = 1e9;
    for (let n = 0; n < ok.length; n++) if (ok[n]) {
      const dx = (n % W) * CX + 2 - x, dy = (((n / W) | 0) * CY + 1 - y) * 2, d = dx * dx + dy * dy;
      if (d < bd) { bd = d; best = n; }
    }
    return best;
  };
  const s = near(from), t = near(to);
  if (s < 0) return [];
  const prev = new Int32Array(W * H).fill(-1), cost = new Float32Array(W * H).fill(1e9);
  let open = [s]; cost[s] = 0;
  while (open.length) {
    let k = 0; for (let i = 1; i < open.length; i++) if (cost[open[i]] < cost[open[k]]) k = i;
    const n = open.splice(k, 1)[0]; if (n === t) break;
    const x = n % W, y = (n / W) | 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const X = x + dx, Y = y + dy, m = Y * W + X;
      if (X < 0 || Y < 0 || X >= W || Y >= H || !ok[m]) continue;
      const c = cost[n] + Math.hypot(dx * CX, dy * CY * 2);
      if (c < cost[m]) { if (cost[m] === 1e9) open.push(m); cost[m] = c; prev[m] = n; }
    }
  }
  if (cost[t] === 1e9) return [];
  const cells = []; for (let n = t; n !== -1 && n !== s; n = prev[n]) cells.unshift([(n % W) * CX + 2, ((n / W) | 0) * CY + 1]);
  const exact = free(to[0], to[1]); if (exact && cells.length) cells[cells.length - 1] = to; else if (exact) cells.push(to);
  // pull the string tight
  const clear = (a, b) => { const d = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2); for (let i = 1; i < d; i++) if (!free(a[0] + (b[0] - a[0]) * i / d, a[1] + (b[1] - a[1]) * i / d)) return false; return true; };
  const out = []; let at = from, i = 0;
  while (i < cells.length) { let j = cells.length - 1; while (j > i && !clear(at, cells[j])) j--; out.push(at = cells[j]); i = j + 1; }
  return out;
}
