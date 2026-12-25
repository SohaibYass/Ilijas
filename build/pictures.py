"""Which pictures the website shows, in which order (edit only here), and their web sizes.
After a new render with the same file names: run  python pictures.py  (only changed files are made again), then  python build.py.  Only the pictures of the second gallery:  python pictures.py hills
Pictures that are in no list stay in "Website Images" and are simply not shown."""
import os
# opening picture of each house page and the part of it that must stay visible (object-position)
HERO={'A':('timber-stone-2-porch','57% 42%'),'B':('country-2-porch','74% 46%'),'C':('glass-gable-1-deck','43% 28%')}
# part that stays in view of the upright pictures <name>-tall (phones), used as soon as they exist
HERO_TALL={'A':'50% 50%','B':'50% 50%','C':'50% 50%'}
# "On the estate" on a house page: the first one large, then four medium ones
WALL={'A':'timber-stone-3-front detail-front-door timber-stone-1-garden timber-stone-1-terrace timber-stone-5-terrace-view'.split(),
'B':'country-1-front detail-porch country-1-garden country-3-terrace country-1-view'.split(),
'C':'glass-gable-1-terrace glass-gable-2-terrace glass-gable-1-front glass-gable-3-garden glass-gable-3-view'.split()}
# gallery: the first picture opens the group. House groups run front, corner, porch, garden side, terrace, view. The page is laid out for 12, 6 or 3 pictures
GALLERY=[('air','estate-aerial-west estate-low-flight estate-valley-side estate-aerial-south estate-aerial-north estate-aerial-east'.split()),
('lanes','entrance-day lane-day lane-entrance east-lane-south junction detail-lamp'.split()),
('A','timber-stone-5-front timber-stone-2-porch timber-stone-4-front timber-stone-3-front timber-stone-1-corner timber-stone-5-corner detail-front-door timber-stone-1-garden timber-stone-3-garden timber-stone-1-terrace timber-stone-5-terrace timber-stone-5-terrace-view'.split()),
('B','country-1-front country-2-porch country-4-front country-2-front country-3-front country-2-corner detail-porch country-1-garden country-1-terrace country-3-terrace country-4-terrace country-1-view'.split()),
('C','glass-gable-1-deck glass-gable-3-garden glass-gable-1-garden glass-gable-2-porch glass-gable-1-front glass-gable-3-front glass-gable-2-front glass-gable-1-corner glass-gable-2-corner glass-gable-2-terrace glass-gable-1-terrace glass-gable-3-view'.split()),
('evening','lane-evening estate-evening entrance-evening'.split())]
# second gallery, "High Hills": another design of the same estate. Its first group shows what is special about it, the hillside. The same names as above; on the site its pictures are called hills-<name>
HILLS=[('hills','estate-valley-side country-4-garden lane-entrance country-3-corner timber-stone-3-above timber-stone-5-above glass-gable-2-porch timber-stone-2-porch country-4-above glass-gable-3-corner timber-stone-1-terrace country-1-view'.split()),
('air','estate-low-flight estate-aerial-south estate-aerial-west estate-aerial-north estate-aerial-east country-2-above'.split()),
('lanes','entrance-day lane-day west-lane-down east-lane-south east-lane-north detail-lamp'.split()),
('A','timber-stone-5-front timber-stone-6-corner timber-stone-3-front timber-stone-1-front timber-stone-4-corner timber-stone-6-front timber-stone-3-corner timber-stone-2-corner timber-stone-1-garden timber-stone-3-garden timber-stone-4-front timber-stone-5-terrace-view'.split()),
('B','country-2-porch country-4-front country-3-front country-1-front country-1-corner country-2-corner country-2-front detail-porch country-1-garden country-3-terrace country-4-terrace country-3-garden'.split()),
('C','glass-gable-1-deck glass-gable-2-terrace glass-gable-3-garden glass-gable-1-garden glass-gable-3-front glass-gable-1-front glass-gable-2-front glass-gable-3-above glass-gable-1-above glass-gable-2-corner glass-gable-1-corner glass-gable-3-view'.split()),
('evening','lane-evening estate-evening entrance-evening'.split())]
HILLS_FROM='/../../../For Sohaib/Drive 25 Dec/20261223_Model With High Hills'         # its renders. The last house is already called 13 there, names.py knows it as 15
# picture -> part that is shown (left, top, width in the 2560x1440 render; the height follows, 16:9). Both twins need the same numbers. Without this a lit house is cut off at the right edge
CROP={n:(0,25,2432) for n in ('estate-day-twin','estate-evening')}
def make(hills=False):
    """web sizes of the pictures of one gallery: all of "Website Images", or the chosen ones of the High Hills"""
    import cv2,glob,concurrent.futures as c
    from names import web,HIDE
    cv2.setNumThreads(1);H=os.path.dirname(os.path.abspath(__file__));O=H+'/../site/assets/img';F=glob.glob(H+(HILLS_FROM if hills else '/../../Website Images')+'/**/*.jpg',recursive=True);want={n for _,x in HILLS for n in x}
    def go(f):
        n=os.path.splitext(os.path.basename(f))[0];a=None;t=0
        if n in HIDE:return 0
        n=web(n.replace('plot-13','plot-15') if hills else n)
        if hills:
            if n not in want:return 0
            n='hills-'+n
        new=max(os.path.getmtime(f),os.path.getmtime(__file__) if n in CROP else 0)
        for w,q in((2560,82),(1440,80),(800,78),(420,76))[n.endswith('-tall'):]:       # upright pictures for phones: 4:5, 1440x1800 is enough
            o=f'{O}/{n}-{w}.webp'
            if not os.path.exists(o) or os.path.getmtime(o)<new:
                if a is None:
                    a=cv2.imread(f)
                    if n in CROP:x,y,b=CROP[n];a=cv2.resize(a[y:y+b*9//16,x:x+b],(2560,1440),interpolation=cv2.INTER_CUBIC)
                b=a if w==2560 else cv2.resize(a,(w,round(w*a.shape[0]/a.shape[1])),interpolation=cv2.INTER_AREA);cv2.imwrite(o,b,[cv2.IMWRITE_WEBP_QUALITY,q])
            t+=os.path.getsize(o)
        return t
    names=[os.path.basename(f) for f in F];assert len(set(names))==len(names)
    with c.ThreadPoolExecutor(6) as p:print(len(want) if hills else len(F),'pictures',sum(p.map(go,F))//2**20,'MB')
if __name__=='__main__':
    if 'hills' not in __import__('sys').argv: make()
    make(True)
