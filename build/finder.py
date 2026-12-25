"""Home page, "Which one is yours?": the whole estate, every plot a link to the page of its house. 3_finder.js adds the light, the label, the way in and the switch between the close view and the overview.
Pictures and places come from finder_web.py (finder.json). Everything is written in parts of the visible window, so both views share one window and the numbers can glide from one to the other."""
from homes import *
T.update(
f_p=('اختاروا رقمًا لتتعرّفوا إلى المنزل وقطعة أرضه وصوره.','Choose a number to see the house, its plot and its pictures.'),
f_pick=('أرقام المنازل','House numbers'),f_filter=('عرض المنازل حسب التصميم','Show houses by design'),f_all=('الكل','All'),
f_label=('قطعة أرض {0} م²','{0} m² plot'),f_low=('عن قرب','Close view'),f_high=('نظرة عامة','Overview'),f_view=('طريقة العرض','View'),
f_alt=('المجمّع من الجو بمنازله الثلاثة عشر، وفوق كل منزل رقمه','The estate from the air: thirteen houses, each with its number'))
PHONE='(max-width:599px) and (orientation:portrait)';FJ=json.load(open(H+'/finder.json'));V={k:v for k,v in FJ['views'].items() if k!='low_up'};FORM={'w':('low_wide','wide',16/9,1376),'u':('low_up','up',4/5,390)}
def small(k,ar):
    """a tiny copy of the estate, there before anything has loaded"""
    import cv2,base64;a=cv2.imread(f'{S}/assets/finder/{k}-s.webp');w=32 if ar>1 else 20;return 'url(data:image/webp;base64,'+base64.b64encode(cv2.imencode('.webp',cv2.resize(a,(w,round(w/ar)),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,50])[1]).decode()+')'
def window(q):
    """the part of the height with all plots and their numbers, the same for both views: never less is shown"""
    low,high,ar,_=FORM[q];K=[k for k in(low,high) if k in V];o={}
    for k in K:
        at=V[k]['at'].values();Y=[p[1] for v in at for p in v['plot']];o[k]=(max(0,min(min(Y)-.02,min(v['pin'][1] for v in at)-(.095,.125)[q=='u'])),min(1,max(Y)+.02))
    h=max(b-a for a,b in o.values());return round(h,4),{k:round(min(1-h,max(0,(a+b)/2-h/2)),4) for k,(a,b) in o.items()}
WIN={q:window(q) for q in FORM};has=lambda q:FORM[q][0] in V;first=lambda q:FORM[q][0] if q=='w' and has(q) else FORM[q][1]
inwin=lambda q,k,p:(p[0],(p[1]-WIN[q][1][k])/WIN[q][0])
def corner(q):
    """the corner for the switch: over no number at any width, and over as little of the plots as possible"""
    low,high,ar,_=FORM[q];best=None
    for c in('tr','tl','br','bl'):
        n=0
        for W,sw,sh in((1376,236,76),(1312,236,76),(960,236,76),(690,236,76)) if q=='w' else ((390,206,63),(360,196,63),(320,176,61)):
            hh=W/ar*WIN[q][0];x=0 if c[1]=='l' else W-sw;y=0 if c[0]=='t' else hh-sh
            for k in(x for x in(low,high) if x in V):
                for v in V[k]['at'].values():
                    a,b=inwin(q,k,v['pin']);n+=100*(x-17<a*W<x+sw+17 and y-4<b*hh<y+sh+(42 if q=='w' else 38))
                    for p in v['plot']:a,b=inwin(q,k,p);n+=x<a*W<x+sw and y<b*hh<y+sh
        if best is None or n<best[0]:best=(n,c)
    if best[0]>=100:print('switch covers a number:',q,best)
    return best[1]
