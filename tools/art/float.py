from paint import *
from yard import GREY, EDGE
from cabin import WOOD, CLOTH, STRAW, plank
import icons2
PL = ramp('17161a','2c2c30','4c4a48','74706a','a09a88','cfc8ae')
def li(x,y): return .3+.4*math.exp(-((x-66)/66)**2-((y-84)/50)**2)-.1*(x>240)
def warp(L):   # she's tilted over considerable
    L.img=L.img.rotate(-2.2,resample=Image.BICUBIC); w,h=L.img.size; z=1.075; L.img=L.img.resize((int(w*z),int(h*z)),Image.BICUBIC).crop((int(w*(z-1)/2),int(h*(z-1)/2),int(w*(z-1)/2)+w,int(h*(z-1)/2)+h)); return L
def _bg():
    L=Layer(seed=61,bg=hexc('17161a'))
    for y in range(-2,96,8): L.paint(L.rect(0,y,320,y+8,.1),PL,lambda x,py: li(x,py)*.95+.03*math.sin(x*.05+y),.8,length=12,width=.8,jit=.04,noise=.06); L.line([(0,y+8),(320,y+8)],EDGE,.8,190)
    for x in (112,232): L.line([(x,0),(x,96)],EDGE,.7,160)
    f=L.rect(0,94,320,140); L.paint(f,ramp('1c1614','3a2c24','5e4838','86694e','b0906a'),lambda x,y: li(x,y)+.05,.9,length=14,width=.9,jit=.04,noise=.07)
    for i in range(12): L.line([(20+i*27-60,140),(60+i*20,94)],EDGE,.8,170)
    L.shadow(L.rect(0,92,320,96),2,170)
    # window they climbed in by
    plank(L,26,22,86,80,PL,li=lambda x,y: .62); L.paint(L.rect(31,27,81,75),ramp('4a6a7c','8fb0b0','dcdcb8','fbeec4'),lambda x,y: .2+(y-27)/60,1,length=12,jit=.05)
    L.paint(L.rect(31,58,81,75),ramp('27464e','6b9690','dfe3bf'),lambda x,y: .5+.3*math.sin(y*1.6),1.2,length=9,jit=.03); L.line([(56,27),(56,46)],'74706a',2); L.line([(31,46),(81,46)],'a09a88',2.4)
    L.comp(Image.new('RGBA',L.img.size,hexc('f4e6b8')+(60,)),L.poly([(40,98),(92,98),(140,134),(70,138)]).filter(ImageFilter.GaussianBlur(16)))
    # charcoal scrawls
    r=L.r
    for x,y in ((118,30),(136,56),(206,24),(240,40),(296,30)):
        L.line([(x+r.uniform(0,13),y+r.uniform(0,13)) for _ in range(7)],'0e0c10',.9,220)
    L.line([(150,24),(150,34),(146,42)],'0e0c10',1); L.line([(150,34),(155,42)],'0e0c10',1); ImageDraw.Draw(L.img).ellipse([147*S,18*S,153*S,24*S],outline=hexc('0e0c10')+(255,),width=4)
    # bedstead
    L.shadow(L.rect(130,98,214,116),2,170); plank(L,128,64,133,112,WOOD,li); plank(L,210,72,215,112,WOOD,li); plank(L,128,96,215,103,WOOD,li,False)
    L.paint(L.poly([(133,86),(210,88),(212,97),(131,97)],.6),ramp('4a4640','8a8272','c0b69c'),lambda x,y: .55,1.2,length=6,jit=.4)
    # pegs rail
    plank(L,150,44,232,47,WOOD,lambda x,y: .5,False)
    # trunk, bottles, cards
    L.shadow(L.oval(222,106,262,118),1.5,170); L.paint(L.poly([(224,96),(258,96),(260,114),(222,114)]),ramp('1e1612','4a3424','7c5c3c','a88458'),lambda x,y: .55-(y-96)*.012,1.2,length=4); L.paint(L.poly([(222,86),(256,82),(258,95),(224,96)]),ramp('1e1612','4a3424','7c5c3c'),lambda *_: .35,1); L.line([(240,96),(240,102)],'a09a88',2)
    for x,y in ((108,122),(116,128),(196,130)): L.line([(x,y),(x+8,y-1)],'1c3428',3.6); L.line([(x+8,y-1),(x+12,y-1.4)],'1c3428',1.8); L.line([(x+1,y-1),(x+7,y-1.8)],'7aa084',.7)
    for _ in range(22): x,y=r.uniform(96,236),r.uniform(116,136); L.paint(L.poly([(x,y),(x+4,y-.6),(x+5,y+1.6),(x+.8,y+2.2)]),ramp('a89c7c','e6dcc0'),lambda *_: .7,0); L.line([(x+2,y+.6),(x+3,y+.6)],r.choice(['a83c30','1c1420']),.9)
    return L
