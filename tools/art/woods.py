from paint import *
from yard import LEAF, GRASS, BARK, DIRT, GREY, EDGE, tree
from cabin import CLOTH
DK = ramp('0d1716','16281f','234030','3a6038','66883f','a8b45a')
def background():
    L = Layer(seed=41, bg=hexc('16281f'))
    L.paint(L.rect(0,0,320,100), ramp('142420','28483a','4c7450','8fae6c','dcdc9c'), lambda x,y: .22+.55*math.exp(-((x-196)/46)**2-((y-50)/40)**2)+.1*math.sin(x*.2), 1, length=5, width=2, ang=1.5, jit=.5, noise=.1)
    for i in range(20): tree(L, 8+i*16.4+L.r.uniform(-5,5), -2, 88+L.r.uniform(-4,4), L.r.uniform(1.2,2.6), -.18)
    for i in range(16): L.leaves(i*21, 88, 15, 7, DK, 170, 2.2, base=.35)
    g=L.poly([(0,92),(320,92),(320,140),(0,140)],1)
    fre=lambda x,y: .3+.42*max(0,math.sin(x*.11+math.sin(y*.25)*2.2)*math.sin(y*.33+x*.06))**1.5+.14*math.exp(-((x-180)/60)**2)
    L.paint(g, ramp('16201a','2c3a24','55592f','8f8348','d8c67c'), fre, 1.6, length=3.4, width=1, ang=.2, jit=.9, noise=.1)
    for x,w,b in ((22,10,112),(108,7,101),(262,8,104),(304,12,118)):
        tree(L,x,-2,b,w,-.04); L.leaves(x+w*2.4,b-1,9,4,DK,120,2)
        L.strokes(L.rect(x-w*.8,b-26,x+w*.1,b-2), ramp('2f4a2a','5a7a38','8fa04a'), lambda *_: .5, 40, 2.5, 1)
    for cx,cy,rx,ry,n in ((40,4,70,20,1500),(150,-2,70,13,1000),(280,4,64,22,1500)): L.leaves(cx,cy,rx,ry,DK,n,3,base=.34)
    for i in range(5):   # shafts of light
        x=150+i*18; L.comp(Image.new('RGBA',L.img.size,hexc('f0eaa8')+(26,)), L.poly([(x,0),(x+8,0),(x-24,112),(x-40,112)]).filter(ImageFilter.GaussianBlur(6)))
    # berry patch
    L.leaves(238,108,20,8,DK,380,2.2,base=.42)
    for _ in range(34): x,y=L.r.gauss(238,10),L.r.gauss(108,4); L.line([(x,y),(x+1,y+.4)], L.r.choice(['d03a38','e8564a','a82430']), 1.5)
    # ferns
    for cx in (128,214,290): 
        for a in range(9): t=-2.8+a*.31; L.line([(cx,118),(cx+9*math.cos(t),118+8*math.sin(t)),(cx+15*math.cos(t),119+6*math.sin(t))], L.r.choice(['3a6038','66883f','4c7a3a']), 1.1)
    return L
def ash(L):
    L.paint(L.oval(166,110,198,120), GREY, lambda x,y: .42+.03*(y-110), 1.2, length=3, noise=.14)
    for a,b in (((172,118),(188,111)),((176,111),(194,117))): L.line([a,b],'16131a',2.2)
def bush(L): L.leaves(78,116,26,14,DK,900,2.6,base=.4); L.grass(54,102,130,GRASS,90,8,.3)
def twigs(L):
    for _ in range(26): x,y=L.r.uniform(112,146),L.r.uniform(119,128); a=L.r.uniform(-.5,.5); L.line([(x,y),(x+7*math.cos(a),y+4*math.sin(a))], L.r.choice(['8f7a58','b09a70','5a4836']), 1)
def cone(L):
    L.shadow(L.oval(36,125,47,130),.8,150); L.paint(L.oval(37,121,46,129), ramp('2a1a12','5a3a22','98683a','c89a5c'), lambda x,y: .8-(x-37)*.05, 2, length=2, jit=1)
def sleeper(L):
    m=L.poly([(200,112),(206,106),(216,104),(232,107),(256,110),(272,113),(274,119),(258,121),(214,121),(203,119)]); L.shadow(m,1.4,170)
    L.paint(m, ramp('1c2430','34485a','5c7684','94a8a4'), lambda x,y: .62+.16*math.sin(x*.3+y*.2)-(y-104)*.02, 1.4, length=5, ang=.2, jit=.5)
    L.line([(273,114),(279,113)],'5a3420',3)
def path(L): L.paint(L.poly([(282,112),(300,104),(320,98),(320,114),(304,122),(288,124)],1).filter(ImageFilter.GaussianBlur(1.6)), DIRT, lambda *_: .58, 1, length=4)
SPR=dict(ash=ash,bush=bush,twigs=twigs,cone=cone,sleeper=sleeper)
_bg=background
def background():
    L=_bg(); path(L); return L
