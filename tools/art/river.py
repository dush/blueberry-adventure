from paint import *
from yard import LEAF, FAR, GRASS, SKY, BARK, LOGW, DIRT, GREY, EDGE, WOOD, tree
W = ramp('27464e','3f6a6c','6b9690','a3c0a8','dfe3bf','fdf6da')
STONE = ramp('26242a','4b474a','78716a','a89e8c','d6cdb2')
def bank(x): return 99 + 2.5*math.sin(x*.035+1) + 1.2*math.sin(x*.13)

def background():
    L = Layer(seed=21, bg=hexc('8fb9c4'))
    L.paint(L.rect(0, 0, 320, 46), SKY, lambda x, y: .1+y/42, .35, length=20, width=2.4, jit=.08, noise=.05)
    for cx, cy, rx, ry in ((70,12,34,5),(108,17,30,4),(196,24,44,3.5),(30,27,26,3)):
        L.leaves(cx, cy, rx, ry, ramp('b4ccca','e6e4cf','fff6dc'), 260, 4, spread=.6)
    # Missouri bluffs, a mile of haze away
    L.paint(L.poly([(0,40),(24,33),(52,36),(84,30),(120,34),(150,38),(190,35),(230,39),(270,36),(320,39),(320,50),(0,50)], .5), ramp('6d9399','8fb0a8','b7caac'), lambda x, y: .75-(y-32)*.04, .8, length=5, width=1.2, ang=1.2, jit=.4, noise=.1)
    for i in range(54): L.leaves(i*6.1, 47+L.r.uniform(-1,.6), 5, 2.6, ramp('4c7470','6f9480','9db58c'), 36, 1.5)
    # water: long level dabs, pale far off, green-brown near the bank
    wm = L.poly([(0,50),(320,50)]+[(x, bank(x)+2) for x in range(320, -1, -8)])
    def ws(x, y):
        t = (y-50)/50
        return .78 - .5*t + .13*math.sin(y*(2.2-t*1.2)+x*.03+math.sin(x*.06)) + .25*math.exp(-((x-108)/30)**2)*(1-t*.5)
    L.fill(wm, W, ws)
    for a, b, l, w, n in ((50,62,9,.5,900),(60,78,13,.8,900),(76,104,19,1.1,700)):
        L.strokes(ImageChops.multiply(wm, L.rect(0,a,320,b)), W, ws, n, l, w, 0, .02, .1)
    for i in range(60):    # reflected treeline
        x = L.r.uniform(0,320); L.line([(x,50),(x+L.r.uniform(5,14),50.4)], '4f7672', .8, 160)
    # driftwood on the rise
    for x, y, l in ((44,62,14),(196,58,9),(214,70,22),(18,78,20),(256,63,11)):
        L.line([(x,y),(x+l,y-.6)], '2f241d', 2.2 if y>65 else 1.3); L.line([(x+1,y-.7),(x+l-1,y-1.2)], 'a78a62', .6); L.line([(x-3,y+1.4),(x+l+4,y+1.4)], 'e9ecd0', .6, 170)
    # bank
    g = L.poly([(x, bank(x)) for x in range(0, 321, 6)]+[(320,140),(0,140)])
    L.shadow(g, 2, 130, off=(0,-1))
    L.paint(g, GRASS, lambda x, y: .52+.12*math.sin(x*.05)+(y-100)*.002, 1.5, length=3.5, width=1, ang=-1.45, jit=.35, noise=.1)
    mud = L.poly([(x, bank(x)) for x in range(0, 321, 6)]+[(x, bank(x)+5+2*math.sin(x*.2)) for x in range(320, -1, -6)])
    L.paint(mud, DIRT, lambda x, y: .42+(y-bank(x))*.05, 1.4, length=5, width=.9, jit=.15)
    p = L.poly([(0,113),(60,111),(140,110),(236,112),(240,121),(140,124),(60,126),(0,128)], 1).filter(ImageFilter.GaussianBlur(2))
    L.paint(p, DIRT, lambda x, y: .62+.08*math.sin(x*.08), 1, length=6, width=1, ang=.02, jit=.2, noise=.08)
    # creek mouth on the right, hung with willows
    ck = L.poly([(236,95),(320,90),(320,114),(286,113),(258,108),(240,102)], .6)
    L.paint(ck, W, lambda x, y: .2+.1*math.sin(y*1.4+x*.05), 1.2, length=9, width=.8, jit=.03, noise=.08)
    tree(L, 306, -2, 100, 7, -.05); tree(L, 268, 20, 97, 3, -.1)
    L.leaves(300, 10, 46, 20, LEAF, 1500, 2.6); L.leaves(258, 14, 22, 10, LEAF, 400, 2.3)
    tree(L, 8, -2, 112, 6); L.leaves(10, 6, 34, 16, LEAF, 900, 2.7); L.leaves(6, 108, 12, 6, LEAF, 170, 2.2)
    L.grass(0, 236, lambda x: bank(x)+4+L.r.uniform(0,3), GRASS, 460, 5, .6); L.grass(240, 320, lambda x: 117+L.r.uniform(0,6), GRASS, 260, 7, .5)
    for i in range(30):    # reeds
        x = L.r.gauss(100, 14); L.line([(x,bank(x)+2),(x+L.r.uniform(-2,2),bank(x)-L.r.uniform(8,17))], L.r.choice(['4b6a34','7d9444','a8ae58']), .8)
    # rocks
    for x, y, r in ((46,119,8),(58,122,6),(36,123,5.5),(51,126,4),(67,125,3.4)):
        L.shadow(L.oval(x-r-1,y+r*.2,x+r+2,y+r*.8), 1, 150)
        m = L.poly([(x-r,y+r*.5),(x-r*.8,y-r*.3),(x-r*.2,y-r*.75),(x+r*.6,y-r*.5),(x+r,y+r*.1),(x+r*.9,y+r*.55)], .3)
        L.paint(m, STONE, lambda px, py: .72-(px-x+r)*.03-(py-y+r)*.045, 1.2, length=2.5, width=.8, jit=.7, noise=.07)
    # trot-line stake
    L.line([(134,92),(137,114)], EDGE, 4.4); L.line([(134,92),(137,114)], '8d6a42', 2.8); L.line([(133.4,93),(136,113)], 'c9a068', .8)
    L.line([(134,95),(120,97),(96,88),(70,78)], 'd8cfa8', .6, 220); L.line([(132.6,95),(136.6,95.6)], 'd8cfa8', 1.1)
    for _ in range(26):
        x, y = L.r.uniform(70,235), L.r.uniform(126,139); L.line([(x,y),(x+.9,y)], L.r.choice(['f4e9a0','e8c24a','e6e6f0']), 1.2)
    return L

