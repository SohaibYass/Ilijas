"""One page for every house, by its official number: all its pictures, a few words on living there, its plot, the turning model and the floor plan of its design."""
from homes import *
import house as HS,re
from house_words import SAY
T.update(
n_home=('المنزل','Home'),n_plot=('قطعة الأرض','Plot'),n_views=('طرق عرض المنزل','Look at the house'),n_pics=('الصور','Pictures'),n_turn=('تدوير المنزل','Turn the house'),n_plan=('المخطط الداخلي','Floor plan'),
n_prev=('المنزل السابق','Previous house'),n_next=('المنزل التالي','Next house'),n_around=('المنزل السابق والمنزل التالي','Previous and next house'),
n_same=('منازل أخرى بالتصميم نفسه','Other houses of this design'),n_design=('عن هذا التصميم','More about this design'),n_shows=('عرض الصورة','Show picture'),
n_desc=('المنزل {0} في مجمّع إلياش بتصميم «{1}»: مساحته 55 م² على قطعة أرض مساحتها {2} م². شاهدوا الصور والمخطط الداخلي، وراسلونا عبر واتساب.','House {0} at Ilijaš: a {1} home of 55 m² on a plot of {2} m². See its pictures and its floor plan, turn it round, and write to us directly.'))
# built the other way round (3D/data/plan_drafts/estate_v2.json, "mirrored", in the numbers the visitor sees): plan, model and drawing on their pages are turned round too, so that they show the house of the pictures
MIRROR={1,2,3,5,6,7,9,12,13}
_d=lambda ar,en:('{0}، '+ar,'{0}, '+en)
NEW.update(evening=_d('مساءً','in the evening'),arrival=_d('عند الوصول','on arrival'),outside=_d('من التراس إلى الحديقة','from the terrace into the garden'))
T['n_like']=('هل أعجبكم المنزل\u00a0{0}؟','Interested in\u00a0house\u00a0{0}?')      # one fixed break on every page
def label(l,n,x): return cap(l,x).replace('{0}',design(l,n))
def turned(s,wide):
    """the floor plan seen in a mirror; numbers and measures move along but stay readable"""
    i=s.index('>')+1;j=s.index('<g class="dim">');k=s.index('<g class="no">');f=lambda v:f'{v:.3f}'.rstrip('0').rstrip('.')
    d=re.sub(r'<rect class="gap" x="([\d.]+)" y="([\d.]+)" width="([\d.]+)"',lambda m:f'<rect class="gap" x="{f(wide-float(m[1])-float(m[3]))}" y="{m[2]}" width="{m[3]}"',s[j:k])
    d=re.sub(r'<text x="([\d.]+)"',lambda m:f'<text x="{f(wide-float(m[1]))}"',d);d=re.sub(r'translate\(([\d.]+) ',lambda m:f'translate({f(wide-float(m[1])+.34)} ',d)
    o=re.sub(r'(cx|x)="([\d.]+)"',lambda m:f'{m[1]}="{f(wide-float(m[2]))}"',s[k:])
    return f'{s[:i]}<g transform="translate({f(wide)} 0) scale(-1 1)">{s[i:j]}</g>{d}{o}'
ENTER="<script>try{if(sessionStorage.getItem('f-in')){sessionStorage.removeItem('f-in');document.documentElement.classList.add('n-enter')}}catch(e){}</script>"
def words(l,n):
    """what living here feels like; home and plot follow as one quiet line"""
    h,s=SAY[n];return f'<div class="n-say"><h2>{l.t(h)}</h2><p>{l.t(s)}</p><p class="n-fine"><span>{l("n_home")} 55 {l.m2}</span><i aria-hidden="true"></i><span>{l("n_plot")} {m2(n)} {l.m2}</span></p></div>'
# house 7 has its terrace on the side wall; plan and model of the design show it at the back, so that page has pictures only
PICS_ONLY={7}
def slide(l,n,x,i):
    z='(min-width:900px) min(72vw,62.2rem,130vh), 100vw';a=label(l,n,x);g=img(l,x,z,'n-1' if i==0 else '',i==0,html.unescape(a))
    return f'<a href="{l.b}assets/img/{x}-2560.webp" data-zoom data-cap="{a}" aria-label="{l("zoom")}: {a}">{g}</a>'
