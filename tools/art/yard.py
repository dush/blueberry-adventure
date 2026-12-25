from paint import *
from cabin import WOOD, GREY, DIRT, RUST, EDGE, hexc, plank
import cabin
LEAF = ramp('0f1c1a','1c3524','2f5530','4f7a38','85a548','c9cf72')
FAR  = ramp('24423e','3b6452','5f8a63','93b27a','cfd89a')
GRASS= ramp('1a2a1c','32502a','557a35','86a045','bcc262')
SKY  = ramp('5f93b0','8fb9c4','c4dccb','f1ecc8')
BARK = ramp('150f12','2b201e','4a392e','715a42','9f8560')
LOGW = ramp('17120f','30251e','574432','856a48','b39664','dcc38c')

def ground(x): return 97 + 1.5*math.sin(x*.05)
def lit(x, y): return .55 + .12*math.sin(x*.045+1) + .1*math.sin(x*.11-y*.09)

def tree(L, x, y0, y1, w, k=0):
    m = L.poly([(x-w*.8,y0),(x+w*.8,y0),(x+w,y1-6),(x+w*1.9,y1+1),(x-w*1.9,y1+1),(x-w,y1-6)], .3)
    L.paint(m, BARK, lambda px, py: .62 - (px-x+w)/(2*w)*.5 + k, 1.1, length=8, width=.8, ang=math.pi/2, jit=.1, noise=.08)

