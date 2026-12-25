from paint import *
WOOD = ramp('120b0c','2a1a16','4a2f22','6e4a30','93683f','b98f58','d9b87c')
GREY = ramp('14121a','292731','45424a','68645f','8f8a7c','b5ae98')
DIRT = ramp('1d1413','3a2820','5a4030','7c5b41','9c7852','bd9a6c')
CLOTH = ramp('1c1420','3a2434','5e3440','86484a','a86a58','c79274')
RUST = ramp('1b1518','3a2a28','6b4434','9a6844','c9a070')
STRAW= ramp('3a2817','6b4c26','a17a3c','cda758','ecd48c')
EDGE='100a0d'

def light(x, y):
    # daylight from the little window and the door cracks; warm hearth on the left
    a = .5 * math.exp(-((x-170)**2/7000 + (y-104)**2/1700))
    b = .22 * math.exp(-((x-88)**2/1500 + (y-92)**2/900))
    c = .16 * math.exp(-((x-134)**2/900 + (y-46)**2/500))
    return .26 + a + b + c - .12 * (y < 22)

def log(L, x0, x1, y0, y1, li=light, rm=WOOD, dens=.9):
    m = L.rect(x0, y0, x1, y1, .25); h = y1 - y0
    def sh(x, y):
        t = (y - y0) / h
        return li(x, y) * 1.15 + .2 * math.sin(min(1, t * 1.25) * math.pi) - .24 * t + .03 * math.sin(x * .13 + y0)
    L.paint(m, rm, sh, dens, length=12, width=.7, ang=0, jit=.05, noise=.07)
    for _ in range(int((x1 - x0) / 55)):
        kx, ky = L.r.uniform(x0+4, x1-4), (y0+y1)/2 + L.r.uniform(-1.5, 1.5)
        L.paint(L.oval(kx-2, ky-1.3, kx+2, ky+1.3), rm, lambda x, y: li(x, y) - .22, .5, length=2, width=.5)
    L.line([(x0, y1), (x1, y1)], EDGE, 1.1, 200)

def plank(L, x0, y0, x1, y1, rm=WOOD, li=light, vert=True, k=0):
    m = L.rect(x0, y0, x1, y1, .2)
    L.paint(m, rm, lambda x, y: li(x, y) + k + .1 * (x0 + (x1-x0)*.3 > x), .8, length=11, width=.6, ang=math.pi/2 if vert else 0, jit=.05, noise=.07)
    L.line([(x0, y0), (x1, y0), (x1, y1), (x0, y1), (x0, y0)], EDGE, .8, 190)

