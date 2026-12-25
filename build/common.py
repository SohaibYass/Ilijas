"""Shared parts of every page: language, pictures, buttons, head, contact, footer."""
import json,os,re,sys,html,glob,hashlib
H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H);S=H+'/../site';R=H+'/../..'
import content as C,plans
from names import web,HIDE,W
T=C.T;J=json.load(open(H+'/site.json',encoding='utf8'));SK=json.load(open(H+'/sketches.json'));SH=[s for s in json.load(open(R+'/3D/data/v2/shots.json',encoding='utf8')) if s['file'][:-4] not in HIDE and not s['file'].endswith('-tall.jpg')]
e=html.escape
VS={}
def version(p):
    """short mark made from the content of site/assets/p. All sizes of one picture share one, and so does a whole folder of turn pictures, because the scripts build those addresses themselves"""
    d,f=os.path.split(p);k=d+'/' if d.startswith('turn/') else d+'/'+re.sub(r'-\d+(\.\w+)$',r'-*\1',f)
    if k not in VS or d in('css','js'):
        h=hashlib.md5()
        for x in sorted(glob.glob(f'{S}/assets/{k}'+('*' if k[-1]=='/' else ''))): h.update(open(x,'rb').read())
        VS[k]=h.hexdigest()[:8]
    return VS[k]
FILE=r'((?:assets|\.\.(?=/fonts))/([\w./-]+\.(?:webp|svg|css|js|woff2)))(?![\w?])'
def stamp(t):
    """every file is asked for with the mark of its content: it may stay in the browser for a year, and a changed one is fetched at once (see _headers in build.py)"""
    return re.sub(FILE,lambda m:f'{m[1]}?{version(m[2])}' if os.path.exists(f'{S}/assets/{m[2]}') else m[0],t)
def caption(s,n):                                                            # which design and which side, never a number
    if n in C.CAP: return C.CAP[n]
    if s['plot'] is None: return C.ESTATE[n],s['en']
    t={v:k for k,v in W.items()}[n.rsplit('-',2)[0]];return f"{C.TYPE[t][0]}، {C.SHOTS.get(n.rsplit('-',1)[1],C.TYPE[t][0])}",s['en'].split(', ',1)[1].replace(': ',', ').replace('Glass gable','Glass Gable').replace('view from home','view from the house')
ALT={web(s['file'][:-4]):caption(s,web(s['file'][:-4])) for s in SH};ALT.update({'hills-'+n:c for n,c in C.HILLS.items()})
class L:
    """one language: 0 Arabic (site/ar/, right to left), 1 English (site/). Texts are (ar, en) pairs, add new ones with T.update(key=('ar','en')) and write them with l('key'), or l.t(pair)"""
    def __init__(s,i): s.i=i;s.code=('ar','en')[i];s.b=('../','')[i];s.dir=('ar/','')[i];s.rtl=i==0;s.m2,s.m,s.km=(('م²','م','كم'),('m²','m','km'))[i];s.to=('en','ar')[i];s.toname=('English','العربية')[i]   # to, toname: the other language, for the language button
    def __call__(s,k): return e(T[k][s.i])
    def t(s,pair): return e(pair[s.i])
    def page(s,t): return C.PAGE[t]
    def gal(s): return 'gallery.html'
    def hills(s): return 'high-hills.html'                                              # the second gallery
    def num(s,v): return f'{v:.1f}'
    def ltr(s,x): return f'<bdi dir="ltr">{x}</bdi>' if s.rtl else x                 # phone numbers, e-mail, measures, counters: never turned round in an Arabic line
    def other(s,page): return ('../','ar/')[s.i]+('index.html' if page=='404.html' else page)
