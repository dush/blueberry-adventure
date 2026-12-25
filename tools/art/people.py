"""Huck and Pap as jointed, painted figures. Anchor = feet centre."""
from paint import *
from icons2 import CAL, dots
CW, CH, AX, AY = 64, 72, 32, 69
SKIN = ramp('4a261c','8a5038','c4835a','e8b487','fbdcb0')
PALE = ramp('3c3230','78685e','b3a08c','ded0b6','f6ecd4')
STRAW= ramp('4a3218','8f6a30','cda352','efd588')
SHIRT= ramp('4a4450','8a8288','c9bfae','f3ead2')
JEAN = ramp('16202e','2a3c52','46607a','7490a0')
HAIR = ramp('3a1c10','6e3a1c','a8622c','d8984c')
BLACK= ramp('0c0a10','1e1a22','38323a','5c545a')
COAT = ramp('1c1612','3a2c22','5e4a36','86704e','a89468')
TROU = ramp('17161c','2c2a32','4a4648','6c6660')
LEATH= ramp('140e0c','30201a','5a3c28','86603c')
RED  = ramp('3c1012','74201e','a83c30','c86a4c')

def cap(L, pts, w0, w1):
    """Tapered limb mask through pts."""
    m = Image.new('L', L.img.size, 0); d = ImageDraw.Draw(m); n = len(pts)-1
    for i in range(n):
        a, b = pts[i], pts[i+1]
        for k in range(17):
            t = k/16; x = a[0]+(b[0]-a[0])*t; y = a[1]+(b[1]-a[1])*t; r = (w0+(w1-w0)*(i+t)/n)/2
            d.ellipse([(x-r)*S,(y-r)*S,(x+r)*S,(y+r)*S], fill=255)
    return m

def dab(L, m, rm, k=0, n=2.2):
    """Light from upper left, with short strokes."""
    bb = m.getbbox()
    if not bb: return
    x0,y0,x1,y1 = [v/S for v in bb]
    w, h = max(1,x1-x0), max(1,y1-y0)
    # dark rim so forms separate
    rim = ImageChops.subtract(m.filter(ImageFilter.MaxFilter(5)), m)
    lay = Image.new('RGBA', L.img.size, rm(0)+(255,)); L.comp(lay, rim)
    L.paint(m, rm, lambda x,y: .78-.42*(x-x0)/w-.2*(y-y0)/h+k, n, length=2.6, width=.7, ang=1.3, jit=.4, noise=.07)

def leg(hip, a1, a2, l1, l2):
    k = (hip[0]+math.sin(a1)*l1, hip[1]+math.cos(a1)*l1)
    return [hip, k, (k[0]+math.sin(a2)*l2, k[1]+math.cos(a2)*l2)]

