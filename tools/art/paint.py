"""Small painterly toolkit: strokes at 4x, reduced to a true pixel grid.

All coordinates are native pixels. A "shade" is a function (x, y) -> 0..1 that
is looked up in a colour ramp (dark to light), so every material shares lighting logic.
"""
import math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageChops

S = 4

def hexc(h):
    h = h.lstrip('#'); return tuple(int(h[i:i+2], 16) for i in (0, 2, 4))

def ramp(*cols):
    cols = [hexc(c) for c in cols]
    def f(t):
        t = min(0.9999, max(0, t)) * (len(cols) - 1)
        i = int(t); k = t - i
        a, b = cols[i], cols[min(i + 1, len(cols) - 1)]
        return tuple(int(a[j] + (b[j] - a[j]) * k) for j in range(3))
    return f

class Layer:
    def __init__(self, w=320, h=140, seed=1, bg=None):
        self.w, self.h = w, h
        self.r = random.Random(seed)
        self.img = Image.new('RGBA', (w * S, h * S), (bg + (255,)) if bg else (0, 0, 0, 0))

    # masks -----------------------------------------------------------------
    def poly(self, pts, wob=0):
        m = Image.new('L', self.img.size, 0)
        if wob:
            out = []
            for i, a in enumerate(pts):
                b = pts[(i + 1) % len(pts)]
                n = max(1, int(math.dist(a, b) / 5))
                for k in range(n):
                    t = k / n
                    out.append((a[0] + (b[0]-a[0])*t + self.r.uniform(-wob, wob), a[1] + (b[1]-a[1])*t + self.r.uniform(-wob, wob)))
            pts = out
        ImageDraw.Draw(m).polygon([(x * S, y * S) for x, y in pts], fill=255)
        return m

    def rect(self, x0, y0, x1, y1, wob=0):
        return self.poly([(x0, y0), (x1, y0), (x1, y1), (x0, y1)], wob)

    def oval(self, x0, y0, x1, y1):
        m = Image.new('L', self.img.size, 0)
        ImageDraw.Draw(m).ellipse([x0*S, y0*S, x1*S, y1*S], fill=255)
        return m

    def comp(self, layer, mask):
        a = ImageChops.multiply(layer.getchannel('A'), mask)
        layer = layer.copy(); layer.putalpha(a)
        self.img.alpha_composite(layer)

    # paint -----------------------------------------------------------------
    def fill(self, mask, rmp, shade):
        """Smooth underpainting, sampled coarsely then stretched."""
        bb = mask.getbbox()
        if not bb: return
        x0, y0, x1, y1 = [v / S for v in bb]
        gw, gh = max(2, int((x1 - x0) / 2) + 1), max(2, int((y1 - y0) / 2) + 1)
        g = Image.new('RGBA', (gw, gh))
        g.putdata([rmp(shade(x0 + (i + .5) * (x1 - x0) / gw, y0 + (j + .5) * (y1 - y0) / gh)) + (255,) for j in range(gh) for i in range(gw)])
        lay = Image.new('RGBA', self.img.size)
        lay.paste(g.resize((bb[2] - bb[0], bb[3] - bb[1]), Image.BICUBIC), bb[:2])
        lay.putalpha(255)
        self.comp(lay, mask)

    def strokes(self, mask, rmp, shade, n, length=6, width=1.2, ang=0, jit=.25, noise=.12, alpha=255):
        bb = mask.getbbox()
        if not bb: return
        lay = Image.new('RGBA', self.img.size); d = ImageDraw.Draw(lay); r = self.r
        for _ in range(int(n)):
            x, y = r.uniform(bb[0], bb[2]) / S, r.uniform(bb[1], bb[3]) / S
            a = (ang(x, y) if callable(ang) else ang) + r.gauss(0, jit)
            l = length * r.uniform(.5, 1.3) / 2
            c = rmp(shade(x, y) + r.gauss(0, noise))
            dx, dy = math.cos(a) * l, math.sin(a) * l
            d.line([((x-dx)*S, (y-dy)*S), ((x+dx)*S, (y+dy)*S)], fill=c + (alpha,), width=max(1, int(width * S * r.uniform(.6, 1.3))))
        self.comp(lay, mask)

    def paint(self, mask, rmp, shade, dens=.5, **k):
        self.fill(mask, rmp, shade)
        bb = mask.getbbox()
        if bb: self.strokes(mask, rmp, shade, dens * (bb[2]-bb[0]) * (bb[3]-bb[1]) / S / S, **k)

    def line(self, pts, col, width=1, alpha=255):
        lay = Image.new('RGBA', self.img.size)
        ImageDraw.Draw(lay).line([(x*S, y*S) for x, y in pts], fill=hexc(col) + (alpha,), width=max(1, int(width * S)), joint='curve')
        self.img.alpha_composite(lay)

    def shadow(self, mask, blur=3, alpha=120, col='0a0810', off=(0, 0)):
        m = ImageChops.offset(mask, int(off[0]*S), int(off[1]*S)).filter(ImageFilter.GaussianBlur(blur * S))
        lay = Image.new('RGBA', self.img.size, hexc(col) + (255,)); lay.putalpha(m.point(lambda v: v * alpha // 255))
        self.img.alpha_composite(lay)

    def leaves(self, cx, cy, rx, ry, rmp, n, size=2.2, light=(-.5, -.8), base=.35, spread=.5):
        """A leafy clump: dabs, painted dark/back to light/front."""
        d = ImageDraw.Draw(self.img); r = self.r; pts = []
        for _ in range(int(n)):
            a, q = r.uniform(0, math.tau), math.sqrt(r.random())
            ux, uy = math.cos(a) * q, math.sin(a) * q
            pts.append((base + spread * (ux*light[0] + uy*light[1]) + r.gauss(0, .13), cx + ux*rx, cy + uy*ry))
        pts.sort(key=lambda p: p[0] + r.uniform(-.25, .25))
        for t, x, y in pts:
            s = size * r.uniform(.6, 1.25); a = r.uniform(-.9, .9)
            dx, dy = math.cos(a) * s, math.sin(a) * s * .6
            c = rmp(t) + (255,)
            d.polygon([((x-dx)*S, (y-dy)*S), ((x-dy*.6)*S, (y+dx*.35)*S), ((x+dx)*S, (y+dy)*S), ((x+dy*.6)*S, (y-dx*.35)*S)], fill=c)

    def grass(self, x0, x1, y, rmp, n, hgt=6, base=.5, lean=0):
        d = ImageDraw.Draw(self.img); r = self.r
        for _ in range(int(n)):
            x = r.uniform(x0, x1); yy = (y(x) if callable(y) else y) + r.uniform(-1.5, 1.5); h = hgt * r.uniform(.4, 1.2)
            c = rmp(base + r.gauss(0, .2)) + (255,); b = lean + r.uniform(-.35, .35) * h
            d.line([(x*S, yy*S), ((x+b*.3)*S, (yy-h*.6)*S), ((x+b)*S, (yy-h)*S)], fill=c, width=int(S*.8))

BAYER = np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]]) / 16 - .47

