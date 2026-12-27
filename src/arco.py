import sys; from cena import *
caso=sys.argv[1]; px=int(sys.argv[2]); am=int(sys.argv[3]); D=.2
s=limpar(); M=materiais()
lado=['incisivo','incisivo','canino','pre','pre','molar','molar2']; ordem=lado[::-1]+lado; n=14
u=np.linspace(-np.pi/2,np.pi/2,4001); W=np.array([T[k][0]-.12 for k in ordem]); S=W.sum()
C=np.stack([25*np.sign(np.sin(u))*np.abs(np.sin(u))**.92,-39*np.cos(u)**.95],1); L=np.r_[0,np.cumsum(np.hypot(*np.diff(C,axis=0).T))]; C*=S/L[-1]; L*=S/L[-1]
tg=np.gradient(C,axis=0); tg/=np.hypot(*tg.T)[:,None]; ini=np.r_[0,np.cumsum(W)]; cen=(ini[:-1]+ini[1:])/2
idx=[np.searchsorted(L,q) for q in cen]; B=np.array([T[k][1] for k in ordem])/2
def lugar(i): k=idx[i]; return C[k],math.atan2(tg[k,1],tg[k,0])
def por(i,m,z=0,raiz=True,cor=None):
    k=ordem[i]; v,t,c=dente(k,D,raiz,semente=i*3+1); v=v.copy()
    if i<7: v[:,0]*=-1; t=t[:,::-1]
    p,r=lugar(i); q=np.random.default_rng(i+40); return obj(f't{i}',v,t,m,c,(p[0],p[1],z+q.uniform(-.15,.15)),r+q.uniform(-.04,.04))
lo=(-37,-51,-9.5); X,Y,Z=grade(lo,(37,9,5),.26); P=np.stack(np.broadcast_arrays(X[...,0],Y[...,0]),-1).reshape(-1,2)
dd,ii=cKDTree(C).query(P); nx=(P-C[ii]); sg=np.sign(nx[:,0]*tg[ii,1]-nx[:,1]*tg[ii,0]); sg[sg==0]=1; F=X[...,0].shape[0],Y[...,0].shape[1]
dist=(dd*sg).reshape(F)[...,None].astype('f4'); sc=L[ii].reshape(F)[...,None].astype('f4')
den=np.clip(np.searchsorted(ini,sc)-1,0,13); fase=(sc-ini[den])/W[den]
bt=nd.gaussian_filter(np.interp(sc,cen,B),(3,3,0)).astype('f4'); rn=ruido((F[0],F[1],Z.shape[2]),6,2)
falta={'um':[11]}.get(caso,list(range(14)) if caso in('todos','solta') else [])
def topo(tem):
    pap=np.abs(2*fase-1)**2.6; pap=pap*2.6-.1; m=np.isin(den,tem)
    viz=nd.gaussian_filter(np.where(m,1.,0.),(4,4,0))
    G=np.where(m,pap,.6)*viz+.6*(1-viz); G=nd.gaussian_filter(G,(1.6,1.6,0)); a=np.abs(dist)
    G=G*(1-.55*ss(bt*.9,bt+2.2,a))+.4*np.exp(-((a-bt*.92)/.6)**2)*viz; return G-.055*np.clip(a-bt+.8,0,9)**2.3-(1-viz)*.03*dist**2
G=topo([i for i in range(14) if i not in falta])
f=smax((Z-G)*.75,np.abs(dist)-(bt+3.3+.10*np.clip(-Z,0,9)),1.6); f=smax(f,-(Z+8.2),1.2)+.04*rn
v,t=malha(f,lo,.26); obj('g',v,t,M['geng'])
def protese(z,flange):
    G=topo(list(range(14))); f=smax((Z-G)*.75,np.abs(dist)-(bt+(1.6 if flange else .8)),.8); f=smax(f,-(Z+(4.5 if flange else 1.6)),.8)
    if flange: f=smax(f,-(Z+1.0+.16*dist**2-.0*Z),.6) # assenta sobre a gengiva
    v,t=malha(f+.012*rn,lo,.26); obj('pb',v,t,M['resina'],loc=(0,0,z))
    for i in range(14): por(i,M['novo'],z,False)
def pino(i,tipo,frac=0):
    p,r=lugar(i)
    if tipo=='mini': pf=[(0,-1),(2.1,-1),(2.2,.9),(2.3,1.1),(1.7,1.3),(1.35,3.2),(1.1,3.35),(.7,3.35),(.65,2.8),(0,2.8)]; m='liso'
    elif tipo=='bola': pf=[(0,-1),(2.0,-1),(2.0,1.1),(1.9,1.25),(1.6,1.3),(1.6,1.8),(2.0,2.0),(2.0,2.9),(1.8,3.1),(1.15,3.1),(1.05,2.3),(0,2.3)]; m='ouro'
    else: pf=[(a,b) for a,b in PILAR]; m='ouro'
    v,t=torno(suave_perfil(pf)); obj('pn',v,t[:,::-1],M[m],loc=(p[0],p[1],.2 if tipo!='pilar' else -.9))
if caso=='um':
    for i in range(14):
        if i not in falta: por(i,M['nat'])
    pino(11,'pilar'); por(11,M['novo'],9.5,False)
elif caso=='todos': [pino(i,'mini') for i in (2,5,8,11)]; protese(13,False)
elif caso=='solta': [pino(i,'bola') for i in (4,9)]; protese(14,True)
elif caso=='cor': [por(i,M['amar' if i<7 else 'branco']) for i in range(14)]
else:
    for i in range(14):
        por(i,M['nat'])
        if caso=='forma' and 4<=i<=9:
            v,t,c=dente(ordem[i],.16,False,semente=i*3+1); v=v.copy(); c[:,0]=1
            if i<7: v[:,0]*=-1; t=t[:,::-1]
            ok=(v[:,1]<-.35*B[i]*np.clip(1-v[:,2]/12,.2,1)-.35)&(v[:,2]>.5); k=ok[t].all(1); p,r=lugar(i); out=np.array([math.sin(r),-math.cos(r)])*6.5
            o=obj(f'l{i}',v*1.03,t[k],M['branco'],c,(p[0]+out[0],p[1]+out[1],1.5),r); q=o.modifiers.new('s','SOLIDIFY'); q.thickness=.45
cam=bpy.data.cameras.new('c'); cam.lens=108; o=bpy.data.objects.new('c',cam); bpy.context.collection.objects.link(o)
alt=caso in('todos','solta'); el=math.radians(40 if alt else 47); al=(0,-22,3.5 if alt else -1); R=218; o.location=(0,al[1]-R*math.cos(el),al[2]+R*math.sin(el)); mira(o,al); s.camera=o
luz((-55,-80,75),(0,-20,0),45,95000,(1,.95,.88)); luz((80,-50,45),(0,-20,0),50,32000,(.85,.92,1)); luz((0,60,60),(0,-20,0),50,40000); luz((0,-110,8),(0,-20,0),50,9000)
s.render.resolution_x=px; s.render.resolution_y=int(px*.86); s.cycles.samples=am
s.render.filepath=f'/home/claude/build/r/a_{caso}.png'; bpy.ops.render.render(write_still=True); print('ok',caso,flush=True)
