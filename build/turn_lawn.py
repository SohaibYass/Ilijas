"""Turning houses with only lawn: earth and ring go, the stepped edge is filled up and cut to one exact line, a thin lip of darker grass gives thickness."""
import cv2,os,numpy as np
cv2.setNumThreads(1);H,W=1200,1920;X,Y=np.meshgrid(np.arange(W,dtype=np.float32),np.arange(H,dtype=np.float32))
LIP=15;cx,cy,a,bf,bb=960.,770.,888.,241.,214.
def disc(b,dy=0):
    f=((X-cx)/a)**2+((Y-cy-dy)/b)**2;g=2*np.sqrt(((X-cx)/a**2)**2+((Y-cy-dy)/b**2)**2)+1e-9;return np.clip((1-f)/g+.5,0,1)
front=Y>=cy;inn=np.where(front,disc(bf),disc(bb))
low=np.maximum(disc(bf,LIP),((np.abs(X-cx)<=a)&(Y>=cy)&(Y<=cy+LIP)).astype(np.float32));low[~front]=0
R0=np.sqrt(np.clip(1-((X-cx)/a)**2,0,1));edge=cy+bf*R0;eb=cy-bb*R0
def _tex():
    q=cv2.imread(SRC+'/B_031.png')[905:985,700:1250].astype(np.float32);q=q/cv2.GaussianBlur(q,(0,0),14);q=cv2.resize(q,None,fx=.8,fy=.62,interpolation=cv2.INTER_AREA);q=np.hstack([q,q[:,::-1]]);q=np.vstack([q,q[::-1]]);return np.tile(q,(H//q.shape[0]+1,W//q.shape[1]+1,1))[:H,:W]
SRC=os.environ.get('ILIJAS_3D',os.path.dirname(os.path.abspath(__file__))+'/../../3D')+'/renders/final_v2/turn';TEX=_tex()
def go(p):
    im=cv2.imread(p,-1);f=im.astype(np.float32);B,G,R,A=cv2.split(f);col=f[...,:3]
    lawn=(G>R)&(G>B*1.2)&(A>128);turf=((G>=R*.97)&(G>B*1.12)&(A>250)&(G>14));turf=cv2.erode(turf.astype(np.uint8),np.ones((3,3)))>0
    # front: where the lawn ends in every column, seen from below (earth and ring are brown, eight lawn or stone points in a row end the search)
    stone=(np.abs(R-B)<R*.30)&(R>120)&(A>128)&(Y<edge+4);ok=(lawn|stone);yb=np.full(W,cy,np.float32)
    for x in range(int(cx-a)-6,int(cx+a)+7):
        c=ok[int(cy)-60:1120,x].astype(np.uint8);run=np.convolve(c,np.ones(8),'valid');i=np.nonzero(run>=8)[0];yb[x]=(int(cy)-60+i[-1]+7) if len(i) else cy
    yb=cv2.erode(yb[None],np.ones((1,7)))[0]-4;yb=np.minimum(yb,edge[0]);YB=np.repeat(yb[None],H,0)
    src=np.where(Y>YB,2*YB-Y,Y);fill=cv2.remap(col,X,src.astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    lsrc=edge-1-np.abs(Y-edge)*.9;lsrc=np.where(lsrc>YB,2*YB-lsrc,lsrc);lip=cv2.remap(col,X,lsrc.astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)*(.62-.30*np.clip((Y-edge)/LIP,0,1))[...,None]
    k=inn[...,None];o=f.copy();o[...,:3]=np.where(front[...,None],fill*k+lip*(1-k),col);al=np.maximum(inn,low)*255
    o[...,3]=np.where(front,al,A)
    # behind: grass beyond the line, only what hangs together with the empty background
    cand=(~front)&(inn<1)&(Y>eb-46)&(G>R*.96)&(G>B*1.1)&(A>0);free=((A<8)|cand).astype(np.uint8);n,lab=cv2.connectedComponents(free);cut=cand&(lab==lab[5,5])
    o[...,3]=np.where(cut,np.minimum(A,inn*255),o[...,3])
    # behind, where blades of grass end short of the line: lawn in the colour of its surroundings (light or shade) with the structure of real grass, softly joined
    rr=np.sqrt(((X-cx)/a)**2+((Y-cy)/bb)**2);zone=(~front)&(inn>0)&(rr>.86)
    gap=zone&(A<250)&~((A>90)&(R>G*1.05))
    if gap.any():
        near=cv2.dilate(gap.astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(17,17)))>0
        keep=(turf&~near).astype(np.float32);w=None;low_=np.zeros((H,W,3),np.float32);have=np.zeros((H,W),np.float32)
        for sg in(9,24,60):
            ww=cv2.GaussianBlur(keep,(0,0),sg);cc=cv2.GaussianBlur(f[...,:3]*keep[...,None],(0,0),sg);t=(have==0)&(ww>.06);low_[t]=(cc[t]/ww[t][:,None]);have[t]=1
        syn=low_*TEX
        soft=(np.maximum(np.maximum(R,G),B)<90)&(G>=R*.95)|(G>R)&(G>B*1.15)
        m=near&zone&(have>0)&(gap|soft);mm=cv2.GaussianBlur(m.astype(np.float32),(0,0),2.2);mm=np.where(gap,1,np.where(m,np.clip(mm*2-.6,0,1),0))*(have>0)*zone
        o[...,:3]=o[...,:3]*(1-mm[...,None])+syn*mm[...,None];o[...,3]=np.where(gap&(have>0),inn*255,o[...,3])
    n,lab,st,_=cv2.connectedComponentsWithStats((o[...,3]>8).astype(np.uint8))
    big=1+st[1:,4].argmax();o[...,3][lab!=big]=0
    return o.clip(0,255).astype(np.uint8)