def reduce(layer, sharpen=90):
    """4x painting -> native pixels with hard alpha."""
    im = layer.img
    a = np.asarray(im, dtype=np.float32); al = a[..., 3:] / 255
    h, w = layer.h, layer.w
    box = lambda q: q.reshape(h, S, w, S, -1).mean((1, 3))
    A = box(al); rgb = box(a[..., :3] * al) / np.maximum(A, 1e-3)
    out = Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8), 'RGB')
    if sharpen: out = out.filter(ImageFilter.UnsharpMask(1, sharpen, 1))
    return out, (A[..., 0] > .5)

def palette_of(imgs, n):
    px = np.concatenate([np.asarray(i)[m] for i, m in imgs])
    side = int(math.ceil(math.sqrt(len(px)))); pad = np.resize(px, (side * side, 3)).reshape(side, side, 3)
    return Image.fromarray(pad.astype(np.uint8), 'RGB').quantize(n, method=Image.MEDIANCUT, kmeans=2)

def finish(img, alpha, pal, dither=11):
    a = np.asarray(img, dtype=np.float32); h, w = a.shape[:2]
    b = np.tile(BAYER, (h // 4 + 1, w // 4 + 1))[:h, :w, None] * dither
    q = Image.fromarray(np.clip(a + b, 0, 255).astype(np.uint8), 'RGB').quantize(palette=pal, dither=Image.NONE).convert('RGB')
    q = q.convert('RGBA'); q.putalpha(Image.fromarray((alpha * 255).astype(np.uint8), 'L'))
    return q