def huck(view='side', step=None, arm=None, mouth=0, blink=0, lean=0, crouch=0, wet=0, tool=None, girl=0):
    L = Layer(CW, CH, seed=3)
    x, g = AX, AY; bob = 0; a = [0,0,0,0]
    if step is not None:
        p = step/8*math.tau; bob = -abs(math.cos(p))*1.2+.6
        s = math.sin(p); a = [s*.55, s*.55-max(0, math.cos(p))*.75, -s*.55, -s*.55-max(0,-math.cos(p))*.75]
    hy = g-19+bob+crouch*8; ty = hy-15+crouch*1.5; hx = x+lean
    sh = SHIRT if not wet else ramp('2e3440','5c646c','8e9490','bcbca8')
    tr = JEAN; st = STRAW
    if girl: sh = CAL
    def skirt(front):
        b = g-5-crouch*2; sw = 0 if step is None else math.sin(step/8*math.tau)*1.6
        m = L.poly([(x-4.4,hy-5),(x+4.4,hy-5),(x+8.6+sw,b),(x-8.6+sw,b)], .3); dab(L, m, CAL); dots(L, m, 26)
    def bonnet(hc, view):
        if view=='side': m = L.poly([(hc[0]-7,hc[1]-3),(hc[0]-4,hc[1]-8),(hc[0]+4,hc[1]-8.4),(hc[0]+8,hc[1]-6),(hc[0]+5.4,hc[1]-1),(hc[0]+1.6,hc[1]+4),(hc[0]-1,hc[1]+6),(hc[0]-6,hc[1]+5)])
        else: m = ImageChops.subtract(L.oval(hc[0]-8,hc[1]-9,hc[0]+8,hc[1]+7), L.oval(hc[0]-4.4,hc[1]-4.4,hc[0]+4.4,hc[1]+5.4)) if view=='front' else L.oval(hc[0]-8,hc[1]-9,hc[0]+8,hc[1]+7)
        dab(L, m, CAL, .1); L.line([(hc[0]-1,hc[1]+6),(hc[0]+1,hc[1]+9)], 'e8dcc0', 1.2)
    def foot(px, py, d=1):
        dab(L, cap(L, [(px-.5,py-1),(px+3.6*d,py-.2)], 3, 2.2), SKIN, .05)
    def onleg(h, a1, a2, k):
        P = leg(h, a1, a2, 9, 9)
        if crouch: P = [h, (h[0]+7, h[1]+5+k*8), (h[0]-2-3*(k<0), g-1)]
        if view=='side': foot(P[2][0], P[2][1] if step is not None else g-1)
        dab(L, cap(L, [P[1], ((P[1][0]+P[2][0])/2, (P[1][1]+P[2][1])/2)], 3.4, 2.7), SKIN, k)
        dab(L, cap(L, [P[0], P[1], ((P[1][0]*.7+P[2][0]*.3), (P[1][1]*.7+P[2][1]*.3))], 5.4, 5), tr, k)
        L.paint(L.rect(P[1][0]-1,P[1][1]-1.4,P[1][0]+1.4,P[1][1]+1), ramp('86484a','c79274'), lambda *_: .5+k, 0) if k>-.1 else None
    def onarm(s, k, back=False, side=1):
        t = arm if (arm and not back) else None
        if t: e, h = (s[0]+t[0],s[1]+t[1]), (s[0]+t[2],s[1]+t[3])
        elif view!='side': e, h = (s[0]+1.6*side,s[1]+6.4), (s[0]+1.2*side,s[1]+12.5)
        else:
            sw = (a[2] if not back else a[0])*.9; e = (s[0]+math.sin(sw)*6-.6, s[1]+math.cos(sw)*6); h = (e[0]+math.sin(sw+.35)*6, e[1]+math.cos(sw+.35)*6)
        if tool and not back: tool(L, h)
        dab(L, cap(L, [e, h], 2.6, 2.4), SKIN, k); dab(L, cap(L, [s, e], 4, 3.8), sh, k)
        return h
    if view=='side':
        onarm((hx-.5,ty+2.6), -.28, True)
        onleg((x-.2,hy), a[0], a[1], -.2); onleg((x+.2,hy), a[2], a[3], .05)
        dab(L, L.poly([(hx-4.4,ty+1),(hx+3,ty),(hx+4.4,ty+5),(x+3.8,hy+2),(x-4,hy+2)]), sh)
        dab(L, L.poly([(x-4.2,hy-3.5),(x+4,hy-3.5),(x+3.9,hy+2.4),(x-4.1,hy+2.4)]), tr)
        if girl: skirt(0)
        else: L.line([(x-2.4,hy-3),(hx-.4,ty+.8)], '2a3c52', 1.4)
        hc = (hx+.8, ty-5.6)
        dab(L, cap(L, [(hx,ty+1),(hx+.4,ty-2)], 3.6, 3.4), SKIN, -.2)
        dab(L, L.oval(hc[0]-6,hc[1]-5,hc[0]+3.6,hc[1]+5), HAIR, -.08)
        dab(L, L.poly([(hc[0]-2.4,hc[1]-4),(hc[0]+4,hc[1]-4),(hc[0]+4.4,hc[1]-.6),(hc[0]+6,hc[1]+1),(hc[0]+4.3,hc[1]+2),(hc[0]+3.6,hc[1]+5),(hc[0]-.6,hc[1]+5.4),(hc[0]-2.4,hc[1]+1)]), SKIN, .12)
        L.leaves(hc[0]-3.4, hc[1]+.5, 2.6, 4.6, HAIR, 26, 1.4)
        if not blink: L.line([(hc[0]+2.7,hc[1]-1.3),(hc[0]+2.7,hc[1]+.5)], '1c1214', 1.1)
        else: L.line([(hc[0]+1.8,hc[1]),(hc[0]+3.5,hc[1])], '8a5038', .8)
        L.line([(hc[0]+1.4,hc[1]-2.7),(hc[0]+3.9,hc[1]-2.6)], '6e3a1c', .8)
        L.paint(L.oval(hc[0]+2,hc[1]+3,hc[0]+4.2,hc[1]+3+1+mouth*1.2), RED, lambda *_: .15, 0)
        if girl: bonnet(hc,'side')
        else:
            dab(L, L.poly([(hc[0]-9,hc[1]-2.6),(hc[0]-2,hc[1]-4.6),(hc[0]+8.4,hc[1]-3.4),(hc[0]+7.6,hc[1]-2),(hc[0]-1,hc[1]-3),(hc[0]-8.6,hc[1]-1.4)]), st, .05)
            dab(L, L.poly([(hc[0]-5,hc[1]-3.8),(hc[0]-3.8,hc[1]-8.4),(hc[0]+2,hc[1]-9),(hc[0]+4,hc[1]-3.8)]), st, .1)
            L.line([(hc[0]-4.8,hc[1]-4.2),(hc[0]+3.8,hc[1]-4.2)], '7a2a24', 1.1)
        onarm((hx-.4,ty+3), .06)
    else:
        back = view=='back'
        for q in (-1,1):
            hxq = x+q*2.7
            if not crouch:
                dab(L, cap(L, [(hxq+q*.4,g-1.4),(hxq+q*1.8,g-.2)], 3.2, 2.6), SKIN, .02)
                dab(L, cap(L, [(hxq,hy+8),(hxq+q*.3,g-2)], 3.4, 2.8), SKIN, -.04*q)
                dab(L, cap(L, [(hxq*.6+x*.4,hy),(hxq,hy+10)], 5.6, 5.2), tr, -.08*q)
            else:
                dab(L, cap(L, [(hxq,g-2),(hxq+q*3,g-1)], 5, 4), tr, -.1*q)
        if not (arm and back): onarm((x-5,ty+3), .02, True, -1)
        dab(L, L.poly([(x-5.6,ty+1.6),(x-2,ty),(x+2,ty),(x+5.6,ty+1.6),(x+4.6,hy+1),(x-4.6,hy+1)]), sh)
        dab(L, L.poly([(x-4.8,hy-3.4),(x+4.8,hy-3.4),(x+5.2,hy+2.6),(x-5.2,hy+2.6)]), tr)
        if girl: skirt(1)
        else: L.line([(x+3.4,hy-3),(x-3,ty+.8)] if not back else [(x+3,hy-3),(x-2.6,ty+.8)], '2a3c52', 1.4)
        hc = (x, ty-5.6)
        dab(L, cap(L, [(x,ty+1),(x,ty-2)], 3.6, 3.6), SKIN, -.2)
        dab(L, L.oval(x-5.8,hc[1]-5,x+5.8,hc[1]+4.6), HAIR, -.05)
        if back: L.leaves(x, hc[1]+1.5, 5, 4, HAIR, 60, 1.5)
        else:
            dab(L, L.poly([(x-4.3,hc[1]-4),(x+4.3,hc[1]-4),(x+4.4,hc[1]+1.4),(x+2.4,hc[1]+5),(x-2.4,hc[1]+5),(x-4.4,hc[1]+1.4)]), SKIN, .12)
            for q in (-1,1):
                if not blink: L.line([(x+q*2.1,hc[1]-1.1),(x+q*2.1,hc[1]+.6)], '1c1214', 1.15)
                else: L.line([(x+q*2.1-.8,hc[1]+.1),(x+q*2.1+.8,hc[1]+.1)], '8a5038', .8)
                L.line([(x+q*1.2,hc[1]-2.5),(x+q*3.2,hc[1]-2.7)], '6e3a1c', .7)
                L.line([(x+q*3.1,hc[1]+1.7),(x+q*3.5,hc[1]+1.7)], 'b0623c', .8)
            L.line([(x,hc[1]+.8),(x+.5,hc[1]+1.6)], 'b87048', .8)
            L.paint(L.oval(x-1.5,hc[1]+2.8,x+1.5,hc[1]+3.8+mouth*1.3), RED, lambda *_: .15, 0)
        if girl: bonnet(hc,view)
        else:
            dab(L, L.oval(x-9.4,hc[1]-5.4,x+9.4,hc[1]-1.7), st, .02)
            dab(L, L.poly([(x-5,hc[1]-3.6),(x-4.2,hc[1]-8.6),(x+3.4,hc[1]-9),(x+5,hc[1]-3.6)]), st, .1)
            L.line([(x-4.9,hc[1]-4.2),(x+4.9,hc[1]-4.2)], '7a2a24', 1.1)
        onarm((x+5,ty+3), -.1, False, 1)
        if arm and back: onarm((x-5,ty+3), .02, False, -1)
    return L