def background():
    L = Layer(seed=6, bg=hexc('0d090c'))
    ys = [18, 29, 40, 51, 62, 73, 84.5, 96]
    for a, b in zip(ys, ys[1:]):
        log(L, 0, 320, a, b)
        for _ in range(26):   # mud chinking
            x = L.r.uniform(0, 320); L.line([(x, b-.2), (x + L.r.uniform(4, 13), b-.1)], '8d8068' if light(x, b) > .5 else '5a4f45', .8, 200)
    # floor
    m = L.rect(0, 96, 320, 140)
    L.paint(m, DIRT, lambda x, y: light(x, y) * .95 + .05 * math.sin(x*.21+y*.5), 1, length=8, width=1, ang=0, jit=.2, noise=.07)
    L.shadow(L.rect(0, 94, 320, 99), 2.5, 190)
    for _ in range(90):
        x, y = L.r.uniform(0, 320), L.r.uniform(102, 139); t = light(x, y)
        L.paint(L.oval(x, y, x + L.r.uniform(1, 3), y + 1.1), DIRT, lambda *_: t + .2, 0)
    # patch of sun from the window
    lay = Image.new('RGBA', L.img.size, hexc('f4d79a') + (70,)); L.comp(lay, L.poly([(168,110),(186,108),(204,123),(182,126)]).filter(ImageFilter.GaussianBlur(4)))
    # roof boards + rafters
    for i in range(16):
        plank(L, i*21-4, -2, i*21+17, 14, k=-.17)
    for x in (4, 108, 212, 314):
        plank(L, x-4, -2, x+5, 20, k=-.1)
    L.shadow(L.rect(0, 16, 320, 21), 2.5, 200)
    log(L, 0, 320, 9, 19, lambda x, y: light(x, y)+.08)
    # window hole
    L.shadow(L.rect(124, 37, 146, 55), 2, 150)
    plank(L, 124, 37, 146, 55, k=-.1)
    SKY = ramp('4f7a5e','9fc48a','e5f0c0','fbf6dc')
    L.paint(L.rect(128, 41, 142, 51), SKY, lambda x, y: .95 - (y-41)*.075, 1.5, length=3, width=1, noise=.15)
    # chimney
    ST = ramp('16131a','2e2a31','4c474a','6e6762','938a7c','b7ad97')
    m = L.poly([(66,0),(108,0),(110,42),(118,50),(118,98),(57,98),(57,50),(64,42)])
    L.shadow(m, 3, 170, off=(3, 1))
    L.paint(m, ST, lambda x, y: .25, .3)
    y = -2
    while y < 98:
        x = 56 + L.r.uniform(-6, 0); hh = L.r.uniform(6, 9)
        while x < 119:
            ww = L.r.uniform(8, 15); b = Image.new('L', L.img.size, 0)
            ImageDraw.Draw(b).rounded_rectangle([(x+.5)*S, (y+.4)*S, (x+ww-.5)*S, (y+hh-.4)*S], 2.4*S, fill=255)
            k = L.r.uniform(-.1, .1); X, Y = x, y
            L.paint(ImageChops.multiply(b, m), ST, lambda px, py: light(px, py) + k + .12 - .035*(py-Y) - .008*(px-X), .7, length=3, width=1, jit=1, noise=.06)
            x += ww
        y += hh
    fb = L.poly([(68,97),(68,70),(74,63),(102,63),(108,70),(108,97)])
    L.paint(fb, ramp('050406','160e0f','3a1c14'), lambda x, y: .1 + (y-63)*.018, .6, length=4)
    plank(L, 64, 57, 112, 64, vert=False, k=.12)
    L.paint(L.poly([(60,97),(116,97),(120,103),(56,103)]), ST, lambda x, y: light(x, y)+.12, .8, length=4)
    # embers, ash, charred logs
    L.paint(L.oval(72, 91, 104, 99), GREY, lambda x, y: .5-(x-88)**2*.0012, 1, length=3)
    log(L, 74, 101, 88, 92, lambda x, y: .12); log(L, 78, 98, 84.5, 88.5, lambda x, y: .1)
    for _ in range(26): 
        x = L.r.gauss(88, 6); L.line([(x, 92+L.r.uniform(-1.5, 2)), (x+1.2, 92.5)], L.r.choice(['ff9a3a','e2561c','ffcf6b','b8330f']), .9)
    # shelf
    plank(L, 120, 65, 150, 68, vert=False, k=.12); L.shadow(L.rect(120, 68, 150, 71), 1, 160)
    # gun pegs
    for x in (158, 196):
        L.paint(L.rect(x, 33, x+3, 36.5), WOOD, lambda *_: .75, .4); L.shadow(L.rect(x, 37, x+3, 39), .6, 160)
    # door
    L.shadow(L.rect(14, 28, 56, 98), 2.5, 200)
    log(L, 13, 56, 26, 33, lambda x, y: light(x, y)+.1)
    L.paint(L.rect(17, 33, 53, 97), WOOD, lambda *_: .02, .2)
    L.img.alpha_composite(Image.new('RGBA', L.img.size))
    # tub of salt pork
    tub(L, 140, 163, 90, 108)
    return L

