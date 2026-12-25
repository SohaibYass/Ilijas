"""Floor plans of the three houses, drawn by hand-like lines as SVG. Outer walls, windows, doors, porch and terrace: from the approved 3D models. Inner rooms: proposal.
Terraces and deck lie level with the lawn: no steps on the garden side. steps = the ones in front of the door, treads = how many (3 unless given)."""
import math,random
def octo(cx,cy,ap):
    h=ap*math.tan(math.pi/8);return [(cx+x,cy+y) for x,y in((ap,h),(h,ap),(-h,ap),(-ap,h),(-ap,-h),(-h,-ap),(h,-ap),(ap,-h))]
def area(p): return abs(sum(p[i-1][0]*p[i][1]-p[i][0]*p[i-1][1] for i in range(len(p))))/2
rect=lambda a,b,c,d:[(a,b),(c,b),(c,d),(a,d)]
#  outer/inner outlines | windows (x0,y0,x1,y1 across the wall) | doors | rooms
P={
'A':dict(box=(-6.4,-3.75,6.3,9.3),out=[rect(-5.1,0,5.1,6),octo(-3.5,-.4,1.65)],inn=[rect(-4.75,.35,4.75,5.65),octo(-3.5,-.4,1.34)],size=(10.2,6.0,-5.1,5.1),
  win=[('h',2.78,4.24,.175),('h',-4.17,-2.75,5.825),('h',3.20,4.05,5.825),('v',1.69,2.61,-4.925),('v',3.89,4.81,-4.925),('v',1.30,2.72,4.925),('v',4.55,5.25,4.925),('o',3),('o',4),('o',5)],
  ent=(-.4,.65,.175),ter=(-.7,1.3,5.825),porch=[(-1.575,-1.9,1.825,0)],steps=[(-1.175,-2.8,1.425,-1.9)],terrace=[(-2.2,6,2.8,9)],deck=False,
  wall=[(1.50,.35,1.62,5.65),(1.62,3.70,4.75,3.82)],doors=[('v',1.56,2.72,3.52,1),('v',1.56,4.0,4.75,1)],bed=rect(1.62,.35,4.75,3.70),bath=rect(1.62,3.82,4.75,5.65),
  num=((-3.0,1.55),(4.2,.85),(2.75,4.35),(1.3,7.55)),
  fur=[('rug',-3.75,2.0,-1.15,4.05),('sofa',-3.55,3.45,-1.35,4.30,'d'),('low',-2.95,2.55,-1.95,3.05),('round',-3.5,-.45,.55),('kit',-4.75,5.05,-1.25,5.65),('sink',-3.75,5.12,-3.15,5.5),('hob',-2.35,5.12,-1.8,5.52),('box',.90,.42,1.48,1.75),
       ('bedd',2.55,1.05,4.20,3.62,'u'),('box',1.68,.40,2.55,.95),('bathtub',4.0,3.88,4.7,5.60),('wc',3.4,3.86),('basin',2.45,5.12,3.2,5.62),('table',-1.7,7.13,-.2,7.97)]),
'B':dict(box=(-6.5,-3.35,6.5,9.6),out=[rect(-5.275,0,5.275,6.3)],inn=[rect(-4.925,.35,4.925,5.95)],size=(10.55,6.3,-5.275,5.275),
  win=[('h',-4.35,-1.75,.175),('h',3.5,4.5,.175),('h',-4.05,-2.95,6.125),('h',3.2,4.2,6.125),('v',3.95,4.75,-5.1),('v',1.35,2.25,5.1),('v',4.05,4.95,5.1)],
  ent=(.375,1.425,.175),ter=(-.1,1.6,6.125),porch=[(-.95,-1.7,2.75,0)],steps=[(-.5,-2.4,2.3,-1.7)],treads=2,terrace=[(-2.5,6.3,2.5,9.3)],deck=False,
  wall=[(1.92,.35,2.04,5.95),(2.04,3.80,4.925,3.92)],doors=[('v',1.98,2.85,3.65,1),('v',1.98,4.08,4.83,1)],bed=rect(2.04,.35,4.925,3.80),bath=rect(2.04,3.92,4.925,5.95),
  num=((-.55,2.7),(2.55,.95),(3.35,4.55),(1.7,7.75)),
  fur=[('rug',-4.0,.9,-1.6,3.0),('sofa',-3.9,.45,-1.8,1.3,'u'),('low',-3.35,1.85,-2.35,2.35),('stove',-4.85,2.65,-4.35,3.25),('kit',-4.925,5.35,-.65,5.95),('sink',-3.8,5.42,-3.2,5.8),('hob',-2.1,5.42,-1.55,5.82),('table',-3.3,3.75,-1.5,4.6),
       ('bedd',2.95,1.15,4.50,3.72,'u'),('box',2.1,1.55,2.65,2.75),('bathtub',4.18,3.98,4.88,5.9),('wc',3.75,3.96),('basin',2.35,5.42,3.05,5.92),('table',-2.0,7.2,-.2,8.05)]),
'C':dict(box=(-8.5,-3.55,6.9,6.3),out=[rect(-5.65,0,5.65,5.9)],inn=[rect(-5.25,.4,5.25,5.5)],size=(11.3,5.9,-5.65,5.65),
  win=[('h',-.95,-.15,.2),('h',.70,1.50,.2),('h',2.35,3.15,.2),('h',4.0,4.8,.2),('h',-4.70,-3.30,5.7),('h',-.75,.75,5.7),('h',2.35,2.95,5.7),('h',3.70,4.90,5.7),('v',1.10,2.10,5.45),('v',3.80,4.80,5.45),('g',.70,5.20,-5.45)],
  ent=(-3.575,-2.525,.2),ter=None,porch=[],steps=[(-4.15,-2.7,-1.95,-1.8)],terrace=[(-8.15,-1.8,-5.65,5.9),(-5.65,-1.8,5.65,0)],deck=True,
  wall=[(-1.70,.4,-1.58,3.0),(1.93,.4,2.05,5.5),(2.05,3.45,5.25,3.57)],doors=[('v',1.99,2.45,3.27,1),('v',1.99,4.5,5.25,1)],bed=rect(2.05,.4,5.25,3.45),bath=rect(2.05,3.57,5.25,5.5),
  num=((-4.45,1.35),(2.55,.95),(3.35,4.15),(-6.9,4.9)),
  fur=[('fire',-2.72,1.10,-1.70,2.60),('rug',-4.95,2.25,-3.05,4.55),('sofa',-5.0,4.55,-3.0,5.4,'d'),('low',-4.45,3.15,-3.55,3.70),('kit',-1.58,.4,1.93,1.0),('sink',-.85,.52,-.25,.9),('hob',.8,.5,1.4,.92),('table',-.75,3.0,1.05,3.85),
       ('bedd',3.0,.85,4.65,3.37,'u'),('box',2.12,1.35,2.65,2.35),('bathtub',4.5,3.62,5.2,5.45),('wc',3.95,3.61),('basin',3.05,4.98,3.8,5.47),('chair',-7.3,1.9),('chair',-7.3,3.4)])}
