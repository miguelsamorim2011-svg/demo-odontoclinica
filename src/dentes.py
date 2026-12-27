import numpy as np
from skimage import measure
from scipy import ndimage as nd
from scipy.spatial import cKDTree
rng=np.random.default_rng(5)
from scipy.interpolate import PchipInterpolator as PC
def curvaz(z,a,b): return PC(a,b)(np.clip(z,a[0],a[-1])).astype('f4')
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)
def smax(a,b,k): return -smin(-a,-b,k)
def ruido(shape,s,seed=1):
    n=nd.gaussian_filter(np.random.default_rng(seed).standard_normal(shape).astype('f4'),s,mode='wrap'); return n/n.std()
def grade(lo,hi,d):
    ax=[np.arange(l,h+d,d,dtype='f4') for l,h in zip(lo,hi)]; return np.meshgrid(*ax,indexing='ij',sparse=True)
def malha(f,lo,d):
    v,t,_,_=measure.marching_cubes(f.astype('f4'),0,spacing=(d,)*3); return (v+np.array(lo)).astype('f4'),t[:,::-1]
# tipo: largura MD, espessura BL, altura, cúspides [(x,y,h)], raízes [(x,y,compr,raio,inclin)]
T={'molar':(11.2,10.4,7.4,[(-2.7,-2.5,7.3),(1.2,-2.7,7.1),(3.9,-1.4,6.5),(-2.7,2.6,7.6),(2.4,2.6,7.3)],[(-2.5,0,14,2.3,-.09),(2.6,0,13,2.1,.13)]),
 'molar2':(10.6,10.0,7.0,[(-2.5,-2.4,7.0),(2.5,-2.4,6.8),(-2.5,2.4,7.2),(2.5,2.4,6.9)],[(-2.2,0,13,2.1,.02),(2.3,0,12,2.0,.12)]),
 'pre':(7.3,8.2,8.2,[(0,-1.7,8.3),(-.9,2.0,7.0),(1.4,2.0,6.5)],[(0,0,14.5,2.5,.05)]),
 'canino':(6.9,7.7,10.4,[(0,-.5,10.8)],[(0,0,16,2.7,.05)]),
 'incisivo':(5.7,6.2,9.2,None,[(0,0,13,2.1,.03)])}
def dente(tipo,d=.13,raiz=True,semente=0):
    W,B,Hc,cus,ra=T[tipo]; a0,b0=W/2,B/2
    lo=(-a0-1.6,-b0-1,-17.5 if raiz else -2.2); X,Y,Z=grade(lo,(a0+1.6,b0+1,12),d)
    X=X+0*Z*0; th=np.arctan2(Y,X)
    q=np.random.default_rng(semente+3)
    # coroa: largura por altura
    z=np.clip(Z/Hc,-.4,1.15)
    if cus:
        perf=curvaz(z,[-.4,-.1,0,.15,.4,.6,.85,1.15],[.66,.72,.78,.89,1,.995,.93,.8])
        pa=perf; pb=perf if tipo!='canino' else curvaz(z,[-.4,0,.25,.6,.9,1.15],[.7,.84,1,.8,.42,.2])
        if tipo=='canino': pa=curvaz(z,[-.4,0,.3,.65,.85,1.05],[.66,.75,.9,1,.88,.5])
        e=2.7 if 'molar' in tipo else 2.3
    else:
        pa=curvaz(z,[-.4,0,.3,.7,.95,1.1],[.6,.7,.84,.97,1,.97]); pb=curvaz(z,[-.4,0,.25,.6,.9,1.1],[.75,.9,1,.62,.26,.15]); e=2.5
    if not raiz and 'molar' in tipo: pa=pb=curvaz(z,[-.4,-.25,0,.2,.45,.62,.85,1.15],[.44,.50,.72,.90,.985,.97,.90,.78])
    y0=0 if cus and tipo!='canino' else (-.6*np.clip(z,0,1)-.0)
    ax,by=np.abs(X)/(a0*pa),np.abs(Y-y0*1.6)/(b0*pb)
    lado=((ax**e+by**e)**(1/e)-1)*min(a0,b0)*pa
    if 'molar' in tipo: # sulcos nas faces
        lado=lado+.38*(np.exp(-((X-(-.75))/.55)**2)*(Y<0)+.8*np.exp(-((X+.1)/.6)**2)*(Y>0))*ss(.35,.85,z)
    x2,y2=X[...,:1],Y[...,:1]
    if cus:
        H=None; k=.42 if tipo!='canino' else 1
        for (cx,cy,h) in cus:
            r=np.sqrt((x2-cx)**2+(y2-cy)**2+.5); c=h+.35-(.62 if tipo!='canino' else .55)*r-.012*r*r
            # crista de cada cúspide descendo ao centro
            c=c+.16*np.exp(-(((x2-cx)*cy-(y2-cy)*cx)/3.2)**2)
            H=c if H is None else smax(H,c,k)
        if 'molar' in tipo or tipo=='pre': H=smax(H,Hc-1.0-.03*0*x2+ss(.6,.95,np.maximum(np.abs(x2)/a0,0))*.75-1.05,.5)
        n=nd.gaussian_filter(q.standard_normal(H.shape),2.2/d*.13); H=H+.05*n/n.std()
    else:
        H=Hc-.12*np.abs(np.sin(x2*1.9))-.035*x2**2
    f=smax(lado,(Z-H)*.8,.55 if cus else .4)
    f=smax(f,-(Z+1.9),.3)
    fund=np.zeros_like(H) if not cus or tipo=='canino' else np.clip(-(H-nd.gaussian_filter(H,.75/d))*2.6,0,1)
    if raiz:
        tr=None
        for (rx,ry,L,R,inc) in ra:
            t=np.clip((-Z+1)/L,0,1); cx=rx*(1-.15*t)+inc*L*t**1.6*1.4; r=R*(1-.80*t**1.35); r=np.where(-Z+1>L-1.2,r*np.sqrt(np.clip((L+Z-1)/1.2,0,1)),r)
            wy=b0*.80/R*(1-.12*t) if len(ra)>1 else b0*.82/R
            c=(np.sqrt((X-cx)**2+((Y)/wy)**2)-r); c=smax(c,Z-1.2,.6); c=np.maximum(c,-(Z-1)-L)
            tr=c if tr is None else smin(tr,c,1.5)
        if len(ra)>1:
            tronco=((np.abs(X)/(a0*.76))**2.4+(np.abs(Y)/(b0*.76))**2.4)**(1/2.4)-1; tr=smin(tr,smax(tronco*a0*.76,smax(-(Z+3.2),Z-1,.5),1),1.6)
        f=smin(f,tr,.5)
        f=f+.05*ruido(f.shape,2.6,semente)*(Z<0)
    v,t=malha(f,lo,d)
    ang=np.arctan2(v[:,1],v[:,0]); cej=.1+.55*np.cos(2*ang)*(-1)
    esm=ss(-.10,.12,v[:,2]-cej) if raiz else np.ones(len(v))
    ix=np.clip(((v[:,0]-lo[0])/d).astype(int),0,H.shape[0]-1); iy=np.clip(((v[:,1]-lo[1])/d).astype(int),0,H.shape[1]-1)
    sul=fund[ix,iy,0]*(v[:,2]>Hc*.45)
    return v,t,np.stack([esm,np.clip(v[:,2]/Hc,0,1),sul,np.ones(len(v))],1).astype('f4')
