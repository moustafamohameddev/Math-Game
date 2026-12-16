# Blender headless: clay oil lamp healing with kintsugi gold. Renders one still per state.
# usage: blender -b -P lamp.py -- --states 0,1,...,33 --out DIR [--scale 0.5] [--samples 64]
import bpy, bmesh, math, sys, os, json
from mathutils import Vector
argv=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
def arg(n,d):
    return argv[argv.index(n)+1] if n in argv else d
STATES=[int(s) for s in arg('--states','0,14,33').split(',')]
OUT=os.path.abspath(arg('--out','out')); os.makedirs(OUT,exist_ok=True)
SCALE=float(arg('--scale','1')); SAMPLES=int(arg('--samples','64'))
HERE=os.path.dirname(os.path.abspath(__file__))
N=33
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene

# ---------- lamp mesh ----------
bm=bmesh.new()
bmesh.ops.create_uvsphere(bm,u_segments=128,v_segments=64,radius=1.0)
for v in bm.verts:
    x,y,z=v.co
    z*=0.5
    if z<-0.36: z=-0.36+(z+0.36)*0.15          # flat-ish foot
    v.co=Vector((x,y,z))
# open the top
top=[f for f in bm.faces if all(v.co.z>0.40 for v in f.verts)]
bmesh.ops.delete(bm,geom=top,context='FACES')
# spout toward -X: pull verts out in a narrow angular band, upper half
for v in bm.verts:
    x,y,z=v.co
    th=math.atan2(y,-x)        # 0 at -X
    w=math.exp(-(th/0.42)**2)
    hz=max(0.0,min(1.0,(z+0.25)/0.55))
    pull=0.95*w*hz**0.8
    v.co.x=x-pull
    v.co.y=y*(1-0.62*w*hz)
    v.co.z=z+0.10*w*hz*(pull)
me=bpy.data.meshes.new('lamp'); bm.to_mesh(me); bm.free()
lamp=bpy.data.objects.new('lamp',me); sc.collection.objects.link(lamp)
for p in me.polygons: p.use_smooth=True
sol=lamp.modifiers.new('sol','SOLIDIFY'); sol.thickness=0.06; sol.offset=-1
sub=lamp.modifiers.new('sub','SUBSURF'); sub.levels=1; sub.render_levels=2
# handle: partial torus at +X
bpy.ops.mesh.primitive_torus_add(major_radius=0.30,minor_radius=0.075,major_segments=64,minor_segments=24,location=(1.12,0,0.02),rotation=(math.pi/2,0,0))
han=bpy.context.active_object; han.name='handle'
bpy.ops.object.shade_smooth()
# wick
bpy.ops.mesh.primitive_cylinder_add(radius=0.045,depth=0.16,location=(-1.86,0,0.30),rotation=(0,0.35,0))
wick=bpy.context.active_object; wick.name='wick'

# ---------- materials ----------
def node(nt,t,**kw):
    n=nt.nodes.new(t)
    for k,v in kw.items(): setattr(n,k,v)
    return n