ARROW='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 5.500 19.500 12 13 18.500"/></svg>'
def btn(href,text,cls='',attr=''): return f'<a class="btn {cls}" href="{href}"{attr}><span class="btn-t" data-t="{text}">{text}</span><span class="btn-i">{ARROW}{ARROW}</span></a>'
def img(l,n,sizes,cls='',eager=False,alt=None,pos=None):
    a=l.t(ALT[n]) if alt is None else e(alt);f=f'{l.b}assets/img/{n}-';c=(f' class="{cls}"' if cls else '')+(f' style="object-position:{pos}"' if pos else '')
    return f'<img{c} src="{f}800.webp" srcset="{f}420.webp 420w, {f}800.webp 800w, {f}1440.webp 1440w, {f}2560.webp 2560w" sizes="{sizes}" width="2560" height="1440" alt="{a}" '+('fetchpriority="high"' if eager else 'loading="lazy"')+' decoding="'+('sync' if eager else 'async')+'">'
def mini(n,w=28):
    """tiny copy of a picture as css url(), shown blurred until the real one has arrived"""
    import cv2,base64;f=next((x for x in(f'{S}/assets/img/{n}-420.webp',f'{S}/assets/img/{n.removesuffix("-tall")}-420.webp') if os.path.exists(x)));a=cv2.imread(f);h=round(w*a.shape[0]/a.shape[1])
    if h>w: w,h=round(w*w/h),w
    return 'url(data:image/webp;base64,'+base64.b64encode(cv2.imencode('.webp',cv2.resize(a,(w,h),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,60])[1]).decode()+')'
def here(l=None): return '<p class="here" aria-hidden="true">'+(l('map_us') if l else 'Ilijaš')+'</p>'            # the name above the headline, only where the bar has no room for it
def tidy(h):
    """a one-letter word never ends a line, and a number keeps its unit. Only the words you read, not addresses or scripts"""
    a,b=h.split('<body',1);w=lambda t:re.sub(r'(?<=\d) (?=(?:m²|km|m|م²|كم|م)(?!\w))','\u00a0',re.sub(r'(?<![\w\u00a0-])([AaIiOoUuSsKk]) (?=\S)','\\1\u00a0',t))
    o=[];
    for x in re.split(r'(<script.*?</script>|<[^>]*>)',b,flags=re.S): o.append(re.sub(r'(data-(?:cap|say|t)=")([^"]*)',lambda m:m[1]+w(m[2]),x) if x.startswith('<') else w(x))
    return a+'<body'+''.join(o)
def have(*names):
    """are these pictures there in every web size? (made by pictures.py)"""
    return all(os.path.exists(f'{S}/assets/img/{n}-{w}.webp') for n in names for w in ((420,800,1440) if n.endswith('-tall') else (420,800,1440,2560)))
def upright(l,n,i,media='(orientation:portrait)'):
    """i = finished <img> of picture n. On upright screens n-tall takes its place, as soon as that picture exists"""
    f=f'{l.b}assets/img/{n}-tall-'
    return f'<picture><source media="{media}" srcset="{f}420.webp 420w, {f}800.webp 800w, {f}1440.webp 1440w" sizes="max(100vw,65vh)" width="1440" height="1800">{i}</picture>'
def sketch(l,n,sizes,alt,cls='',lazy=True):
    w,h,_=SK[n];f=f'{l.b}assets/sketch/{n}-';q=(960,1600,2560) if 'match' in n else (700,1400,2400);fs=(700,1400,2400);return f'<img class="ink {cls}" src="{f}{fs[1]}.webp" srcset="'+', '.join(f'{f}{a}.webp {min(b,w)}w' for a,b in zip(fs,q))+f'" sizes="{sizes}" width="{w}" height="{h}" alt="{e(alt)}" '+('loading="lazy" ' if lazy else '')+'decoding="async">'
def shot(l,n,sizes,cls='',pos=None):
    c=l.t(ALT[n]);return f'<figure class="shot {cls}"><a href="{l.b}assets/img/{n}-2560.webp" data-zoom data-cap="{c}" aria-label="{l("zoom")}: {c}">{img(l,n,sizes,pos=pos)}</a><figcaption>{c}</figcaption></figure>'
