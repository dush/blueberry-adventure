"""Inventory icons, 28x22."""
from paint import *
from cabin import WOOD, GREY, RUST, STRAW, CLOTH, EDGE
import cabin
SACK = ramp('4a3a2a','8a7352','bfa878','e4d5a8')
def out(L, m): L.comp(Image.new('RGBA', L.img.size, hexc(EDGE)+(255,)), ImageChops.subtract(m.filter(ImageFilter.MaxFilter(7)), m))
def P(L, m, r, f, n=1.5, **k): out(L, m); L.paint(m, r, f, n, **{'length':3,'noise':.08,**k})
def saw(L, shine=0):
    P(L, L.poly([(3,13),(24,5),(26,9),(5,18)]), RUST, lambda x,y: .62+.2*shine, noise=.16)
    for i in range(10): L.line([(5+i*2.1,17.6-i*.85),(6+i*2.1,19-i*.85)], '3a2a28', .8)
    if shine: L.line([(6,13.4),(22,7)], 'fff6cc', 1.2)
def rind(L):
    P(L, L.poly([(5,9),(12,6),(23,8),(24,13),(16,17),(6,15)]), ramp('7a3430','b05a48','d8937a','f6dcb8'), lambda x,y: .4+.4*math.sin(y*1.5+x*.2), ang=.1)
def bacon(L): P(L, L.poly([(6,4),(20,3),(24,12),(19,19),(8,19),(4,11)]), ramp('3c1a1c','7a3430','b05a48','d8937a','f1cfae'), lambda x,y: .42+.38*math.sin(x*1.1), ang=1.5, jit=.1)
def gun(L):
    L.line([(2,17),(9,14)], EDGE, 5.4); L.line([(9,14),(26,5)], EDGE, 3.4); L.line([(3,16.8),(10,13.6)], '8d5c34', 3.6); L.line([(9,13.8),(26,5)], '888b94', 1.7); L.line([(12,12),(24,5.6)], 'd0d4d6', .6); L.line([(10,16),(12,17),(13,14)], '3c3a40', 1)
def sack(L, fat=1, rip=0, rocks=0):
    m = L.poly([(9,6),(13,4),(12,2),(18,2),(17,4),(21,7),(24,16),(21,20),(7,20),(4,16)]) if fat else L.poly([(4,9),(12,7),(23,8),(25,14),(17,16),(5,16)])
    P(L, m, SACK, lambda x,y: .84-(x-5)*.022+.06*math.sin(x*.9)); 
    if fat: L.line([(11.6,5),(18,4.8)], '6a4c2c', 1.3)
    if rip: 
        L.line([(11,17),(14,19),(17,16.6)], '3a2618', 1.4)
        for i in range(26): x=L.r.gauss(14,3); L.line([(x,20+L.r.uniform(-1,1.4)),(x+1,20.6)], 'fbf0c8', .9)
    if rocks:
        for x,y in ((9,12),(15,10),(19,14),(12,16)): L.paint(L.oval(x-3,y-2,x+3,y+2.4), SACK, lambda px,py: .95-(py-y+2)*.16, 1, length=2)
def jug(L):
    J = ramp('2a1c18','6a4228','a87444','dcb47c','f3dfb4')
    P(L, L.poly([(11,7),(17,7),(21,11),(21,18),(18,20.5),(10,20.5),(7,18),(7,11)]), J, lambda x,y: .85-(x-7)*.045); P(L, L.rect(12,3,16,7), J, lambda x,y: .5, .5); L.line([(17,5),(21,6),(20,10)], '6a4228', 1.6); L.paint(L.rect(12.6,1.2,15.4,4), WOOD, lambda *_: .8, 0)
def whet(L): P(L, L.poly([(4,10),(22,6),(25,10),(24,14),(7,18),(4,14)]), GREY, lambda x,y: .95-(y-6)*.05)
def skillet(L): P(L, L.oval(3,6,18,19), GREY, lambda x,y: .3); L.paint(L.oval(5,8,16,17), GREY, lambda x,y: .12+.012*y, 1, length=2); L.line([(17,10),(26,5)], EDGE, 3.4); L.line([(17,10),(26,5)], '5a5660', 1.8)
def axe(L, blood=0, hair=0):
    L.line([(4,19),(20,5)], EDGE, 4); L.line([(4,19),(20,5)], 'b98a50', 2.2)
    m = L.poly([(15,4),(21,2),(26,8),(22,13),(18,9)]); P(L, m, GREY, lambda x,y: .78, length=2)
    if blood: L.paint(L.poly([(23,5),(26,8),(22,13),(20.6,11)]), ramp('551013','9c332a'), lambda *_: .6, .5)
    if hair:
        for i in range(8): L.line([(16+i*.5,4.4),(12+i*.9,1+L.r.uniform(0,3)),(9+i,5+L.r.uniform(0,3))], 'd08a44', .7)
def pig(L): cabin.pig(L, 13, 11)
def hair(L):
    for i in range(26): x=L.r.uniform(8,18); L.line([(13+L.r.gauss(0,1),17),(x,11),(x+L.r.uniform(-3,5),4+L.r.uniform(0,3))], L.r.choice(['6e3a1c','a8622c','d8984c']), 1)
    L.line([(11,16.5),(16,16.8)], '3a1c10', 1.6)
ICONS = dict(saw=saw, saw_greased=lambda L: saw(L,1), rind=rind, bacon=bacon, gun=gun, meal=sack, meal_ripped=lambda L: sack(L,1,1), sack=lambda L: sack(L,0), sack_rocks=lambda L: sack(L,1,0,1), jug=jug, whetstone=whet, skillet=skillet, axe=axe, axe_blood=lambda L: axe(L,1), axe_done=lambda L: axe(L,1,1), pig=pig, hair=hair)
