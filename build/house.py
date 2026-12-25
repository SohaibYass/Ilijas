"""One page per house: hero, the model you turn by hand, plan and elevations, pictures, the other two houses."""
import re
from common import *
from pictures import HERO,HERO_TALL,WALL
import homes
T.update(h_nos=('المنازل بهذا التصميم','The houses of this design'),
h_turn=('اسحبوا','Drag'),h_left=('تدوير إلى اليسار','Turn left'),h_right=('تدوير إلى اليمين','Turn right'),h_side=('عرض جهة من المنزل','Show a side'),
h_plan_p=('الجدران الخارجية والنوافذ والأبواب مطابقة لنموذج المنزل، أما توزيع الغرف فهو مقترح.','Outer walls, windows and doors follow the model of the house. The room layout is a proposal.'),
h_width=('عرض المنزل من هذه الجهة','Width of the house on this side'),h_draws=('مخطط المنزل ورسوماته','Floor plan and drawings of the house'),
h_more=('جميع صور هذا التصميم','All pictures of this design'),h_ask=('استفسروا عن هذا التصميم','Ask about this design'),h_every=('من كل الجهات','From every side'),h_others=('التصميمان الآخران','The other two designs'),h_model=('مجسّم المنزل مع حديقته','model of the house with its garden'),
)
VIEW={'A':(66,30),'B':(66,30),'C':(66,12)}                                    # turntable frame that faces each side named in C.SIDES
SIDE={'A':(('برج الزاوية، وبجانبه رواق من الخشب المتين يحمي الباب. وتحيط القاعدة الحجرية بالمنزل من كل جانب.','The corner turret, and beside it the heavy timber porch that shelters the door. The fieldstone base runs all the way round.'),
 ('تقود الأبواب الزجاجية من غرفة المعيشة إلى التراس الحجري والحديقة. وللسقف الرمادي أربعة جوانب.','Glass doors lead from the living room to the stone terrace and the garden. The grey roof has four sides.')),
'B':(('رواق خشبي ومقعد بجانب الباب. النافذة العريضة لغرفة المعيشة، والنافذة ذات المصاريع لغرفة النوم.','A timber porch with a bench by the door. The wide window belongs to the living room, the one with shutters to the bedroom.'),
 ('تنفتح الأبواب الزجاجية من غرفة المعيشة على تراس يتّسع لطاولة كبيرة. وللنوافذ مصاريع خشبية.','Glass doors open from the living room to a terrace with room for a large table. The windows have wooden shutters.')),
'C':(('الجهة الطويلة من المنزل: الباب تحت رواقه، وأربع نوافذ ضيّقة، وتراس خشبي على امتداد المنزل.','The long side of the house: the door under its porch, four narrow windows and a timber deck along the full length.'),
 ('زجاج يمتدّ من الأرض حتى قمة السقف، وخلفه المدفأة، ومدخنة من الحجر الفاتح. ويلتفّ التراس حول زاوية المنزل.','Glass from floor to ridge, the fireplace behind it and a chimney of pale stone. The deck wraps the corner of the house.'))}
def pic(l,n,big=False):
    """one picture of the wall; opens the viewer"""
    c=l.t(ALT[n]);z='(min-width:640px) 50vw, 100vw' if big else '(min-width:640px) 25vw, 50vw'
    return f'<a class="h-p{" h-p1" if big else ""}" href="{l.b}assets/img/{n}-2560.webp" data-zoom data-cap="{c}" aria-label="{l("zoom")}: {c}">{img(l,n,z,alt="")}</a>'
def ask(l,t):
    """the main button: opens WhatsApp with a ready sentence about this house, nothing is sent by itself"""
    x=l('h_ask');return f'<a class="btn h-ask" href="{e(reach(l,t)[0])}" target="_blank" rel="noopener"><span class="btn-t" data-t="{x}">{x}</span><span class="btn-i">{WA}{WA}</span></a>'
def hero(l,t):
    """the opening picture; on upright screens its own upright picture, as soon as <name>-tall exists"""
    n,o=HERO[t]
    if not have(n+'-tall'): return img(l,n,'max(100vw,120vh)','back',True,pos=o)
    return upright(l,n,img(l,n,'max(100vw,120vh)','back',True))
def model(l,t):
    """the house on its plinth, turned by hand (4_house.js)"""
    k=t.lower();tn=f'{l.b}assets/turn/{k}/000-';ar=lambda q,s:f'<button type="button" data-step="{s}" aria-label="{l(q)}">{ARROW}</button>'
    return f'''<div class="turn-s"><svg class="h-dial" viewBox="0 0 1920 1200" aria-hidden="true"><path/><path/></svg><img src="{tn}1000.webp" srcset="{tn}1000.webp 1000w, {tn}1280.webp 1280w, {tn}1920.webp 1920w" sizes="(orientation:landscape) min(62vw,96vh), (min-width:900px) 64vw, 100vw" width="1920" height="1200" alt="{e(C.TYPE[t][l.i])}: {l('h_model')}" loading="lazy" decoding="async"><canvas aria-hidden="true"></canvas><input type="range" min="0" max="71" value="0" aria-label="{l('turn_label')}"><div class="h-grip">{ar('h_left',-9)}<span aria-hidden="true">{l('h_turn')}</span>{ar('h_right',9)}</div></div><div class="sw sw-dark h-views" role="group" aria-label="{l('h_side')}">{''.join(f'<button type="button" data-to="{a}" aria-pressed="false">{l.t(c)}</button>' for a,c in zip(VIEW[t],C.SIDES[t]))}</div>'''