MARK='<svg class="mark" viewBox="0 0 44 26" aria-hidden="true"><path d="M2 24 22 3l20 21M8 18h28M22 3v15M22 18 13.500 12M22 18l8.500-6"/></svg>'
T.update(call=('اتصلوا بنا','Call'),contact_p=('راسلونا أو اتصلوا بنا، وأخبرونا أيّ منزل أعجبكم.','Write or call and tell us which house you like.'),contact_p2=('راسلونا أو اتصلوا بنا، ويسرّنا أن نجيب عن كل أسئلتكم.','Write or call. We will gladly answer your questions.'),
one_number=('الرقم نفسه للاتصال وواتساب','The same number for calls and WhatsApp'),foot_nav=('أسفل الصفحة','Footer'),wa_text=('مرحبًا، أودّ الاستفسار عن {0} في مجمّع إلياش.','Hello, I am interested in the {0} house at Ilijaš.'),wa_any=('مرحبًا، أودّ الاستفسار عن المنازل في مجمّع إلياش.','Hello, I am interested in the houses at Ilijaš.'),
ask=('أيّ منزل أعجبكم؟','Which house do you like?'),ready=('رسالتكم:','Your message:'))
# the last scene of the home page: the same view by day and in the evening. The first pair whose two pictures exist is shown.
# pos: part that stays in view on wide screens; phone: the same picture cut for a phone; tall: the upright pictures <name>-tall, used when both exist
SCENES=(dict(day='estate-day-twin',evening='estate-evening',pos='50% 78%',phone='50% 78%',tall='50% 50%'),   # check the three positions with the final picture
        dict(day='lane-day',evening='lane-evening',pos='100% 30%',phone='88% 40%',tall='50% 50%'))
SCENE=next((s for s in SCENES if have(s['day'],s['evening'])),SCENES[-1]);TALL=have(SCENE['day']+'-tall',SCENE['evening']+'-tall')
DOWN='<svg class="nav-v" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4.200 6 8.200 10 4.200"/></svg>'
WA='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.300 20.700 4.550 16.200A8.900 8.900 0 1 1 7.900 19.500Z" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linejoin="round"/><path d="M8.900 7.300c-.300-.600-.900-.600-1.300-.200-.800.800-1 1.900-.500 3.200.9 2.500 3.200 4.900 5.900 5.900 1.400.5 2.600.200 3.300-.700.400-.500.300-1.100-.200-1.400l-1.500-.800c-.400-.200-.900-.100-1.200.3l-.4.500c-1.300-.5-2.500-1.700-3.100-3l.5-.5c.3-.3.4-.800.200-1.200Z" fill="currentColor"/></svg>'
TEL='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.200 3.700 9.900 7.500c.25.600.1 1.200-.35 1.650L8.200 10.400c1.050 2.250 3.100 4.300 5.400 5.400l1.300-1.350c.4-.45 1.050-.6 1.600-.35l3.800 1.700c.55.250.9.850.8 1.450l-.45 2.350c-.1.600-.65 1.100-1.300 1.100C10.700 20.700 3.300 13.300 3.300 4.650c0-.65.5-1.200 1.100-1.300l2.350-.45c.6-.1 1.200.2 1.450.8Z" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linejoin="round"/></svg>'
MAIL='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5.500h18v13H3ZM3.400 6l8.600 7 8.600-7" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linejoin="round"/></svg>'
def front(l,t,sizes):
    k=t.lower()+'-front';f=f'{l.b}assets/sketch/{k}-';return f'<img src="{f}700.webp" srcset="{f}700.webp 700w, {f}1400.webp 1400w" sizes="{sizes}" width="{SK[k][0]}" height="{SK[k][1]}" alt="" loading="lazy" decoding="async">'