def boat(L, x, y, w, canoe=True):
    h = 7 if canoe else 9
    L.shadow(L.oval(x+2,y+h-3,x+w-2,y+h+2), 1, 150, '10282c')
    if canoe: hull = [(x,y-3),(x+5,y+1),(x+w*.5,y+2),(x+w-5,y+1),(x+w,y-3),(x+w-3,y+h-2),(x+w-11,y+h),(x+11,y+h),(x+3,y+h-2)]
    else:     hull = [(x,y-2),(x+w*.5,y+1),(x+w,y-1),(x+w-4,y+h),(x+7,y+h)]
    rim = [(x+3,y-1),(x+w*.5,y-1.6),(x+w-3,y-1),(x+w-6,y+2),(x+w*.5,y+3),(x+6,y+2)]
    L.paint(L.poly(rim), WOOD, lambda *_: .16, .6)
    L.paint(L.poly(hull), WOOD if not canoe else ramp('24130f','4e2a1c','8a4c2c','bd7a42','e8b878'), lambda px, py: .82-(py-y)*.075, 1.2, length=10, width=.7, jit=.04, noise=.06)
    top = hull[:5] if canoe else hull[:3]
    L.line(top, 'edc98c', .9); L.line(hull[4 if canoe else 2:]+hull[:1], EDGE, .8, 210)
    L.line([(x-3,y+h+.6),(x+w+4,y+h+.6)], 'e9ecd0', .7, 170)
