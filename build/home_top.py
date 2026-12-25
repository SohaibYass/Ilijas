"""Home page, top: the estate, the flight down to a front door, and the three houses on one stage"""
from common import *
T.update(
t_homes_p=('ثلاثة عشر منزلًا بثلاثة تصاميم، ولكلّ منزل حديقته الخاصة.','Thirteen houses in three designs, each with its own garden.'),
t_pick=('اختاروا منزلًا','Choose a house'),t_area=('في طابق واحد','on one level'))
# the picture of each house on the stage, and the point that stays in view when it is cropped
PIC={'A':('timber-stone-5-front',(.50,.52)),'B':('country-2-front',(.505,.5)),'C':('glass-gable-1-garden',(.51,.6))}
# texts over the flight: from, to on wide screens, from, to on upright ones (places on the camera path, 0 to 180), headline, line
SAY=[(51,117,52,105,C.FLIGHT[0][2],C.FLIGHT[0][3]),(118,144,108,149,C.FLIGHT[1][2],C.FLIGHT[1][3]),(145,999,151,999,C.FLIGHT[3][2],C.FLIGHT[2][3])]
FRAMES=json.load(open(H+'/flight.json'))                                       # written by flight_web.py
# the quiet arrival is over after 2.6 s whatever happens: also when the browser draws no frames
ARRIVE="<script>(function(s){s.classList.add('t-in');setTimeout(function(){s.classList.remove('t-in')},2600)})(document.currentScript.closest('.flight'))</script>"
def home_top(l):
    b=l.b;h1=C.H1[l.i];cut=2
    says=''.join(f'<div class="t-say" data-w="{a},{z}" data-h="{c},{d}"><p class="t-say-h">{l.t(h)}</p><p>{l.t(t)}</p></div>' for a,z,c,d,h,t in SAY)
    still=''.join(f'<figure>{img(l,n,"(min-width:800px) 25vw, 50vw",alt="")}<figcaption>{l.t(h)}</figcaption></figure>' for n,h in C.JOURNEY)
    front=lambda t:sketch(l,t.lower()+'-front','(orientation:portrait) 28vw, 9rem','').replace('class="ink "',f'style="width:{SK[t.lower()+"-front"][2]/SK["c-front"][2]*100:.1f}%"')
    tabs=''.join(f'<button class="t-tab" type="button" role="tab" id="t-tab-{t}" aria-controls="t-txt-{t}" aria-selected="{"true" if t=="A" else "false"}"{"" if t=="A" else " tabindex=-1"}><span class="t-mini">{front(t)}</span><span class="t-name">{l.t(C.TYPE[t])}</span>{ARROW}</button>' for t in 'ABC')
    def house(t):
        n,(x,_)=PIC[t];on=' on' if t=='A' else ''
        return f'''<article class="t-house"><div class="t-fig{on}" style="--x:{x*100:g}%;--m:{mini(n)}">{img(l,n,'(min-width:600px) and (orientation:landscape) min(88vw,165vh), max(118vw,61vh)','t-pic')}</div>
<div class="t-txt{on}" id="t-txt-{t}"><h3>{l.t(C.TYPE[t])}</h3><p>{l.t(C.SHORT[t])}</p><div class="t-go">{btn(l.page(t),l('see_home'))}<p class="t-m2"><strong>55 {l.m2}</strong> {l('t_area')}</p></div></div></article>'''
    return f'''<section class="flight" data-flight="{b}assets/flight2/" data-v="{FRAMES["v"]}" data-w="{json.dumps(FRAMES["w"],separators=(",",":"))}" data-h="{json.dumps(FRAMES["h"],separators=(",",":"))}" aria-label="{l.t(ALT['estate-aerial-east'])}"><div class="stage"><div class="t-cam" style="--mw:url(data:image/webp;base64,{FRAMES["mini_w"]});--mh:url(data:image/webp;base64,{FRAMES["mini_h"]})">
<picture><source media="(orientation:portrait)" srcset="{b}assets/flight2/h/poster.webp?{FRAMES["v"]} 1080w, {b}assets/flight2/h/000x.webp?{FRAMES["v"]} 1296w" sizes="max(100vw,57vh)"><img class="t-poster" src="{b}assets/flight2/w/poster.webp?{FRAMES["v"]}" srcset="{b}assets/flight2/w/poster.webp?{FRAMES["v"]} 1920w, {b}assets/flight2/w/000x.webp?{FRAMES["v"]} 2560w" sizes="max(100vw,178vh)" alt="{l.t(ALT['estate-aerial-east'])}" fetchpriority="high" decoding="sync" width="1920" height="1080"></picture><canvas class="t-fly" aria-hidden="true"></canvas><img class="t-sharp" alt="" aria-hidden="true"></div><div class="t-veil" aria-hidden="true"></div>{ARRIVE}
<div class="t-open">{here()}<h1><span>{e(' '.join(h1[:cut]))}</span> <span>{e(' '.join(h1[cut:]))}</span></h1><div class="t-open-b"><p>{l('lead')}</p>{btn('#homes',l('cta'),'btn-cream')}</div></div>
{says}</div><div class="t-stills">{still}</div></section>
<section class="t-homes" id="homes" aria-labelledby="t-homes-h"><div class="t-head"><h2 id="t-homes-h" data-rise>{l('homes_h')}</h2><p>{l('t_homes_p')}</p></div>
<div class="t-pick" role="tablist" aria-label="{l('t_pick')}">{tabs}</div>
{''.join(house(t) for t in 'ABC')}</section>'''
