"""The gallery: one viewing room. The text switch opens a group; the evening pictures hang on a forest ground.
Which pictures and in which order: pictures.py. Without JavaScript the same markup is a compact list of all groups.
Two galleries share the room: the estate (gallery.html) and High Hills, another design of it (high-hills.html). The plate beside the headline leads from one to the other."""
from common import *
from pictures import GALLERY,HILLS
T.update(g_full=('ملء الشاشة','Full screen'),g_groups=('مجموعات الصور','Picture groups'),g_say=('الصورة {0} من {1}','Picture {0} of {1}'),g_two=('اختيار المعرض','Choose a gallery'))
TAB='(min-width:600px) and (orientation:portrait) '
Z={12:f'(min-width:900px) 10vw, {TAB}27vw, 31vw',6:f'(min-width:900px) 20vw, {TAB}36vw, 31vw',3:f'(min-width:900px) 22vw, {TAB}36vw, 31vw'}   # how wide a small picture is shown; TAB = upright tablet
# opens the right group before the first paint when the address names one (gallery.html#b or #b/country-2-front)
FIRST='''(()=>{const m=/^#([a-z]+)(?:\\/([\\w-]+))?$/.exec(location.hash),r=document.querySelector('.g-room'),s=m&&r.querySelector('.g-set#'+m[1]);if(!s)return;const a=m[2]&&s.querySelector('a[href*="/'+m[2]+'-2560."]')||s.querySelector('a'),h=a.getAttribute('href'),[lo,hi]=r.querySelectorAll('.g-l img'),f=n=>h.replace('-2560.','-'+n+'.');r.querySelector('.g-set.on').classList.remove('on');s.classList.add('on');r.dataset.k=s.dataset.k;lo.src=f(420);hi.srcset=[800,1440,2560].map(n=>f(n)+' '+n+'w').join(', ');hi.src=f(1440);hi.alt=r.querySelector('.g-cap').textContent=a.dataset.cap})()'''
def gallery(l,hills=False):
    CH=[(k,None if k in 'ABC' else 'c_'+k,['hills-'*hills+q for q in x]) for k,x in (HILLS if hills else GALLERY)];name=T['g_hills' if hills else 'gallery_h'][l.i]
    two=''.join(f'<a href="{p}"{" aria-current=page" if h==hills else ""}>{l(k)}</a>' for h,p,k in((False,l.gal(),'g_estate'),(True,l.hills(),'g_hills')))
    ti=lambda k,t:l.t(C.TYPE[k]) if t is None else l(t);tabs=sets='';n0=CH[0][2][0];f0=f'{l.b}assets/img/{n0}-';c0=l.t(ALT[n0])
    for i,(k,t,x) in enumerate(CH):
        assert all(q in ALT for q in x),[q for q in x if q not in ALT]
        z=Z[len(x)]
        tabs+=f'<a href="#{k.lower()}" data-k="{k}">{ti(k,t)} <b>{len(x)}</b></a>'
        pics=''.join(f'<a href="{l.b}assets/img/{q}-2560.webp" data-zoom data-cap="{l.t(ALT[q])}" aria-label="{l.t(ALT[q])}">{img(l,q,z,alt="")}</a>' for q in x)
        house=f' data-house="{l.page(k)}"' if t is None else ''
        sets+=f'<section class="g-set{" on" if i==0 else ""}" id="{k.lower()}" data-k="{k}" data-n="{len(x)}"{house}><h2>{ti(k,t)}</h2><div class="g-tray" data-set>{pics}</div></section>'
    big=f'<div class="g-l"><img src="{f0}420.webp" alt="" width="2560" height="1440"><img src="{f0}1440.webp" srcset="{f0}800.webp 800w, {f0}1440.webp 1440w, {f0}2560.webp 2560w" sizes="(min-width:900px) 72vw, 100vw" width="2560" height="1440" alt="{c0}" fetchpriority="high"></div>'
    exp='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.500V4h5.500M14.500 4H20v5.500M20 14.500V20h-5.500M9.500 20H4v-5.500"/></svg>'
    return head(l,f"{name} | {l('map_us')}",C.DESC['hills' if hills else 'gallery'][l.i],l.hills() if hills else l.gal(),'gallery','gal'+' gal-h'*hills,*([n0] if hills else []))+f'''
<div class="g-head">{here(l)}<h1>{l('gallery_h')}{f'<span class="sr">: {name}</span>' if hills else ''}</h1><nav class="g-two" aria-label="{l('g_two')}">{two}</nav>{'<p class="g-intro">'+l("g_intro")+"</p>" if hills else ""}<nav class="g-tabs" aria-label="{l('g_groups')}"><div class="sw">{tabs}</div></nav></div>
<div class="g-room" id="room" data-k="{CH[0][0]}" data-say="{l('g_say')}"><div class="g-in">
<a class="g-stage" href="{f0}2560.webp" aria-label="{l('g_full')}"><span class="g-pic">{big}</span></a>
<div class="g-lab"><p class="g-cap">{c0}</p><p class="g-num" aria-hidden="true">1 / {len(CH[0][2])}</p><a class="g-house" href="{l.page('A')}" hidden>{l('see_home')}</a><p class="sr" role="status"></p></div>
<div class="g-ctl"><button class="g-prev" type="button" aria-label="{l('prev')}">{ARROW}</button><button class="g-next" type="button" aria-label="{l('next')}">{ARROW}</button><button class="g-full" type="button">{exp}<span>{l('g_full')}</span></button></div>
<div class="g-sets">{sets}</div>
</div></div><script>{FIRST}</script>
{contact(l)}'''+foot(l)