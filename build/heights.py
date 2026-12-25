"""Real camera height above ground along the flight -> heights.json"""
import os,sys,json,math,numpy as np
H=os.path.dirname(os.path.abspath(__file__));R=H+'/../../3D';sys.path[:0]=[R,R+'/houses'];
Z=np.load(R+'/data/land.npz');h=Z['h'];X0,Y0,DX=float(Z['x0']),float(Z['y0']),float(Z['dx'])
def z(x,y):
    i=min(max((y-Y0)/DX,0),h.shape[0]-1.001);j=min(max((x-X0)/DX,0),h.shape[1]-1.001);a,b=int(i),int(j);u,v=i-a,j-b;return float((h[a,b]*(1-v)+h[a,b+1]*v)*(1-u)+(h[a+1,b]*(1-v)+h[a+1,b+1]*v)*u)
s=open(R+'/flight.py',encoding='utf8').read();s=s[s.index('KEY=['):s.index('t0=time')].replace(';z=B.z','');G=dict(np=np,math=math,z=z);exec(s,G)
g=[round(max(1.6,(lambda v:v[2]-z(v[0],v[1]))(G['at'](f/180))),1) for f in range(181)];json.dump(g,open(H+'/heights.json','w'));print(g[::20])
