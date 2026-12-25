// Small animated effects shared by scenes. All positions are native pixels.
export function flames(c, t, x, y, n = 1) {
  const C = ['#c23c16', '#e2561c', '#ff9a3a', '#ffcf6b', '#fff2c4'];
  for (let i = 0; i < 26 * n; i++) {
    const k = (t * (1.1 + (i % 5) * .17) + i * .381) % 1, w = (7 + n * 2) * (1 - k * .8), px = x + Math.sin(i * 7.3) * w + Math.sin(t * 6 + i) * k * 1.6;
    c.fillStyle = C[Math.max(0, Math.min(4, ((1 - k) * 4.4 - Math.abs(Math.sin(i * 7.3)) * 1.6) | 0))]; c.fillRect(px | 0, (y - k * (13 + 5 * n)) | 0, k < .5 ? 2 : 1, 2);
  }
}
export function smoke(c, t, x, y, flat) {
  for (let i = 0; i < 9; i++) { const k = (t * .13 + i / 9) % 1; c.fillStyle = `rgba(214,214,208,${.3 * (1 - k)})`; const r = 1.5 + k * 4; c.beginPath(); c.arc((x + (flat ? k * 60 : Math.sin(k * 7 + i) * 4)) | 0, (y - (flat ? Math.min(9, k * 60) : k * 46)) | 0, r, 0, 7); c.fill(); }
}
export function rain(c, t, n = 90) { c.fillStyle = 'rgba(190,210,226,.5)'; for (let i = 0; i < n; i++) { const h = Math.sin(i * 127.1) * 43758.5, q = Math.sin(i * 311.7) * 24634.6, y = ((h - Math.floor(h)) * 150 + t * 330) % 150, x = ((q - Math.floor(q)) * 330 - y * .3 + 330) % 330; c.fillRect(x | 0, y | 0, 1, 5); } }
// 0..1, two quick flickers every few seconds
export const lightning = t => { const p = t % 7.3; return p < .09 || (p > .17 && p < .24) ? 1 : p < .5 ? .25 : 0; };