def reach(l,k=None,n=None):
    """the three ways to get in touch, with the house name filled in on a house page"""
    q=__import__('urllib.parse',fromlist=['quote']).quote;t=q(ready(l,k,n).replace('\u00a0',' '))
    return f'https://wa.me/{J["whatsapp"].replace(" ","").lstrip("+")}?text={t}','tel:'+J['phone'].replace(' ',''),f'mailto:{J["email"]}?subject='+q(l('map_us')+(' - '+(T['n_house'][l.i].format(n)+' - ' if n else '')+C.TYPE[k][l.i] if k else ''))+'&body='+t
def ready(l,k=None,n=None):
    if n:return T['n_wa'][l.i].format(n,C.TYPE[k][l.i])                          # homes.py
    return T['wa_text'][l.i].format((C.IN_TEXT,{t:v[1] for t,v in C.TYPE.items()})[l.i][k]) if k else T['wa_any'][l.i]
CHOOSE='''<script>(function(d,l){var s,r=document.referrer;try{s=localStorage.getItem('ilijas-lang')}catch(e){}var n=performance.getEntriesByType&&performance.getEntriesByType('navigation')[0];if(l.protocol==='file:'||n&&n.type==='back_forward'||r&&r.indexOf(l.origin+'/')===0||!(s?s==='ar':/^ar\\b/i.test(navigator.language||'')))return;d.style.visibility='hidden';setTimeout(function(){d.style.visibility=''},3000);l.replace('ar/'+l.search+l.hash)})(document.documentElement,location)</script>'''
# CHOOSE stands on the English home page only, before anything is painted: whoever arrives from outside with an Arabic browser, or has chosen Arabic before, goes to /ar/. Coming from a page of this site (the language button) nobody is sent away, so there is no loop even when the browser keeps nothing. 1_core.js remembers the choice
def card(x):
    """the picture beside a shared link: JPG, 1200x630, because WhatsApp does not show every WebP"""
    import cv2;a=f'assets/share/{x}.jpg';q=f'{S}/assets/img/{x}-1440.webp'
    if not os.path.exists(S+'/'+a) or os.path.getmtime(S+'/'+a)<os.path.getmtime(q):
        os.makedirs(S+'/assets/share',exist_ok=True);p=cv2.imread(q);h=round(p.shape[1]*630/1200);y=(p.shape[0]-h)//2;p=cv2.resize(p[y:y+h],(1200,630),interpolation=cv2.INTER_AREA)
        for k in(84,78,70,62,54):
            cv2.imwrite(S+'/'+a,p,[cv2.IMWRITE_JPEG_QUALITY,k,cv2.IMWRITE_JPEG_PROGRESSIVE,1])
            if os.path.getsize(S+'/'+a)<290000:break
    return a
