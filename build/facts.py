"""Plot facts and map outlines for the website -> build/plots.json. Read only from the approved plan; outlines are placed on the masterplan picture with its real camera."""
import json,os,sys
H=os.path.dirname(os.path.abspath(__file__));R=H+'/../..';sys.path[:0]=[R+'/3D',R+'/3D/houses'];import fixes
E=json.load(open(R+'/Plan/source/estate.json',encoding='utf8'));z=fixes.grid_z();CX,CY,CZ,F=72,48.5,215,36.5
def px(x,y): d=CZ-z(x,y);k=F/36/d;return [round((.5+k*(x-CX))*2560,1),round((.5-k*(y-CY)*16/9)*1440,1)]
out=[]
for k,p in E['plots'].items():
    o=E['plots_outline'][k][0];o=o[:-1] if o[0]==o[-1] else o;q=[]
    for a,b in zip(o,o[1:]+o[:1]):
        n=max(1,int(((a[0]-b[0])**2+(a[1]-b[1])**2)**.5//4));q+=[px(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n) for i in range(n)]
    w=p['walls'][0][:-1];c=px(sum(v[0] for v in w)/len(w),sum(v[1] for v in w)/len(w));out.append(dict(plot=int(k),type=p['type'],plot_m2=round(p['plot_m2']),house_m2=55,spaces=len(p['bays']),poly=q,c=c))
json.dump(out,open(H+'/plots.json','w'));[print({k:v for k,v in o.items() if k!='poly'}) for o in out]