img=bpy.data.images.load(os.path.join(HERE,'cracks.png')); img.colorspace_settings.name='Non-Color'
mat=bpy.data.materials.new('clay'); mat.use_nodes=True; nt=mat.node_tree; L=nt.links
bsdf=nt.nodes['Principled BSDF']
tc=node(nt,'ShaderNodeTexCoord'); tc.object=lamp
mp=node(nt,'ShaderNodeMapping'); mp.inputs['Scale'].default_value=(0.275,0.275,0.625); mp.inputs['Location'].default_value=(0.5,0.5,0.5)
L.new(tc.outputs['Object'],mp.inputs['Vector'])
tR=node(nt,'ShaderNodeTexImage',image=img,projection='TUBE',interpolation='Linear')
tG=node(nt,'ShaderNodeTexImage',image=img,projection='TUBE',interpolation='Closest')
L.new(mp.outputs['Vector'],tR.inputs['Vector']); L.new(mp.outputs['Vector'],tG.inputs['Vector'])
sepR=node(nt,'ShaderNodeSeparateColor'); sepG=node(nt,'ShaderNodeSeparateColor')
L.new(tR.outputs['Color'],sepR.inputs['Color']); L.new(tG.outputs['Color'],sepG.inputs['Color'])
R=sepR.outputs['Red']
idv=node(nt,'ShaderNodeMath',operation='MULTIPLY'); idv.inputs[1].default_value=255
L.new(sepG.outputs['Green'],idv.inputs[0])
STATE=node(nt,'ShaderNodeValue'); STATE.name='STATE'
GLAZE=node(nt,'ShaderNodeValue'); GLAZE.name='GLAZE'
FRESH=node(nt,'ShaderNodeValue'); FRESH.name='FRESH'
st5=node(nt,'ShaderNodeMath',operation='ADD'); st5.inputs[1].default_value=0.5; L.new(STATE.outputs[0],st5.inputs[0])
healed=node(nt,'ShaderNodeMath',operation='LESS_THAN'); L.new(idv.outputs[0],healed.inputs[0]); L.new(st5.outputs[0],healed.inputs[1])
# fresh = |id-state|<0.5
dif=node(nt,'ShaderNodeMath',operation='SUBTRACT'); L.new(idv.outputs[0],dif.inputs[0]); L.new(STATE.outputs[0],dif.inputs[1])
ab=node(nt,'ShaderNodeMath',operation='ABSOLUTE'); L.new(dif.outputs[0],ab.inputs[0])
isf=node(nt,'ShaderNodeMath',operation='LESS_THAN'); isf.inputs[1].default_value=0.5; L.new(ab.outputs[0],isf.inputs[0])
fr=node(nt,'ShaderNodeMath',operation='MULTIPLY'); L.new(isf.outputs[0],fr.inputs[0]); L.new(FRESH.outputs[0],fr.inputs[1])
gold=node(nt,'ShaderNodeMath',operation='MULTIPLY'); L.new(R,gold.inputs[0]); L.new(healed.outputs[0],gold.inputs[1])
# clay colour: grey -> blue glaze
clay=node(nt,'ShaderNodeMix',data_type='RGBA'); clay.inputs['A'].default_value=(0.30,0.29,0.28,1); clay.inputs['B'].default_value=(0.05,0.16,0.42,1)
L.new(GLAZE.outputs[0],clay.inputs['Factor'])
# subtle clay mottling
noi=node(nt,'ShaderNodeTexNoise'); noi.inputs['Scale'].default_value=9; noi.inputs['Detail'].default_value=8
L.new(tc.outputs['Object'],noi.inputs['Vector'])
mott=node(nt,'ShaderNodeMix',data_type='RGBA',blend_type='MULTIPLY'); mott.inputs['Factor'].default_value=0.35
L.new(clay.outputs['Result'],mott.inputs['A']); L.new(noi.outputs['Color'],mott.inputs['B'])
crackcol=node(nt,'ShaderNodeMix',data_type='RGBA'); crackcol.inputs['A'].default_value=(0.012,0.012,0.014,1); crackcol.inputs['B'].default_value=(1.0,0.66,0.22,1)
L.new(healed.outputs[0],crackcol.inputs['Factor'])
base=node(nt,'ShaderNodeMix',data_type='RGBA'); L.new(R,base.inputs['Factor']); L.new(mott.outputs['Result'],base.inputs['A']); L.new(crackcol.outputs['Result'],base.inputs['B'])
L.new(base.outputs['Result'],bsdf.inputs['Base Color'])
L.new(gold.outputs[0],bsdf.inputs['Metallic'])
rough=node(nt,'ShaderNodeMapRange'); rough.inputs['To Min'].default_value=0.85; rough.inputs['To Max'].default_value=0.28
L.new(GLAZE.outputs[0],rough.inputs['Value'])
rmix=node(nt,'ShaderNodeMix'); L.new(gold.outputs[0],rmix.inputs['Factor']); L.new(rough.outputs['Result'],rmix.inputs['A']); rmix.inputs['B'].default_value=0.2
L.new(rmix.outputs['Result'],bsdf.inputs['Roughness'])
bsdf.inputs['Coat Weight'].default_value=0
L.new(GLAZE.outputs[0],bsdf.inputs['Coat Weight'])
bsdf.inputs['Emission Color'].default_value=(1.0,0.62,0.2,1)
em=node(nt,'ShaderNodeMath',operation='MULTIPLY_ADD'); em.inputs[1].default_value=3.0; em.inputs[2].default_value=0.9
L.new(fr.outputs[0],em.inputs[0])
em2=node(nt,'ShaderNodeMath',operation='MULTIPLY'); L.new(gold.outputs[0],em2.inputs[0]); L.new(em.outputs[0],em2.inputs[1])
L.new(em2.outputs[0],bsdf.inputs['Emission Strength'])
# bump: unhealed cracks sunk, clay grain
h1=node(nt,'ShaderNodeMath',operation='SUBTRACT'); h1.inputs[0].default_value=1; L.new(healed.outputs[0],h1.inputs[1])
h2=node(nt,'ShaderNodeMath',operation='MULTIPLY'); L.new(R,h2.inputs[0]); L.new(h1.outputs[0],h2.inputs[1])
h3=node(nt,'ShaderNodeMath',operation='MULTIPLY_ADD'); h3.inputs[1].default_value=-1.0; L.new(h2.outputs[0],h3.inputs[0])
L.new(noi.outputs['Fac'],h3.inputs[2])
bump=node(nt,'ShaderNodeBump'); bump.inputs['Strength'].default_value=0.35; bump.inputs['Distance'].default_value=0.02
L.new(h3.outputs[0],bump.inputs['Height']); L.new(bump.outputs['Normal'],bsdf.inputs['Normal'])
for o in (lamp,wick): o.data.materials.append(mat)
hmat=mat.copy(); hmat.name='handle'
for n in hmat.node_tree.nodes:
    if n.type=='TEX_IMAGE': n.extension='CLIP'
    if n.type=='MAPPING': n.inputs['Location'].default_value=(50,50,50)