def head(l,title,desc,page,cur='',body='',og='estate-aerial-west'):
    """page = file name, the same in both languages"""
    l.cur=page;b=l.b;dom=J['domain'].rstrip('/');lost=page=='404.html';u=lambda d:dom+'/'+d+('' if page=='index.html' else page.removesuffix('.html'))   # the host serves the pages without .html too
    al='' if lost or not dom else f'<link rel="canonical" href="{u(l.dir)}"><link rel="alternate" hreflang="ar" href="{u("ar/")}"><link rel="alternate" hreflang="en" href="{u("")}"><link rel="alternate" hreflang="x-default" href="{u("")}">'
    h='' if page=='index.html' else 'index.html';l.ct=('index.html' if lost else '')+'#contact';loc=('ar_AR','en_GB')
    on=lambda k,v='true':f' aria-current="{v}"' if k==cur else ''
    menu=''.join(f'<a href="{l.page(t)}"{" aria-current=page" if l.page(t)==page else ""}><span class="nav-p">{front(l,t,"(min-width:700px) 220px, 130px")}</span><span class="nav-t">{l.t(C.TYPE[t])}{ARROW}</span></a>' for t in 'ABC')
    nav=f'''<div class="nav-h"><a class="nav-b" href="{h}#homes" data-n="homes"{on('homes')}>{l('nav_homes')}{DOWN}</a><div class="nav-m" id="nav-m">{menu}</div></div><a class="nav-b" href="{l.gal()}" data-n="gallery"{on('gallery','page' if page!=l.hills() else 'true')}>{l('nav_gallery')}</a><a class="nav-b nav-c" href="{l.ct}" data-n="contact">{l('nav_contact')}</a>'''
    return f'''<!DOCTYPE html>
<html lang="{l.code}"{" dir=\"rtl\"" if l.rtl else ""}>
<head>
<meta charset="utf-8">{CHOOSE if page=="index.html" and not l.rtl else ""}<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{e(title)}</title><meta name="description" content="{e(desc)}">{'' if J['public'] else '<meta name="robots" content="noindex, nofollow">'}
<meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(desc)}"><meta property="og:type" content="website"><meta property="og:locale" content="{loc[l.i]}"><meta property="og:locale:alternate" content="{loc[1-l.i]}">{chr(60)+f'meta property="og:url" content="{u(l.dir)}">' if dom and not lost else ""}<meta property="og:image" content="{(dom+'/') if dom else b}{card(og)}"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="theme-color" content="#113229"><meta name="format-detection" content="telephone=no">{al}<link rel="icon" href="{b}assets/icon.svg" type="image/svg+xml">
{''.join(f'<link rel="preload" href="{b}assets/fonts/{x}.woff2" as="font" type="font/woff2" crossorigin>' for x in (('cairo-arabic','cairo-latin') if l.rtl else ('newsreader-latin-opsz-normal',)))}
<link rel="stylesheet" href="{b}assets/css/site.css">
<script>document.documentElement.classList.add('js');</script>
<script type="speculationrules">{{"prefetch":[{{"where":{{"href_matches":"/*.html"}},"eagerness":"moderate"}}]}}</script>
</head>
<body class="{body}">
<a class="skip" href="#main">{l('skip')}</a>
<header class="top"><a class="brand" href="index.html" aria-label="{l('map_us')}{"،" if l.rtl else ","} {l('home_link')}">{MARK}<span class="lat" translate="no">Ilijaš</span></a><nav class="nav" aria-label="{l('menu')}">{nav}</nav><a class="nav-b lang" href="{l.other(page)}" lang="{l.to}" hreflang="{l.to}" dir="{('ltr','rtl')[l.i]}">{l.toname}</a></header>
<main id="main">'''
def talk(l,k=None,n=None):
    """heading, sentence and the ways to reach us. Without a house (home, gallery) the visitor can name one, and the ready message follows"""
    wa,tel,mail=reach(l,k,n);same=J['phone']==J['whatsapp'];h=T['n_like'][l.i].format(n) if n else T['contact_home'][l.i].format((C.IN_TEXT[k],C.TYPE[k][1])[l.i]) if k else T['contact_h'][l.i]
    num=f'<p class="ct-n"><span>{l.ltr(e(J["phone"]))}</span><small>{l("one_number")}</small></p>' if same else ''.join(f'<p class="ct-n"><span>{l.ltr(e(v))}</span><small>{l(q)}</small></p>' for q,v in(('whatsapp',J['whatsapp']),('phone',J['phone'])))
    pick='' if k else f'<div class="ct-h" role="group" aria-label="{l("ask")}">'+''.join(f'<button type="button" aria-pressed="false" data-say="{e(ready(l,t))}" data-wa="{e(reach(l,t)[0])}" data-mail="{e(reach(l,t)[2])}">{l.t(C.TYPE[t])}</button>' for t in 'ABC')+'</div>'
    said='' if k else f'<p class="ct-q" aria-live="polite">{l("ready")} <q>{e(ready(l))}</q></p>'
    return f'''<div class="ct-in"><h2 id="contact-h" data-rise>{e(h)}</h2><p class="big">{l('contact_p2' if k else 'contact_p')}</p>{pick}<div class="ct-r"><a class="ct-b" href="{e(wa)}" target="_blank" rel="noopener">{WA}<span>{l('whatsapp')}</span></a><a class="ct-b ct-t" href="{tel}">{TEL}<span>{l('call')}</span></a></div>{said}<div class="ct-l">{num}<a class="ct-m" href="{e(mail)}">{MAIL}<span>{l.ltr(e(J['email']))}</span></a></div></div>'''