def tub(L, x0, x1, y0, y1):
    L.shadow(L.oval(x0-3, y1-4, x1+4, y1+3), 1.5, 170)
    m = L.poly([(x0, y0), (x1, y0), (x1-2, y1), (x0+2, y1)])
    w = x1-x0
    L.paint(m, WOOD, lambda x, y: .3 + .4*math.sin((x-x0)/w*2.6+.35), .9, length=8, width=.7, ang=math.pi/2, jit=.05, noise=.05)
    for i in range(1, 6): L.line([(x0+w*i/6, y0), (x0+w*i/6, y1)], EDGE, .5, 170)
    for y in (y0+4, y1-5): L.line([(x0+.5, y), ((x0+x1)/2, y+1.4), (x1-.5, y)], '2c2a31', 1.6); L.line([(x0+w*.25, y+.4), (x0+w*.5, y+.7)], '8b8780', .8)
    L.paint(L.oval(x0, y0-2.5, x1, y0+2.5), WOOD, lambda x, y: .72-.02*(x-x0), .6, length=5)
    L.paint(L.oval(x0+2, y0-1.4, x1-2, y0+1.6), GREY, lambda x, y: .62, 1.2, length=2, noise=.2)

def door(L, smashed=False):
    for i in range(5):
        x = 17 + i*7.2
        plank(L, x, 33, x+7.2, 97, k=.02*(i%2))
    if not smashed:
        for y in (43, 82): plank(L, 18, y, 52, y+6, vert=False, k=.12)
        L.paint(L.rect(45, 61, 50, 68), GREY, lambda x, y: .5, .6); L.paint(L.oval(46.6, 63, 48.6, 66), GREY, lambda *_: 0, 0)

def door_smashed(L):
    SK = ramp('2f5a40','6d9a5c','b9d08a','f0efc4')
    L.paint(L.rect(17, 33, 53, 97), SK, lambda x, y: .9-(y-33)*.011, 1, length=5, width=1.4, jit=1)
    L.leaves(35, 58, 20, 10, ramp('1e3a26','3f6a35','79a04a'), 150)
    L.paint(L.rect(17, 84, 53, 97), ramp('4f6a33','8fa24c','c9c270'), lambda x, y: .6, 1, length=3, jit=.4)
    for i, (t, b) in enumerate([(33, 58), (33, 46), (33, 41), (33, 50), (33, 62)]):
        x = 17+i*7.2; y1 = b
        m = L.poly([(x, t), (x+7.2, t), (x+7.2, y1-4), (x+5, y1+3), (x+3, y1-3), (x+1.4, y1+1), (x, y1-5)])
        L.paint(m, WOOD, lambda x, y: .42, .8, length=8, width=.6, ang=math.pi/2, jit=.05); L.line([(x+7.2, t), (x+7.2, y1-4)], EDGE, .7)
    for x, h in ((17, 20), (24.2, 9), (45.8, 14)):
        m = L.poly([(x, 97), (x, 97-h), (x+2, 97-h+5), (x+4, 97-h-4), (x+7, 97-h+6), (x+7.2, 97)])
        L.paint(m, WOOD, lambda x, y: .5, .8, length=8, width=.6, ang=math.pi/2, jit=.05)
    for pts in ([(24,103),(46,100),(47,102.5),(25,106)], [(50,108),(66,112),(65,114),(49,110)], [(14,112),(28,109),(29,111),(15,114.5)]):
        L.shadow(L.poly(pts), 1, 170, off=(0, 1)); L.paint(L.poly(pts), WOOD, lambda x, y: .75, 1, length=6, width=.6)

def table(L):
    def leg(x, y0, y1, k): plank(L, x, y0, x+4, y1, k=k)
    leg(212, 78, 100, -.12); leg(258, 78, 100, -.12)
    m = L.poly([(208,72),(266,72),(272,80),(202,80)])
    L.paint(m, WOOD, lambda x, y: light(x, y)+.3, 1, length=14, width=.7, jit=.04, noise=.07)
    plank(L, 202, 80, 272, 84, vert=False, k=.1)
    leg(204, 84, 110, .12); leg(266, 84, 110, .05)
    L.line([(203, 80), (271, 80)], 'e2c288', .7, 170)
    # candle + tin cup
    L.paint(L.rect(222, 68, 225, 76), STRAW, lambda x, y: .95, .3); L.line([(223.5, 68), (223.5, 66.4)], '221a18', .7)
    L.paint(L.oval(219, 74.5, 228, 77.5), GREY, lambda x, y: .75, .5)
    L.paint(L.rect(246, 70, 252, 76), GREY, lambda x, y: .85-(x-246)*.09, .5); L.line([(252.5, 71.5), (254, 73), (252.5, 75)], '8f8a7c', .8)

