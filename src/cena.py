import bpy,numpy as np,math,sys
from dentes import *
def limpar():
    bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene; s.render.engine='CYCLES'; c=s.cycles; c.device='CPU'; c.use_denoising=True; c.use_adaptive_sampling=True; c.adaptive_threshold=.03; c.max_bounces=6; c.transparent_max_bounces=4; c.caustics_reflective=False; c.caustics_refractive=False
    s.render.film_transparent=True; s.render.threads_mode='AUTO'; s.render.use_persistent_data=True; s.view_settings.view_transform='AgX'; s.view_settings.look='AgX - Medium High Contrast'; s.view_settings.exposure=-.25
    s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA'
    w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.75,.84,1,1); w.node_tree.nodes['Background'].inputs[1].default_value=.45
    return s
def luz(loc,alvo,tam,en,cor=(1,1,1)):
    l=bpy.data.lights.new('l','AREA'); l.size=tam; l.energy=en; l.color=cor; o=bpy.data.objects.new('l',l); bpy.context.collection.objects.link(o); o.location=loc; mira(o,alvo); return o
def mira(o,alvo):
    from mathutils import Vector
    o.rotation_euler=(Vector(alvo)-Vector(o.location)).to_track_quat('-Z','Y').to_euler()
def obj(nome,v,t,m,cor=None,loc=(0,0,0),rot=0,pai=None,esc=1):
    me=bpy.data.meshes.new(nome); n=len(t); me.vertices.add(len(v)); me.vertices.foreach_set('co',np.asarray(v,'f4').ravel()); me.loops.add(n*3); me.loops.foreach_set('vertex_index',np.asarray(t,'i4').ravel()); me.polygons.add(n); me.polygons.foreach_set('loop_start',np.arange(0,n*3,3,dtype='i4')); me.update(calc_edges=True)
    me.polygons.foreach_set('use_smooth',np.ones(n,bool))
    if cor is not None: a=me.attributes.new('Col','FLOAT_COLOR','POINT'); a.data.foreach_set('color',cor.ravel())
    me.materials.append(m); o=bpy.data.objects.new(nome,me); bpy.context.collection.objects.link(o); o.location=loc; o.rotation_euler[2]=rot; o.scale=(esc,)*3
    if pai: o.parent=pai
    return o
def mat(nome,cor,**k):
    m=bpy.data.materials.new(nome); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*cor,1)
    for a,v in k.items(): b.inputs[a.replace('_',' ')].default_value=v
    return m,b
def relevo(m,b,esc,forca,dist=.05,det=3):
    n=m.node_tree; t=n.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=esc; t.inputs['Detail'].default_value=det; g=n.nodes.new('ShaderNodeTexCoord'); n.links.new(g.outputs['Object'],t.inputs['Vector']); p=n.nodes.new('ShaderNodeBump'); p.inputs['Strength'].default_value=forca; p.inputs['Distance'].default_value=dist; n.links.new(t.outputs['Fac'] if 'Fac' in t.outputs else t.outputs[0],p.inputs['Height']); n.links.new(p.outputs[0],b.inputs['Normal']); return t
def mat_dente(nome,base,ponta,colo,raiz=(.72,.52,.27),sulco=(.42,.25,.10),fs=.6):
    m,b=mat(nome,base,Roughness=.2,Subsurface_Weight=.35,Subsurface_Scale=.9,Coat_Weight=.35,Coat_Roughness=.08,IOR=1.6); b.inputs['Subsurface Radius'].default_value=(1.0,.75,.5)
    n=m.node_tree; N=n.nodes; L=n.links; at=N.new('ShaderNodeAttribute'); at.attribute_name='Col'; s=N.new('ShaderNodeSeparateColor'); L.new(at.outputs['Color'],s.inputs[0])
    r=N.new('ShaderNodeValToRGB'); e=r.color_ramp.elements; e[0].position=0; e[0].color=(*colo,1); e[1].position=1; e[1].color=(*ponta,1); x=e.new(.42); x.color=(*base,1); L.new(s.outputs[1],r.inputs[0])
    def mix(f,a,c2,esc=None):
        k=N.new('ShaderNodeMix'); k.data_type='RGBA'
        if esc is not None: q=N.new('ShaderNodeMath'); q.operation='MULTIPLY'; q.inputs[1].default_value=esc; L.new(f,q.inputs[0]); f=q.outputs[0]
        L.new(f,k.inputs[0]); 
        for i,vv in ((6,a),(7,c2)):
            if isinstance(vv,tuple): k.inputs[i].default_value=(*vv,1)
            else: L.new(vv,k.inputs[i])
        return k.outputs[2]
    c1=mix(s.outputs[2],r.outputs[0],sulco,fs)
    tx=relevo(m,b,.9,.05,.05); rr=N.new('ShaderNodeValToRGB'); rr.color_ramp.elements[0].color=(*[q*.72 for q in raiz],1); rr.color_ramp.elements[1].color=(*[min(1,q*1.15) for q in raiz],1); L.new(tx.outputs[0],rr.inputs[0])
    L.new(mix(s.outputs[0],rr.outputs[0],c1),b.inputs['Base Color'])
    g=N.new('ShaderNodeMapRange'); g.inputs[3].default_value=.5; g.inputs[4].default_value=.17; L.new(s.outputs[0],g.inputs[0]); L.new(g.outputs[0],b.inputs['Roughness'])
    q=N.new('ShaderNodeMath'); q.operation='MULTIPLY'; q.inputs[1].default_value=.45; L.new(s.outputs[0],q.inputs[0]); L.new(q.outputs[0],b.inputs['Coat Weight']); return m
