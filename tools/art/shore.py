from paint import *
from PIL import ImageOps
from yard import LEAF, FAR, GRASS, SKY, BARK, LOGW, DIRT, GREY, EDGE, WOOD, tree
from river import W, STONE, boat
from cabin import CLOTH, STRAW
SAND = ramp('4a3a2c','7d6448','b0946a','d8c08e','f0e0b4')
def bank(x): return 98 + 2*math.sin(x*.04) - 5*math.exp(-((x-214)/26)**2)
def background():
    L = Layer(seed=31, bg=hexc('8fb9c4'))
    L.paint(L.rect(0,0,320,46), SKY, lambda x,y: .2+y/46, .35, length=20, width=2.4, jit=.08, noise=.05)
    for cx,cy,rx,ry in ((130,22,34,4),(180,30,30,3)): L.leaves(cx,cy,rx,ry,ramp('b4ccca','e6e4cf','fff6dc'),240,4,spread=.6)
    L.paint(L.poly([(0,42),(60,37),(130,40),(200,36),(320,41),(320,50),(0,50)],.5), ramp('6d9399','8fb0a8','b7caac'), lambda x,y: .7-(y-36)*.03, .8, length=5, width=1.2, ang=1.2, jit=.4)
    for i in range(54): L.leaves(i*6.1, 47+L.r.uniform(-1,.6), 5, 3, FAR, 36, 1.5, base=.3)
    wm = L.poly([(0,50),(320,50)]+[(x,bank(x)+2) for x in range(320,-1,-8)])
    ws = lambda x,y: .82-.5*(y-50)/50+.13*math.sin(y*(2.2-(y-50)/42)+x*.03+math.sin(x*.06))
    L.fill(wm, W, ws)
    for a,b,l,w,n in ((50,62,9,.5,900),(60,78,13,.8,900),(76,104,19,1.1,700)): L.strokes(ImageChops.multiply(wm,L.rect(0,a,320,b)), W, ws, n, l, w, 0, .02, .1)
    for i in range(16):   # the current bends in towards the point
        t=i/16; L.line([(60+t*120,70+t*12),(110+t*110,74+t*13),(190+t*40,84+t*7)], 'e9ecd0', .6, 70)
    g = L.poly([(x,bank(x)) for x in range(0,321,6)]+[(320,140),(0,140)]); L.shadow(g,2,130,off=(0,-1))
    fre = lambda x,y: .36+.2*max(0,math.sin(x*.13+math.sin(y*.3)*2)*math.sin(y*.4+x*.05))
    L.paint(g, GRASS, fre, 1.5, length=3.5, width=1, ang=-1.45, jit=.35, noise=.1)
    L.paint(L.poly([(174,102),(192,96),(206,92),(224,92),(238,97),(252,104),(226,109),(196,108)],1), SAND, lambda x,y: .75-(y-92)*.02, 1.2, length=5, width=.8, jit=.1, noise=.08)
    L.paint(L.poly([(130,112),(200,110),(206,124),(160,131),(126,124)],1.4).filter(ImageFilter.GaussianBlur(2)), DIRT, lambda x,y: .5, 1, length=5, jit=.3)
    for x,w in ((10,8),(286,9),(312,7)): tree(L, x, -2, 108 if x>200 else 104, w, -.1)
    for cx,cy,rx,ry,n in ((24,8,56,20,1500),(292,8,60,26,1900),(160,-2,90,9,900),(316,60,16,40,700)): L.leaves(cx,cy,rx,ry,LEAF,n,2.8,base=.3)
    L.leaves(300,104,26,9,LEAF,520,2.5,base=.28)
    L.grass(0,170,lambda x: bank(x)+4+L.r.uniform(0,3),GRASS,420,6,.5); L.grass(250,320,lambda x: 112+L.r.uniform(0,6),GRASS,240,7,.4)
    for _ in range(40):
        x,y=L.r.uniform(60,300),L.r.uniform(124,139); L.line([(x,y),(x+.9,y)], L.r.choice(['c03a34','f4e9a0','e6e6f0']), 1.2)
    return L
def log(L):
    # forked log
    L.shadow(L.oval(212,120,304,133),2,170)
    for pts,w in (([(214,124),(256,120),(302,122)],11),([(250,120),(236,110),(228,104)],6)):
        L.line(pts,EDGE,w+1.6); L.line(pts,'574432',w); L.line([(a,b-w*.22) for a,b in pts],'856a48',w*.4); L.line([(a,b-w*.36) for a,b in pts],'b39664',w*.14)
    L.paint(L.oval(208,118.6,218,129.6), LOGW, lambda x,y: .8, 1, length=2, jit=1.5)