def blanket(L, up=False):
    pts = [(214,46),(262,45),(263,95),(238,93),(213,96)] if not up else [(214,46),(262,45),(264,60),(256,74),(236,66),(222,74),(212,64)]
    m = L.poly(pts, .4); L.shadow(m, 2, 150, off=(1, 1))
    L.paint(m, CLOTH, lambda x, y: light(x, y)*1.05 + .16*math.sin(x*.42+math.sin(y*.05)) - .02, 1, length=8, width=1, ang=math.pi/2, jit=.12, noise=.07)
    for y in ((52, 57, 84) if not up else (52, 57)): L.strokes(ImageChops.multiply(m, L.rect(210, y, 266, y+2.4)), ramp('8d6d3c','d9b566'), lambda x, y: .5+.4*math.sin(x*.42), 90, 4, 1, 0, .1)
    for x in (217, 238, 259): L.paint(L.oval(x-1, 46, x+1, 48), GREY, lambda *_: .9, 0)

def cut(L, done=False):
    if done:
        L.paint(L.rect(221, 85, 256, 96), ramp('0b0a0c','2c4a30','89a860'), lambda x, y: (y-84)*.085, 1.4, length=3, jit=.8)
    else:
        for x in (221, 256): L.line([(x, 85), (x+.6, 95.5)], 'f0d49a', 1.1); L.line([(x+1.2, 85), (x+1.8, 95)], '080506', .9)

def sawdust(L):
    for _ in range(170):
        x, y = L.r.gauss(238, 11), L.r.gauss(100, 1.9); L.line([(x, y), (x+1.1, y)], L.r.choice(['f1dba2','d8b56f','b98f4e']), .8)

def chair(L):
    x, y = 24, 34                       # local: seat centre top
    for a, b in (((15,2),(15.5,38)), ((29,2),(29,38))): L.line([a, b], EDGE, 3.6); L.line([a, b], '7e5632', 2.1); L.line([(a[0]-.5,a[1]),(b[0]-.5,b[1])], 'b98a50', .7)
    for yy in (5, 10): L.line([(15, yy), (29, yy)], EDGE, 3.2); L.line([(15, yy), (29, yy)], '9a6e40', 1.8)
    for a, b in (((13,24),(11,45)), ((33,24),(34,45)), ((13,35),(33,35))): L.line([a, b], EDGE, 3.6); L.line([a, b], '8d6238', 2.1); L.line([(a[0]-.5,a[1]),(b[0]-.5,b[1])], 'c39658', .7)
    m = L.poly([(15,20),(30,20),(35,26),(11,26)]); L.shadow(m, .6, 255)
    L.paint(m, STRAW, lambda x, y: .55, 2, length=5, width=.7, jit=.5, noise=.15)

def barrel(L):
    L.shadow(L.oval(271, 113, 306, 125), 1.5, 190)
    m = L.poly([(276,86),(300,86),(304,103),(300,121),(276,121),(272,103)])
    L.paint(m, WOOD, lambda x, y: .22+.42*math.sin((x-271)/33*2.7+.3), 1, length=10, width=.7, ang=math.pi/2, jit=.05, noise=.05)
    for x in (279,284,289,294,298): L.line([(x,86),(x+(x-288)*.12,103),(x,121)], EDGE, .5, 160)
    for y in (92, 114): L.line([(274.5,y),(288,y+2),(301.5,y)], '29272e', 2.2); L.line([(279,y+.8),(288,y+1.2)], '94908a', .8)
    L.paint(L.oval(276, 83, 300, 89), WOOD, lambda *_: .1, 0)
    for x, y in ((280,84),(287,82.5),(294,84),(284,86),(291,86)):
        L.paint(L.oval(x-3.6, y-3, x+3.6, y+3), ramp('4a2440','8a4a70','d8b8b0','f4ecd4'), lambda px, py: .9-(py-y+3)*.13, .8, length=2); 
    for x in (280, 288, 294): L.line([(x, 81), (x-1.5, 77.5)], '6d9a44', 1); L.line([(x, 81), (x+1.8, 78)], '4c7434', 1)