def plots(q,k):
    """the click areas: plot and house of each number, the nearer ones on top"""
    H2=2560/FORM[q][2]*WIN[q][0];o=lambda P:' '.join(f'{a*2560:.0f},{b*H2:.0f}' for a,b in(inwin(q,k,p) for p in P))
    ways=lambda n:''.join(f' data-{w}="'+''.join('M'+o(P)+'z' for P in V[k]['at'][str(n)][w])+'"' for w in('lit','dark') if V[k]['at'][str(n)].get(w))
    return f'<svg class="f-svg" data-k="{k}" viewBox="0 0 2560 {H2:.0f}" preserveAspectRatio="none" aria-hidden="true">'+''.join(f'<a href="{page_of(n)}" data-n="{n}" tabindex="-1"{ways(n)}><polygon points="{o(V[k]["at"][str(n)]["plot"])}"/><polygon points="{o(V[k]["at"][str(n)]["house"])}"/></a>' for n in V[k]['order'])+'</svg>'
def finder(l):
    src=lambda k,s:f'{l.b}assets/finder/{k}-{s}.webp?{V[k]["v"]}';ws=lambda k:(800,1296) if k.endswith('up') else (1440,2560);ss=lambda k:', '.join(f'{src(k,s)} {w}w' for s,w in zip('sl',ws(k)))
    def spot(n):
        o=[]
        for q in 'wu':
            for i,k in enumerate(FORM[q][:2]):
                a,b=inwin(q,k if k in V else FORM[q][1],V[k if k in V else FORM[q][1]]['at'][str(n)]['pin']);o+=[f'--{q}x{i}:{a*100:.2f}',f'--{q}y{i}:{b*100:.2f}']
        return ';'.join(o)
    pins=''.join(f'<a class="f-pin" href="{page_of(n)}" data-n="{n}" data-t="{OF[n]}" aria-label="{named(l,n)}" data-label="{nm(l,n)} · {design(l,n)} · {l("f_label").format(m2(n))}" data-pic="{pics(n)[0]}" style="{spot(n)}"><b>{n}</b></a>' for n in NOS)
    fil=''.join(f'<button type="button" data-f="{t}" aria-pressed="{str(not t).lower()}">{l.t(C.TYPE[t]) if t else l("f_all")} <b>{len(of(t)) if t else len(NOS)}</b></button>' for t in('','A','B','C'))
    W,U=first('w'),first('u');data={k:{'s':ss(k),'y':WIN[q][1][k],**({'g':src(k,'g')} if V[k]['ground'] else {})} for q in FORM for k in FORM[q][:2] if k in V}
    sw=f'<div class="f-sw{"" if has("w") else " f-now"} f-{corner("w") if has("w") else "tr"}" role="group" aria-label="{l("f_view")}" hidden><button type="button" data-v="low" aria-pressed="true">{l("f_low")}</button><button type="button" data-v="high" aria-pressed="false">{l("f_high")}</button></div>' if has('w') else ''
    return f'''<section class="f-homes" id="homes" aria-labelledby="f-h" data-img="{l.b}assets/img/" data-pics="{e(json.dumps(data,separators=(",",":")))}" style="--hw:{WIN['w'][0]};--hu:{WIN['u'][0]};--Lw:{int(has('w'))};--ow:{WIN['w'][1][W]};--ou:{WIN['u'][1][U]}">
<div class="f-head"><div><h2 id="f-h" data-rise>{l('homes_h')}</h2><p>{l('f_p')}</p></div><div class="sw f-fil" role="group" aria-label="{l('f_filter')}">{fil}</div></div>
<div class="f-box"><div class="f-view" style="--mw:{small(W,16/9)};--mu:{small(U,4/5)}"><div class="f-pan"><div class="f-frame"><picture class="f-pic"><source media="{PHONE}" srcset="{ss(U)}" sizes="100vw" width="1296" height="1620"><img src="{src(W,'s')}" srcset="{ss(W)}" sizes="min(96vw,140vh)" width="2560" height="1440" alt="{l('f_alt')}" loading="lazy" decoding="async"></picture><svg class="f-hi" aria-hidden="true"></svg>{''.join(plots(q,k) for q in FORM for k in FORM[q][:2] if k in V)}<div class="f-pins">{pins}</div></div></div><p class="f-tip" aria-hidden="true"></p></div>{sw}</div>
<nav class="f-nos" aria-label="{l('f_pick')}">{numbers(l,NOS)}</nav></section>'''