def plan(l,t):
    nm=l.t(C.TYPE[t]);return re.sub(r'§([\d.]+)§ m',lambda m:f'{l.num(float(m[1]))} {l.m}',plans.svg(t,f'{T["plan_h"][l.i]}: {nm}'))
def rooms(l,t):
    r=plans.info(t);g=l('about');v=[r['living'],r['bed'],r['bath']];return ''.join(f'<li><b>{i+1}</b><span>{l.t(q)}</span>'+(f'<em>{g} {v[i]} {l.m2}</em>' if i<3 else '')+'</li>' for i,q in enumerate(C.ROOMS[t]))
def house(l,t):
    r=plans.info(t);w,d=C.SIZE[t][0];nm=l.t(C.TYPE[t]);k=t.lower();g=l('about');v=[r['living'],r['bed'],r['bath']];tn=f'{l.b}assets/turn/{k}/000-'
    facts=[('f_area',f'55 {l.m2}'),('f_level',l('f_level_v')),('f_size',l.ltr(f'{l.num(w)} × {l.num(d)}')+f' {l.m}'),('f_park',l('f_park_v'))]
    pl=plan(l,t)
    lst=rooms(l,t)
    tabs=[('plan',l('plan_h'))]+[(q,l.t(c)) for q,c in zip(('front','side'),C.SIDES[t])]
    wide=(w,d if t=='C' else w)
    panes=f'<div class="h-pane on" id="h-plan" role="tabpanel" aria-labelledby="ht-plan"><div class="h-pt"><h3>{l("plan_h")}</h3><p>{l("h_plan_p")}</p><ol>{lst}</ol></div><div class="h-pd">{pl}</div></div>'
    panes+=''.join(f'<div class="h-pane" id="h-{q}" role="tabpanel" aria-labelledby="ht-{q}"><div class="h-pt"><h3>{l.t(c)}</h3><p>{l.t(x)}</p><p class="h-w"><span>{l("h_width")}</span><b>{l.num(m)} {l.m}</b></p></div><div class="h-pd">{sketch(l,k+"-"+q,"(min-width:900px) 54vw, 94vw",C.TYPE[t][l.i]+": "+c[l.i])}</div></div>' for q,c,x,m in zip(('front','side'),C.SIDES[t],SIDE[t],wide))
    other=''.join(f'<a class="h-o" href="{l.page(q)}"><span class="h-ot"><b>{l.t(C.TYPE[q])}</b><span>{l.t(C.SHORT[q])}</span><u>{l("see_home")}{ARROW}</u></span>{sketch(l,q.lower()+"-persp","(min-width:900px) 30vw, 48vw","")}</a>' for q in 'ABC' if q!=t)
    ar=lambda q,s:f'<button type="button" data-step="{s}" aria-label="{l(q)}">{ARROW}</button>'
    return head(l,f'{C.TYPE[t][l.i]}{"،" if l.rtl else ","} 55 {l.m2} | {l("map_us")}',C.DESC[t][l.i],C.PAGE[t],'homes','one')+f'''
<section class="h-hero"><div class="h-photo" style="--mw:{mini(HERO[t][0])};--mh:{mini(HERO[t][0]+"-tall")};--o:{HERO[t][1]};--ot:{HERO_TALL[t]}">{hero(l,t)}</div><div class="h-band"><div class="h-name">{here(l)}<h1>{nm}</h1><p class="big">{l.t(C.SHORT[t])}</p></div><div class="h-key"><dl>{''.join(f'<div><dt>{l(q)}</dt><dd>{x}</dd></div>' for q,x in facts)}</dl><div class="h-act">{ask(l,t)}{btn('#model',l('turn_h'),'btn-line')}</div></div></div></section>
<nav class="n-of" aria-labelledby="n-of"><p id="n-of">{l('h_nos')}</p>{homes.numbers(l,homes.of(t))}</nav>
<section class="turn" id="model" data-turn="{l.b}assets/turn/{k}/" data-v="{version('turn/'+k+'/000-1280.webp')}"><div class="turn-h"><h2 data-rise>{l('h_every')}</h2><p class="big">{l.t(C.LONG[t])}</p></div>{model(l,t)}</section>
<section class="h-paper{" h-long" if t=="C" else ""}"><div class="h-top"><h2 data-rise>{l('draw_h')}</h2><div class="sw h-tabs" role="tablist" aria-label="{l('h_draws')}">{''.join(f'<button type="button" role="tab" id="ht-{q}" aria-controls="h-{q}" aria-selected="{("false","true")[q=="plan"]}"{"" if q=="plan" else " tabindex=-1"}>{x}</button>' for q,x in tabs)}</div></div><div class="h-panes">{panes}</div><script>document.querySelectorAll('.h-pd img').forEach(function(i){{i.dataset.s=i.srcset;i.dataset.f=i.getAttribute('src');i.removeAttribute('srcset');i.removeAttribute('src')}})</script></section>
<section class="h-pics"><h2 data-rise>{l('pics_h')}</h2><div class="h-wall" data-set="{k}">{''.join(pic(l,n,i==0) for i,n in enumerate(WALL[t]))}</div>{btn(l.gal()+'#'+k,l('h_more'),'btn-cream h-more')}</section>
<nav class="h-others" aria-label="{l('h_others')}">{other}</nav>
{contact(l,t)}'''+foot(l,t)