def background():
    L = Layer(seed=11, bg=hexc('8fb9c4'))
    L.paint(L.rect(0, 0, 320, 80), SKY, lambda x, y: y/75, .35, length=16, width=2.4, jit=.1, noise=.05)
    for cx, cy, rx, ry in ((205,14,30,6),(228,19,22,4),(286,30,26,4)):
        L.leaves(cx, cy, rx, ry, ramp('b9d0cc','e6e7d2','fffbe6'), 200, 3.5)
    # far woods and the glint of the shallow lake
    for i in range(24):
        x = 160 + i*7.4; h = 14 + 7*math.sin(i*1.7)
        L.leaves(x, 70-h*.4, 8, h, FAR, 170, 2.2)
    L.paint(L.rect(196, 74, 262, 84), ramp('5c94a2','a9cfca','eef4d8'), lambda x, y: .45+.4*math.sin(y*1.9+x*.05), 1.2, length=8, width=.8, jit=.04)
    L.grass(194, 264, 86, GRASS, 420, 8, .55)
    # ground
    g = L.poly([(0,96)]+[(x, 84 if x > 150 else 96) for x in range(0, 321, 10)]+[(320,140),(0,140)])
    L.paint(g, GRASS, lambda x, y: lit(x, y)-.05+(y-90)*.002, 1.5, length=3.5, width=1, ang=-1.45, jit=.35, noise=.1)
    # worn paths: door -> right edge, and a fork to the lake
    path = L.poly([(38,100),(76,100),(92,110),(150,116),(230,114),(320,110),(320,127),(230,129),(140,130),(70,124),(40,112)], 1.1).filter(ImageFilter.GaussianBlur(2))
    L.paint(path, DIRT, lambda x, y: lit(x, y)+.12, 1, length=6, width=1, ang=.02, jit=.2, noise=.08)
    path = L.poly([(196,116),(214,102),(220,86),(232,86),(230,102),(222,117)], .8).filter(ImageFilter.GaussianBlur(1.5))
    L.paint(path, DIRT, lambda x, y: lit(x, y)+.12, 1, length=4, width=1, ang=1.4, jit=.3, noise=.08)
    # trees behind the cabin
    for x, w in ((8,5),(148,4),(182,3)): tree(L, x, -2, 90, w, -.12)
    for cx, cy, rx, ry, n in ((10,12,40,20,900),(75,4,60,14,900),(150,14,34,22,900)):
        L.leaves(cx, cy, rx, ry, LEAF, n, 2.6, base=.32)
    house(L)
    # right-hand trees
    tree(L, 281, -2, 98, 5); tree(L, 309, -2, 104, 7, -.08)
    L.leaves(262, 8, 28, 14, LEAF, 600, 2.7); L.leaves(300, 14, 40, 24, LEAF, 1500, 2.7)
    L.leaves(276, 92, 16, 10, LEAF, 420, 2.3); L.leaves(254, 90, 8, 6, LEAF, 140, 2); L.leaves(192, 88, 9, 8, LEAF, 200, 2)
    L.grass(150, 320, lambda x: 96+L.r.uniform(0, 5), GRASS, 520, 5, .6)
    # flowers
    for _ in range(36):
        x, y = L.r.choice([(L.r.uniform(236,318), L.r.uniform(98,108)), (L.r.uniform(80,310), L.r.uniform(132,139))])
        L.line([(x,y),(x+.9,y)], L.r.choice(['f4e9a0','e8c24a','e6e6f0','c56a8a']), 1.2)
    # woodpile
    L.shadow(L.oval(-6, 119, 42, 131), 2, 150)
    for row, (y, n, x0) in enumerate(((124,5,1),(116.5,4,5),(109,3,9))):
        for i in range(n):
            x = x0+i*8.3; m = L.oval(x-4, y-4.2, x+4.4, y+4)
            L.paint(m, LOGW, lambda px, py: .82-.03*(px-x)-.03*(py-y), 1, length=2, width=.6, jit=1.5, noise=.06)
            d = ImageDraw.Draw(L.img)
            for q in (4.2, 2.4, 1): d.ellipse([(x-q)*S,(y-q)*S,(x+q)*S,(y+q)*S], outline=hexc('3a261a' if q>4 else '8d6a42')+(255,), width=int(S*(.9 if q>4 else .4)))
    # chopping block
    L.shadow(L.oval(44, 122, 72, 131), 1.5, 150)
    L.paint(L.poly([(49,112),(67,112),(68,127),(48,127)]), BARK, lambda x, y: .85-(x-48)*.035, 1, length=6, width=.7, ang=1.57, jit=.05)
    L.paint(L.oval(48.5, 109, 67.5, 115), LOGW, lambda x, y: .85-(x-48)*.01, 1, length=3, width=.5)
    for i in range(26):
        x, y = L.r.gauss(60, 15), L.r.gauss(131, 3); L.line([(x,y),(x+L.r.uniform(1,3),y+.5)], L.r.choice(['d9b876','a8824c']), .9)
    return L

