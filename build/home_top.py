"""Home page, top: the flight down to a front door. Below it the estate with its thirteen numbers, from finder.py"""
from common import *
from finder import finder
# texts over the flight: from, to on wide screens, from, to on upright ones (places on the camera path, 0 to 180), headline, line
SAY=[(51,117,52,105,C.FLIGHT[0][2],C.FLIGHT[0][3]),(118,144,108,149,C.FLIGHT[1][2],C.FLIGHT[1][3]),(145,999,151,999,C.FLIGHT[3][2],C.FLIGHT[2][3])]
FRAMES=json.load(open(H+'/flight.json'))                                       # written by flight_web.py
WAY=' '.join(f'data-{q}="{json.dumps(FRAMES[q],separators=(",",":"))}"' for q in('pw','ph'))
# the quiet arrival is over after 2.6 s whatever happens: also when the browser draws no frames
ARRIVE="<script>(function(s){s.classList.add('t-in');setTimeout(function(){s.classList.remove('t-in')},2600)})(document.currentScript.closest('.flight'))</script>"
def home_top(l):
    b=l.b;h1=C.H1[l.i];cut=2
    says=''.join(f'<div class="t-say" data-w="{a},{z}" data-h="{c},{d}"><p class="t-say-h">{l.t(h)}</p><p>{l.t(t)}</p></div>' for a,z,c,d,h,t in SAY)
    still=''.join(f'<figure>{img(l,n,"(min-width:800px) 25vw, 50vw",alt="")}<figcaption>{l.t(h)}</figcaption></figure>' for n,h in C.JOURNEY)
    return f'''<section class="flight" data-flight="{b}assets/flight2/" data-v="{FRAMES["v"]}" data-w="{json.dumps(FRAMES["w"],separators=(",",":"))}" data-h="{json.dumps(FRAMES["h"],separators=(",",":"))}" {WAY} aria-label="{l.t(ALT['estate-aerial-east'])}"><div class="stage"><div class="t-cam" style="--mw:url(data:image/webp;base64,{FRAMES["mini_w"]});--mh:url(data:image/webp;base64,{FRAMES["mini_h"]})">
<picture><source media="(orientation:portrait)" srcset="{b}assets/flight2/h/poster.webp?{FRAMES["v"]} 1080w, {b}assets/flight2/h/000x.webp?{FRAMES["v"]} 1296w" sizes="max(100vw,57vh)"><img class="t-poster" src="{b}assets/flight2/w/poster.webp?{FRAMES["v"]}" srcset="{b}assets/flight2/w/poster.webp?{FRAMES["v"]} 1920w, {b}assets/flight2/w/000x.webp?{FRAMES["v"]} 2560w" sizes="max(100vw,178vh)" alt="{l.t(ALT['estate-aerial-east'])}" fetchpriority="high" decoding="sync" width="1920" height="1080"></picture><canvas class="t-fly" aria-hidden="true"></canvas><img class="t-sharp" alt="" aria-hidden="true"></div><div class="t-veil" aria-hidden="true"></div>{ARRIVE}
<div class="t-open">{here(l)}<h1><span>{e(' '.join(h1[:cut]))}</span> <span>{e(' '.join(h1[cut:]))}</span></h1><div class="t-open-b"><p>{l('lead')}</p>{btn('#homes',l('cta'),'btn-cream')}</div></div>
{says}</div><div class="t-stills">{still}</div></section>
{finder(l)}'''
