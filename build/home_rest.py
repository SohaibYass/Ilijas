"""Home page, below the houses: materials on a real house, map, way into the gallery, questions. The evening with the contact is scene() in common.py"""
from common import *
T.update(
r_mat_h=('ممَّ تُبنى المنازل','What the houses are made of'),r_mat_p=('الحجر في القاعدة، والخشب أو الطلاء الفاتح على الجدران، وألواح التسقيف أو القرميد الفخاري على السقف.','Stone at the base, timber or pale render on the walls, shingle or clay tiles on the roof.'),r_mat_l=('اختاروا مادة','Choose a material'),
r_gal_h=('تجوّلوا في المجمّع','Walk around the estate'),
map_alt=('البوسنة والهرسك من الجو: الجبال والغابات والأنهار بألوانها الحقيقية، والمدن الرئيسية، وثلاثة منازل ترمز إلى موقع المجمّع شمال غرب سراييفو','Bosnia and Herzegovina from the air: mountains, forests and rivers in their real colours, the main cities and three small houses marking the estate north-west of Sarajevo'),
r_far=('المسافة من إلياش','Distance from Ilijaš'),r_sea=('نيوم البوسنية، على الساحل','Neum, coast'),r_air=('مطار سراييفو','Sarajevo Airport'),r_airs=('المطار','Airport'),
r_src=('مصادر الخريطة','Map sources'),
r_src_t=('الارتفاعات مُبالَغ فيها للتوضيح، والمنازل والمدن مرسومة أكبر من حجمها الفعلي. {0}. التضاريس: Mapzen وEU-DEM (Copernicus). صور الأقمار الصناعية: {1} من EOX IT Services GmbH (تتضمّن بيانات معدّلة من Copernicus Sentinel لعام 2016)، {2}.','Heights are exaggerated, and houses and cities are drawn larger than life. {0}. Terrain: Mapzen, EU-DEM (Copernicus). Imagery: {1} by EOX IT Services GmbH (contains modified Copernicus Sentinel data 2016), {2}.'),
r_osm=('© مساهمو OpenStreetMap','© OpenStreetMap contributors'),
r_faq_h=('أسئلة وأجوبة','Questions and answers'))
# name, title, text, point in the porch picture (x, y in percent) and the side its label stands on, or None when the picture does not show it
MPIC='detail-porch'
MATS=(('clay',('القرميد','Clay tiles'),('سقف المنزل الريفي، بتدرّجات من البرتقالي إلى الأحمر الداكن.','The roof of the Country house, from orange to deep red.'),(7.5,14.5,'r')),
('larch',('الخشب','Timber'),('الكسوة والأعمدة والأبواب والمصاريع بلون دافئ، مع إبقاء عروق الخشب ظاهرة.','Cladding, posts, doors and shutters in a warm tone, with the grain left visible.'),(47.6,65,'r')),
('stone',('الحجر','Fieldstone'),('قاعدة المنزل ودعامات رواق المدخل، من حجر طبيعي مستدير الحواف.','The base of the house and the porch piers, in rounded natural stone.'),(36.1,58,'l')),
('roof',('ألواح التسقيف','Shingle'),('ألواح رمادية على سقفَي منزل الخشب والحجر ومنزل الواجهة الزجاجية. وتقي حواف السقف العريضة الخشبَ من المطر.','Grey shingles on the Timber & Stone and Glass Gable houses. Wide eaves keep the rain off the timber.'),None))
def mats(l):
    pt=''.join(f'<button class="r-pt {p[2]}" type="button" data-m="{n}" aria-pressed="{str(i==0).lower()}" style="left:{p[0]}%;top:{p[1]}%"><i aria-hidden="true"></i><span>{l.t(h)}</span></button>' for i,(n,h,_,p) in enumerate(MATS) if p)
    pic=lambda n,z:f'<img src="{l.b}assets/img/mat-{n}.webp" width="900" height="1200" alt="" loading="lazy" decoding="async">'
    sm=''.join(f'<div class="r-sm{" on" if i==0 else ""}" data-m="{n}"><span class="r-sm-i">{pic(n,0)}</span><div class="r-sm-t"><h3>{l.t(h)}</h3><p>{l.t(t)}</p></div></div>' for i,(n,h,t,_) in enumerate(MATS))
    tx=''.join(f'<button type="button" data-m="{n}" aria-pressed="{str(i==0).lower()}" aria-label="{l.t(h)}">{pic(n,1)}</button>' for i,(n,h,_,_) in enumerate(MATS))
    return f'''<section class="r-mats"><div class="r-mats-h"><h2 data-rise>{l('r_mat_h')}</h2><p>{l('r_mat_p')}</p></div>
<div class="r-photo"><div class="r-stage" style="background:{mini(MPIC)} center/cover">{img(l,MPIC,'(min-width:900px) max(68vw,146vh), 135vw')}{pt}</div></div><div class="r-samples" aria-live="polite">{sm}</div><div class="r-tex" role="group" aria-label="{l('r_mat_l')}">{tx}</div></section>'''
def strip(l):
    # picture, share of the row on a PC, part that stays in view
    P=(('timber-stone-5-terrace-view',1.45,'72% 50%'),('country-3-terrace',1,'78% 60%'),('lane-entrance',1.2,'74% 50%'))
    ph=''.join(f'<a href="{l.b}assets/img/{n}-2560.webp" data-zoom data-cap="{l.t(ALT[n])}" aria-label="{l("zoom")}: {l.t(ALT[n])}" style="--w:{w}">{img(l,n,"(min-width:900px) max(42vw,107vh), 125vw",alt="",pos=o)}<span aria-hidden="true">{l.t(ALT[n])}</span></a>' for n,w,o in P)
    return f'''<section class="r-gal"><div class="r-gal-h"><h2 data-rise>{l('r_gal_h')}</h2><p>{l('view_p')}</p><div class="r-gal-b">{btn(l.gal(),l('open_gallery'),'btn-cream')}{btn(l.hills(),l('g_hills'),'btn-line btn-dark')}</div></div><div class="r-strip" data-set>{ph}</div></section>'''
