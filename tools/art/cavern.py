from paint import *
from yard import LEAF, FAR, SKY, GREY, EDGE, DIRT, LOGW
from river import W
from cabin import CLOTH, WOOD, STRAW
import cabin
ROCK = ramp('100d12','231e24','3e363a','645850','93836c','c8b48c')
def li(x,y): return .3+.42*math.exp(-((x-222)/76)**2-((y-104)/42)**2)
MOUTH=[(150,92),(146,64),(156,38),(178,20),(208,12),(244,14),(272,28),(290,54),(294,92)]
def background():
    L=Layer(seed=51,bg=hexc('100d12'))
    L.paint(L.rect(0,0,320,140),ROCK,lambda x,y: li(x,y)*.8,1.1,length=7,width=1.6,ang=lambda x,y: .4*math.sin(x*.03)+.2,jit=.4,noise=.08)
    for i in range(46):   # strata and cracks
        x,y=L.r.uniform(-10,310),L.r.uniform(4,96); l=L.r.uniform(18,50); k=li(x,y)
        L.line([(x,y),(x+l*.5,y+L.r.uniform(-3,3)),(x+l,y+L.r.uniform(-2,5))],'100d12',L.r.uniform(.7,1.8),190); L.line([(x,y+1.4),(x+l*.5,y+2.4)],'%02x%02x%02x'%ROCK(k+.16),.8,150)
    m=L.poly(MOUTH,1.4)
    L.paint(m,SKY,lambda x,y: .1+(y-10)/60,.5,length=16,width=2,jit=.06,noise=.05)
    L.paint(ImageChops.multiply(m,L.rect(140,52,300,66)),W,lambda x,y: .85-(y-52)*.03+.12*math.sin(y*2),1.4,length=9,width=.7,jit=.03)
    L.paint(ImageChops.multiply(m,L.rect(140,47,300,53)),FAR,lambda x,y: .5,1.4,length=3,jit=1)
    t=Layer(seed=52)
    for x,y in ((160,78),(182,74),(204,80),(228,75),(252,80),(276,76),(170,92),(200,94),(236,94),(268,92)): t.leaves(x,y,17,11,LEAF,420,2.4,base=.4)
    L.comp(t.img,m)
    L.shadow(ImageChops.subtract(L.poly([(140,96),(134,60),(148,30),(176,10),(208,2),(248,4),(282,20),(302,52),(304,96)]),m),1.5,90)
    e=Image.new('L',L.img.size,0); ImageDraw.Draw(e).line([(x*S,y*S) for x,y in MOUTH],fill=255,width=7*S,joint='curve'); L.paint(e,ROCK,lambda x,y: .78 if x>200 else .6,1.4,length=5,width=1.2,jit=.7)
    f=L.poly([(0,100),(60,95),(140,92),(300,92),(320,98),(320,140),(0,140)],.8)
    L.paint(f,ramp('17131a','342b2a','5c4c3e','8c7656','bda078','e2c89a'),lambda x,y: li(x,y)+.08,1.2,length=7,width=1.1,jit=.25,noise=.08)
    L.comp(Image.new('RGBA',L.img.size,hexc('f0e0a8')+(46,)),L.poly([(176,94),(276,94),(250,136),(120,136)]).filter(ImageFilter.GaussianBlur(8*S//2)))
    # flat ledge for the fire
    L.paint(L.poly([(244,97),(296,95),(306,104),(292,110),(248,109)],.6),ROCK,lambda x,y: .82-(y-95)*.02,1.2,length=5); L.line([(248,109.6),(292,110.4)],'100d12',1.4)
    return L
def fire(L):
    for a,b in (((262,105),(282,99)),((264,99),(284,105))): L.line([a,b],EDGE,3.2); L.line([a,b],'574432',1.9)
    for x,h,c in ((268,10,'c23c16'),(274,14,'e2561c'),(279,9,'c23c16'),(271,8,'ff9a3a'),(275,9,'ffcf6b'),(274,5,'fff2c4')): L.paint(L.poly([(x-3.4,103),(x-1.6,103-h*.6),(x+.6,103-h),(x+2,103-h*.5),(x+3.2,103)]),ramp(c,c),lambda *_: .5,0)
def ash(L): L.paint(L.oval(260,98,288,106),GREY,lambda x,y: .3,1.2,length=3,noise=.14)
def traps(L):
    L.shadow(L.oval(6,101,78,110),3,90)
    m=L.poly([(8,106),(12,90),(18,86),(26,88),(34,106)]); L.paint(m,ramp('4a3a2a','8a7352','bfa878','e4d5a8'),lambda x,y: .62-(x-8)*.01,1,length=4,jit=.4)
    cabin.tub(L,40,60,92,107)
    L.paint(L.poly([(58,107),(60,96),(72,95),(76,107)]),CLOTH,lambda x,y: .5,1.2,length=4)
def jug(L):
    J=ramp('2a1c18','6a4228','a87444','dcb47c'); L.shadow(L.oval(76,105,94,112),1,170)
    L.paint(L.poly([(81,95),(87,95),(91,100),(91,107),(88,110),(80,110),(77,107),(77,100)]),J,lambda x,y: .85-(x-77)*.05,1,length=4); L.paint(L.rect(82,91,86,96),J,lambda *_: .4,.4)
def stick(L): L.line([(112,72),(122,98)],EDGE,3.2); L.line([(112,72),(122,98)],'856a48',1.8)
def blanket(L,c=CLOTH,x=28,y=118):
    m=L.poly([(x,y+3),(x+8,y-1),(x+58,y-3),(x+68,y+3),(x+62,y+11),(x+6,y+13)],.5); L.shadow(m,1.4,160); L.paint(m,c,lambda px,py: .5+.18*math.sin(px*.3-py*.25),1.2,length=7,width=1.1,ang=.1,jit=.4)
def snake(L,x,y,dead=0):
    SN=ramp('2a2418','5e5030','98844c','cdb878'); L.shadow(L.oval(x-9,y-1,x+10,y+4),.8,150)
    if dead: pts=[(x-10,y+1),(x-5,y-2),(x,y+1),(x+5,y-1.6),(x+10,y+.6)]
    else: pts=[(x+8*math.cos(a*.5)*(1-a*.03),y+2.6*math.sin(a*.5)*(1-a*.03)-a*.12) for a in range(26)]+[(x+2,y-7),(x+6,y-9.6)]
    L.line(pts,EDGE,3.6); L.line(pts,'98844c',2.2)
    for i in range(len(pts)-1):
        if i%2==0: L.line([pts[i],pts[i+1]],'5e5030',1.2)
    e=pts[-1]; L.line([(e[0]-1,e[1]),(e[0]+2,e[1]+.2)],'cdb878',2.6)
    if not dead: L.line([(x-8,y-1),(x-10,y-6)],'e2cf98',1.6)
SPR=dict(fire=fire,ash=ash,traps=traps,jug=jug,stick=stick,jimbed=lambda L: blanket(L,ramp('1c2430','34485a','5c7684','94a8a4')),huckbed=lambda L: blanket(L,CLOTH,104,125),snake=lambda L: snake(L,196,112),snake_dead=lambda L: snake(L,196,112,1),snake_bed=lambda L: snake(L,82,118,1),mate=lambda L: snake(L,108,125),mate_dead=lambda L: snake(L,108,128,1))