def pallet(L):
    m = L.poly([(4,126),(62,122),(74,134),(68,140),(2,140)], .5); L.shadow(m, 1.5, 180)
    L.paint(m, ramp('231b20','443a3c','6d6256','968a70','b9ad8a'), lambda x, y: .42+.16*math.sin(x*.3+y*.2), 1, length=8, width=1.2, ang=.1, jit=.4)
    m = L.poly([(22,125),(60,122),(72,134),(66,139),(26,139)], .6)
    L.paint(m, CLOTH, lambda x, y: .4+.2*math.sin(x*.35-y*.15), 1, length=8, width=1.2, ang=1.2, jit=.4)
    L.paint(L.oval(6, 124, 23, 134), ramp('6a604e','a89c7c','d3c8a4'), lambda x, y: .9-(y-124)*.08, 1, length=4)

def bacon(L):
    L.line([(127,18),(116,24)], 'b7a07a', .8); 
    m = L.poly([(112,23),(121,22),(124,36),(121,48),(113,49),(110,36)], .3); L.shadow(m, 1.6, 170, off=(2, 1))
    L.paint(m, ramp('3c1a1c','7a3430','b05a48','d8937a','f1cfae'), lambda x, y: .42+.38*math.sin(x*1.25), 1.2, length=8, width=.7, ang=1.5, jit=.08, noise=.08)
    L.line([(112,23),(110,36),(113,49)], '3a201a', 1.4)

def saw(L):
    L.paint(L.poly([(158,12.5),(182,10.5),(182,13.5),(159,17)]), RUST, lambda x, y: .75, 1, length=4, noise=.2)
    for i in range(12): L.line([(159+i*2,16.6-i*.3),(160+i*2,18-i*.3)], '3a2a28', .7)
    L.line([(166,12.4),(173,11.8)], 'fff2c4', 1)

def gun(L, x=0, y=0):
    L.line([(150+x,36+y),(163+x,34.4+y)], EDGE, 5); L.line([(150+x,37+y),(163+x,34.5+y)], '7a4c2a', 3.4); L.line([(150+x,35.6+y),(162+x,33.6+y)], 'b98046', .9)
    L.line([(162+x,34+y),(208+x,32+y)], EDGE, 2.8); L.line([(162+x,33.6+y),(208+x,31.7+y)], '6f7078', 1.5); L.line([(166+x,33+y),(200+x,31.5+y)], 'b9bcc0', .6)
    L.line([(164+x,35.4+y),(190+x,34.2+y)], '8d5c34', 1.4); L.line([(163+x,32+y),(162+x,30+y)], 'a9a9a9', 1.4); L.line([(165+x,36+y),(167+x,38+y),(169+x,36+y)], '3c3a40', .8)

def meal(L):
    m = L.poly([(174,92),(179,88),(177,85),(187,84),(186,88),(193,93),(195,107),(191,111),(173,111),(170,106)], .3); L.shadow(m, 1.5, 170, off=(1, 1))
    L.paint(m, ramp('4a3a2a','8a7352','bfa878','e4d5a8'), lambda x, y: .82-(x-172)*.022-(y-90)*.008+.08*math.sin(y*.6+x*.4), 1, length=6, width=1, ang=1.3, jit=.4)
    L.line([(178,88.4),(187,88)], '6a4c2c', 1.3)

