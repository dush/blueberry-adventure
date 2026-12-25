"""Things found on Jackson's Island and in the floating house."""
from paint import *
from icons import P, out
from cabin import WOOD, GREY, STRAW, CLOTH, EDGE
CAL=ramp('2a2440','4a4474','7a76a8','b4aecb','e8e2ea')
def dots(L,m,n):
    lay=Image.new('RGBA',L.img.size); d=ImageDraw.Draw(lay); bb=m.getbbox()
    for _ in range(n): x,y=L.r.uniform(bb[0],bb[2]),L.r.uniform(bb[1],bb[3]); d.ellipse([x-2,y-2,x+2.6,y+2.6],fill=hexc('f0e0c0')+(255,))
    L.comp(lay,m)
def limb(L): 
    for a,b in (((2,18),(26,5)),((12,12),(15,5))): L.line([a,b],EDGE,3.8); L.line([a,b],'856a48',2.2)
def loaf(L,plug=1):
    P(L,L.poly([(3,14),(6,8),(14,6),(22,8),(25,14),(22,18),(6,18)]),ramp('5a3418','a8682c','d89c4c','f4d492'),lambda x,y: 1-(y-6)*.06)
    if plug: L.paint(L.oval(12,9,17,13),ramp('8a5424','f4e2b4'),lambda *_: .9,0)
    else: L.paint(L.oval(12,9,17,13),ramp('2a1608','5a3418'),lambda *_: .3,0)
def cone(L): P(L,L.oval(8,3,20,20),ramp('2a1a12','5a3a22','98683a','c89a5c'),lambda x,y: .8-(x-8)*.03+.2*math.sin(y*1.6+x),2,length=2,jit=1)
def dress(L,short=0):
    e=16 if short else 20; m=L.poly([(11,2),(17,2),(19,7),(25,e),(3,e),(9,7)]); P(L,m,CAL,lambda x,y: .55+.18*math.sin(x)); dots(L,m,34)
def bonnet(L): P(L,L.poly([(6,5),(20,3),(25,10),(21,16),(8,17),(3,11)]),CAL,lambda x,y: .85-(y-3)*.03); L.paint(L.oval(8,8,18,16),ramp('1c1420','3a2434'),lambda *_: .3,0); L.line([(8,17),(6,21)],'e8dcc0',1)
def coat(L): P(L,L.poly([(9,2),(19,2),(25,8),(23,20),(5,20),(3,8)]),ramp('161c24','2c3a44','4c5c60','78847c'),lambda x,y: .7-.02*x); L.line([(14,3),(14,20)],'161c24',1)
def quilt(L):
    m=L.poly([(3,8),(23,4),(26,15),(6,19)]); P(L,m,ramp('4a2434','8a4450','c07a5c'),lambda *_: .5)
    for i in range(5):
        for j in range(3): L.paint(ImageChops.multiply(m,L.rect(3+i*5,5+j*5,7+i*5,9+j*5)),ramp(*[('2f4a5a','6a8a90'),('8a4450','d09070'),('6a6034','c0b060')][(i+j)%3]),lambda *_: .6,.8,length=2)
def lantern(L): P(L,L.poly([(9,8),(14,2),(19,8),(19,20),(9,20)]),GREY,lambda x,y: .8-(x-9)*.03); L.paint(L.rect(11,10,17,18),ramp('6a4a24','cda358','f4dfa0'),lambda *_: .7,.4)
def knife(L): L.line([(4,17),(13,11)],EDGE,5); L.line([(4,17),(13,11)],'7a4c2a',3.4); L.line([(13,11),(25,4)],EDGE,4); L.line([(13,11),(24.6,4.4)],'e6ecec',2.4)
def leg(L): L.line([(6,3),(16,13)],EDGE,8); L.line([(6,3),(16,13)],'b98f58',6); L.line([(16,13),(24,20)],EDGE,4.4); L.line([(16,13),(24,20)],'93683f',2.8)
def bow(L): L.line([(2,16),(26,6)],EDGE,3); L.line([(2,16),(26,6)],'7a4c2a',1.6); L.line([(3,18.4),(26,8.6)],'d8cfa8',.9)
def dollars(L):
    for x,y in ((8,15),(15,16),(20,13),(11,10),(17,8)): P(L,L.oval(x-4.5,y-3,x+4.5,y+3),ramp('55555c','a4a8ac','f0f2ee'),lambda px,py: .9-(py-y+3)*.1,.8,length=2)
def snake(L): 
    p=[(3,14),(8,8),(13,14),(18,8),(24,12)]; L.line(p,EDGE,5); L.line(p,'98844c',3.2); L.line(p,'5e5030',1)
def rattles(L):
    for i in range(6): P(L,L.oval(4+i*3.2,12-i*1.2,9+i*3.2,18-i*1.8),STRAW,lambda *_: .6,.4)
def meat(L,done=0): P(L,L.poly([(4,12),(12,6),(24,8),(23,14),(11,17)]),ramp('3a1c10','7a4424','b87a44') if done else ramp('8a4448','d08a84','f0c8b8'),lambda x,y: .6+.2*math.sin(x),length=2)
def lead(L): P(L,L.poly([(6,10),(12,5),(20,8),(23,14),(16,18),(8,16)]),GREY,lambda x,y: .8-(y-5)*.04+.1*math.sin(x),2,length=2)
ICONS=dict(lead=lead,limb=limb,loaf=loaf,loaf_open=lambda L: loaf(L,0),cone=cone,dress=dress,dress_short=lambda L: dress(L,1),bonnet=bonnet,coat=coat,quilt=quilt,lantern=lantern,knife=knife,leg=leg,bow=bow,dollars=dollars,snake=snake,rattles=rattles,meat=meat,meat_done=lambda L: meat(L,1))