def willow(L, drawn=False):
    for i in range(44 if drawn else 22):
        x=L.r.uniform(14,86) if drawn else L.r.uniform(6,44); y0=L.r.uniform(14,34); y1=L.r.uniform(92,110); k=L.r.uniform(.15,.6); sw=L.r.uniform(-4,4)
        L.line([(x,y0),(x+sw,y1)],'2f4a2a',.5,200)
        for j in range(int((y1-y0)/2.6)):
            py=y0+j*2.6; q=L.r.choice([-1,1]); px=x+sw*(py-y0)/(y1-y0); L.line([(px,py),(px+q*2.2,py+2.8)], '%02x%02x%02x'%LEAF(k+L.r.gauss(0,.1)), 1.1)
def canoe(L): boat(L, 26, 97, 52)
def limb(L):
    p=[(98,124),(118,120),(146,121)]; L.line(p,EDGE,3.6); L.line(p,'715a42',2.2); L.line([(118,120),(124,115)],'574432',1.5); L.line([(a,b-.6) for a,b in p],'a58a64',.8)
def loaf(L):
    L.shadow(L.oval(148,79,168,86),1,130,'10282c')
    L.paint(L.oval(150,75,167,84), ramp('5a3418','a8682c','d89c4c','f4d492'), lambda x,y: .95-(y-75)*.08, 1.4, length=3); 
    for x in (155,159,163): L.line([(x-1.5,76.6),(x+.6,79)],'8a5424',.8)
    L.line([(147,84),(170,84)],'e9ecd0',.8,190)
def ash(L):
    L.paint(L.oval(150,115,180,124), GREY, lambda x,y: .5+.02*(y-115), 1.2, length=3, noise=.14)
    for a,b in (((154,121),(170,116)),((160,116),(177,121))): L.line([a,b],'16131a',2)
def firewood(L):
    for a,b in (((154,122),(171,114)),((160,113),(176,122)),((156,117),(177,118))): L.line([a,b],EDGE,3.4); L.line([a,b],'856a48',2)
def ferry(L):
    WH=ramp('7f8a90','c4c8c0','f2efe0','ffffff')
    L.shadow(L.oval(74,84,214,94),1.5,140,'10282c')
    L.paint(L.poly([(74,76),(212,74),(204,90),(84,91)]), ramp('3c1c1a','7a2f28','b04a38','d8765a'), lambda x,y: .7-(y-74)*.03, 1, length=10, jit=.03)
    for y0,y1,x0,x1 in ((62,76,84,204),(48,61,94,190)):
        L.paint(L.rect(x0,y0,x1,y1), WH, lambda x,y: .45, .6, length=6, ang=1.57)
        for x in range(x0+4,x1-3,9): L.paint(L.rect(x,y0+4,x+4,y1-3), ramp('1a2230','4a6070'), lambda *_: .4, 0)
        L.paint(L.rect(x0-4,y0-2,x1+5,y0+1), WH, lambda *_: .85, .3)
    for x in (112,122): L.paint(L.rect(x,16,x+6,47), ramp('0e0c12','2c2a32','5a5660'), lambda px,py: .7-(px-x)*.1, .6, ang=1.57); L.paint(L.rect(x-1.5,14,x+7.5,18), ramp('5a1c18','a83c30'), lambda *_: .6, 0)
    L.paint(L.oval(176,56,212,92), ramp('5a1c18','a83c30','d06a50'), lambda x,y: .5, .8)
    for a in range(10): t=a*math.tau/10; L.line([(194,74),(194+17*math.cos(t),74+17*math.sin(t))],'f2efe0',1)
    r=L.r
    for i in range(24):
        x=86+i*3.8+r.uniform(-1,1); y=74 if i%3 else 60
        L.line([(x,y-1),(x,y-6)], r.choice(['2a3c52','5e3440','3a2c22','6e4a30','e6e0cc','46607a']), 2.6); L.line([(x,y-8.6),(x+.1,y-7)], r.choice(['e8b487','d89c70','f0c8a0']), 2.2); L.line([(x-1.6,y-9.4),(x+1.7,y-9.4)], r.choice(['1e1a22','cda352','5e3440']), 1.2)
    L.line([(82,72),(73,70)],'17161c',3.4)
    L.img = ImageOps.mirror(L.img)   # bow to the right: she comes down the river that way
def raft(L):
    for i in range(6): y=86+i*2.4; L.line([(118-i,y),(206-i,y-.4)],EDGE,3); L.line([(118-i,y-.4),(206-i,y-.8)],'a88858',1.9); L.line([(119-i,y-1),(205-i,y-1.4)],'d8bc88',.5)
    L.paint(L.poly([(180,86),(182,77),(196,76),(199,86)]), CLOTH, lambda *_: .5, 1, length=3); L.paint(L.poly([(168,87),(170,80),(178,79),(180,87)]), STRAW, lambda *_: .55, 1, length=3)
def fg(L):
    L.leaves(312,142,30,9,LEAF,420,3,base=.1,spread=.25); L.grass(280,322,142,LEAF,120,15,.18); L.leaves(6,142,22,7,LEAF,260,3,base=.1,spread=.25)
SPR = dict(log=log, willow=willow, willow_drawn=lambda L: willow(L,True), canoe=canoe, limb=limb, loaf=loaf, ash=ash, firewood=firewood, ferry=ferry, raft=raft, fg=fg)
