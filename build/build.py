"""Makes the whole website (Bosnian + English) in ../site.  Run: python build.py
Pages come from home_top.py, home_rest.py, house.py, gallery.py on top of common.py; css/*.css and js/*.js are joined in name order.
A part with an error keeps its last good page."""
import traceback
from common import *
n=0;bad=[]
for k,v in C.DESC.items(): assert all(120<=len(x)<=155 for x in v),(k,[len(x) for x in v])
def part(name):
    try: return __import__(name)
    except Exception: traceback.print_exc();print('PART WITH ERROR:',name);return None
def w(f,t):
    global n;open(S+'/'+f,'w',encoding='utf8',newline='\n').write(t);n+=1
def page(f,make):
    try: w(f,tidy(make()))
    except Exception: traceback.print_exc();bad.append(f)
def join(k):
    o=[]
    for f in sorted(glob.glob(f'{H}/{k}/*.{k}')):
        x=open(f,encoding='utf8').read();o.append(x if k=='css' or '_core' in f else '{\n'+x+'\n}')
    return '\n'.join(o)
os.makedirs(S+'/en',exist_ok=True);w('assets/css/site.css',join('css'));w('assets/js/site.js',join('js'))
top,rest,hs,gl=(part(x) for x in('home_top','home_rest','house','gallery'))
for l in(L(0),L(1)):
    d=('','en/')[l.i]
    page(d+'index.html',lambda:head(l,T['title'][l.i],T['desc'][l.i],('index.html','index.html'),'','home')+top.home_top(l)+rest.home_rest(l)+scene(l)+foot(l))
    page(d+l.gal(),lambda:gl.gallery(l))
    for t in 'ABC': page(d+l.page(t),lambda:hs.house(l,t))
l=L(0);w('404.html',tidy(head(l,T['missing_h'][0],T['missing_p'][0],('404.html','index.html'),'','lost').replace('<meta charset="utf-8">','<meta charset="utf-8"><base href="/">').replace('href="#main"','href="404.html#main"')+f'<section class="lost-in">{here()}<h1>{l("missing_h")}</h1><p>{l("missing_p")}</p>{btn("index.html#homes",l("cta"),"btn-line")}<p lang="en">{T["missing_h"][1]}<br>{T["missing_p"][1]} <a href="en/index.html">English</a></p></section>'+foot(l)))
w('assets/icon.svg','<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 44 44"><rect width="44" height="44" rx="10" fill="#113229"/><path d="M6 32 22 13l16 19M11 26.500h22M22 13v13.500M22 26.500l-7-5.500M22 26.500l7-5.500" fill="none" stroke="#cf7f48" stroke-width="2.500"/></svg>')
used={m for f in glob.glob(S+'/**/*.html',recursive=True) for m in __import__('re').findall(r'assets/img/([\w-]+)-2560',open(f,encoding='utf8').read())};print('closing scene:',SCENE['day'],'+',SCENE['evening'],'| upright pictures:',[SCENE['day']]*TALL+[v[0] for v in __import__('pictures').HERO.values() if have(v[0]+'-tall')] or 'none yet');print(n-1,'pages;',len(used),'of',len(ALT),'pictures used; left out:',sorted(set(ALT)-used))
if bad: print('NOT REBUILT:',bad)