def canoe_drift(L): boat(L, 150, 74, 46)
def canoe_near(L): boat(L, 192, 96, 50)
def canoe_hid(L): boat(L, 252, 101, 52)
def cargo(L):
    m = L.poly([(268,101),(270,95),(280,94),(284,101)]); L.paint(m, ramp('5e3440','a86a58','c79274'), lambda x, y: .6, 1, length=4)
    m = L.poly([(284,101),(287,94),(294,95),(296,101)]); L.paint(m, ramp('8a7352','bfa878','e4d5a8'), lambda x, y: .6, 1, length=3)
def vines(L):
    for i in range(46):
        x = L.r.uniform(240, 318); y0 = L.r.uniform(18, 40); y1 = L.r.uniform(84, 112)
        n = int((y1-y0)/2.6); k = L.r.uniform(.2,.62); sw = L.r.uniform(-4,4)
        L.line([(x,y0),(x+sw*.5,(y0+y1)/2),(x+sw,y1)], '2f4a2a', .5, 200)
        for j in range(n):
            t = j/n; px = x+sw*t; py = y0+(y1-y0)*t; q = L.r.choice([-1,1]); c = '%02x%02x%02x' % LEAF(k+L.r.gauss(0,.1))
            L.line([(px,py),(px+q*2.2,py+2.8)], c, 1.1)
def vines_open(L):
    for i in range(20):
        x = L.r.choice([L.r.uniform(238,248), L.r.uniform(304,319)]); y0 = L.r.uniform(18,36); y1 = L.r.uniform(80,108); k = L.r.uniform(.2,.6)
        L.line([(x,y0),(x,y1)], '2f4a2a', .5, 200)
        for j in range(int((y1-y0)/2.6)):
            py = y0+j*2.6; q = L.r.choice([-1,1]); L.line([(x,py),(x+q*2.2,py+2.8)], '%02x%02x%02x' % LEAF(k+L.r.gauss(0,.1)), 1.1)
def skiff(L): boat(L, 160, 93, 44, False); L.line([(162,93),(152,101),(142,106)], 'd8cfa8', .7)
def raft(L):
    for i in range(5): y = 80+i*2.2; L.line([(130-i,y),(196-i,y-.5)], EDGE, 2.8); L.line([(130-i,y-.4),(196-i,y-.9)], 'a07c50', 1.7); L.line([(131-i,y-1),(195-i,y-1.5)], 'd6b47c', .5)
def drag(L):
    for off, c in ((0,'5a4030'),(3.2,'4a3226'),(6.6,'5a4030')):
        pts = [(x, 118-5*min(1,x/140)+off+math.sin(x*.09+off)*.5) for x in range(0, 142, 4)]+[(160,111+off*.8),(178,106+off*.6),(187,101+off*.4)]
        L.line(pts, c, 1.5)
def fg(L):
    L.leaves(20, 141, 34, 7, LEAF, 460, 3, base=.12, spread=.3); L.grass(-2, 60, 142, LEAF, 170, 15, .22)
    L.leaves(300, 142, 30, 8, LEAF, 460, 3, base=.12, spread=.3); L.grass(262, 322, 142, LEAF, 170, 17, .22)
SPR = dict(canoe_drift=canoe_drift, canoe_near=canoe_near, canoe_hid=canoe_hid, cargo=cargo, vines=vines, vines_open=vines_open, skiff=skiff, raft=raft, drag=drag, fg=fg)