def house(L):
    # side wall (in shade), then front wall
    side = L.poly([(116,46),(168,52),(168,90),(116,100)])
    L.shadow(L.poly([(20,96),(118,100),(176,90),(182,95),(120,107),(20,102)]), 2.5, 150)
    n = 6
    for i in range(n):
        a, b = 46+i*9, 46+(i+1)*9; c, d = 52+i*38/6, 52+(i+1)*38/6
        m = L.poly([(116,a),(168,c),(168,d),(116,b)])
        L.paint(m, LOGW, lambda x, y: .36+.12*math.sin(((y-a-(c-a)*(x-116)/52)/8)*3.1)-.0006*(x-116), 1, length=10, width=.7, ang=(c-a)/52, jit=.05, noise=.06)
        L.line([(116,b),(168,d)], EDGE, 1, 210)
    L.leaves(150, 58, 10, 5, LEAF, 60, 1.6)
    gab = L.poly([(116,47),(168,52.5),(143,16)])
    L.paint(gab, LOGW, lambda x, y: .27, 1, length=9, width=.7, ang=1.57, jit=.05, noise=.05)
    for x in range(120, 168, 6): L.line([(x, 47+(x-116)*.1),(x, 48-(30*(1-abs(x-143)/27)))], EDGE, .5, 170)
    for i in range(6):
        y = 46+i*9; m = L.rect(20, y, 118, y+9, .2)
        L.paint(m, LOGW, lambda x, py: .56+.2*math.sin(min(1,(py-y)/8)*3)-.1*(py-y)/9+.07*math.sin(x*.07), 1, length=11, width=.7, jit=.05, noise=.07)
        L.line([(20,y+9),(118,y+9)], EDGE, 1.1, 220)
        for x in (18.5, 117): 
            L.paint(L.oval(x-4, y+.3, x+4, y+8.8), LOGW, lambda px, py: .75, 1, length=2, width=.5, jit=1.5); ImageDraw.Draw(L.img).ellipse([(x-4)*S,(y+.3)*S,(x+4)*S,(y+8.8)*S], outline=hexc(EDGE)+(255,), width=3)
    L.shadow(L.rect(14, 45, 122, 52), 2, 170)
    # roof
    roof = L.poly([(8,49),(127,49),(146,13),(28,10)], .4)
    L.paint(roof, WOOD, lambda x, y: .5+(49-y)*.007, .6, length=9, width=1, ang=2.05, jit=.1)
    for r in range(5):
        y0 = 49-r*7.6; sx = r*4.1
        for i in range(17):
            x = 8+sx+i*7.05; m = L.poly([(x,y0+L.r.uniform(-.6,.6)),(x+6.8,y0+L.r.uniform(-.6,.6)),(x+11,y0-8.4),(x+4.2,y0-8.4)]); k = L.r.uniform(-.13,.13)
            L.paint(m, ramp('1d1a1c','3b3532','655a4c','8f8167','c0b189'), lambda px, py: .56+k-(py-y0+8)*.014, .8, length=6, width=.6, ang=2.05, jit=.06, noise=.05)
            L.line([(x,y0),(x+6.8,y0)], EDGE, .8, 210)
    L.leaves(96, 24, 9, 3, ramp('2f4a2a','5a7a38','8fa04a'), 70, 1.5); L.leaves(34, 45, 10, 2, ramp('2f4a2a','5a7a38','8fa04a'), 60, 1.4)
    # chimney
    m = L.poly([(98,-2),(112,-2),(112,20),(98,20)]); L.paint(m, GREY, lambda x, y: .75-(x-98)*.03, 1, length=3, jit=.6)
    for y in (4, 10, 15): L.line([(98,y),(112,y)], '2a262a', .6)
    # door frame and dark
    L.paint(L.rect(42, 54, 74, 101), ramp('070508','1a1210'), lambda x, y: .4, .2)
    for a in ((40,53,44,101),(72,53,76,101)): plank(L, *a, li=lambda x, y: .6)
    plank(L, 38, 50, 78, 55, li=lambda x, y: .65, vert=False)

def door(L):
    for i in range(4): plank(L, 44+i*7, 55, 51+i*7, 100, li=lambda x, y: .46+.03*(i%2))
    for y in (62, 88): plank(L, 45, y, 71, y+4, li=lambda x, y: .6, vert=False)
    L.paint(L.rect(65, 75, 70, 80), GREY, lambda *_: .7, .4); L.line([(67.5,77),(67.5,79)], '0a0808', 1)

def door_smashed(L):
    for i, b in enumerate((74, 66, 63, 70)):
        x = 44+i*7; m = L.poly([(x,55),(x+7,55),(x+7,b-3),(x+4.5,b+3),(x+2.5,b-3),(x,b)])
        L.paint(m, WOOD, lambda x, y: .52, 1, length=6, width=.6, ang=1.57, jit=.05); L.line([(x+7,55),(x+7,b-3)], EDGE, .7)
    L.paint(L.poly([(44,101),(44,86),(47,91),(49,83),(51,101)]), WOOD, lambda *_: .55, 1, length=6, ang=1.57)
    for p in ([(40,104),(58,102),(59,104.5),(41,107)], [(64,106),(82,109),(81,111.5),(63,108)]):
        L.shadow(L.poly(p), 1, 150, off=(0,1)); L.paint(L.poly(p), WOOD, lambda *_: .82, 1, length=6, width=.6)

