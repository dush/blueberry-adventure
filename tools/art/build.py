"""Render every scene to src/assets: <scene>_bg.png, <scene>_sheet.png and atlas.json."""
import json, os, sys, importlib, zlib
from paint import *
import people, icons, icons2
OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'src', 'assets'); os.makedirs(OUT, exist_ok=True)
SCENES = ['cabin', 'yard', 'river', 'shore', 'woods', 'cavern', 'float', 'loftus']
atlas = {}

def pack(name, items, pal, width):
    """items: {key: (img, mask, ox, oy)}; shelf-pack trimmed sprites."""
    cuts = []
    for k, (im, m, ox, oy) in items.items():
        q = finish(im, m, pal, 9); bb = q.getchannel('A').getbbox()
        assert bb, f'{name}/{k} is empty'
        cuts.append((k, q.crop(bb), bb[0]-ox, bb[1]-oy))
    cuts.sort(key=lambda c: -c[1].height)
    x = y = sh = 0; pos = {}
    for k, im, dx, dy in cuts:
        if x+im.width > width: x, y, sh = 0, y+sh+1, 0
        pos[k] = (x, y); x += im.width+1; sh = max(sh, im.height)
    sheet = Image.new('RGBA', (width, y+sh)); rects = {}
    for k, im, dx, dy in cuts: sheet.paste(im, pos[k]); rects[k] = [*pos[k], im.width, im.height, dx, dy]
    sheet.save(f'{OUT}/{name}_sheet.png', optimize=True)
    atlas[name] = dict(sorted(rects.items()))

only = sys.argv[1:]
if only and os.path.exists(f'{OUT}/atlas.json'): atlas = json.load(open(f'{OUT}/atlas.json'))
for n in SCENES:
    if only and n not in only: continue
    mod = importlib.import_module(n); bg, bm = reduce(mod.background()); spr = {}
    for k, f in mod.SPR.items():
        L = Layer(seed=zlib.crc32(k.encode()) % 9999); f(L); spr[k] = (*reduce(L), 0, 0)
    pal = palette_of([(bg, bm)] + [(i, m) for i, m, *_ in spr.values()], 128)
    finish(bg, bm, pal).convert('RGB').quantize(palette=pal, dither=Image.NONE).save(f'{OUT}/{n}_bg.png', optimize=True)
    pack(n, spr, pal, 324); print(n, len(spr))
if not only or 'people' in only:
    for group in ((('huck', people.HUCK), ('pap', people.PAP)), (('jim', people.JIM), ('girl', people.GIRL), ('loftus_p', people.LOFTUS))):
        al = {who: {k: (*reduce(f(), 60), people.AX, people.AY) for k, f in d.items()} for who, d in group}
        pal = palette_of([(i, m) for d in al.values() for i, m, *_ in d.values()], 88)
        for who, d in al.items(): pack(who, d, pal, 320); print(who, len(d))
if not only or 'icons' in only:
    it = {}
    for k, f in {**icons.ICONS, **icons2.ICONS}.items():
        L = Layer(28, 22, seed=5); f(L); it[k] = (*reduce(L), 0, 0)
    pack('icons', it, palette_of([(i, m) for i, m, *_ in it.values()], 128), 240); print('icons', len(it))
json.dump(atlas, open(f'{OUT}/atlas.json', 'w'), separators=(',', ':'))