def pap(view='side', step=None, arm=None, mouth=0, lean=0, knife=0, wild=0, jug=0, slump=0):
    L = Layer(CW, CH, seed=8); x, g = AX, AY; bob = 0; a = [0,0,0,0]
    if step is not None:
        p = step/8*math.tau; bob = -abs(math.cos(p))*1.2+.6; s = math.sin(p)
        a = [s*.5, s*.5-max(0,math.cos(p))*.6, -s*.5, -s*.5-max(0,-math.cos(p))*.6]
    hy = g-23+bob; ty = hy-18; hx = x+lean
    if slump: hy = g-5; ty = hy-17; hx = x+1
    def boot(px,py,d=1):
        dab(L, cap(L, [(px-1,py-1.6),(px+4.4*d,py-.8)], 4.4, 3.2), LEATH, .1)
        L.line([(px+5*d,py-1),(px+6*d,py-.6)], 'e8b487', 1.2)
    def onleg(h,a1,a2,k):
        P = leg(h,a1,a2,11,11)
        if slump: P = [h,(h[0]+10,h[1]-7*(k>0)),(h[0]+17,g-1)]
        boot(P[2][0],P[2][1] if step is not None else g-.6)
        dab(L, cap(L, P, 6.4, 5), TROU, k)
    def onarm(s,k,back=False,side=1):
        t = arm if (arm and not back) else None
        if t: e,h = (s[0]+t[0],s[1]+t[1]),(s[0]+t[2],s[1]+t[3])
        elif view!='side': e,h = (s[0]+2.4*side,s[1]+8),(s[0]+1.6*side,s[1]+15)
        else:
            sw = (a[2] if not back else a[0])*.8; e = (s[0]+math.sin(sw)*8-.8,s[1]+math.cos(sw)*8); h = (e[0]+math.sin(sw+.4)*7,e[1]+math.cos(sw+.4)*7)
        if knife and not back: L.line([h,(h[0]+3,h[1]-7)], '3a3a42', 2.6); L.line([h,(h[0]+3,h[1]-7)], 'e6ecec', 1.4)
        if jug and not back:
            dab(L, L.oval(h[0]-2,h[1]-4,h[0]+6.5,h[1]+6), ramp('2a1c18','6a4228','a87444','dcb47c'), .1); L.line([(h[0]+1,h[1]-4),(h[0]-.6,h[1]-6.6)], '6a4228', 2)
        dab(L, cap(L,[((e[0]+h[0])/2,(e[1]+h[1])/2),h],3,3), PALE, k); dab(L, cap(L,[s,e,((e[0]+h[0]*2)/3,(e[1]+h[1]*2)/3)],5.4,4.6), COAT, k)
    def head(c, front):
        hx, y = c
        # long greasy hair hanging behind and past the face "like vines"
        dab(L, L.poly([(hx-6.4,y-5),(hx+(6.4 if front else 3),y-5),(hx+(6.8 if front else 1),y+8),(hx-7.4,y+9)],.3), BLACK, .02)
        if wild or slump: dab(L, L.oval(hx-6.6,y-8.6,hx+(6.6 if front else 4.4),y+2), BLACK, .06)
        if front: face = [(hx-4.2,y-4),(hx+4.2,y-4),(hx+4,y+2),(hx+2,y+6),(hx-2,y+6),(hx-4,y+2)]
        else: face = [(hx-1.6,y-4),(hx+4.4,y-4),(hx+4.6,y-1),(hx+7,y+1.4),(hx+4.6,y+2.4),(hx+4,y+6),(hx-.6,y+6)]
        dab(L, L.poly(face), PALE, .14)
        if front:
            L.paint(L.poly([(hx-4.4,y+1.6),(hx-1.8,y+2.6),(hx+1.8,y+2.6),(hx+4.4,y+1.6),(hx+3.4,y+9),(hx,y+12),(hx-3.4,y+9)],.4), BLACK, lambda x,y: .6, 3, length=3, ang=1.5, jit=.2, noise=.18)
            for q in (-1,1):
                L.paint(L.oval(hx+q*2.2-1.3,y-1.6,hx+q*2.2+1.3,y+.5+wild*.7), ramp('f6f0dc','ffffff'), lambda *_: .5, 0); L.line([(hx+q*2.2,y-1),(hx+q*2.2,y+.1)], '160c10', .9)
                L.line([(hx+q*.9,y-1.7+(0 if wild else .3)),(hx+q*3.7,y-2.7-wild)], '16121a', 1.1)
            L.line([(hx,y),(hx+.5,y+1.7)], 'a08c7c', 1); L.paint(L.oval(hx-1.6,y+3.6,hx+1.6,y+4.6+mouth*1.8), RED, lambda *_: .2, 0)
            for q in (-1,1): L.line([(hx+q*5,y-4),(hx+q*4.4,y+3),(hx+q*5.6,y+9)], '1e1a22', 1.8)
        else:
            L.paint(L.poly([(hx-.8,y+2),(hx+4.6,y+2.8),(hx+5,y+7),(hx+2.6,y+12),(hx-1,y+8)],.4), BLACK, lambda x,y: .6, 3, length=3, ang=1.5, jit=.2, noise=.18)
            L.paint(L.oval(hx+1.9,y-1.7,hx+4.5,y+.5+wild*.7), ramp('f6f0dc','ffffff'), lambda *_: .5, 0); L.line([(hx+3.5,y-1),(hx+3.5,y+.1)], '160c10', .9)
            L.line([(hx+1.6,y-2.6-wild),(hx+4.8,y-1.9)], '16121a', 1.1); L.paint(L.oval(hx+2.4,y+3.6,hx+5,y+4.6+mouth*1.8), RED, lambda *_: .2, 0)
            L.line([(hx-1,y-4),(hx-1.6,y+3),(hx-.6,y+8)], '38323a', 1.8)
        if not wild and not slump:   # old black slouch with the top caved in
            dab(L, L.poly([(hx-10,y-3),(hx,y-5.6),(hx+10,y-3.4),(hx+8,y-2),(hx,y-3.6),(hx-9,y-1.4)]), BLACK, .16)
            dab(L, L.poly([(hx-5.6,y-4.4),(hx-5.4,y-9.6),(hx-1,y-8),(hx+3.4,y-10),(hx+5.4,y-4.4)]), BLACK, .2)
    if view=='side':
        onarm((hx-1,ty+4),-.25,True); onleg((x-.4,hy),a[0],a[1],-.2); onleg((x+.4,hy),a[2],a[3],.05)
        dab(L, L.poly([(hx-5.6,ty+2),(hx+3.4,ty+.6),(hx+5.6,ty+7),(x+5.4,hy+5),(x+2,hy+3),(x-1,hy+6.4),(x-6,hy+4)],.3), COAT)
        L.line([(hx+3.6,ty+4),(x+4.6,hy)], 'a83c30', 1.6)
        head((hx+1.4,ty-6), False); onarm((hx-.6,ty+4.4),.06)
    else:
        for q in (-1,1):
            dab(L, cap(L,[(x+q*3.4,g-2),(x+q*5.4,g-1)],4.6,3.8), LEATH, .1); dab(L, cap(L,[(x+q*2.4,hy),(x+q*3.4,g-3)],6.4,5.4), TROU, -.07*q)
        L.line([(x+6.6,g-.8),(x+7.8,g-.6)], 'e8b487', 1.2)
        onarm((x-6.4,ty+4.4),.02,True,-1)
        dab(L, L.poly([(x-3,ty+1),(x+3,ty+1),(x+3.4,hy+1),(x-3.4,hy+1)]), RED, -.05)
        for q in (-1,1): dab(L, L.poly([(x+q*2,ty+.6),(x+q*7,ty+2.4),(x+q*7,hy+3),(x+q*5,hy+6),(x+q*2.6,hy+4),(x+q*3,ty+10)],.3), COAT, -.07*q)
        head((x,ty-6), True); onarm((x+6.4,ty+4.4),-.1,False,1)
    return L

