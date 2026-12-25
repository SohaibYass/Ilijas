"""3D/renders/final_v2/turn/A_000.png -> site/assets/turn/a/000-{1920,1280,1000}.webp (see-through). Run again as pictures finish; newer renders replace older web pictures.
1000 for phones, 1280 for normal screens (the model is shown 850 to 1090 px wide there), 1920 for screens with double sharpness."""
import cv2,os,glob,concurrent.futures as c
from PIL import Image
cv2.setNumThreads(1);H=os.path.dirname(os.path.abspath(__file__));I=os.environ.get('ILIJAS_3D',H+'/../../3D')+'/renders/final_v2/turn/';O=H+'/../site/assets/turn/'
def go(p):
    k,n=os.path.basename(p)[:-4].split('_');d=O+k.lower()+'/';os.makedirs(d,exist_ok=True)
    todo=[w for w in(1920,1280,1000) if not os.path.exists(f'{d}{n}-{w}.webp') or os.path.getmtime(f'{d}{n}-{w}.webp')<os.path.getmtime(p)]
    if todo:
        a=cv2.imread(p,-1)
        if a is None:return 0
        a=a.astype('float32');al=a[...,3:]/255;pre=a.copy();pre[...,:3]*=al
        for w in todo:
            b=cv2.resize(pre,(w,round(w*a.shape[0]/a.shape[1])),interpolation=cv2.INTER_AREA) if w!=a.shape[1] else pre;x=b.copy();x[...,:3]=b[...,:3]*255/b[...,3:].clip(.5);x=x.clip(0,255).astype('uint8');f=f'{d}{n}-{w}.webp'
            if w==1280: Image.fromarray(cv2.cvtColor(x,cv2.COLOR_BGRA2RGBA)).save(f,'WEBP',quality=78,method=6)
            else: cv2.imwrite(f,x,[cv2.IMWRITE_WEBP_QUALITY,(80,78)[w==1000]])
    return 1
with c.ThreadPoolExecutor(3) as p:print(sum(p.map(go,sorted(glob.glob(I+'?_???.png')))),'done')
for k in 'abc':
    f=glob.glob(O+k+'/*');print(k,len(f),*(f'{w}: {sum(os.path.getsize(x) for x in f if f"-{w}." in x)/1e6:.1f} MB' for w in(1920,1280,1000)))
