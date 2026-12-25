"""Drawings for the web: 3D/renders/final_v2/sketch/*.png -> site/assets/sketch/*.webp (see-through paper) and sketches.json (sizes in metres)"""
import cv2,os,json,numpy as np,concurrent.futures as c
cv2.setNumThreads(1);H=os.path.dirname(os.path.abspath(__file__));I=os.environ.get('ILIJAS_3D',H+'/../../3D')+'/renders/final_v2/sketch/';O=H+'/../site/assets/sketch/';os.makedirs(O,exist_ok=True)
PX={'A_front':15,'A_side':15,'B_front':15,'B_side':15,'C_front':17,'C_side':15};J={'A_persp':'a-persp','B_persp':'b-persp','C_persp':'c-persp','A_front':'a-front','A_side':'a-side','B_front':'b-front','B_side':'b-side','C_front':'c-front','C_side':'c-side','match_p11a_persp':'a-match','match_p06a_persp':'b-match','match_p01c_persp':'c-match'}
TINT={'a':0xf2d9a6,'b':0xf3cfba,'c':0xc8dde4}                                # paper colours, same as --A --B --C in site.css
def go(k):
    a=cv2.imread(I+k+'.png',-1);h,w=a.shape[:2]
    if 'match' in k:                                                         # the big name stands behind the house: the house itself must not be see-through
        d=np.load(I+k+'.npz');n=list(d['names']);m=np.rint(d['ma']).astype(int);m[d['alpha']<.5]=0;hs=((m!=0)&(m!=n.index('Paper ground')+1)).astype('uint8');hs=cv2.GaussianBlur(cv2.erode(cv2.morphologyEx(hs,cv2.MORPH_CLOSE,np.ones((5,5))),np.ones((3,3))).astype('float32'),(0,0),.9)
        if hs.shape!=(h,w):hs=cv2.resize(hs,(w,h),interpolation=cv2.INTER_AREA)
        f=a.astype('float32');al=f[...,3:]/255;t=TINT[J[k][0]];t=np.array([t&255,t>>8&255,t>>16],'float32');full=f[...,:3]*al+t*(1-al);o=al+(1-al)*hs[...,None];pr=f[...,:3]*al*(1-hs[...,None])+full*hs[...,None];o=np.maximum(al,o);a=np.dstack([pr/np.maximum(o,1e-3),o*255]).clip(0,255)
    pre=a.astype('float32');pre[...,:3]*=pre[...,3:]/255
    for q in (700,1400,2400):
        n=min(q if 'match' not in k else {700:960,1400:1600,2400:2560}[q],w);b=cv2.resize(pre,(n,round(n*h/w)),interpolation=cv2.INTER_AREA);al=b[...,3:];b[...,:3]=b[...,:3]*255/al.clip(.5);cv2.imwrite(f'{O}{J[k]}-{q}.webp',b.clip(0,255).astype('uint8'),[cv2.IMWRITE_WEBP_QUALITY,84])
    return J[k],[w,h,round(w*PX[k]/3200,3) if k in PX else 0]
with c.ThreadPoolExecutor(3) as p:r=dict(p.map(go,J))
json.dump(r,open(H+'/sketches.json','w'));print(r,sum(os.path.getsize(O+f) for f in os.listdir(O))//1024,'KB')