def lying():
    L = pap('side', slump=0, wild=1); L.img = L.img.rotate(90, center=(AX*S, 46*S), translate=(0, 18*S)); return L

def saw_tool(L,h): L.line([h,(h[0]+11,h[1]-1.4)], '3a2a28', 2.8); L.line([h,(h[0]+11,h[1]-1.6)], 'c9a070', 1.4)
def axe_tool(dx,dy):
    def f(L,h):
        e=(h[0]+dx,h[1]+dy); n=math.hypot(dx,dy); ux,uy=dx/n,dy/n; b=(h[0]-ux*4,h[1]-uy*4)
        L.line([b,e],'3a2618',2.8); L.line([b,e],'c39658',1.5)
        L.paint(L.poly([(e[0]-ux*2,e[1]-uy*2),(e[0]+ux*2,e[1]+uy*2),(e[0]+ux*3-uy*5.5,e[1]+uy*3+ux*5.5),(e[0]-ux*3-uy*5.5,e[1]-uy*3+ux*5.5)]), ramp('3a3a44','8f929a','eceee8'), lambda *_: .6, 1, length=2)
    return f
def gun_tool(L,h): L.line([(h[0]-7,h[1]+2),(h[0]+1,h[1])],'5a3420',3.2); L.line([(h[0],h[1]-.4),(h[0]+17,h[1]-2.6)],'2a2a32',2.4); L.line([(h[0],h[1]-.8),(h[0]+17,h[1]-3)],'9a9ca4',.8)

