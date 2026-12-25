"""The estate pictures of "Which one is yours?" and the extra pictures of the house pages: renders -> web files + build/finder.json. Then run build.py.

    python finder_web.py            from ILIJAS_FINDER or ../../3D/renders/finder/final
    python finder_web.py FOLDER     from another folder

INPUT, all in one folder, .jpg or .png. Run it again whenever more has arrived. Houses have the numbers of the source files here (15 is shown as 13, names.py)
    est_low_wide  est_wide    2560x1440  close view and overview of the whole estate, for PC and tablets
    est_low_up    est_up      1296x1620  the same for phones held upright. Without a close view the switch does not appear
    est_low_wide_mask ...     the same four with _mask: white = ground, black = house or tree. The line round a plot lies on the ground only.
                              Without a mask the outlines of the houses are left out of it
    screen.json   where the numbers and plots are, 0..1 from the left and from the top:
                  {"est_low_wide": {"order": [10, 7, ...], "houses": {"8": {"ridge": [x, y], "plot": [[x, y], ...], "house": [[x, y], ...]}, ...}}, "est_wide": {...}, ...}
                  ridge = where the stem of the number stands, house = its outline (it may be clicked too), order = back to front
    p08_evening, p08_arrival, p08_garden     1920x1080, house number with two digits: they appear on the page of that house only
OUTPUT  site/assets/finder/{low_wide,wide,low_up,up}-{s,l}.webp and -g.webp (ground), site/assets/img/<house>-{evening,arrival,outside}-{420,800,1440,2560}.webp, site/assets/map/estate-{480,960}.webp"""
import cv2,os,sys,json,glob,math,hashlib,numpy as np
cv2.setNumThreads(4);H=os.path.dirname(os.path.abspath(__file__));A=os.path.join(H,'..','site','assets');R=os.path.join(H,'..','..');D3=os.environ.get('ILIJAS_3D',R+'/3D')
from names import web,SHOWN
show=lambda n:SHOWN.get(int(n),int(n));HOMES=[1,2,3,4,5,6,7,8,9,10,11,12,15];EXTRA={'evening':'evening','arrival':'arrival','garden':'outside'}   # "garden" is already the name of an older picture of some houses
r4=lambda P:[round(float(v),4) for v in P]
def find(b): return next((b+x for x in('.jpg','.png','.jpeg','.webp') if os.path.exists(b+x)),None)
def webp(p,a,q):
    ok,b=cv2.imencode('.webp',a,[cv2.IMWRITE_WEBP_QUALITY,q]);assert ok;os.makedirs(os.path.dirname(p),exist_ok=True)
    with open(p,'wb') as f:f.write(b.tobytes())
def scale(a,w): return a if w>=a.shape[1] else cv2.resize(a,(w,round(a.shape[0]*w/a.shape[1])),interpolation=cv2.INTER_AREA)
def places(q):
    """{number the visitor sees: ridge, plot and house}, order from back to front"""
    h=q['houses'];thin=lambda P,e:[r4(p) for p in cv2.approxPolyDP(np.float32(P),e,True)[:,0]]
    return {show(n):{'pin':r4(h[str(n)]['ridge']),'plot':thin(h[str(n)]['plot'],.0004),'house':thin(h[str(n)]['house'],.0008)} for n in HOMES},[show(n) for n in q['order']]
def trees(m,at):
    """whole trees instead of cut ones: a tree that stands in the chosen garden is lit up to its top (lit), one that stands elsewhere and only reaches in front of it stays dark (dark). From the ground mask, where trees and houses are black"""
    m=scale(m,1280);H0,W0=m.shape;px=lambda P:np.int32(np.float32(P)*(W0,H0));b=(m<128).astype('uint8')
    for v in at.values():cv2.fillPoly(b,[px(v['house'])],0);cv2.polylines(b,[px(v['house'])],True,0,3)
    b=cv2.morphologyEx(b,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(5,5)));_,L,st,_=cv2.connectedComponentsWithStats(b)
    for v in at.values():
        g=cv2.fillPoly(np.zeros_like(b),[px(v['plot'])],1);v['lit'],v['dark']=[],[]
        for i in np.unique(L[g>0]):
            if not i:continue
            x,y,w,h,n=st[i];t=(L==i).astype('uint8');inside=int((t&g).sum())
            if inside<25 or inside==n:continue
            top=y+h-max(2,h//7);foot=t[top:y+h];own=(foot&g[top:y+h]).sum()/max(1,int(foot.sum()))>.5
            if own and n>.006*W0*H0:continue
            for c in cv2.findContours(cv2.dilate(t,np.ones((3,3),'uint8')),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)[0]:v['lit' if own else 'dark'].append([r4(p/np.float32([W0,H0])) for p in cv2.approxPolyDP(c,.8,True)[:,0]])
def main():
    src=sys.argv[1] if len(sys.argv)>1 else os.environ.get('ILIJAS_FINDER') or D3+'/renders/finder/final';j=src+'/screen.json';scr=json.load(open(j,encoding='utf8')) if os.path.exists(j) else {};D={'views':{}}
    for k in('low_wide','wide','low_up','up'):
        f=find(f'{src}/est_{k}')
        if not f or 'est_'+k not in scr or k in os.environ.get('SKIP','').split():print(k,'is not there yet');continue
        a=cv2.imread(f);h=hashlib.md5(a.tobytes());h.update(b'800 1296 1440 2560 q82, ground 1000 1600 q70')
        for x,w in zip('sl',(800,1296) if k.endswith('up') else (1440,2560)):webp(f'{A}/finder/{k}-{x}.webp',scale(a,w),82)
        g=find(f'{src}/est_{k}_mask')
        if g:m=cv2.imread(g,0);h.update(m.tobytes());webp(f'{A}/finder/{k}-g.webp',cv2.cvtColor(scale(m,1000 if k.endswith('up') else 1600),cv2.COLOR_GRAY2BGR),70)
        at,od=places(scr['est_'+k]);g and trees(m,at);D['views'][k]={'v':h.hexdigest()[:8],'at':at,'order':od,'ground':int(bool(g))};print(k,'ready,','with' if g else 'WITHOUT','its ground mask')
    n=0
    for h in HOMES:
        for q,nm in EXTRA.items():
            f=find(f'{src}/p{h:02d}_{q}');b=web(f'plot-{h:02d}-front').removesuffix('front')+nm
            if not f or f'p{h:02d}_{q}' in os.environ.get('SKIP','').split():                             # taken back: it leaves the site too
                for o in(420,800,1440,2560):
                    if os.path.exists(f'{A}/img/{b}-{o}.webp'):os.remove(f'{A}/img/{b}-{o}.webp')
                continue
            else:
                a=cv2.imread(f);n+=1
                for w,u in((420,72),(800,76),(1440,78),(2560,80)):webp(f'{A}/img/{b}-{w}.webp',scale(a,w),u)        # the largest keeps its own 1920 pixels
    print(n,'extra pictures of houses');json.dump(D,open(H+'/finder.json','w'),separators=(',',':'))
if __name__=='__main__':main()