def background(): return warp(_bg())
def table(L):
    for x in (92,122): plank(L,x,82,x+4,112,WOOD,li)
    L.paint(L.poly([(90,76),(126,76),(130,82),(86,82)]),WOOD,lambda x,y: .62,1,length=10,jit=.04); plank(L,86,82,130,85,WOOD,li,False)
def body(L):
    L.paint(L.poly([(272,112),(280,104),(298,102),(318,106),(320,118),(276,120)],.4),ramp('0c0a10','1a181e','2c2a32'),lambda x,y: .6-(y-102)*.03,1,length=5); L.paint(L.oval(266,110,275,117),ramp('3c3230','78685e','a89888'),lambda *_: .5,.6)
def rags(L):
    m=L.poly([(262,116),(266,107),(280,101),(300,99),(320,103),(320,121),(272,122)],.8); L.shadow(m,1.4,160); L.paint(m,ramp('241c20','4c3c40','7c665c','a89478'),lambda x,y: .5+.2*math.sin(x*.4+y*.3),1.3,length=5,ang=1,jit=.6)
def dress(L):
    m=L.poly([(160,47),(170,47),(173,56),(180,84),(152,85),(157,56)],.3); L.shadow(m,1,150,off=(1,1)); L.paint(m,icons2.CAL,lambda x,y: .55+.18*math.sin(x*.8),1.2,length=6,ang=1.5,jit=.1); icons2.dots(L,m,60)
def bonnet(L): L.paint(L.poly([(184,47),(196,47),(200,55),(196,61),(184,61),(181,54)]),icons2.CAL,lambda x,y: .75-(y-47)*.02,1,length=3); L.paint(L.oval(185,53,195,61),ramp('1c1420','3a2434'),lambda *_: .3,0); L.line([(186,61),(185,70)],'e8dcc0',.9); L.line([(195,61),(196,69)],'e8dcc0',.9)
def coat(L):
    m=L.poly([(208,47),(222,47),(228,56),(229,82),(203,83),(204,56)],.3); L.shadow(m,1,150,off=(1,1)); L.paint(m,ramp('161c24','2c3a44','4c5c60','78847c'),lambda x,y: .55-.02*(x-208),1.2,length=6,ang=1.5,jit=.1); L.line([(216,48),(216,82)],'161c24',1)
def quilt(L):
    m=L.poly([(136,85),(206,87),(212,100),(206,106),(134,104)],.6); L.paint(m,ramp('4a2434','8a4450','c07a5c','e0b878'),lambda x,y: .5,1.2,length=3)
    for i in range(9):
        for j in range(3): L.paint(ImageChops.multiply(m,L.rect(136+i*8.4,86+j*6.6,143+i*8.4,91+j*6.6)),ramp(*[('2f4a5a','6a8a90'),('8a4450','d09070'),('6a6034','c0b060')][(i+j)%3]),lambda *_: .6,.8,length=2)
def lantern(L):
    L.paint(L.rect(98,64,107,76),GREY,lambda x,y: .75-(x-98)*.05,1,length=3); L.paint(L.rect(100,66,105,74),ramp('6a4a24','cda358','f4dfa0'),lambda *_: .6,0); L.paint(L.poly([(98,64),(102.5,58),(107,64)]),GREY,lambda *_: .55,.5); L.line([(99,60),(102.5,55),(106,60)],'8f8a7c',.8)
def knife(L): L.line([(112,78),(119,77)],'5a3420',2.4); L.line([(119,77),(126,76)],'e6ecec',1.8)
def leg(L): L.line([(246,122),(258,130)],EDGE,5); L.line([(246,122),(258,130)],'b98f58',3.4); L.line([(258,130),(266,135)],EDGE,3.4); L.line([(258,130),(266,135)],'93683f',2)
def bow(L): L.line([(176,122),(208,117)],'5a3420',1.6); L.line([(177,123.6),(208,118.6)],'d8cfa8',.7)
def tilted(f):
    def g(L): f(L); warp(L)
    return g
SPR={k:tilted(f) for k,f in dict(table=table,body=body,rags=rags,dress=dress,bonnet=bonnet,coat=coat,quilt=quilt,lantern=lantern,knife=knife,leg=leg,bow=bow).items()}