def contact(l,k=None,n=None):
    i=img(l,'estate-evening','(min-width:900px) 100vw, 115vw','back',alt='')
    if have('estate-evening-tall'): i=upright(l,'estate-evening',i,'(max-width:599px),(max-width:899px) and (orientation:portrait)').replace('<picture>','<picture class="ct-up">')   # phone: the houses fill the view
    return f'''<section class="contact" id="contact" aria-labelledby="contact-h">{i}{talk(l,k,n)}</section>'''
def scene(l):
    """home page only: one view, the light goes down once, and the ways to reach us are there from the first moment"""
    def view(w):
        i=img(l,SCENE[w],'(orientation:portrait) max(100vw,90vh), max(100vw,170vh)',alt=ALT[SCENE[w]][l.i]);return upright(l,SCENE[w],i,'(max-width:899px) and (orientation:portrait)') if TALL else i
    return f'''<section class="contact ct-scene" id="contact" aria-labelledby="contact-h"><div class="ct-p" style="--o:{SCENE['pos']};--ot:{SCENE['tall' if TALL else 'phone']}">{view('day')}<div class="ct-e">{view('evening')}</div></div>{talk(l,'')}<div class="ct-w"><div class="sw sw-dark" role="group" aria-label="{l('dusk_label')}"><button type="button" data-w="day" aria-pressed="false">{l('day')}</button><button type="button" data-w="evening" aria-pressed="true">{l('evening')}</button></div></div></section>'''
def foot(l,k=None,n=None):
    """the three houses at one scale on the ground line, their names and everything else written in the earth below. k, n: design and number, for the ready message"""
    wa,tel,mail=reach(l,k,n);row=''.join(f'<a href="{l.page(t)}">{front(l,t,f"(min-width:900px) {("34vw" if l.cur=="404.html" else "18vw")}, 34vw")}<span>{l.t(C.TYPE[t])}</span></a>' for t in 'ABC')
    return f'''</main>
<footer class="foot"><div class="foot-top"><div class="foot-a"><p class="foot-b">{MARK}<span class="lat" translate="no">Ilijaš</span></p><p>{l('place')}</p></div><nav class="foot-row" aria-label="{l('nav_homes')}" style="grid-template-columns:{' '.join(f"{SK[k+'-front'][2]}fr" for k in 'abc')}">{row}</nav></div>
<div class="foot-in"><nav class="foot-l" aria-label="{l('foot_nav')}"><a href="{l.gal()}">{l('nav_gallery')}</a><a href="{l.hills()}">{l('g_hills')}</a><a href="{wa}" target="_blank" rel="noopener">{l('whatsapp')}</a><a href="{tel}">{l('call')}</a><a href="{mail}">{l('email')}</a><a href="{l.other(l.cur)}" lang="{l.to}" hreflang="{l.to}" dir="{('ltr','rtl')[l.i]}">{l.toname}</a></nav><p class="foot-c">{l.ltr('© 2026 '+e(J['company']))}</p><p class="foot-n">{l('note')}</p></div></footer>
<dialog class="box" aria-label="{l('viewer')}"><div class="box-top"><p class="box-n" aria-live="polite"></p><p class="box-cap"></p><button class="box-x" type="button">{l('close')}</button></div><div class="box-m"><img alt=""><button class="box-p" type="button" aria-label="{l('prev')}">{ARROW}</button><button class="box-f" type="button" aria-label="{l('next')}">{ARROW}</button></div><div class="box-t"></div></dialog>
<script src="{l.b}assets/js/gsap.min.js" defer></script><script src="{l.b}assets/js/ScrollTrigger.min.js" defer></script><script src="{l.b}assets/js/lenis.min.js" defer></script><script src="{l.b}assets/js/site.js" defer></script>
</body></html>'''