def materiais():
    M={}
    M['nat']=mat_dente('nat',(.76,.65,.45),(.74,.70,.60),(.66,.47,.24))
    M['novo']=mat_dente('novo',(.84,.77,.62),(.80,.79,.73),(.78,.66,.46),sulco=(.6,.45,.25),fs=.3)
    M['amar']=mat_dente('amar',(.74,.57,.31),(.74,.65,.46),(.64,.43,.18))
    M['branco']=mat_dente('branco',(.90,.88,.82),(.88,.89,.88),(.86,.81,.70),sulco=(.65,.52,.34),fs=.3)
    m,b=mat('geng',(.62,.20,.19),Roughness=.3,Subsurface_Weight=.4,Subsurface_Scale=1.6,Coat_Weight=.55,Coat_Roughness=.16); b.inputs['Subsurface Radius'].default_value=(1,.3,.2); t=relevo(m,b,2.6,.28,.18,4)
    n=m.node_tree; r=n.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.3; r.color_ramp.elements[0].color=(.50,.085,.085,1); r.color_ramp.elements[1].position=.75; r.color_ramp.elements[1].color=(.66,.20,.18,1); t2=n.nodes.new('ShaderNodeTexNoise'); t2.inputs['Scale'].default_value=.35; g=n.nodes.new('ShaderNodeTexCoord'); n.links.new(g.outputs['Object'],t2.inputs[0]); n.links.new(t2.outputs[0],r.inputs[0]); n.links.new(r.outputs[0],b.inputs['Base Color']); M['geng']=m
    m,b=mat('resina',(.66,.25,.25),Roughness=.22,Subsurface_Weight=.25,Subsurface_Scale=1.,Coat_Weight=.6,Coat_Roughness=.08); relevo(m,b,1.2,.08,.1); M['resina']=m
    m,b=mat('osso',(.74,.53,.31),Roughness=.6,Subsurface_Weight=.2,Subsurface_Scale=.8); b.inputs['Subsurface Radius'].default_value=(1,.6,.35); relevo(m,b,4,.2,.08); M['osso']=m
    m,b=mat('tit',(.46,.47,.50),Metallic=1.,Roughness=.36); relevo(m,b,22,.12,.02); M['tit']=m
    m,b=mat('liso',(.62,.62,.64),Metallic=1.,Roughness=.2); M['liso']=m
    m,b=mat('ouro',(.80,.58,.25),Metallic=1.,Roughness=.24); M['ouro']=m
    return M
def torno(p,n=96,rosca=None):
    a=np.linspace(0,2*np.pi,n,endpoint=False); p=np.array(p,'f4'); v=np.stack([np.outer(p[:,0],np.cos(a)),np.outer(p[:,0],np.sin(a)),np.repeat(p[:,1:2],n,1)],-1)
    if rosca is not None: r=rosca(p[:,1][:,None],a[None]); v[...,0]*=r; v[...,1]*=r
    t=[]; i=np.arange(n); j=(i+1)%n
    for k in range(len(p)-1): A,B,C,D=k*n+i,k*n+j,(k+1)*n+j,(k+1)*n+i; t+= [np.stack([A,C,B],1),np.stack([A,D,C],1)]
    return v.reshape(-1,3),np.concatenate(t)
def implante():
    L=12; z=-np.linspace(0,L,900); t=-z/L; r=2.12-.62*ss(.3,1,t); 
    def ro(zz,a): 
        t=-zz/L; f=np.mod(-zz/.95-a/(2*np.pi),1); d=np.abs(f-.5)*2; am=.2*ss(.1,.17,t)*(1-ss(.93,1,t)); micro=.03*np.abs(np.mod(-zz/.3,1)-.5)*(t<.1)*(t>.02); return 1+am*np.clip(1-d*1.25,0,1)**.75-.10*(t>.12)+micro
    r=np.where(t>.94,r*np.sqrt(np.clip(1-((t-.94)/.062)**2,0,1)),r)
    p=[(1.25,-1.5),(1.25,0),(2.0,.0)]+[(max(a,.001),b) for a,b in zip(r,z)]
    v,q=torno(p,128,ro); return v,q[:, ::-1]
PILAR=[(.0,-1.4),(1.2,-1.4),(1.22,0),(1.9,.02),(2.35,1.0),(2.75,1.75),(2.75,2.0),(2.35,2.15),(1.95,5.2),(1.75,5.45),(1.0,5.47),(.95,5.0),(0,5.0)]
def suave_perfil(p,k=6):
    p=np.array(p,'f4'); q=[p[0]]
    for i in range(1,len(p)-1):
        a,b,c=p[i-1],p[i],p[i+1]; ra=min(.12,np.linalg.norm(b-a)*.4); rb=min(.12,np.linalg.norm(c-b)*.4); u=b+(a-b)/max(np.linalg.norm(a-b),1e-6)*ra; w=b+(c-b)/max(np.linalg.norm(c-b),1e-6)*rb
        for s in np.linspace(0,1,k): q.append((1-s)**2*u+2*s*(1-s)*b+s*s*w)
    return q+[p[-1]]
