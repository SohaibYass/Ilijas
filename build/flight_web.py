"""Flight pictures for the web, from 3D/renders/final_v2/flight (w wide, h upright, NNN in camera order).  One command does everything, also after new renders with the same names:

  uv run --offline --no-project --with opencv-python-headless --with numpy python build/flight_web.py

NNN.webp  = light picture for moving; every frame where the camera is fast, every 2nd to 4th where it is slow, so each step moves the picture about equally
NNNx.webp = the same picture in full size and sharpness, fetched only where the visitor stops
poster.webp = frame 000 for the first paint; a 2 KB miniature of it goes into flight.json and is there before anything has loaded
With 'w' or 'h' at the end only the wide or only the upright flight is made, the other one stays.
Changed renders are noticed by size and time, old pictures that are no longer used are removed, addresses get a new version so no browser keeps old ones, and the pages are built again."""
import cv2,os,sys,re,time,json,base64,hashlib,subprocess,numpy as np,concurrent.futures as c
cv2.setNumThreads(1);H=os.path.dirname(os.path.abspath(__file__));R=os.environ.get('ILIJAS_3D',H+'/../../3D');sys.path[:0]=[R,R+'/houses'];KS=''.join(a for a in sys.argv[1:] if a in('w','h')) or 'wh';sys.argv=sys.argv[:1]
from grade import grade
N=181;SZ={'w':((1600,900),42,2.0,3),'h':((810,1440),32,3.0,4)};BIG={'w':(1920,1080),'h':(1080,1920)};L=6;RULES='3'       # RULES: raise it when the poster, the sharp quality or the grade changes
src=lambda k,i:f'{R}/renders/final_v2/flight/{k}_{i:03d}.png';out=lambda k,n:f'{H}/../site/assets/flight2/{k}/{n}.webp'
def grey(a):
    k,i=a;return cv2.resize(cv2.imread(src(k,i),0),(960,540) if k=='w' else (540,960),interpolation=cv2.INTER_AREA)
def flow(g):                                                                 # how far the picture moves between two frames (small, grey), in percent of its long side
    f=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM).calc(g[0],g[1],None);return float(np.percentile(np.hypot(f[...,0],f[...,1]),75))/9.6
def pick(m,t,far):                                                            # spacing 1 where the camera is fast, up to 'far' where it is slow; the page scrolls through this list evenly
    x=np.arange(-18,19);g=np.exp(-x*x/72.);v=np.convolve(np.pad(m,18,'edge'),g/g.sum(),'valid');o=[0]
    while o[-1]<len(m)-1:o.append(min(len(m)-1,o[-1]+int(np.clip(round(t/v[o[-1]]),1,far))))
    return o
def go(a):
    k,i=a;g=grade(cv2.imread(src(k,i),cv2.IMREAD_UNCHANGED)[...,:3]);s,q=SZ[k][:2];n=f'{i:03d}'
    def put(name,p,q):
        ok,b=cv2.imencode('.webp',p,[cv2.IMWRITE_WEBP_QUALITY,q]);assert ok
        with open(out(k,name),'wb') as f:f.write(b.tobytes())
    put(n,cv2.resize(g,s,interpolation=cv2.INTER_AREA),q);put(n+'x',g,82)
    if i==0:put('poster',cv2.resize(g,BIG[k],interpolation=cv2.INTER_AREA),84)
if __name__=='__main__':
    J=H+'/flight.json';old=json.load(open(J)) if os.path.exists(J) else {};F={'sources':{}}
    miss=[os.path.basename(src(k,i)) for k in KS for i in range(N) if not os.path.exists(src(k,i))]
    if miss:sys.exit(f'{len(miss)} renders are missing ({", ".join(miss[:4])} ...). Nothing was changed; wait for the render and run again.')
    if time.time()-max(os.path.getmtime(src(k,i)) for k in KS for i in range(N))<60:sys.exit('A render was written less than a minute ago. Nothing was changed; wait until the render is finished and run again.')
    with c.ThreadPoolExecutor(L) as p:
        for k in 'wh':
            if k not in KS:F['sources'][k],F[k],F['mini_'+k]=old['sources'][k],old[k],old['mini_'+k];continue
            d=os.path.dirname(out(k,'0'));os.makedirs(d,exist_ok=True);S=[f'{os.path.getsize(src(k,i))}-{os.path.getmtime(src(k,i)):.0f}' for i in range(N)]
            key=hashlib.sha1((RULES+repr(SZ[k])+''.join(S)).encode()).hexdigest()[:10];F['sources'][k]=key;same=old.get('sources',{}).get(k)==key
            F[k]=old[k] if same else pick([0]+(lambda g:list(p.map(flow,zip(g,g[1:]))))(list(p.map(grey,[(k,i) for i in range(N)]))),*SZ[k][2:])
            keep={'poster.webp'}|{f'{i:03d}{x}.webp' for i in F[k] for x in('','x')};have=set(os.listdir(d))
            todo=[i for i in F[k] if not same or not {f'{i:03d}.webp',f'{i:03d}x.webp'}<=have or(i==0 and 'poster.webp' not in have)];list(p.map(go,[(k,i) for i in todo]))
            gone=[f for f in have if re.fullmatch(r'\d{3}x?\.webp',f) and f not in keep]
            for f in gone:os.remove(os.path.join(d,f))
            m=cv2.GaussianBlur(cv2.imread(out(k,'poster')),(0,0),5);F['mini_'+k]=base64.b64encode(cv2.imencode('.webp',cv2.resize(m,(160,90) if k=='w' else (90,160),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,45])[1]).decode()
            z=lambda x:sum(os.path.getsize(out(k,f'{i:03d}{x}')) for i in F[k])/1e6;print(k,len(F[k]),'of',N,'frames;',len(todo),'made new,',len(gone),'old files removed; moving',round(z(''),1),'MB, sharp',round(z('x'),1),'MB, poster',os.path.getsize(out(k,'poster'))>>10,'KB',flush=True)
    F['v']=hashlib.sha1((F['sources']['w']+F['sources']['h']).encode()).hexdigest()[:8]
    with open(J,'w') as f:json.dump(F,f,separators=(',',':'))
    subprocess.run([sys.executable,'-X','utf8',H+'/build.py'],check=True)
