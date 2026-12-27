import sys; from cena import *
modo=sys.argv[1]; px=int(sys.argv[2]); am=int(sys.argv[3])
s=limpar(); M=materiais(); eixo=bpy.data.objects.new('eixo',None); bpy.context.collection.objects.link(eixo)
xs={'e':-9.6,'c':0,'d':11.05}
v,t,c=dente('pre',semente=1); obj('e',v,t,M['nat'],c,(xs['e'],0,.0),pai=eixo)
v,t,c=dente('molar2',semente=2); obj('d',v,t,M['nat'],c,(xs['d'],0,0),pai=eixo)
v,t,c=dente('molar',raiz=False,semente=4); coroa=obj('c',v,t,M['novo'],c,(0,0,.15),pai=eixo)
v,t=implante(); imp=obj('i',v,t,M['tit'],loc=(0,0,-2.3),pai=eixo)
v,t=torno(suave_perfil(PILAR)); pil=obj('p',v,t[:,::-1],M['ouro'],loc=(0,0,-2.3),pai=eixo)
# gengiva e osso, em corte na frente
W=17.6; d=.16; lo=(-W-1,-1.2,-19); X,Y,Z=grade(lo,(W+1,8.6,5),d)
pap=np.zeros_like(X[:,:,:]); 
cent=np.array([-9.6,0,11.05]); meio=[-5.75,5.75]
G=.15+0*X
for m in meio: G=G+2.5*np.exp(-((X-m)/1.15)**2)
for m in (-13.6,16.6): G=G+1.8*np.exp(-((X-m)/1.3)**2)
G=G*np.exp(-(np.clip(np.abs(Y)-2,0,9)/3.4)**2)-.04*np.clip(np.abs(Y)-4,0,9)**2.2
for cx,a,b in ((-9.6,3.2,3.7),(11.05,4.4,4.3),(0,4.0,4.0)): # borda arredondada junto ao dente
    r=np.sqrt(((X-cx)/a)**2+(Y/b)**2); G=G+.35*np.exp(-((r-1.14)/.13)**2)
corpo=smax(smax(np.abs(X)-W,-(Y-.0),.5),Y-7.8,1.2)
n1=ruido((X.shape[0],Y.shape[1],Z.shape[2]),7,3)
go=smax(smax(corpo,(Z-G)*.75,.5),-(Z-(-2.6+.25*np.cos(X*.55)))*.9,.18)+.035*n1
go=np.maximum(go,-(np.sqrt(X**2+Y**2)-2.0)*np.where(Z>-3.2,1,1));v,t=malha(go,lo,d); obj('g',v,t,M['geng'],pai=eixo)
topo=-2.75+.25*np.cos(X*.55)
ob=smax(smax(corpo,Z-topo,.35),-(Z+17.6),.5)
cort=np.minimum(np.minimum(topo-Z,Z+17.6),W-np.abs(X)) # casca cortical
n=ruido(n1.shape,2.1,8)+.5*ruido(n1.shape,1.2,9)
raio=np.sqrt(X**2+Y**2)-2.1
prox=np.clip(raio,0,9)
for cx,inc in ((-9.6,2.5),(8.6,2.4),(13.9,2.2)): prox=np.minimum(prox,np.clip(np.abs(X-cx)-inc*(1+.05*np.clip(Z,-15,0)),0,9)+3*(Z<-14.5))
borda=np.minimum(cort-.5,prox)
lim=.12+1.7*np.exp(-np.clip(borda,0,9)/.55)+.5*ss(-9,-3,Z)
poro=(n-lim)*.24
ob=np.maximum(ob,np.minimum(poro,2.4-Y))+.02*n1
furo=np.maximum(np.sqrt(X**2+Y**2)-(1.98-.55*ss(-6,-14.2,Z)),-(Z+14.2)); ob=np.maximum(ob,-furo)
v,t=malha(ob,lo,d); obj('o',v,t,M['osso'],pai=eixo)
# fundo escuro dos poros
v,t=malha(np.maximum(np.maximum(np.abs(X)-W+.8,np.abs(Y-3.2)-.9),np.abs(Z+10)-6.8)+0*n1,lo,d); m,b=mat('med',(.50,.27,.15),Roughness=.55); obj('med',v,t,m,pai=eixo)
print('malhas ok',flush=True)
cam=bpy.data.cameras.new('c'); cam.lens=98; o=bpy.data.objects.new('c',cam); bpy.context.collection.objects.link(o); o.location=(0,-108,20); mira(o,(0.6,2,-5.2)); s.camera=o
luz((-30,-45,45),(0,0,-3),28,34000,(1,.95,.88)); luz((45,-30,15),(0,0,-5),30,11000,(.85,.92,1)); luz((10,40,45),(0,0,0),30,26000); luz((0,-60,-20),(0,0,-8),40,5000)
s.render.resolution_x=s.render.resolution_y=px; s.cycles.samples=am
import time
def render(nome): t0=time.time(); s.render.filepath=f'/home/claude/build/r/{nome}.png'; bpy.ops.render.render(write_still=True); print(nome,round(time.time()-t0,1),flush=True)
def etapa(n): pil.hide_render=n<2; coroa.hide_render=n<3
eixo.rotation_euler[2]=math.radians(-18)
def pos(i,p,c):
    for o,v,b in ((imp,i,-2.3),(pil,p,-2.3),(coroa,c,.15)): o.hide_render=v is None; o.location[2]=b+(v or 0)
if modo=='teste':
    pos(None,None,None); render('n0'); pos(9,None,None); render('na'); pos(0,6,None); render('nb')
else:
    pos(None,None,None); render('n0')
    r=s.render; r.use_border=True; r.use_crop_to_border=False; r.border_min_x,r.border_max_x,r.border_min_y,r.border_max_y=.28,.70,.16,1
    q=lambda n:1-(np.linspace(0,1,n))
    # implante: chega por cima e entra rosqueando
    N=20
    for k,u in enumerate(np.linspace(0,1,N)):
        z=16.5*(1-u)**1.5; imp.rotation_euler[2]=-z*1.15; pos(z,None,None); render(f'n1_{k:02d}')
    imp.rotation_euler[2]=0
    for k,u in enumerate(np.linspace(0,1,12)): pos(0,11*(1-ss(0,1,u)) if u<1 else 0,None); render(f'n2_{k:02d}')
    for k,u in enumerate(np.linspace(0,1,12)): pos(0,0,10*(1-ss(0,1,u)) if u<1 else 0); render(f'n3_{k:02d}')