def house_page(l,n):
    t=OF[n];Q=pics(n);assert len(Q)>1,n;i=NOS.index(n);p,q=NOS[i-1],NOS[(i+1)%len(NOS)];k=t.lower();nxt=lambda c,m:f'<a class="n-go n-{c}" href="{page_of(m)}" aria-label="{l("n_"+c)}: {named(l,m)}">{ARROW}<span>{nm(l,m)}</span></a>'
    pl=HS.plan(l,t);mir=n in MIRROR;pl=turned(pl,HS.plans.P[t]['box'][2]-HS.plans.P[t]['box'][0]) if mir else pl;fl=' data-flip="1"' if mir else '';rooms=HS.rooms(l,t);same=[m for m in of(t) if m!=n]
    thumbs=''.join(f'<button type="button" data-i="{j}" aria-label="{l("n_shows")}: {label(l,n,x)}"{" aria-current=true" if j==0 else ""}><img src="{l.b}assets/img/{x}-420.webp" width="420" height="236" alt="" fetchpriority="low" decoding="async"></button>' for j,x in enumerate(Q))
    D=T['n_desc'][l.i].format(n,C.TYPE[t][l.i],m2(n));only=n in PICS_ONLY
    if only:
        for a,b in ((' والمخطط الداخلي',''),(' and its floor plan, turn it round, and write',' and write')): D=D.replace(a,b)
    assert (90 if only else 118)<=len(D)<=158,(n,len(D))
    more='' if only else f'''<div class="n-pane turn n-turn" id="n-turn"{fl} data-turn="{l.b}assets/turn/{k}/" data-v="{version('turn/'+k+'/000-1280.webp')}">{HS.model(l,t)}</div><div class="n-pane n-plan" id="n-plan"><div class="h-pd">{pl}</div><ol>{rooms}</ol></div>'''
    tabs='' if only else f'''<div class="sw n-sw" role="group" aria-label="{l('n_views')}">{''.join(f'<button type="button" data-p="n-{x}" aria-pressed="{str(x=="pics").lower()}">{l("n_"+x)}</button>' for x in('pics','turn','plan'))}</div>'''
    return head(l,f'{T["n_house"][l.i].format(n)}{":" if not l.rtl else "،"} {C.TYPE[t][l.i]}{"،" if l.rtl else ","} 55 {l.m2} | {l("map_us")}',D,page_of(n),'homes','one n-page',Q[0]).replace('</head>',ENTER+'</head>')+f'''
<div class="n-wrap"><section class="n-top" aria-labelledby="n-h">
<div class="n-info"><a class="n-back" href="index.html#homes">{ARROW}<span>{l('n_back')}</span></a><h1 id="n-h">{nm(l,n)}</h1><p class="n-ty">{design(l,n)}</p></div>
<div class="n-look"><div class="n-stage" style="--m:{mini(Q[0])}"><div class="n-pane n-track on" id="n-pics" data-set role="group" aria-label="{l('n_pics')}">{''.join(slide(l,n,x,j) for j,x in enumerate(Q))}</div>
{more}
<button class="n-ar n-ap" type="button" aria-label="{l('prev')}" hidden>{ARROW}</button><button class="n-ar n-an" type="button" aria-label="{l('next')}" hidden>{ARROW}</button></div>
<div class="n-under">{tabs}<div class="n-th">{thumbs}</div></div></div>
<div class="n-side">{words(l,n)}<nav class="n-pn" aria-label="{l('n_around')}">{nxt('prev',p)}{nxt('next',q)}</nav></div></section>
<section class="n-about"><div class="n-a1"><h2 data-rise>{design(l,n)}</h2><p class="big">{l.t(C.LONG[t])}</p><div class="n-same"><p>{l('n_same')}</p>{numbers(l,same)}</div>{btn(l.page(t),l('n_design'),'btn-line')}</div>{sketch(l,k+'-persp','(min-width:900px) 44vw, 92vw',C.TYPE[t][l.i],'flip' if mir else '')}</section>
</div>
{contact(l,t,n)}'''+foot(l,t,n)