def low(q,y):
    """the part of an outline below the line y"""
    o=[]
    for a,b in zip(q[-1:]+q[:-1],q):
        if (a[1]<y)!=(b[1]<y): s=(y-a[1])/(b[1]-a[1]);o.append((a[0]+(b[0]-a[0])*s,y))
        if b[1]<y: o.append(b)
    return o
def inside(k):
    """measured floor between the outer walls; the turret counts from where it leaves the main room"""
    a,*t=P[k]['inn'];return area(a)+sum(area(low(q,a[0][1])) for q in t)
def info(k):
    p=P[k];tot=inside(k);bed,bath=area(p['bed']),area(p['bath']);parts=sum((c-a)*(d-b) for a,b,c,d in p['wall']);return dict(living=round(tot-bed-bath-parts),bed=round(bed),bath=round(bath))
def svg(k,title):
    p=P[k];r=random.Random(ord(k));x0,y0,x1,y1=p['box'];f=lambda v:f'{v:.3f}'.rstrip('0').rstrip('.');X=lambda x:f(x-x0);Y=lambda y:f(y1-y);o=[]
    def ln(a,b,c,d,cl='l',over=.05):                                                    # one pen stroke: a touch too long, slightly bowed
        L=math.hypot(c-a,d-b) or 1;ux,uy=(c-a)/L,(d-b)/L;e=over*r.uniform(.4,1.3);b0=r.uniform(-1,1)*min(.028,L*.008);mx,my=(a+c)/2-uy*b0,(b+d)/2+ux*b0;o.append(f'<path class="{cl}" pathLength="1" d="M{X(a-ux*e)} {Y(b-uy*e)}Q{X(mx)} {Y(my)} {X(c+ux*e)} {Y(d+uy*e)}"/>')
    def poly(q,cl): o.append(f'<path class="{cl}" d="M'+'L'.join(f'{X(a)} {Y(b)}' for a,b in q)+'Z"/>')
    def box(a,b,c,d,cl='l',fill=None):
        if fill: poly(rect(a,b,c,d),fill)
        for s in((a,b,c,b),(c,b,c,d),(c,d,a,d),(a,d,a,b)): ln(*s,cl)
    for a,b,c,d in p['terrace']+p['porch']+p['steps']: poly(rect(a,b,c,d),'f-deck' if p['deck'] and (a,b,c,d) in p['terrace'] else 'f-stone')
    for a,b,c,d in p['terrace']:
        if p['deck']:
            if c-a<d-b: [ln(a+.28*i,b,a+.28*i,d,'t',0) for i in range(1,int((c-a)/.28)+1)]
            else: [ln(a,b+.28*i,c,b+.28*i,'t',0) for i in range(1,int((d-b)/.28))]
        else:
            y=b
            while y<d-.1:
                h=.62;x=a+r.uniform(.4,1.1);ln(a,y,c,y,'t',0)
                while x<c-.2: ln(x,y,x,min(d,y+h),'t',0);x+=r.uniform(.7,1.25)
                y+=h
    for a,b,c,d in p['terrace']+p['porch']:
        for s in((a,b,c,b),(c,b,c,d),(c,d,a,d),(a,d,a,b)):
            if not(p['deck'] and s in((-5.65,-1.8,-8.15,-1.8),(-5.65,5.9,-5.65,-1.8),(-5.65,0,-5.65,-1.8))): ln(*s)
    for a,b,c,d in p['steps']:
        n=p.get('treads',3)
        if c-a>d-b: [ln(a,b+(d-b)*i/n,c,b+(d-b)*i/n) for i in range(n)];ln(a,b,a,d);ln(c,b,c,d)
        else: [ln(a+(c-a)*i/n,b,a+(c-a)*i/n,d) for i in range(n)];ln(a,b,c,b);ln(a,d,c,d)
    for q in p['out']: poly(q,'wall')
    for q in p['inn']: poly(q,'f-live')
    if p['deck']: poly(rect(-5.65,.7,-5.2,5.2),'f-live')
    poly(p['bed'],'f-bed');poly(p['bath'],'f-bath')
    for a,b,c,d in p['wall']: poly(rect(a,b,c,d),'wall')
    # openings
    w=.36 if not p['deck'] else .41
    for q in p['win']:
        if q[0]=='h': _,a,b,y=q;poly(rect(a,y-w/2,b,y+w/2),'gap');[ln(a,y+s,b,y+s,'l',0) for s in(-.16,-.03,.03,.16)];ln(a,y-.17,a,y+.17,'l',0);ln(b,y-.17,b,y+.17,'l',0)
        elif q[0] in 'vg': _,a,b,x=q;poly(rect(x-w/2,a,x+w/2,b),'gap');[ln(x+s,a,x+s,b,'l',0) for s in((-.16,-.03,.03,.16) if q[0]=='v' else (-.05,.05))];ln(x-.17,a,x+.17,a,'l',0);ln(x-.17,b,x+.17,b,'l',0);[ln(x-.09,a+(b-a)*i/4,x+.09,a+(b-a)*i/4,'l',0) for i in(1,2,3) if q[0]=='g']
        else:
            A,B=octo(-3.5,-.4,1.65),octo(-3.5,-.4,1.34);i=q[1]+1;j=(i+1)%8;m=lambda u,v,s:(u[0]+(v[0]-u[0])*s,u[1]+(v[1]-u[1])*s);L=math.dist(A[i],A[j]);s0,s1=.5-.42/L,.5+.42/L;a0,a1=m(A[i],A[j],s0),m(A[i],A[j],s1);n=((A[i][0]+A[j][0])/2+3.5,(A[i][1]+A[j][1])/2+.4);h=math.hypot(*n);n=(n[0]/h*.31,n[1]/h*.31);b0,b1=(a0[0]-n[0],a0[1]-n[1]),(a1[0]-n[0],a1[1]-n[1])
            poly([a0,a1,b1,b0],'gap');[ln(*m(a0,b0,t),*m(a1,b1,t),'l',0) for t in(.02,.42,.58,.98)];ln(*a0,*b0,'l',0);ln(*a1,*b1,'l',0)
    a,b,y=p['ent'];poly(rect(a,y-w/2,b,y+w/2),'gap');ln(a,y+w/2,a,y+w/2+(b-a),'door',0);o.append(f'<path class="t" d="M{X(a)} {Y(y+w/2+b-a)}A{f(b-a)} {f(b-a)} 0 0 1 {X(b)} {Y(y+w/2)}"/>');ln(a,y-w/2,b,y-w/2,'l',0)
    if p['ter']: a,b,y=p['ter'];poly(rect(a,y-w/2,b,y+w/2),'gap');[ln(a,y+s,b,y+s,'l',0) for s in(-.05,.05)];m=(a+b)/2;ln(m,y-.1,m,y+.1,'l',0);ln(a,y-.17,a,y+.17,'l',0);ln(b,y-.17,b,y+.17,'l',0)
    for _,x,a,b,s in p['doors']: poly(rect(x-.07,a,x+.07,b),'gap');ln(x+.06,a,x+.06+(b-a),a,'door',0);o.append(f'<path class="t" d="M{X(x+.06+b-a)} {Y(a)}A{f(b-a)} {f(b-a)} 0 0 0 {X(x+.06)} {Y(b)}"/>')
    # furniture
    for q in p['fur']:
        t=q[0];v=q[1:]
        if t=='rug': box(*v,'t','f-rug')
        elif t=='sofa':
            a,b,c,d,s=v;box(a,b,c,d,'l','f-cloth');z=.22;yb=(d-z) if s=='d' else (b+z);ln(a+.18,yb,c-.18,yb,'t',0);ln(a+.18,b,a+.18,d,'t',0);ln(c-.18,b,c-.18,d,'t',0);ln((a+c)/2,(b if s=='d' else yb),(a+c)/2,(yb if s=='d' else d),'t',0)
        elif t=='low': box(*v,'l','f-wood')
        elif t=='box': a,b,c,d=v;box(a,b,c,d,'l','f-wood');ln(a,b,c,d,'t',0)
        elif t=='kit': box(*v,'l','f-white')
        elif t=='sink': a,b,c,d=v;box(a,b,c,d,'t','f-bath')
        elif t=='hob': a,b,c,d=v;[o.append(f'<circle class="t" cx="{X(a+(c-a)*i)}" cy="{Y(b+(d-b)*j)}" r=".09"/>') for i in(.25,.75) for j in(.25,.75)]
        elif t=='stove': a,b,c,d=v;box(a,b,c,d,'l','f-dark')
        elif t=='fire': a,b,c,d=v;box(a,b,c,d,'l','f-stone');poly(rect(a,b+.42,a+.42,d-.42),'f-fire');ln(a+.42,b+.42,a+.42,d-.42,'l',0)
        elif t=='round':
            x,y,q_=v;[o.append(f'<circle class="l f-cloth" cx="{X(x+.78*math.cos(g))}" cy="{Y(y+.78*math.sin(g))}" r=".2"/>') for g in(.5,2.64,-.9,-2.24)];o.append(f'<circle class="l f-wood" cx="{X(x)}" cy="{Y(y)}" r="{q_}"/>')
        elif t=='table':
            a,b,c,d=v
            for x in(a+.25,(c-.65)):
                box(x,b-.32,x+.4,b-.02,'t','f-cloth');box(x,d+.02,x+.4,d+.32,'t','f-cloth')
            box(a,b,c,d,'l','f-wood')
        elif t=='bedd':
            a,b,c,d,s=v;box(a,b,c,d,'l','f-white');m=(a+c)/2;box(a+.1,d-.5,m-.06,d-.1,'t','f-white');box(m+.06,d-.5,c-.1,d-.1,'t','f-white');poly(rect(a,b,c,d-.75),'f-cloth');ln(a,d-.75,c,d-.75,'l',0);[box(x,d-.42,x+.36,d,'t','f-wood') for x in(c+.05,)]
        elif t=='bathtub': a,b,c,d=v;box(a,b,c,d,'l','f-white');o.append(f'<rect class="t f-bath" x="{X(a+.09)}" y="{Y(d-.09)}" width="{f(c-a-.18)}" height="{f(d-b-.18)}" rx=".2"/>')
        elif t=='wc': a,b=v;box(a,b,a+.42,b+.2,'t','f-white');o.append(f'<ellipse class="t f-white" cx="{X(a+.21)}" cy="{Y(b+.43)}" rx=".19" ry=".25"/>')
        elif t=='basin': a,b,c,d=v;box(a,b,c,d,'l','f-white');o.append(f'<ellipse class="t f-bath" cx="{X((a+c)/2)}" cy="{Y((b+d)/2)}" rx=".22" ry=".15"/>')
        elif t=='chair': a,b=v;box(a,b,a+.62,b+.62,'l','f-cloth');ln(a+.48,b,a+.48,b+.62,'t',0)
    # measures: the approved outside size
    W,D,a,c=p['size'];yb=p['box'][1]+.32;xr=p['box'][2]-.42;num=lambda v:f(v)
    ln(a,yb,c,yb,'d',.12);[ln(x-.12,yb-.12,x+.12,yb+.12,'d',0) for x in(a,c)];ln(xr,0,xr,D,'d',.12);[ln(xr-.12,y-.12,xr+.12,y+.12,'d',0) for y in(0,D)]
    n=lambda v:f'{v:.1f}';o.append(f'<g class="dim"><rect class="gap" x="{f((a+c)/2-x0-.75)}" y="{f(y1-yb-.3)}" width="1.5" height=".6"/><text x="{X((a+c)/2)}" y="{f(y1-yb+.17)}">§{n(W)}§ m</text><rect class="gap" x="{f(xr-x0-.3)}" y="{f(y1-D/2-.75)}" width=".6" height="1.5"/><text transform="translate({f(xr-x0+.17)} {f(y1-D/2)}) rotate(-90)">§{n(D)}§ m</text></g>')
    for i,(x,y) in enumerate(p['num']): o.append(f'<g class="no"><circle cx="{X(x)}" cy="{Y(y)}" r=".36"/><text x="{X(x)}" y="{f(y1-y+.16)}">{i+1}</text></g>')
    return f'<svg class="planw" viewBox="0 0 {f(x1-x0)} {f(y1-y0)}" role="img" aria-label="{title}">'+''.join(o)+'</svg>'
if __name__=='__main__':
    for k in P: print(k,info(k),'inside',round(inside(k),2),len(svg(k,'')))