def jug(L):
    L.shadow(L.oval(190, 116, 206, 122), 1.2, 170)
    J = ramp('2a1c18','6a4228','a87444','dcb47c','f3dfb4')
    L.paint(L.poly([(195,104),(201,104),(205,109),(205,118),(202,121),(194,121),(191,118),(191,109)]), J, lambda x, y: .85-(x-191)*.05, 1, length=4)
    L.paint(L.rect(196, 100, 200, 105), J, lambda x, y: .4, .5); L.line([(201,103),(204,104),(203,108)], '6a4228', 1.4); L.paint(L.rect(196.5, 98, 199.5, 101), WOOD, lambda *_: .8, 0)

def whet(L):
    L.paint(L.poly([(128,62),(141,61),(142,65),(129,65)]), GREY, lambda x, y: .95-(y-61)*.14, 1, length=3)

def blood(L):
    B = ramp('2a090c','551013','7c1c1a','9c332a')
    for x, y, a, b in ((176,121,17,4),(190,124,9,3),(163,119,8,2.2)): L.paint(L.oval(x-a, y-b, x+a, y+b), B, lambda px, py: .4+.02*(py-y), .8, length=4)
    L.line([(168,119),(177,118.4)], 'b55a48', .6, 170)

def pigfloor(L): pig(L, 170, 116)
def pig(L, x, y, dead=True):
    P = ramp('1f1716','46342c','735746','a08064','c9ab86')
    L.shadow(L.oval(x-17, y+1, x+18, y+6), 1.4, 170)
    m = L.poly([(x-16,y-4),(x-10,y-9),(x+4,y-10),(x+12,y-7),(x+17,y-3),(x+20,y),(x+18,y+2),(x+12,y+3),(x-12,y+4),(x-16,y+1)], .2)
    L.paint(m, P, lambda px, py: .72-(py-y+10)*.045, 1.4, length=4, width=.6, ang=.25, jit=.3)
    for a, b in (((x-11,y+2),(x-17,y+5)), ((x-7,y+3),(x-12,y+6)), ((x+7,y+2),(x+12,y+6)), ((x+4,y+3),(x+7,y+7))) if dead else (((x-11,y+2),(x-11,y+8)),((x-8,y+2),(x-7,y+8)),((x+7,y+2),(x+7,y+8)),((x+10,y+1),(x+11,y+8))):
        L.line([a, b], '2a1e1b', 2.8); L.line([a, b], '7d604c', 1.4)
    L.paint(L.poly([(x+10,y-8),(x+14,y-11),(x+14,y-5)]), P, lambda *_: .3, 0); L.line([(x+15,y-2.4),(x+16.4,y-2.4)], '0d0808', 1); L.line([(x+20,y-1),(x+20,y+1.4)], 'c98f7c', 1.2)
    L.line([(x-16,y-4),(x-19,y-5),(x-18,y-7)], '735746', .9)

def axecorner(L):
    L.line([(262,112),(272,88)], EDGE, 3.2); L.line([(262,112),(272,88)], 'b08048', 1.7)
    m = L.poly([(268,87),(278,84),(281,90),(270,93)]); L.paint(m, GREY, lambda x, y: .75, .8); L.paint(L.poly([(275,85),(278,84),(281,90),(277,91)]), ramp('551013','9c332a'), lambda *_: .6, .4)

def skillet(L):
    L.paint(L.oval(97, 97, 111, 102), GREY, lambda x, y: .12+.1*(y<98.5), .5); L.line([(110, 99), (121, 96)], '1a181e', 1.6); L.paint(L.oval(99, 98, 109, 100.6), STRAW, lambda x, y: .75, .4)

SPR = dict(skillet=skillet, door=door, door_smashed=door_smashed, table=table, blanket=blanket, blanket_up=lambda L: blanket(L, True), cut=cut, hole=lambda L: cut(L, True),
  sawdust=sawdust, chair=chair, barrel=barrel, pallet=pallet, bacon=bacon, saw=saw, gun=gun, gun_barrel=lambda L: gun(L, 82, 46), meal=meal, jug=jug, whetstone=whet, blood=blood, pig=pigfloor, axe=axecorner)