han.data.materials.append(hmat)
wm=bpy.data.materials.new('wick'); wm.use_nodes=True; wm.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(0.02,0.015,0.01,1)
wick.data.materials.clear(); wick.data.materials.append(wm)

# ---------- table ----------
bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-0.37))
tab=bpy.context.active_object
tm=bpy.data.materials.new('table'); tm.use_nodes=True; tn=tm.node_tree; tb=tn.nodes['Principled BSDF']
wv=node(tn,'ShaderNodeTexWave'); wv.inputs['Scale'].default_value=0.35; wv.inputs['Distortion'].default_value=6; wv.inputs['Detail'].default_value=6
cr=node(tn,'ShaderNodeValToRGB'); cr.color_ramp.elements[0].color=(0.035,0.02,0.012,1); cr.color_ramp.elements[1].color=(0.09,0.055,0.03,1)
tn.links.new(wv.outputs['Fac'],cr.inputs['Fac']); tn.links.new(cr.outputs['Color'],tb.inputs['Base Color'])
tb.inputs['Roughness'].default_value=0.62
tab.data.materials.append(tm)

# ---------- world sky gradient (night -> dawn) ----------
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; wn=w.node_tree
wbg=wn.nodes['Background']
wtc=node(wn,'ShaderNodeTexCoord'); wsep=node(wn,'ShaderNodeSeparateXYZ'); wn.links.new(wtc.outputs['Generated'],wsep.inputs[0])
wmr=node(wn,'ShaderNodeMapRange'); wmr.inputs['From Min'].default_value=-0.02; wmr.inputs['From Max'].default_value=0.55
wn.links.new(wsep.outputs['Z'],wmr.inputs['Value'])
ramp=node(wn,'ShaderNodeValToRGB'); ramp.name='SKYRAMP'
ramp.color_ramp.elements.new(0.25)
wn.links.new(wmr.outputs['Result'],ramp.inputs['Fac']); wn.links.new(ramp.outputs['Color'],wbg.inputs['Color'])
wbg.inputs['Strength'].default_value=1.0
# ---------- lights ----------
ld=bpy.data.lights.new('flame','POINT'); ld.color=(1.0,0.62,0.28); ld.shadow_soft_size=0.08
fl=bpy.data.objects.new('flame',ld); fl.location=(-1.95,0,0.62); sc.collection.objects.link(fl)
kd=bpy.data.lights.new('key','AREA'); kd.size=6; kd.color=(0.55,0.65,1.0)
key=bpy.data.objects.new('key',kd); key.location=(8,-3,7); key.rotation_euler=(0,math.radians(50),math.radians(-20)); sc.collection.objects.link(key)
key.rotation_euler=(Vector((0,0,0))-key.location).to_track_quat('-Z','Y').to_euler()
rd=bpy.data.lights.new('rim','AREA'); rd.size=4; rd.color=(1.0,0.8,0.6)
rim=bpy.data.objects.new('rim',rd); rim.location=(6,4,3); sc.collection.objects.link(rim)
rim.rotation_euler=(Vector((0,0,0))-rim.location).to_track_quat('-Z','Y').to_euler()
fillD=bpy.data.lights.new('fill','AREA'); fillD.size=8; fillD.color=(0.7,0.75,0.9)
fill=bpy.data.objects.new('fill',fillD); fill.location=(-6,-9,4); sc.collection.objects.link(fill)
fill.rotation_euler=(Vector((0,0,0))-fill.location).to_track_quat('-Z','Y').to_euler()