def hole(L):
    L.paint(L.poly([(124,90),(149,85.5),(149,93.5),(124,98.6)]), ramp('050406','1c1210'), lambda *_: .3, .3)
    p = [(122,103),(150,99),(153,102),(125,107)]
    L.shadow(L.poly(p), 1, 170, off=(0,1)); L.paint(L.poly(p), LOGW, lambda x, y: .7-(y-100)*.05, 1, length=7, width=.6, ang=-.13)
    L.paint(L.oval(151, 98.6, 154.6, 102.6), LOGW, lambda *_: .9, 0)
def scuff(L):
    m = L.poly([(118,107),(154,101),(166,106),(140,114),(120,113)], .8); L.paint(m, DIRT, lambda x, y: .68, 1.2, length=5, width=1, jit=.3)
    for _ in range(70): x, y = L.r.gauss(140,9), L.r.gauss(106,2); L.line([(x,y),(x+1,y)], 'f0dca4', .8)
def axe(L):
    L.line([(74,96),(59,111)], EDGE, 3.4); L.line([(74,96),(59,111)], 'b98a50', 1.9); L.line([(73.4,96),(60,109.4)], 'e0b878', .6)
    m = L.poly([(54,107),(60,104),(64,109),(59,114.5),(56,113)]); L.paint(m, GREY, lambda x, y: .8-(y-104)*.03, 1, length=2); L.line([(55,107.6),(57.4,113.6)], 'f0efe0', .9)
def sack(L):
    m = L.poly([(16,103),(35,102),(38,108),(33,107),(30,111),(22,108),(15,109)], .3); L.shadow(m, 1, 170, off=(0,1))
    L.paint(m, ramp('4a3a2a','8a7352','bfa878','e4d5a8'), lambda x, y: .75+.15*math.sin(x*.7), 1, length=5, width=.8, jit=.4)
def pig(L): cabin.pig(L, 254, 101, False); L.leaves(268, 104, 9, 5, LEAF, 120, 2)
def pigdead(L): cabin.pig(L, 254, 104)
def drag(L):
    for off, c in ((0,'4a3226'),(3.2,'5a4030'),(6.6,'4a3226')):
        k = [(56,102+off*.4),(76,108+off*.7),(100,114+off),(150,118+off),(230,116+off),(320,113+off)]; pts = []
        for (x0,y0),(x1,y1) in zip(k, k[1:]):
            for i in range(8): t=i/8; x=x0+(x1-x0)*t; pts.append((x, y0+(y1-y0)*t+math.sin(x*.1+off)*.5))
        L.line(pts+[k[-1]], c, 1.5)
def mealtrail(L):
    for i in range(330):
        t = L.r.random(); x = 92+t*112 if t<.8 else 204+ (t-.8)*90; y = 111+3*math.sin(x*.05) if t<.8 else 112-(t-.8)*125
        x += L.r.gauss(0,1.6); y += L.r.gauss(0,1.1); L.line([(x,y),(x+.9,y)], L.r.choice(['fbf0c8','ecd99a','d8bd74']), .95)
def fg(L):
    L.leaves(300, 139, 26, 9, LEAF, 520, 3, base=.12, spread=.3); L.grass(268, 322, 141, LEAF, 160, 17, .22)
    L.leaves(4, 140, 14, 6, LEAF, 160, 3, base=.12, spread=.3); L.grass(-2, 22, 141, LEAF, 60, 11, .22)
SPR = dict(door=door, door_smashed=door_smashed, hole=hole, scuff=scuff, axe=axe, sack=sack, pig=pig, pigdead=pigdead, drag=drag, mealtrail=mealtrail, fg=fg)