HUCK = {f'walk{i}': (lambda i=i: huck(step=i)) for i in range(8)}
HUCK.update(side=huck, side_t=lambda: huck(mouth=1), side_b=lambda: huck(blink=1), front=lambda: huck('front'), front_t=lambda: huck('front',mouth=1), front_b=lambda: huck('front',blink=1), back=lambda: huck('back'),
  reach=lambda: huck(arm=(4,0,9,-3)), reachlow=lambda: huck(arm=(4,4,9,6),crouch=.55,lean=2), backreach=lambda: huck('back',arm=(2,-4,1,-10)),
  saw0=lambda: huck(arm=(3,3,6,4),crouch=1,lean=1,tool=saw_tool), saw1=lambda: huck(arm=(5,2,10,3),crouch=1,lean=3,tool=saw_tool),
  axe0=lambda: huck(arm=(1,-6,-2,-10),lean=-1,tool=axe_tool(-7,-7)), axe1=lambda: huck(arm=(5,1,10,2),lean=3,tool=axe_tool(10,2)),
  gun=lambda: huck(arm=(3,2,7,0),tool=gun_tool), crouch=lambda: huck(crouch=1), crouch_t=lambda: huck(crouch=1,mouth=1), tug0=lambda: huck(arm=(-2,4,-6,7),lean=3), tug1=lambda: huck(arm=(-3,3,-8,5),lean=5))