def atlas(l):
    M=json.load(open(H+'/map/points.json'));p=M['p'];km=dict(M['km'],airport=18);sx,sy=[v/100 for v in M['size']];d=lambda k:f'{km[k]:.0f}\u00a0{l.km}';city=lambda ar,en:(ar,en)[l.i]
    # key, name, name on the flag, side the flag flies to, in the list? nearest first; the others are flags on the map
    R=(('airport',l('r_air'),l('r_airs'),'r',1),*((k,city(*c),city(*c),w,n) for k,c,w,n in(('sarajevo',('سراييفو','Sarajevo'),'r',1),('zenica',('زينيتسا','Zenica'),'l',1),('tuzla',('توزلا','Tuzla'),'r',1),('mostar',('موستار','Mostar'),'l',1))),('neum',l('r_sea'),city('نيوم البوسنية','Neum'),'l',1),*((k,city(*c),city(*c),'r',0) for k,c in(('banjaluka',('بانيا لوكا','Banja Luka')),('trebinje',('تريبينيه','Trebinje')),('bihac',('بيهاتش','Bihać')))))
    s=p['site'];at=dict(p,sarajevo=[69,44.4],airport=[65.6,46.6])                # the airport from its coordinates, 43.825 N 18.332 E
    def line(k):                                                             # from the edge of the estate to the city
        cx,cy=61.9,39.4;x,y=at[k];dx,dy=x-cx,y-cy;t=min(.9,((dx/7.6)**2+(dy/5.6)**2)**-.5);u,v=(65.2,42.4) if k=='sarajevo' else (63.2,42.8) if k=='airport' else (cx+dx*t,cy+dy*t);a=[u*sx,v*sy,x*sx,y*sy]
        c='<line x1="{:.0f}" y1="{:.0f}" x2="{:.0f}" y2="{:.0f}" pathLength="1"/>'.format(*a);return f'<g data-l="{k}"'+(' class="on"' if k=='sarajevo' else '')+f'>{c}{c}<circle cx="{a[2]:.0f}" cy="{a[3]:.0f}" r="15"/></g>'
    far=''.join(f'<li><button type="button" data-to="{k}" aria-pressed="{str(k=="sarajevo").lower()}"><span>{t}</span><b>{d(k)}</b></button></li>' for k,t,_,_,n in R if n)
    def pin(k,q,w,n):
        c=f'class="r-pin {w}{" on" if k=="sarajevo" else ""}{" far" if k=="airport" else ""}" data-p="{k}" style="left:{at[k][0]}%;top:{at[k][1]}%"';b=f'<b>{q}<i>&nbsp;{d(k)}</i></b>'
        return f'<span {c} aria-hidden="true">{b}</span>' if n else f'<button type="button" {c} aria-pressed="false" aria-label="{q}{"،" if l.rtl else ","} {d(k)}">{b}</button>'
    pins=''.join(pin(k,q,w,n) for k,_,q,w,n in R)
    a=lambda u,t:f'<a href="{u}" target="_blank" rel="noopener">{t}</a>';osm='https://www.openstreetmap.org/copyright';cc=a('https://creativecommons.org/licenses/by/4.0/','CC BY 4.0')
    return f'''<section class="r-atlas"><div class="r-atlas-t"><h2 data-rise>{l('map_h')}</h2><p>{l('map_p')}</p></div>
<div class="r-map"><img src="{l.b}assets/map/country-1200.webp" srcset="{l.b}assets/map/country-1200.webp 1200w, {l.b}assets/map/country-2400.webp 2400w" sizes="(min-width:900px) 66vw, 104vw" width="{M['size'][0]}" height="{M['size'][1]}" alt="{l('map_alt')}" loading="lazy" decoding="async"><svg viewBox="0 0 {M['size'][0]} {M['size'][1]}" aria-hidden="true">{''.join(line(r[0]) for r in R)}</svg><div>{pins}<span class="r-pin us" aria-hidden="true" style="left:{s[0]}%;top:{s[1]}%"><b>{l('map_us')}</b></span></div></div>
<ul class="r-far" aria-label="{l('r_far')}">{far}</ul>
<div class="r-credit"><p{' dir="ltr"' if l.rtl else ''}>{a(osm,'© OpenStreetMap')}, {a('https://s2maps.eu','Sentinel-2')} EOX, {cc}</p><details><summary>{l('r_src')}</summary><p>{l('r_src_t').format(a(osm,l('r_osm')),a('https://s2maps.eu','Sentinel-2 cloudless 2016'),cc)}</p></details></div></section>'''
def faq(l):
    q=''.join(f'<details><summary>{l.t(q)}<i aria-hidden="true"></i></summary><p>{l.t(a)}</p></details>' for q,a in C.FAQ)
    return f'<section class="r-faq"><h2 data-rise>{l("r_faq_h")}</h2><div>{q}</div></section>'
def home_rest(l): return '\n'.join(f(l) for f in(mats,atlas,strip,faq))+'\n'
