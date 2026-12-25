// DOM layer: speech, verbs, inventory, choices and menus. The canvas only draws the picture.
import { VERBS, W, H } from './game.js';
import { sfx } from './audio.js';
const $ = s => document.querySelector(s);
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
const COLOR = { huck: '#ffe39a', pap: '#ff9d86', papout: '#ff9d86', jim: '#a9dcc0', loftus_p: '#dcb4e8', captain: '#d8dce6' };
const VOICE = { papout: { x: 44, y: 96 }, captain: { x: 120, y: 84 } };
const KEYS = { l: 'look', p: 'take', u: 'use', o: 'open', c: 'close', m: 'push', t: 'talk', g: 'give', h: 'think' };

export class UI {
  constructor() { this.textMode = 'normal'; this.hoverH = null; this.skip = null; this.page = 0; this.bindResize(); }
  attach(game) {
    this.g = game; const v = $('#verbs');
    for (const [id, name] of VERBS) { const b = el('button', 'verb', name); b.dataset.verb = id; b.onclick = () => { if (game.busy) return this.skip?.(); if (id === 'think') return game.think(); game.select(game.verb === id && !game.item ? null : id); }; v.append(b); }
    const st = $('#stage'); const at = e => { const r = $('#view').getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
    st.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || game.busy) return; this.hover(game.pick(...at(e))); });
    st.addEventListener('pointerup', e => { if (e.target.closest('button')) return; if (this.skip) { this.skip(); return; } if (!game.running || e.button === 1) return; const [x, y] = at(e); game.onScene(x, y, e.button === 2, e.pointerType === 'touch' ? 7 : 0); });
    document.addEventListener('contextmenu', e => { if (e.target.closest('#game')) e.preventDefault(); });
    $('#spots').onclick = () => this.toggleSpots(); $('#menu').onclick = () => this.onMenu?.();
    $('#prev').onclick = () => { this.page--; this.inventory(game); }; $('#next').onclick = () => { this.page++; this.inventory(game); };
    addEventListener('keydown', e => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || $('#overlay:not([hidden])')) return;
      const k = e.key.toLowerCase(), onButton = e.target.closest?.('button');
      if (this.skip && ['enter', ' ', 'escape', '.'].includes(k)) { e.preventDefault(); return this.skip(); }
      if (!game.running || !$('#choices').hidden && /^[1-9]$/.test(k)) { $('#choices').children[k - 1]?.click(); return; }
      if (k === 'escape') return game.verb ? game.select(null) : this.onMenu?.();
      if (game.busy) return;
      if (k === ' ' && !onButton) { e.preventDefault(); return this.toggleSpots(); }
      if (KEYS[k]) k === 'h' ? game.think() : game.select(KEYS[k]);
    });
  }
  bindResize() {
    const fit = () => {
      const w = innerWidth, h = innerHeight, tall = h > w * 1.05, d = devicePixelRatio || 1; let s = tall ? w / W : Math.min(w / W, h / (H + 62));
      const crisp = Math.floor(s * d) / d; if (d < 2 && crisp / s > .84) s = crisp;       // whole pixels on ordinary screens, unless that wastes too much room
      document.documentElement.style.setProperty('--s', s + 'px'); document.body.classList.toggle('tall', tall); this.s = s; if (this.spotsOn) this.spots();
    };
    addEventListener('resize', fit); fit();
  }
  lock(on) { document.body.classList.toggle('busy', on); if (on) { this.hover(null); this.spots(false); } }

  // ---- sentence line
  hover(h) { this.hoverH = h; $('#stage').classList.toggle('hot', !!h); this.sentence(this.g); }
  sentence(g) {
    const h = this.hoverH, v = g.verb, n = v && VERBS.find(x => x[0] === v)[1]; let t;
    const target = h ? g.label(h) : '';
    if (g.item) t = `${n} ${g.items[g.item].name} ${v === 'give' ? 'to' : 'with'} ${target || '…'}`; else if (v) t = `${n} ${target || '…'}`; else if (h) t = h.exit ? `Go to ${target.replace(/^path to /, '')}` : h.self ? target : `${VERBS.find(x => x[0] === g.defaultVerb(h))[1]} ${target}`; else t = '';
    $('#sentence').textContent = t; const dv = h && !v && !h.self ? g.defaultVerb(h) : null;
    document.querySelectorAll('.verb').forEach(b => { b.classList.toggle('on', b.dataset.verb === v); b.classList.toggle('hint', b.dataset.verb === dv); b.setAttribute('aria-pressed', b.dataset.verb === v); });
    document.querySelectorAll('.item').forEach(b => b.classList.toggle('on', b.dataset.id === g.item));
  }

  // ---- inventory
  inventory(g, fresh) {
    const per = 10, box = $('#items'), inv = g.s.inv, last = Math.max(0, Math.ceil(inv.length / per) - 1); if (fresh) this.page = Math.floor(inv.indexOf(fresh) / per); this.page = Math.max(0, Math.min(last, this.page));
    box.replaceChildren(...inv.slice(this.page * per, this.page * per + per).map(id => {
      const b = el('button', 'item' + (id === fresh ? ' fresh' : '')); b.dataset.id = id; b.title = g.items[id].name; b.setAttribute('aria-label', g.items[id].name); b.append(this.icon(g, id));
      b.onclick = () => (g.busy ? this.skip?.() : g.onItem(id)); b.oncontextmenu = e => { e.preventDefault(); g.onItem(id, true); };
      b.onpointerenter = () => { if (!g.busy) { this.hoverH = { name: g.items[id].name, on: {}, self: true }; this.sentence(g); } }; b.onpointerleave = () => this.hover(null); return b;
    }));
    $('#prev').hidden = this.page === 0; $('#next').hidden = this.page >= last; this.sentence(g);
  }
  icon(g, id) { const c = el('canvas'); c.width = 28; c.height = 22; const [x, y, w, h, dx, dy] = g.atlas.icons[id]; c.getContext('2d').drawImage(g.images.icons_sheet, x, y, w, h, dx, dy, w, h); return c; }

  // ---- hotspot finder; its labels are real buttons, so keyboard and touch can use them too
  toggleSpots() { if (this.g.running && !this.g.busy) this.spots(!this.spotsOn); }
  spots(on = this.spotsOn) {
    const box = $('#labels'); this.spotsOn = on; box.replaceChildren(); $('#spots').classList.toggle('on', on); if (!on) return; const used = [];
    for (const h of this.g.hotspots()) {
      const p = this.g.shape(h), b = el('button', 'spot', this.g.label(h)), x0 = Math.min(...p.map(q => q[0])), x1 = Math.max(...p.map(q => q[0])), y0 = Math.min(...p.map(q => q[1])), y1 = Math.max(...p.map(q => q[1]));
      let x = (x0 + x1) / 2, y = (y0 + y1) / 2; const w = this.g.label(h).length * 2.3 + 6; x = Math.max(w / 2 + 1, Math.min(W - w / 2 - 1, x)); let n = 0; while (n++ < 14 && used.some(u => Math.abs(u[0] - x) < (u[2] + w) / 2 && Math.abs(u[1] - y) < 9)) y += y > 120 ? -48 : 9; used.push([x, y, w]);
      b.style.left = x / W * 100 + '%'; b.style.top = Math.max(6, Math.min(134, y)) / H * 100 + '%'; b.dataset.spot = h.id; b.onclick = () => { this.spots(false); this.g.interact(h, this.g.verb || this.g.defaultVerb(h), this.g.item); }; box.append(b);
    }
  }

  // ---- talking
  hold(ms, clickOnly) { return new Promise(res => { const end = () => { clearTimeout(t); if (this.skip === end) this.skip = null; res(); }; const t = clickOnly ? 0 : setTimeout(end, ms / this.g.speed); this.skip = end; }); }
  async speech(g, a, who, text) {
    const b = $('#speech'), p = a || VOICE[who] || { x: 160, y: 60 }; b.textContent = text; b.style.color = COLOR[who] || '#fff'; b.hidden = false;
    const half = b.offsetWidth / $('#view').getBoundingClientRect().width * W / 2 + 3, tall = { huck: 53, loftus_p: 48 }[who] || 64, low = /crouch|slump|sit/.test(a?.pose) ? (who === 'huck' ? 12 : 22) : /lying/.test(a?.pose) ? 44 : 0;
    b.style.left = Math.max(half, Math.min(W - half, p.x)) / W * 100 + '%'; b.style.bottom = Math.max(4, Math.min(118, H - (p.y - tall + low))) / H * 100 + '%';
    const over = b.getBoundingClientRect().top - $('#view').getBoundingClientRect().top; if (over < 2) b.style.bottom = `calc(${b.style.bottom} - ${2 - over}px)`;
    await this.hold((900 + text.length * 52) * (this.textMode === 'slow' ? 1.6 : 1), this.textMode === 'click'); b.hidden = true;
  }
  async caption(g, text, ms) { const b = $('#caption'); b.textContent = text; b.hidden = false; await this.hold(ms || 1400 + text.length * 55, this.textMode === 'click'); b.hidden = true; }
  choose(options) {
    const box = $('#choices'); document.body.classList.add('choosing'); box.hidden = false;
    return new Promise(res => { box.replaceChildren(...options.map((o, i) => { const b = el('button', 'choice', o); b.onclick = () => { sfx('take', .4); this.endChoice(); res(i); }; return b; })); });
  }
  endChoice() { $('#choices').hidden = true; $('#choices').replaceChildren(); document.body.classList.remove('choosing'); }
  reset() { this.skip = null; for (const i of ['#speech', '#caption']) $(i).hidden = true; this.endChoice(); this.spots(false); this.lock(false); }
}