PAP = {f'walk{i}': (lambda i=i: pap(step=i)) for i in range(8)}
PAP.update({f'chase{i}': (lambda i=i: pap(step=i,arm=(4,-5,9,-9),knife=1,wild=1,lean=3,mouth=i%2)) for i in range(8)})
PAP.update(side=pap, side_t=lambda: pap(mouth=1), front=lambda: pap('front'), front_t=lambda: pap('front',mouth=1), drink=lambda: pap(arm=(6,-1,6,-9),jug=1), hold=lambda: pap(arm=(3,6,8,6),jug=1), hold_t=lambda: pap(arm=(3,6,8,6),jug=1,mouth=1),
  wild=lambda: pap('front',arm=(7,-3,6,-11),wild=1,mouth=1), wild2=lambda: pap('front',arm=(5,5,-2,8),wild=1,mouth=0), knife=lambda: pap(arm=(4,-5,9,-9),knife=1,wild=1), knife_t=lambda: pap(arm=(4,-5,9,-9),knife=1,wild=1,mouth=1), slump=lambda: pap(slump=1), lying=lying)

# ---- Jim: tall, broad, upright; the steadiest shape on the screen
BROWN = ramp('1e100c','43261a','6e4229','97623c','c08c5c')
CREAM = ramp('4a4036','8c7e68','c8ba98','efe4c4')
VEST  = ramp('1a1a16','34382c','56603f','828c5c')
GREYT = ramp('1c1e26','343a48','545e70','828e9a')
def jim(view='side', step=None, arm=None, mouth=0, blink=0, sit=0, tool=None):
    L = Layer(CW, CH, seed=12); x, g = AX, AY; bob = 0; a = [0,0,0,0]
    if step is not None:
        p = step/8*math.tau; bob = -abs(math.cos(p))*1.2+.6; s = math.sin(p); a = [s*.5, s*.5-max(0,math.cos(p))*.6, -s*.5, -s*.5-max(0,-math.cos(p))*.6]
    hy = g-23+bob;
    if sit: hy = g-5
    ty = hy-18
    def onleg(h,a1,a2,k):
        P = leg(h,a1,a2,11,11)
        if sit: P = [h,(h[0]+10,h[1]-6*(k>0)),(h[0]+18,g-1.4)]
        q = P[2]; dab(L, cap(L,[(q[0]-1,q[1]-1),(q[0]+4.4,q[1]-.4)],3.6,2.6), BROWN, .06); dab(L, cap(L,P,6.4,4.8), GREYT, k)
    def onarm(s,k,back=False,side=1):
        t = arm if (arm and not back) else None
        if t: e,h = (s[0]+t[0],s[1]+t[1]),(s[0]+t[2],s[1]+t[3])
        elif view!='side': e,h = (s[0]+2*side,s[1]+8),(s[0]+1.4*side,s[1]+15)
        else: sw=(a[2] if not back else a[0])*.8; e=(s[0]+math.sin(sw)*8-.8,s[1]+math.cos(sw)*8); h=(e[0]+math.sin(sw+.4)*7,e[1]+math.cos(sw+.4)*7)
        if tool and not back: tool(L,h)
        dab(L, cap(L,[e,h],3.4,3), BROWN, k); dab(L, cap(L,[s,e,((e[0]*2+h[0])/3,(e[1]*2+h[1])/3)],5.6,4.8), CREAM, k)
    def head(hx,y,view):
        dab(L, cap(L,[(hx-.4,y+8),(hx,y+4)],4.6,4.4), BROWN, -.15)
        if view=='back': dab(L, L.oval(hx-5.8,y-6,hx+5.8,y+5.6), BLACK, .1); return
        if view=='front':
            dab(L, L.oval(hx-5.8,y-7,hx+5.8,y+3), BLACK, .12)
            dab(L, L.poly([(hx-5,y-3.6),(hx-3,y-5),(hx+3,y-5),(hx+5,y-3.6),(hx+4.8,y+2),(hx+2.6,y+6.4),(hx-2.6,y+6.4),(hx-4.8,y+2)]), BROWN, .14)
            for q in (-1,1):
                if blink: L.line([(hx+q*2.3-.9,y-.2),(hx+q*2.3+.9,y-.2)],'43261a',.9)
                else: L.line([(hx+q*2.3-1,y-.6),(hx+q*2.3+1,y-.6)],'f0e8d4',1.2); L.line([(hx+q*2.3,y-1.1),(hx+q*2.3,y+.1)],'140a08',1.1)
                L.line([(hx+q*1.2,y-2.6),(hx+q*3.6,y-2.8)],'1e1a22',.9)
            L.line([(hx,y),(hx,y+1.8)],'6e4229',1.2); L.paint(L.oval(hx-1.8,y+3,hx+1.8,y+4.1+mouth*1.5), ramp('4a1c18','8a4438'), lambda *_: .4, 0); L.line([(hx-1.6,y+5.6),(hx+1.6,y+5.6)],'38323a',.8)
        else:
            dab(L, L.oval(hx-6.2,y-7,hx+4,y+4), BLACK, .1)
            dab(L, L.poly([(hx-2,y-4.4),(hx+4,y-4.8),(hx+4.8,y-1),(hx+6.2,y+1.2),(hx+4.8,y+2.2),(hx+4.4,y+6),(hx-.6,y+6.6),(hx-2.6,y+1)]), BROWN, .14)
            if blink: L.line([(hx+1.8,y-.4),(hx+4,y-.4)],'43261a',.9)
            else: L.line([(hx+2,y-.8),(hx+4,y-.8)],'f0e8d4',1.2); L.line([(hx+3.2,y-1.3),(hx+3.2,y)],'140a08',1.1)
            L.line([(hx+1.6,y-2.8),(hx+4.4,y-2.7)],'1e1a22',.9); L.paint(L.oval(hx+2.2,y+3.1,hx+5,y+4.2+mouth*1.5), ramp('4a1c18','8a4438'), lambda *_: .4, 0); L.line([(hx-2.4,y-.4),(hx-2,y+1.6)],'6e4229',1.4)
    if view=='side':
        onarm((x-1,ty+4),-.25,True); onleg((x-.4,hy),a[0],a[1],-.2); onleg((x+.4,hy),a[2],a[3],.05)
        dab(L, L.poly([(x-6,ty+2),(x+3.4,ty+.4),(x+6,ty+6),(x+5,hy+2),(x-5,hy+2)]), CREAM); dab(L, L.poly([(x-6,ty+3),(x-1,ty+1),(x+1.6,ty+9),(x+1,hy+.6),(x-5.2,hy+.6)]), VEST)
        head(x+1,ty-6,'side'); onarm((x-.6,ty+4.4),.06)
    else:
        for q in (-1,1): dab(L, cap(L,[(x+q*3.4,g-1.6),(x+q*5,g-.6)],3.8,3), BROWN, .04); dab(L, cap(L,[(x+q*2.6,hy),(x+q*3.4,g-3)],6.6,5.2), GREYT, -.07*q)
        onarm((x-6.8,ty+4.4),.02,True,-1); dab(L, L.poly([(x-7,ty+2),(x-3,ty+.4),(x+3,ty+.4),(x+7,ty+2),(x+5.4,hy+2),(x-5.4,hy+2)]), CREAM)
        for q in ((-1,1) if view=='front' else ()): dab(L, L.poly([(x+q*2.4,ty+1),(x+q*6.4,ty+3),(x+q*5.6,hy+1),(x+q*1.2,hy+1),(x+q*1.2,ty+9)]), VEST, -.07*q)
        if view=='back': dab(L, L.poly([(x-6.4,ty+2.4),(x+6.4,ty+2.4),(x+5.6,hy+1),(x-5.6,hy+1)]), VEST)
        head(x,ty-6,view); onarm((x+6.8,ty+4.4),-.1,False,1)
    return L

