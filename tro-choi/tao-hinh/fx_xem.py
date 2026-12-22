"""Chụp xem thử các GLB fx_*.glb (nhập lại file thật): co | co+pro | co+pro+toi, cộng sáng, ra fx-xem/<ten>.png (xiên) và <ten>_tren.png (nhìn từ trên).
Chạy: fx.sh xem [tên...]"""
import sys, os, math
H = os.path.dirname(os.path.abspath(__file__)); sys.dont_write_bytecode = True
sys.path[:0] = [os.path.normpath(os.path.join(H, '..', '..', 'hoa-than', 'nguon'))]
from khoi import *
MD = os.path.normpath(os.path.join(H, '..', 'public', 'model')); OUT = os.path.join(H, 'fx-xem'); os.makedirs(OUT, exist_ok=True)
CO_HUONG = ('tocdo', 'rong')
TINT = {'co': (1.0, .55, .15), 'pro': (.2, .8, 1.0), 'toi': (1.0, .25, .85)}
def vl(tint, he=1.15):
    m = bpy.data.materials.new('x'); m.use_nodes = True; N = m.node_tree.nodes; K = m.node_tree.links; N.clear()
    a = N.new('ShaderNodeVertexColor'); a.layer_name = ''
    mul = N.new('ShaderNodeVectorMath'); mul.operation = 'MULTIPLY'; mul.inputs[1].default_value = tint
    em = N.new('ShaderNodeEmission'); em.inputs['Strength'].default_value = he
    tr = N.new('ShaderNodeBsdfTransparent'); ad = N.new('ShaderNodeAddShader'); o = N.new('ShaderNodeOutputMaterial')
    K.new(a.outputs['Color'], mul.inputs[0]); K.new(mul.outputs[0], em.inputs['Color']); K.new(em.outputs[0], ad.inputs[0]); K.new(tr.outputs[0], ad.inputs[1]); K.new(ad.outputs[0], o.inputs['Surface'])
    try: m.surface_render_method = 'BLENDED'
    except Exception: m.blend_method = 'BLEND'
    m.use_backface_culling = False; return m, a
def chup(ten, tren):
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; huong = ten in CO_HUONG
    sc.world = bpy.data.worlds.new('w'); sc.world.use_nodes = True; sc.world.node_tree.nodes['Background'].inputs[0].default_value = (.012, .014, .02, 1)
    for k in range(3):
        before = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=os.path.join(MD, 'fx_%s.glb' % ten)); new = [o for o in bpy.data.objects if o not in before]
        off = Vector((0, (k-1)*(2.4 if huong else 0), 0)) if huong else Vector(((k-1)*2.5, 0, 0))
        if huong: off = Vector((0, (k-1)*2.4, 0))
        for o in new:
            nm = o.name.split('.')[0]
            if o.type == 'EMPTY' and o.parent is None:
                if nm not in TINT: continue
                lv = ('co', 'pro', 'toi').index(nm)
                if lv > k: bpy.data.objects.remove(o); continue
                o.location += off; o['lv'] = nm
        for o in list(bpy.data.objects):
            if o.type == 'MESH' and o.parent is not None and o.parent.name in bpy.data.objects:
                nm = o.parent.name.split('.')[0]
                if 'lv' in o.parent.keys() and not o.get('m'):
                    m, a = vl(TINT[nm]); a.layer_name = o.data.color_attributes[0].name if o.data.color_attributes else ''; o.data.materials.clear(); o.data.materials.append(m); o['m'] = 1
        for o in list(bpy.data.objects):
            if o.type == 'MESH' and o.parent is None: bpy.data.objects.remove(o)
    # vòng chuẩn bán kính 1 và (nếu có hướng) trục X
    m, _ = vl((.25, .3, .45), 1.0)
    for k in range(3):
        c = vanh(1.0, .008, 80, 4); xf(c, (0, (k-1)*2.4, 0) if huong else ((k-1)*2.5, 0, 0)); c.data.materials.append(m)
    sc.render.engine = 'BLENDER_EEVEE'; sc.view_settings.view_transform = 'Standard'; sc.render.film_transparent = False
    cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); sc.collection.objects.link(cam); sc.camera = cam
    cam.data.type = 'ORTHO' if tren else 'PERSP'
    if huong:
        if tren: cam.location = (2.8, 0, 12); cam.rotation_euler = (0, 0, -math.pi/2); cam.data.ortho_scale = 9.2; sc.render.resolution_x, sc.render.resolution_y = 1500, 1150
        else:
            cam.location = (3, -9.5, 8.5); cam.data.lens = 36; sc.render.resolution_x, sc.render.resolution_y = 1800, 900
            cam.rotation_euler = (Vector((3, 0, .4))-Vector(cam.location)).to_track_quat('-Z', 'Y').to_euler()
    else:
        if tren: cam.location = (0, 0, 12); cam.rotation_euler = (0, 0, 0); cam.data.ortho_scale = 7.8; sc.render.resolution_x, sc.render.resolution_y = 1800, 700
        else:
            cam.location = (0, -8.6, 5.2); cam.data.lens = 36; sc.render.resolution_x, sc.render.resolution_y = 1800, 760
            cam.rotation_euler = (Vector((0, 0, .75))-Vector(cam.location)).to_track_quat('-Z', 'Y').to_euler()
    sc.render.filepath = os.path.join(OUT, ten+('_tren' if tren else '')+'.png'); bpy.ops.render.render(write_still=True)
chon = sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
for ten in chon or ['nen', 'hat', 'nhiet', 'trangthai', 'mol', 'tocdo', 'cotap', 'noinang', 'rong']:
    for tren in (False, True): chup(ten, tren)
    print('XONG', ten)