# ---------- camera ----------
cd=bpy.data.cameras.new('cam'); cd.lens=35; cd.sensor_fit='VERTICAL'; cd.sensor_height=36
cd.dof.use_dof=True; cd.dof.aperture_fstop=4.0
cam=bpy.data.objects.new('cam',cd); sc.collection.objects.link(cam); sc.camera=cam
cam.location=(-0.15,-7.0,2.0)
target=Vector((-0.15,0,1.14))
cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler()
cd.dof.focus_distance=(Vector((-0.4,0,0))-cam.location).length
lamp.rotation_euler=(0,0,math.radians(-18)); han.rotation_euler.z=0
# parent handle & wick to lamp so they rotate together
for o in (han,wick):
    o.parent=lamp; o.matrix_parent_inverse=lamp.matrix_world.inverted()

# ---------- render settings ----------
sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=SAMPLES
sc.cycles.use_denoising=False
try: pass
except Exception as e: print('denoiser',e)
sc.render.resolution_x=1080; sc.render.resolution_y=1920; sc.render.resolution_percentage=int(SCALE*100)
sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'; sc.view_settings.exposure=0.4
sc.render.image_settings.file_format='JPEG'; sc.render.image_settings.quality=94
sc.cycles.max_bounces=6
sc.cycles.use_adaptive_sampling=True; sc.cycles.adaptive_threshold=0.02
sc.cycles.sample_clamp_indirect=4

def ease(x): return x*x*(3-2*x)
# wick screen position for 2D flame overlay
from bpy_extras.object_utils import world_to_camera_view
bpy.context.view_layer.update()
tip=fl.matrix_world.translation.copy(); tip.z=0.43
tipw=wick.matrix_world @ Vector((0,0,0.08))
co=world_to_camera_view(sc,cam,tipw)
json.dump({'wick':[co.x*1080,(1-co.y)*1920]},open(os.path.join(OUT,'wick.json'),'w'))
fl.location=tipw+Vector((0,0,0.22))
for s in STATES:
    p=s/N; d=ease(p)
    for M in (mat,hmat):
        M.node_tree.nodes['STATE'].outputs[0].default_value=s
        M.node_tree.nodes['GLAZE'].outputs[0].default_value=ease(min(1,p*1.05))
        M.node_tree.nodes['FRESH'].outputs[0].default_value=1.0 if 0<s<N else 0.0
    nt.nodes['FRESH'].outputs[0].default_value=1.0 if 0<s<N else 0.0
    ld.energy=30+60*d
    kd.energy=420+200*d; kd.color=(0.55+0.45*d,0.62+0.2*d,1.0-0.35*d)
    rd.energy=40+260*d
    fillD.energy=45+40*d
    r=ramp.color_ramp.elements
    r[0].color=(0.010+0.75*d,0.012+0.36*d,0.030+0.08*d,1)   # horizon
    r[1].color=(0.008+0.30*d,0.010+0.20*d,0.028+0.14*d,1)
    r[2].color=(0.002+0.03*d,0.003+0.06*d,0.012+0.14*d,1)   # zenith
    wbg.inputs['Strength'].default_value=1.0
    sc.render.filepath=os.path.join(OUT,'s%02d.jpg'%s)
    bpy.ops.render.render(write_still=True)
    print('RENDERED',s,flush=True)