# ---- Mrs. Judith Loftus: forty, brisk, little shiny eyes
PLUM = ramp('22141e','44283a','6e4458','9c6c78','c89c94')
def loftus(pose='sit', mouth=0, blink=0, up=0):
    L = Layer(CW, CH, seed=15); x, g = AX, AY; sit = pose=='sit'; hy = g-14 if sit else g-25; ty = hy-17
    if sit:
        dab(L, L.poly([(x-5,hy-3),(x+4,hy-3),(x+15,hy-1),(x+16,g-2),(x+6,g-1),(x+3,hy+5),(x-6,hy+4)],.3), PLUM); dab(L, L.oval(x+11,g-3,x+18,g), BLACK, .1)
    else: dab(L, L.poly([(x-4.6,hy-2),(x+4.6,hy-2),(x+9.6,g-1),(x-9.6,g-1)],.4), PLUM)
    dab(L, L.poly([(x-5,ty+2),(x+3,ty+.6),(x+5.6,ty+7),(x+4.4,hy),(x-5,hy)]), PLUM, .05); dab(L, L.poly([(x+1,ty+8),(x+5.4,ty+8),(x+(11 if sit else 7),hy+(4 if sit else 16)),(x+2,hy+(4 if sit else 16))]), CREAM, .1)
    hx, y = x+1, ty-5; dab(L, L.oval(hx-6,y-6.6,hx+4,y+4), ramp('2a1812','5a3a26','8c6440','b89468'), 0); dab(L, L.oval(hx-8.6,y-5.6,hx-3.6,y-.4), ramp('2a1812','5a3a26','8c6440'), .1)
    dab(L, L.poly([(hx-2,y-4),(hx+3.8,y-4.4),(hx+4.6,y-.8),(hx+6.4,y+1.2),(hx+4.6,y+2.2),(hx+4,y+5.6),(hx-.8,y+5.8),(hx-2.4,y+1)]), SKIN, .16)
    L.line([(hx+2.2,y-.9),(hx+4,y-.9)] if blink else [(hx+3,y-1.5),(hx+3,y+.1)], '1c1214', 1.1); L.line([(hx+1.6,y-2.8),(hx+4.2,y-3)],'5a3a26',.8); L.paint(L.oval(hx+2,y+2.9,hx+4.6,y+3.8+mouth*1.4), RED, lambda *_: .3, 0)
    s = (x-.4,ty+4); e,h = ((x+4,ty-3),(x+1,ty-12)) if up else (((x+3,ty+10),(x+10,ty+9)) if sit else ((x+1,ty+11),(x+7,ty+14)))
    dab(L, cap(L,[e,h],2.8,2.6), SKIN); dab(L, cap(L,[s,e],5,4.2), PLUM, .1)
    if sit and not up: L.line([(h[0]-3,h[1]+1),(h[0]+5,h[1]-5)],'f4f6f2',.9); L.line([(h[0]-1,h[1]-4),(h[0]+5,h[1]+1)],'f4f6f2',.9); L.paint(L.poly([(h[0]-2,h[1]),(h[0]+4,h[1]-1),(h[0]+4,h[1]+7),(h[0]-1,h[1]+8)]), ramp('2f4a5a','6a8a90','a8c0b8'), lambda *_: .5, 1.4, length=2)
    return L

