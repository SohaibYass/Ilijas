"""The thirteen houses by their official numbers: design, plot, pictures, and the words that name them. Used by the picture of the estate (finder.py) and by the house pages (house_page.py)."""
from common import *
from names import T as _T,SHOWN,web
shown=lambda n:SHOWN.get(n,n);SRC={shown(n):n for n in _T}                       # the thirteenth house is called 15 in every source file
OF={shown(n):t for n,t in _T.items()};NOS=sorted(OF);P={shown(p['plot']):p for p in json.load(open(H+'/plots.json'))};assert NOS==list(range(1,14))==sorted(P) and NOS==sorted(P) and all(OF[n]==P[n]['type'] for n in NOS)
m2=lambda n:P[n]['plot_m2'];page_of=lambda n:f'house-{n}.html';of=lambda t:[n for n in NOS if OF[n]==t]
T.update(
n_house=('المنزل {0}','House {0}'),n_see=('شاهدوا المنزل {0}','See house {0}'),n_back=('جميع المنازل','All houses'),
n_fact=('منزل بمساحة 55 م² على قطعة أرض مساحتها {0} م²','55 m² home on a {0} m² plot'),
n_wa=('مرحبًا، أودّ الاستفسار عن المنزل رقم {0} ({1}) في مجمّع إلياش.','Hello, I am interested in house {0} ({1}) at Ilijaš.'),
n_like=('هل أعجبكم المنزل {0}؟','Interested in house {0}?'))
SIGHT=('front','arrival','evening','corner','porch','terrace','deck','garden','view','outside','above')          # order on the house page, the front first
NEW={'evening':('المساء','In the evening'),'arrival':('الوصول إلى المنزل','Arriving home'),'outside':('الجلسة في الحديقة','Sitting in the garden')}
def pics(n):
    """every picture of this house that is in site/assets/img: those of pictures.py and the later ones of finder_web.py. What is not there leaves no gap"""
    b=web(f'plot-{SRC[n]:02d}-front').removesuffix('front');k=[os.path.basename(f)[len(b):-10] for f in glob.glob(f'{S}/assets/img/{b}*-2560.webp')];k=[x for x in k if x!='tall' and not x.endswith('-tall')]
    return [b+x for x in sorted(k,key=lambda x:(SIGHT.index(x) if x in SIGHT else 99,x))]
def cap(l,x):
    k=x.rsplit('-',1)[1];return l.t(NEW[k]) if k in NEW else l.t(ALT[x])
def nm(l,n): return l('n_house').format(n)
def design(l,n): return l.t(C.TYPE[OF[n]])
def named(l,n): return f'{nm(l,n)}{"،" if l.rtl else ","} {design(l,n)}'
def numbers(l,L,cls='n-nos'):
    """a row of house numbers that lead to their pages"""
    return f'<ul class="{cls}">'+''.join(f'<li><a class="no" href="{page_of(n)}" data-n="{n}" aria-label="{named(l,n)}">{n}</a></li>' for n in L)+'</ul>'
