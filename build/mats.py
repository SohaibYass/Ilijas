"""Material close-ups for the web: 3D/renders/macro/f_*.png -> site/assets/img/mat-*.webp (900x1200)"""
import cv2,os,sys
H=os.path.dirname(os.path.abspath(__file__));R=os.environ.get('ILIJAS_3D',H+'/../../3D');sys.path[:0]=[R,R+'/houses'];ONLY=sys.argv[1:];sys.argv=sys.argv[:1]
from grade import grade
CROP={'stone':(0,440,870),'larch':(0,0,1200),'clay':(215,60,985),'fire':(0,0,1200)}   # x, y, width in the 1200x1600 render
if not ONLY or 'roof' in ONLY:                                                  # shingle: pixel for pixel from the finished close-up
    cv2.imwrite(f'{H}/../site/assets/img/mat-roof.webp',cv2.imread(H+'/../../Website Images/4 Details/detail-roof.jpg')[:1200,60:960],[cv2.IMWRITE_WEBP_QUALITY,84])
for n,(x,y,w) in CROP.items():                
    if ONLY and n not in ONLY: continue
    g=grade(cv2.imread(f'{R}/renders/macro/f_{n}.png',cv2.IMREAD_UNCHANGED)[...,:3]);h=min(w*4//3,1600-y)
    cv2.imwrite(f'{H}/../site/assets/img/mat-{n}.webp',cv2.resize(g[y:y+h,x:x+w],(900,1200),interpolation=cv2.INTER_AREA if w>=900 else cv2.INTER_LANCZOS4),[cv2.IMWRITE_WEBP_QUALITY,84])