GIRL = {}
for i in range(8): GIRL[f'walk{i}'] = (lambda i=i: huck(step=i, girl=1))
GIRL.update(side=lambda: huck(girl=1), side_t=lambda: huck(girl=1,mouth=1), front=lambda: huck('front',girl=1), front_t=lambda: huck('front',girl=1,mouth=1), back=lambda: huck('back',girl=1), reach=lambda: huck(arm=(4,0,9,-3),girl=1), reachlow=lambda: huck(arm=(4,4,9,6),lean=2,girl=1), backreach=lambda: huck('back',arm=(2,-4,1,-10),girl=1), throw=lambda: huck(arm=(0,-6,-3,-11),girl=1), crouch=lambda: huck(crouch=.6,girl=1))
JIM = {f'walk{i}': (lambda i=i: jim(step=i)) for i in range(8)}
JIM.update(side=jim, side_t=lambda: jim(mouth=1), side_b=lambda: jim(blink=1), front=lambda: jim('front'), front_t=lambda: jim('front',mouth=1), front_b=lambda: jim('front',blink=1), back=lambda: jim('back'), reach=lambda: jim(arm=(6,2,12,-1)), reachlow=lambda: jim(arm=(5,7,10,12)), sit=lambda: jim(sit=1), sit_t=lambda: jim(sit=1,mouth=1), sit_b=lambda: jim(sit=1,blink=1),
  hail=lambda: jim('front',arm=(6,-3,5,-11)), hail_t=lambda: jim('front',arm=(6,-3,5,-11),mouth=1))
def jim_lying():
    L = jim(blink=1); L.img = L.img.rotate(90, center=(AX*S, 46*S), translate=(0, 18*S)); return L
JIM['lying'] = jim_lying
LOFTUS = dict(side=loftus, side_t=lambda: loftus(mouth=1), side_b=lambda: loftus(blink=1), stand=lambda: loftus('stand'), stand_t=lambda: loftus('stand',mouth=1), throw=lambda: loftus('stand',up=1))
