from paint import *
from yard import GREY, EDGE
from cabin import WOOD, CLOTH, STRAW, plank
P=ramp('1a1318','33262a','574238','866a50','b8987060'[:6],'e6cc98')
def li(x,y): return .28+.5*math.exp(-((x-178)/80)**2-((y-74)/48)**2)
def background():
    L=Layer(seed=71,bg=hexc('1a1318'))
    for i in range(27): x=i*12; L.paint(L.rect(x,0,x+12,95,.1),P,lambda px,y: li(px,y)*.9+.02*(i%2),.8,length=12,width=.8,ang=1.57,jit=.04,noise=.06); L.line([(x,0),(x,95)],EDGE,.8,190)
    plank(L,0,0,320,8,li=lambda x,y: .32,vert=False)
    f=L.rect(0,94,320,140)
    for i in range(6): y=94+i*8; L.paint(L.rect(0,y,320,y+8,.1),WOOD,lambda x,py: li(x,py-20)*.85+.06,.8,length=14,width=.8,jit=.03,noise=.06); L.line([(0,y+8),(320,y+8)],EDGE,.8,180)
    L.shadow(L.rect(0,92,320,96),2.4,190); plank(L,0,90,320,95,li=lambda x,y: li(x,y)*.9,vert=False)
    # door
    L.shadow(L.rect(18,24,60,95),2,170); plank(L,16,20,62,27,li=lambda x,y: li(x,y)+.1,vert=False)
    for i in range(4): plank(L,20+i*9.6,27,29.6+i*9.6,95,li=lambda x,y: li(x,y)+.05)
    L.paint(L.oval(50,60,54,64),GREY,lambda *_: .7,0)
    # window with night outside
    plank(L,84,26,124,66,li=lambda x,y: .5); L.paint(L.rect(88,30,120,62),ramp('0a1024','18264a','30487a'),lambda x,y: .2+(y-30)/50,.8,length=8); L.line([(104,30),(104,62)],'574238',1.8); L.line([(88,46),(120,46)],'574238',1.8)
    for x,y in ((93,35),(110,38),(98,52),(115,33)): L.line([(x,y),(x+.9,y)],'f0ecd0',1)
    L.paint(L.poly([(82,26),(94,26),(90,64),(82,66)]),CLOTH,lambda x,y: .5+.2*math.sin(x),1,length=6,ang=1.5); L.paint(L.poly([(114,26),(126,26),(126,66),(118,64)]),CLOTH,lambda x,y: .5+.2*math.sin(x),1,length=6,ang=1.5)
    # dresser with crockery
    L.shadow(L.rect(256,30,312,98),2,170); plank(L,256,30,312,96,li=lambda x,y: li(x,y)*.8)
    for y in (46,62): L.paint(L.rect(260,y-13,308,y),P,lambda *_: .1,.3); plank(L,258,y,310,y+3,li=lambda x,y: li(x,y)+.12,vert=False)
    for x,y in ((264,45),(276,45),(290,45),(300,45),(266,61),(284,61),(298,61)): L.paint(L.oval(x-4,y-8,x+5,y),ramp('3a4a5a','8aa0a8','e6e6d8'),lambda px,py: .8-(px-x)*.06,.8,length=2)
    for x in (260,286): plank(L,x,70,x+23,92,li=lambda x,y: li(x,y)); L.paint(L.oval(x+10,79,x+13,82),GREY,lambda *_: .8,0)
    # rat hole
    L.paint(L.oval(222,85,238,102),ramp('050406','0d090c'),lambda *_: .3,0); L.paint(L.rect(218,95.4,242,103),WOOD,lambda x,y: li(x,y-20)*.85+.06,.8,length=8,jit=.03); L.line([(222,95),(238,95)],EDGE,.9)
    # rag rug
    for i,c in enumerate(('5e3440','a86a58','46607a','cda352','5e3440')): L.paint(L.oval(116+i*9,116+i*1.6,232-i*9,136-i*1.6),ramp('1c1420','%s'%c,'e6cc98'),lambda x,y: .5,1.2,length=4,jit=.3)
    # stool for the visitor
    for x in (100,116): L.line([(x+4,108),(x+(x-108)*.2+4,124)],EDGE,3.2); L.line([(x+4,108),(x+(x-108)*.2+4,124)],'8d6238',1.8)
    L.paint(L.oval(99,103,125,111),WOOD,lambda x,y: .8-(y-103)*.05,1,length=5); return L
def table(L):
    for x in (164,206): plank(L,x,82,x+4,114,li=lambda x,y: .5)
    L.paint(L.poly([(162,74),(212,74),(218,81),(156,81)]),WOOD,lambda x,y: .85-.004*abs(x-186),1,length=12,jit=.04); plank(L,156,81,218,85,li=lambda x,y: .7,vert=False)
    L.paint(L.rect(188,64,191,77),STRAW,lambda *_: .95,.3); L.paint(L.oval(184,75,195,79),GREY,lambda *_: .75,.4)
    for x,c in ((168,'7a4470'),(174,'46607a')): L.paint(L.oval(x-3.4,70,x+3.4,77),ramp('1c1420',c,'e6cc98'),lambda px,py: .7-(py-70)*.05,1.4,length=3,jit=1)
def needle(L): L.line([(200,77),(205,75.4)],'f4f6f2',.9); L.line([(200,77),(196,78.6),(198,80),(203,79)],'e6cc98',.8)
def lead(L): L.paint(L.oval(208,74.6,215,79.4),GREY,lambda x,y: .7,1.4,length=2,jit=1)
def rat(L):
    L.shadow(L.oval(220,96,240,102),.8,150); R=ramp('17131a','3e363a','6c5e58','9c8a7c'); L.paint(L.oval(224,92,237,100),R,lambda x,y: .7-(y-92)*.06,1.4,length=2); L.paint(L.poly([(226,94),(219,98),(226,100)]),R,lambda *_: .6,1); L.line([(236,98),(242,100),(246,98)],'9c7a70',.9); L.line([(222,96.4),(222.8,96.4)],'0a0808',1); L.line([(226,92.6),(227,91)],'b08a80',1.4)
def chair(L):
    L.line([(236,126),(248,130),(276,130),(286,125)],EDGE,3); L.line([(236,126),(248,130),(276,130),(286,125)],'8d6238',1.7)
    for x in (246,270): L.line([(x,112),(x,129)],EDGE,3); L.line([(x,112),(x,129)],'9a6e40',1.7)
    L.line([(272,112),(280,74)],EDGE,4); L.line([(272,112),(280,74)],'9a6e40',2.4); plank(L,244,109,275,113,vert=False,li=lambda x,y: .6)
SPR=dict(table=table,needle=needle,lead=lead,rat=rat,chair=chair)
