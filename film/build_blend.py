"""Offline campus export. Run in a separate factory-startup Blender background process."""
import base64
from collections import defaultdict
import json
from pathlib import Path
import sys

import bpy
import math
import numpy as np
from mathutils import Vector, Matrix

if not bpy.app.background:
    raise RuntimeError("Use a new Blender background process, never an open editing session.")
source = Path(__file__).resolve().parent / "temp" / "model" / "scene.json"
data = json.loads(source.read_text(encoding="utf8"))
dest = Path(sys.argv[sys.argv.index("--") + 1]).resolve()
if dest.exists():
    raise FileExistsError(dest)
dest.parent.mkdir(exist_ok=True, parents=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.unit_settings.system = 'METRIC'
sys.path.insert(0,str(Path(__file__).resolve().parent))
from solar_keys import School,purpose
school=School(scene,data)
bpy.data.texts.new('空间通行检查.json').write(json.dumps(data['fabric'],ensure_ascii=False,separators=(',',':')))
scene.render.engine = 'CYCLES'
scene.cycles.samples = 96
scene.cycles.adaptive_threshold = .013
scene.cycles.transparent_max_bounces = 28
scene.cycles.use_denoising = True
scene.cycles.max_bounces = 7
scene.cycles.diffuse_bounces = 4
scene.cycles.glossy_bounces = 3
scene.cycles.sample_clamp_indirect = 9
scene.render.resolution_x, scene.render.resolution_y = 1920, 1080
scene.render.resolution_percentage = 100
scene.view_settings.view_transform = 'AgX'
scene.view_settings.look = 'AgX - Medium High Contrast'
scene.view_settings.exposure = .28
scene.render.image_settings.file_format = 'PNG'
scene.world = bpy.data.worlds.new('环境光')
scene.world.use_nodes = True
bg = scene.world.node_tree.nodes.get('Background')
scan_dir = Path(__file__).resolve().parents[1] / 'sangzhi-campus' / 'dist' / 'materials'
scans = {}


def image_file(filename, raw=False):
    if filename not in scans:
        path = scan_dir / filename
        img = bpy.data.images.load(str(path), check_existing=False)
        if raw:
            img.colorspace_settings.name = 'Non-Color'
        img.pack()
        img.filepath = '//' + path.name
        scans[filename] = img
    return scans[filename]


def node(t, kind, x, y):
    n = t.nodes.new('ShaderNode' + kind)
    n.location = (x, y)
    return n


def connect(t, prop, value):
    if isinstance(value, bpy.types.NodeSocket):
        t.links.new(value, prop)
    else:
        prop.default_value = value


def op(t, kind, a, b, x, y):
    n = node(t, 'Math', x, y)
    n.operation = kind
    connect(t, n.inputs[0], a)
    connect(t, n.inputs[1], b)
    return n.outputs[0]


def mix(t, kind, f, a, b, x, y):
    n = node(t, 'MixRGB', x, y)
    n.blend_type = kind
    for i, v in enumerate([f, a, b]):
        connect(t, n.inputs[i], v)
    return n.outputs[0]


def scale(t, vec, size, x, y):
    n = node(t, 'VectorMath', x, y)
    n.operation = 'MULTIPLY'
    connect(t, n.inputs[0], vec)
    n.inputs[1].default_value = size
    return n.outputs[0]


def scan(t, vec, name, suffix, x, y, planar=False):
    n = node(t, 'TexImage', x, y)
    n.image = image_file(name + '_' + suffix + '.jpg', suffix != 'Diffuse')
    if not planar:
        n.projection = 'BOX'
        n.projection_blend = .12
    t.links.new(vec, n.inputs[0])
    return n.outputs[0]


def height_normal(t, bsdf, height, distance, strength, under=None):
    n = node(t, 'Bump', -244, -304)
    n.inputs['Distance'].default_value = distance
    n.inputs['Strength'].default_value = strength
    if under is not None:
        t.links.new(under, n.inputs['Normal'])
    t.links.new(height, n.inputs['Height'])
    t.links.new(n.outputs[0], bsdf.inputs['Normal'])


def grain(t, pos, freq, x, y):
    n = node(t, 'TexNoise', x, y)
    t.links.new(pos, n.inputs['Vector'])
    n.inputs['Scale'].default_value = freq
    n.inputs['Detail'].default_value = 5.5
    n.inputs['Roughness'].default_value = .68
    return n.outputs[0]


# Limit the sun disk in the sky photograph. The scene sun provides direction.
wt = scene.world.node_tree
env = node(wt, 'TexEnvironment', -760, 150)
env.image = image_file('detail/kloofendal_48d_partly_cloudy_puresky_4k.hdr')
# Map the visible sky to the same azimuth as the directional key. The
# equirectangular image peak is at pixel (2437, 479) in the 4096 x 2048 HDR.
sky_coord = node(wt, 'TexCoord', -1410, 150)
sky_rotate = node(wt, 'VectorRotate', -1124, 150)
sky_rotate.rotation_type = 'AXIS_ANGLE'
sky_rotate.inputs['Axis'].default_value = (0, 0, 1)
sky_rotate.inputs['Angle'].default_value = 2.04814
wt.links.new(sky_coord.outputs['Generated'], sky_rotate.inputs['Vector'])
wt.links.new(sky_rotate.outputs[0], env.inputs[0])
limit = node(wt, 'VectorMath', -360, 150)
limit.operation = 'MINIMUM'
limit.inputs[1].default_value = (4, 4, 4)
wt.links.new(env.outputs[0], limit.inputs[0])
wt.links.new(limit.outputs[0], bg.inputs[0])
bg.inputs[1].default_value = 1.23
bg.location = (0, 150)
wt.nodes.get('World Output').location = (320, 150)


def paving(t, base, bsdf):
    pos = node(t, 'TexCoord', -2490, -270).outputs['Object']
    channels = node(t, 'SeparateXYZ', -2110, 620)
    t.links.new(base, channels.inputs[0])
    r, g, b = channels.outputs
    green = op(t, 'GREATER_THAN', op(t, 'SUBTRACT', g, r, -1920, 690), .075, -1710, 690)
    road = op(t, 'GREATER_THAN', op(t, 'SUBTRACT', b, r, -1920, 510), .026, -1710, 510)
    layers = []
    for j, (name, width, gain) in enumerate([('concrete_pavement', 4, 4.7), ('asphalt_02', 3.5, 7.2), ('aerial_grass_rock', 8, 4.25)]):
        y = 270 - j*580
        vec = scale(t, pos, (1/width, 1/width, 1), -2180, y)
        tex = scan(t, vec, name, 'Diffuse', -1960, y, True)
        rough = scan(t, vec, name, 'Rough', -1630, y, True)
        normal = scan(t, vec, name, 'nor_gl', -1300, y, True)
        layers.append([op(t, 'MULTIPLY', tex, gain, -1610, y-302), rough, normal])
    pattern, roughness, normals = [
        mix(t, 'MIX', green, mix(t, 'MIX', road, a, b, -980, 300-j*350), c, -744, 300-j*350)
        for j, (a, b, c) in enumerate(zip(*layers))
    ]
    normal = node(t, 'NormalMap', -425, -530)
    normal.inputs[0].default_value = .63
    t.links.new(normals, normal.inputs[1])
    t.links.new(normal.outputs[0], bsdf.inputs['Normal'])
    t.links.new(roughness, bsdf.inputs['Roughness'])
    stain = grain(t, pos, .32, -1120, 830)
    worn = mix(t, 'MULTIPLY', .52, pattern, stain, -594, 674)
    shade = mix(t, 'MULTIPLY', .87, base, worn, -314, 433)
    t.links.new(shade, bsdf.inputs['Base Color'])


def water_shader(tree, bsdf):
    # A metre-based UV strip follows the bends, so the flow does not slide across banks.
    uv = node(tree, 'UVMap', -2100, 0)
    uv.uv_map = '河道米坐标'
    waves = []
    for k, (speed, stretch, scale_noise) in enumerate([(.86, (.55, 2.45, 1), 1.7), (.55, (1.32, 3.62, 1), 2.13)]):
        y = 240 - k*620
        move = node(tree, 'VectorMath', -1840, y)
        move.operation = 'ADD'
        move.label = '水流位移 · %.2f m/s' % speed
        tree.links.new(uv.outputs[0], move.inputs[0])
        # Ordinary keyframes work with Python auto-execution disabled.
        for f in range(1, 251, 5):
            move.inputs[1].default_value = (-(f-1)*speed/24, 0, 0)
            move.inputs[1].keyframe_insert('default_value', frame=f, index=0)
        coords = scale(tree, move.outputs[0], stretch, -1570, y)
        waves.append(grain(tree, coords, scale_noise, -1290, y))
    rough = op(tree, 'MULTIPLY', waves[1], .34, -970, -384)
    crest = op(tree, 'ADD', waves[0], rough, -722, -260)
    color = mix(tree, 'MIX', waves[0], (.009, .058, .054, 1), (.068, .194, .147, 1), -690, 500)
    tree.links.new(color, bsdf.inputs['Base Color'])
    bsdf.inputs['IOR'].default_value = 1.333
    bsdf.inputs['Specular IOR Level'].default_value = .78
    bsdf.inputs['Roughness'].default_value = .112
    bsdf.inputs['Coat Weight'].default_value = .24
    bsdf.inputs['Coat Roughness'].default_value = .12
    height_normal(tree, bsdf, crest, .042, .56)


collections = {}
roots = {}
bounds = defaultdict(list)
plant_samples = set()
materials = {}
shape_cache = {}


def xyz(v):
    return Vector((v[0], -v[2], v[1]))


def collection(key):
    if key not in collections:
        coll = bpy.data.collections.new(key)
        scene.collection.children.link(coll)
        collections[key] = coll
    return collections[key]


def link(name, geometry, location):
    group, _, part = name.partition('/')
    ob = bpy.data.objects.new(part if group.startswith('植物') else name, geometry)
    collection(group).objects.link(ob)
    ob.location = location
    if group not in ('场地', '城镇', '沿河', '室内模块') and not group.startswith('植物'):
        bounds[group].append(ob)
    if group.startswith('植物') and group not in plant_samples:
        ob.asset_mark()
        plant_samples.add(group)
    return ob


def shader(kind):
    if kind in materials:
        return materials[kind]
    mat = bpy.data.materials.new(kind)
    mat.use_nodes = True
    tree = mat.node_tree
    bsdf = tree.nodes.get('Principled BSDF')
    rgb = tree.nodes.new('ShaderNodeVertexColor')
    rgb.layer_name = 'Albedo'
    rgb.location = (-980, 450)
    tree.links.new(rgb.outputs['Color'], bsdf.inputs['Base Color'])
    rough, metallic = {'窗玻璃': (.1, .012), '拉丝钢': (.27, .8), '木门': (.46, 0), '雕塑金属': (.285, .64),
                       '叶片': (.63, 0), '屋顶球面': (.39, .45),
                       '池水': (.17, .13)}.get(kind, (.74, .012))
    bsdf.inputs['Roughness'].default_value = rough
    bsdf.inputs['Metallic'].default_value = metallic
    if kind == '教室窗玻璃':
        # Closed glazing solids have two physical boundaries. Direct shadows
        # use tinted straight-through transport instead of refractive caustics.
        for link in list(bsdf.inputs['Base Color'].links):tree.links.remove(link)
        bsdf.inputs['Base Color'].default_value=(.976,.994,.991,1)
        bsdf.inputs['Transmission Weight'].default_value=1
        bsdf.inputs['IOR'].default_value=1.52
        bsdf.inputs['Roughness'].default_value=.045
        path=tree.nodes.new('ShaderNodeLightPath')
        path.location=(-430,-220)
        straight=tree.nodes.new('ShaderNodeBsdfTransparent')
        straight.location=(75,-198)
        straight.inputs[0].default_value=(.935,.952,.947,1)
        split=tree.nodes.new('ShaderNodeMixShader')
        split.location=(336,160)
        tree.links.new(path.outputs['Is Shadow Ray'],split.inputs[0])
        tree.links.new(bsdf.outputs[0],split.inputs[1])
        tree.links.new(straight.outputs[0],split.inputs[2])
        output=tree.nodes.get('Material Output')
        output.location=(588,160)
        tree.links.new(split.outputs[0],output.inputs['Surface'])
    if kind == '教室吊灯':
        bsdf.inputs['Emission Color'].default_value = (.98,.958,.87,1)
        bsdf.inputs['Emission Strength'].default_value = 4.65
    if kind == '室内陈设':
        bsdf.inputs['Roughness'].default_value = .54
        detail = grain(tree,node(tree,'TexCoord',-1420,-220).outputs['Object'],68,-1010,-220)
        height_normal(tree,bsdf,detail,.00087,.185)
    if kind == '羽毛球馆运动地胶':
        pos=node(tree,'NewGeometry',-1880,-155).outputs['Position']
        wipe=grain(tree,scale(tree,pos,(1.85,.87,1.),-1630,70),1.14,-1340,58)
        grit=grain(tree,pos,137,-1280,-312)
        rough=op(tree,'ADD',.214,op(tree,'MULTIPLY',wipe,.316,-963,-46),-725,-61)
        tree.links.new(rough,bsdf.inputs['Roughness'])
        fade=op(tree,'ADD',.41,op(tree,'MULTIPLY',wipe,.689,-986,217),-750,237)
        tree.links.new(mix(tree,'MULTIPLY',1,rgb.outputs[0],fade,-514,315),bsdf.inputs['Base Color'])
        bsdf.inputs['Coat Weight'].default_value=.29
        bsdf.inputs['Coat Roughness'].default_value=.263
        height_normal(tree,bsdf,grit,.00032,.20)
    if kind == '球馆模压塑料':
        bsdf.inputs['Metallic'].default_value=0.
        bsdf.inputs['Roughness'].default_value=.351
        bsdf.inputs['Coat Weight'].default_value=.21
        bsdf.inputs['Coat Roughness'].default_value=.224
    if kind == '水磨石':
        pos = node(tree,'TexCoord',-1900,-180).outputs['Object']
        grit = grain(tree,pos,184,-1480,-247)
        detail = op(tree,'MULTIPLY',grit,1.85,-980,-420)
        tree.links.new(mix(tree,'MULTIPLY',.78,rgb.outputs[0],detail,-540,322),bsdf.inputs['Base Color'])
        bsdf.inputs['Roughness'].default_value = .43
        height_normal(tree,bsdf,grit,.0012,.22)
    if kind == '河水':
        water_shader(tree, bsdf)
    if kind in ('车身漆', '汽车玻璃'):
        bsdf.inputs['Coat Weight'].default_value = .58 if kind == '车身漆' else .76
        bsdf.inputs['Metallic'].default_value = .29 if kind == '车身漆' else .37
        bsdf.inputs['Roughness'].default_value = .245 if kind == '车身漆' else .098
        bsdf.inputs['Coat Roughness'].default_value = .12
    if kind == '近景细叶':
        tex = tree.nodes.new('ShaderNodeTexImage')
        tex.image = atlas
        tex.location = (-730, -60)
        cut = tree.nodes.new('ShaderNodeMath')
        cut.operation = 'GREATER_THAN'
        cut.inputs[1].default_value = .37
        cut.location = (-310, -160)
        tree.links.new(tex.outputs['Alpha'], cut.inputs[0])
        tree.links.new(cut.outputs[0], bsdf.inputs['Alpha'])
    if kind in ('釉面墙砖','廊道地砖','彩钢坡屋面'):
        # In metres, not in per-object generated coordinates. Repeats stay
        # continuous across separate lintels and floor slabs.
        pos = node(tree,'NewGeometry',-2480,300).outputs['Position']
        axes=node(tree,'SeparateXYZ',-2100,280)
        tree.links.new(pos,axes.inputs[0])
        x,y,z=axes.outputs
        roof=kind=='彩钢坡屋面'
        floor=kind=='廊道地砖'
        u=x if floor or roof else op(tree,'ADD',x,y,-1920,55)
        def joint(k,pitch,w,sy):
            f=op(tree,'DIVIDE',k,pitch,-1640,sy)
            off=op(tree,'PINGPONG',f,.5,-1450,sy)
            return op(tree,'LESS_THAN',off,w/pitch,-1250,sy)
        seams=joint(x,.104,.008,310) if roof else op(tree,'MAXIMUM',
              joint(u,.626 if floor else .306,.0018,395),
              joint(y if floor else z,.626 if floor else .153,.0017,146),-1000,285)
        grainy=grain(tree,pos,6.9 if roof else 25,-1680,-146)
        shade=mix(tree,'MULTIPLY',.19 if roof else .12,rgb.outputs[0],grainy,-805,185)
        tree.links.new(mix(tree,'MULTIPLY',.56,shade,
            mix(tree,'MIX',seams,(1,1,1,1),(.60,.58,.54,1),-802,597),-510,501),bsdf.inputs['Base Color'])
        bsdf.inputs['Metallic'].default_value=.32 if roof else .018
        bsdf.inputs['Coat Weight'].default_value=.16 if roof else .24
        bsdf.inputs['Coat Roughness'].default_value=.23 if floor else .31
        rough=op(tree,'ADD',.248 if floor else .30,op(tree,'MULTIPLY',grainy,.231,-771,-75),-527,-42)
        tree.links.new(op(tree,'ADD',rough,op(tree,'MULTIPLY',seams,.19,-729,-228),-379,-84),bsdf.inputs['Roughness'])
        relief=op(tree,'SUBTRACT',op(tree,'MULTIPLY',grainy,.092,-1085,-435),seams,-840,-439)
        edge=node(tree,'Bevel',-611,-381)
        edge.samples=3
        edge.inputs[0].default_value=.004
        height_normal(tree,bsdf,relief,.006 if roof else .0026,.41,edge.outputs[0])
    if kind == '廊顶玻璃':
        bsdf.inputs['Transmission Weight'].default_value = .58
        bsdf.inputs['Roughness'].default_value = .19
        bsdf.inputs['Alpha'].default_value = .42
    if kind == '花岗石铺装':
        # Neutral granite tint from the mesh, scanned joints, variable roughness
        # and fine relief. Keep the gate pointing along the public street.
        pos = node(tree, 'NewGeometry', -2450, 140).outputs['Position']
        rotate = node(tree,'VectorRotate',-2210,130)
        rotate.rotation_type='Z_AXIS'
        rotate.inputs['Angle'].default_value = .657
        tree.links.new(pos,rotate.inputs['Vector'])
        coord = scale(tree,rotate.outputs['Vector'],(.256,.256,.256),-2000,120)
        stone = scan(tree, coord, 'concrete_pavement', 'Diffuse', -1700, 412, True)
        rough = scan(tree, coord, 'concrete_pavement', 'Rough', -1700,-13, True)
        speckle = op(tree, 'MULTIPLY', stone, 4.22, -1385, 512)
        tint = mix(tree, 'MULTIPLY', .59, rgb.outputs[0], speckle, -684, 484)
        tree.links.new(tint,bsdf.inputs['Base Color'])
        tree.links.new(rough,bsdf.inputs['Roughness'])
        height_normal(tree,bsdf,stone,.006,.38)
    if kind == '沥青':
        pos = node(tree, 'TexCoord', -2410, 20).outputs['Object']
        coord = scale(tree, pos, (.216, .216, .216), -2130, 182)
        tex = scan(tree, coord, 'asphalt_02', 'Diffuse', -1730, 338, True)
        roughness = scan(tree, coord, 'asphalt_02', 'Rough', -1730, -319, True)
        # Blend the scanned aggregate with a second rotated patch, masking the
        # repair seams. Keep aggregate relief below the cast-in lane markings.
        turn = node(tree, 'VectorRotate', -2140, 830)
        turn.rotation_type = 'AXIS_ANGLE'
        turn.inputs['Axis'].default_value = (0, 0, 1)
        turn.inputs['Angle'].default_value = .9273
        tree.links.new(pos, turn.inputs['Vector'])
        cross = scale(tree, turn.outputs[0], (.273,.273,.273), -1900, 891)
        repair = scan(tree, cross, 'asphalt_02', 'Diffuse', -1630, 863, True)
        patches = grain(tree, pos, .074, -1650, -10)
        stone = mix(tree, 'MIX', patches, tex, repair, -1200, 407)
        base = mix(tree, 'MIX', .67, (.103,.11,.117,1), stone, -907, 390)
        tree.links.new(mix(tree, 'MULTIPLY', .8, base, (1.29, 1.36, 1.44, 1), -600, 430), bsdf.inputs['Base Color'])
        tree.links.new(roughness, bsdf.inputs['Roughness'])
        height_normal(tree, bsdf, stone, .0067, .41)
    if kind in data['windowGroups']:
        bsdf.inputs['Roughness'].default_value = .187
        bsdf.inputs['Metallic'].default_value = .18
        bsdf.inputs['Coat Weight'].default_value = .44
        tree.links.new(mix(tree, 'MULTIPLY', .72, rgb.outputs[0], (.46, .54, .56, 1), -412, 420), bsdf.inputs['Base Color'])
    if kind == '窗玻璃':
        bsdf.inputs['IOR'].default_value = 1.51
        bsdf.inputs['Coat Weight'].default_value = .12
        bsdf.inputs['Coat Roughness'].default_value = .11
        tinted = mix(tree, 'MULTIPLY', .72, rgb.outputs[0], (.46, .54, .56, 1), -412, 420)
        tree.links.new(tinted, bsdf.inputs['Base Color'])
        tree.links.new(rgb.outputs[0], bsdf.inputs['Emission Color'])
        bsdf.inputs['Emission Strength'].default_value = .18
    if kind == '山林':
        # The skyline is geometry. Beneath it, cells of varying sizes form a
        # continuous layer of crowns with their own slope, gaps and understorey.
        pos = node(tree, 'TexCoord', -2330, 0).outputs['Object']
        cells = node(tree, 'TexVoronoi', -1950, 684)
        cells.voronoi_dimensions = '3D'
        cells.feature = 'F1'
        cells.inputs['Scale'].default_value = .18
        tree.links.new(pos, cells.inputs['Vector'])
        dome = op(tree, 'SUBTRACT', 1.07, cells.outputs['Distance'], -1520, 624)
        detail = grain(tree, pos, .61, -1910, -125)
        wet = grain(tree, pos, .032, -1920, -478)
        lobes = op(tree, 'MULTIPLY', detail, .76, -1510, 85)
        canopy = op(tree, 'ADD', dome, lobes, -1200, 473)
        # Change hue at the scale of a stand, rather than once per polygon.
        humidity = op(tree, 'MULTIPLY', wet, 1.56, -1402, -386)
        cover = op(tree, 'MULTIPLY', canopy, humidity, -962, 707)
        diffuse = mix(tree, 'MULTIPLY', 1., rgb.outputs[0], cover, -650, 623)
        tree.links.new(diffuse, bsdf.inputs['Base Color'])
        bsdf.inputs['Emission Color'].default_value = (.112, .187, .227, 1)
        bsdf.inputs['Specular IOR Level'].default_value = .14
        height_normal(tree, bsdf, canopy, 4.8, .86)
    if kind in ('外墙及构件', '树皮', '木门', '池水', '窗玻璃', '拉丝钢', '叶片', '近景细叶', '树冠内层', '远景树丛'):
        pos = node(tree, 'TexCoord', -2300, -100).outputs['Object']
        if kind == '外墙及构件':
            coord = scale(tree, pos, (.31, .31, .31), -2050, -122)
            tex = scan(tree, coord, 'painted_plaster_wall', 'Diffuse', -1790, 235)
            roughness = scan(tree, coord, 'painted_plaster_wall', 'Rough', -1770, -170)
            plaster = op(tree, 'MULTIPLY', tex, 2.52, -1380, 289)
            dirt = scale(tree, pos, (1.53, 1.53, .218), -2000, 729)
            runoff = grain(tree, dirt, 1.85, -1720, 800)
            fade = op(tree, 'MULTIPLY', op(tree, 'SUBTRACT', runoff, .5, -1470, 823), .96, -1250, 820)
            wear = op(tree, 'ADD', plaster, fade, -1020, 786)
            tint = mix(tree, 'MULTIPLY', .83, rgb.outputs[0], wear, -747, 603)
            ao = node(tree, 'AmbientOcclusion', -700, 211)
            ao.inputs['Distance'].default_value = .53
            ao.samples = 3
            value = mix(tree, 'MULTIPLY', .34, tint, ao.outputs[0], -410, 481)
            # Paint loss is geometry restricted to a few positions on the north facades.
            tree.links.new(value, bsdf.inputs['Base Color'])
            tree.links.new(roughness, bsdf.inputs['Roughness'])
            bevel = node(tree, 'Bevel', -662, -328)
            bevel.samples = 3
            bevel.inputs[0].default_value = .009
            height_normal(tree, bsdf, tex, .008, .36, bevel.outputs[0])
        elif kind == '树皮':
            coord = scale(tree, pos, (.966, .966, .837), -2040, -13)
            stem = 'detail/tree_bark_03'
            bark = scan(tree, coord, stem, 'Diffuse', -1640, 427)
            rough = scan(tree, coord, stem, 'Rough', -1640, -4)
            pigment = mix(tree, 'MULTIPLY', 1., bark, (3.76, 4.09, 6.17, 1.), -1110, 441)
            tinted = mix(tree, 'MULTIPLY', .83, rgb.outputs[0], pigment, -640, 462)
            tree.links.new(tinted, bsdf.inputs['Base Color'])
            tree.links.new(op(tree, 'MULTIPLY', rough, .88, -907, 32), bsdf.inputs['Roughness'])
            height_normal(tree, bsdf, bark, .025, .62)
        elif kind in ('叶片', '近景细叶', '树冠内层', '远景树丛'):
            detail = grain(tree, pos, 2.8 if kind == '远景树丛' else 5.2, -1360, -467)
            if kind in ('树冠内层', '远景树丛'):
                threshold = .497 if kind == '树冠内层' else .464
                holes = op(tree, 'GREATER_THAN', detail, threshold, -630, -300)
                tree.links.new(holes, bsdf.inputs['Alpha'])
                height_normal(tree, bsdf, detail, .23, .76)
            leaf = mix(tree, 'MULTIPLY', .37, rgb.outputs[0], detail, -542, 494)
            if kind == '近景细叶':
                leaf = mix(tree, 'MULTIPLY', .83, leaf, tex.outputs['Color'], -320, 460)
            tree.links.new(leaf, bsdf.inputs['Base Color'])
            bsdf.inputs['Specular IOR Level'].default_value = .20
            bsdf.inputs['Metallic'].default_value = 0.
            # Light crosses a thin leaf only where there is living tissue.
            # Multiplying by the cutout hides the transmitting lobe in the gaps.
            if kind in ('近景细叶', '叶片'):
                back = node(tree, 'BsdfTranslucent', 25, -290)
                tree.links.new(leaf, back.inputs['Color'])
                both = node(tree, 'MixShader', 335, 120)
                if kind == '近景细叶':
                    fraction = op(tree, 'MULTIPLY', cut.outputs[0], .275, -57, -154)
                    tree.links.new(fraction, both.inputs[0])
                else:
                    both.inputs[0].default_value = .165
                tree.links.new(bsdf.outputs[0], both.inputs[1])
                tree.links.new(back.outputs[0], both.inputs[2])
                output = next(n for n in tree.nodes if n.type == 'OUTPUT_MATERIAL')
                output.location = (590, 120)
                tree.links.new(both.outputs[0], output.inputs['Surface'])
        else:
            ratios, freq, height, strength = {
                '池水': ((1, 3, 1), 3.6, .019, .22), '窗玻璃': ((1, 1, 1), 1.8, .002, .12),
                '木门': ((12, 12, 1), 4.8, .006, .23),
                '拉丝钢': ((1, 1, 39), 10, .001, .12)
            }[kind]
            pattern = grain(tree, scale(tree, pos, ratios, -1820, -190), freq, -1350, -220)
            if kind == '木门':
                tree.links.new(mix(tree, 'MULTIPLY', .61, rgb.outputs[0], pattern, -600, 363), bsdf.inputs['Base Color'])
            height_normal(tree, bsdf, pattern, height, strength)
    materials[kind] = mat
    return mat


def category(name, key):
    if key in ('seamRoof','staffRoof'):
        return '彩钢坡屋面'
    if key in ('ceramic','walkTile'):
        return '廊道地砖' if key=='walkTile' else '釉面墙砖'
    if key in ('roomGlass','roomGlow','watchGlass'):
        return '教室窗玻璃'
    if key == 'enamelMat':
        return '羽毛球馆运动地胶'
    if key in ('enamelChair','enamelBallast'):
        return '球馆模压塑料'
    if key.startswith('enamel'):
        return '室内陈设'
    if name.startswith('室内模块/'):
        if key == 'terrazzo':
            return '水磨石'
        if key == 'deskLamp':
            return '教室吊灯'
        return '拉丝钢' if key.startswith('steel') else '室内陈设'
    if name == '沿河/流动水面':
        return '河水'
    if key.startswith('autoShell'):
        return '车身漆'
    if key.startswith('autoGlass'):
        return '汽车玻璃'
    if name.startswith('停车区/车辆') and key == 'round':
        return '轮胎轮辋'
    if name == '城镇/远山':
        return '山林'
    if key in data['windowGroups']:
        return key
    if key in ('led', 'lens'):
        if '灯塔' in name:return '场地泛光灯'
        return '灯罩'
    if key == 'strip':
        if '看台顶棚桁架' in name:return '场地泛光灯'
        if '羽毛球场' in name:return '羽毛球馆灯带'
        if '篮球馆' in name:return '篮球馆灯带'
        if name.startswith('食堂 · ') and '/入口' not in name:return '食堂灯带'
        if name.startswith('知行楼/楼层门厅'):return '知行楼廊灯带'
        if '卫生间' in name or '东梯门厅' in name:return '教室盥洗灯带'
        if name.startswith('校门/'):return '岗亭灯带'
        return '日光灯'
    if key.startswith('steel') or key in ('mast','rim'):
        return '拉丝钢'
    if key == 'timber':
        return '木门'
    if name == '校园道路/连续路面':
        return '沥青'
    if name.startswith('校园道路/') or (name in ('沿河/临河平台','沿河/三跑宽石阶','沿河/石砌护坡') and key=='box'):
        return '花岗石铺装'
    if key == 'skylight':
        return '廊顶玻璃'
    if key == 'pane':
        return '窗玻璃'
    if key in ('crown', 'grove'):
        return '树冠内层' if key == 'crown' else '远景树丛'
    if key=='box' and any(s in name for s in ('/寝室 ','/洗衣房 ','/大厅楼梯','/岗亭','/羽毛球场','/球馆西墙','/球馆东墙')):
        return '室内陈设'
    if key == 'box' and '绿篱/科技楼前' in name:
        return '花岗石铺装'
    if key in ('leaves', 'spray', 'fronds', 'needle', 'lance', 'palmatum', 'sedge', 'grass', 'fan', 'pine', 'pad', 'bloom') or name.startswith('植物 · 绿篱'):
        return '叶片'
    if name in ('池园（估）/睡莲与花苞','池园（估）/水生鸢尾','校园道路/环岛苏铁') and key.startswith('object'):
        return '叶片'
    if name.startswith('植物'):
        return '树皮'
    if '腾飞' in name and key not in ('box', 'round'):
        return '雕塑金属'
    if '球顶' in name:
        return '屋顶球面'
    if name=='池园（估）/涟漪水面':
        return '池水'
    return '外墙及构件'


def template(key):
    if key in shape_cache:
        return shape_cache[key]
    raw = data['shapes'][key]
    pts = np.array(raw['v']).reshape(-1, 3)
    faces = np.array(raw['f'] if raw['f'] else np.arange(len(pts))).reshape(-1, 3)
    # Reconnect the seams Three.js requires for UVs and split normals.
    pts, indices, inverse = np.unique(pts.round(6), axis=0, return_index=True, return_inverse=True)
    rgb = np.array(raw['rgb']).reshape(-1, 3)[indices] if raw['rgb'] else np.ones_like(pts)
    if 'course' in raw:
        raw['uv'] = np.asarray(raw['course'], dtype=np.float32).reshape(-1, 2)[indices]
    faces = inverse.reshape(-1)[faces]
    # A cone tip or a duplicate path endpoint may weld to one point.
    faces = faces[(np.diff(np.sort(faces, axis=1), axis=1) > 0).all(axis=1)]
    if key in data['windowGroups'] or key in ('box', 'ceramic', 'walkTile', 'seamRoof', 'autoShellTrim', 'pane', 'roomGlass', 'roomGlow', 'watchGlass', 'enamelMat', 'terrazzo', 'deskLamp', 'skylight', 'hill', 'steel', 'timber', 'led', 'strip'):
        # Three.BoxGeometry emits [a,b,d] [b,c,d] for each face.
        faces = faces.reshape(-1, 6)[:, [0, 1, 4, 2]]
    shape_cache[key] = pts, faces, rgb
    return pts, faces, rgb


def fine_leaves(parent, offsets, paints):
    # Reuse the very same matrices as WebGL. Hide only in the solid editing
    # view so that opaque rectangles don't obscure the main geometric crowns.
    mats = card_mats[offsets].reshape(-1, 4, 4)
    # Two shallow facets share the petiole line. Match the WebGL bend
    # and quadrant orientation, including the canvas/UV vertical flip.
    uv = np.array([(0, 0), (.5, 0), (1, 0), (0, 1), (.5, 1), (1, 1)], np.float32)
    local = np.column_stack((uv-.5, -.156*np.abs(uv[:, 0]-.5)))
    v = local @ mats[:, :3, :3] + mats[:, 3:4, :3]
    v = v.reshape(-1, 3)[:, [0, 2, 1]]
    v[:, 1] *= -1
    mesh = bpy.data.meshes.new('叶簇 · ' + parent.name)
    mesh.vertices.add(len(v))
    mesh.vertices.foreach_set('co', np.ascontiguousarray(v - parent.location, dtype=np.float32).ravel())
    corners = np.array([0, 1, 4, 3, 1, 2, 5, 4], np.int32)
    loops = (np.arange(len(mats), dtype=np.int32)[:, None]*6 + corners).ravel()
    mesh.loops.add(len(loops))
    mesh.loops.foreach_set('vertex_index', loops)
    mesh.polygons.add(len(mats)*2)
    mesh.polygons.foreach_set('loop_start', np.arange(0, len(loops), 4, dtype=np.int32))
    mesh.update(calc_edges=True)
    kinds = np.repeat(spray_kinds[offsets], data['cards'])
    origin = np.column_stack((kinds % 2, 1-kinds//2))
    uvmap = (uv[corners] + origin[:, None, :])*.5
    mesh.uv_layers.new().data.foreach_set('uv', np.ascontiguousarray(uvmap, dtype=np.float32).ravel())
    layer = mesh.color_attributes.new(name='Albedo', type='BYTE_COLOR', domain='POINT')
    rgba = np.ones((len(v), 4), np.float32)
    rgba[:, :3] = np.repeat(paints, 6*data['cards'], axis=0)
    layer.data.foreach_set('color', rgba.ravel())
    mesh.materials.append(shader('近景细叶'))
    ob = bpy.data.objects.new(mesh.name, mesh)
    collection('近景细叶').objects.link(ob)
    ob.parent = parent
    ob.hide_set(True)


def build(name, batches):
    vertices, loops, sizes, colors, mat_ids = [], [], [], [], []
    kinds = []
    smooth = []
    count = 0
    for key, items in batches.items():
        points, faces, rgb = template(key)
        mats = np.asarray([row[0] for row in items]).reshape(-1, 4, 4)
        paint = np.asarray([row[1] for row in items])
        v = points @ mats[:, :3, :3] + mats[:, 3:4, :3]
        v = v.reshape(-1, 3)[:, [0, 2, 1]]
        v[:, 1] *= -1
        vertices.append(v)
        loops.append((faces + (count + np.arange(len(items)) * len(points))[:, None, None]).ravel())
        sizes.append(np.full(len(faces)*len(items), faces.shape[1], dtype=np.int32))
        colors.append((paint[:, None, :] * rgb).reshape(-1, 3))
        kind = category(name, key)
        if kind not in kinds:
            kinds.append(kind)
        mat_ids.append(np.full(len(sizes[-1]), kinds.index(kind), dtype=np.int32))
        smooth.append(np.full(len(sizes[-1]), name == '城镇/远山' or key in ('ball', 'twig', 'crown', 'leaves', 'grove'), dtype=np.bool_))
        count += len(v)
    v = np.vstack(vertices)
    assert np.isfinite(v).all(), name
    center = (v.min(0) + v.max(0)) / 2
    center[2] = v[:, 2].min()
    if name.startswith('植物') and 'twig' in batches:
        x, _, z = batches['twig'][0][0][12:15]
        center[:] = (x, -z, 0)
    idx = np.concatenate(loops).astype(np.int32)
    face_sizes = np.concatenate(sizes)
    mesh = bpy.data.meshes.new(name)
    mesh.vertices.add(count)
    mesh.vertices.foreach_set('co', np.ascontiguousarray(v - center, dtype=np.float32).ravel())
    mesh.loops.add(len(idx))
    mesh.loops.foreach_set('vertex_index', idx)
    mesh.polygons.add(len(face_sizes))
    mesh.polygons.foreach_set('loop_start', (np.cumsum(face_sizes) - face_sizes).astype(np.int32))
    for k in kinds:
        mesh.materials.append(shader(k))
    mesh.polygons.foreach_set('material_index', np.concatenate(mat_ids))
    mesh.update(calc_edges=True)
    mesh.polygons.foreach_set('use_smooth', np.concatenate(smooth))
    if name == '沿河/流动水面':
        uv = data['shapes'][next(iter(batches))]['uv']
        mesh.uv_layers.new(name='河道米坐标').data.foreach_set('uv', uv[idx].ravel())
    layer = mesh.color_attributes.new(name='Albedo', type='BYTE_COLOR', domain='POINT')
    rgba = np.ones((count, 4), np.float32)
    rgba[:, :3] = np.vstack(colors)
    layer.data.foreach_set('color', rgba.ravel())
    mesh.color_attributes.active_color = layer
    ob = link(name, mesh, center)
    ob['来源批次'] = sum(map(len, batches.values()))
    if 'spray' in batches:
        fine_leaves(ob, leaf_indices[name], [color for matrix, color in batches['spray']])
    if '垂柳' in name:
        bounds['池园（估）'].append(ob)
    return ob


def ground_grid(mesh, image, w, h, origin):
    # Solid mode displays the sampled plan. F12 uses the full packed image.
    nx, ny = 801, 601
    u, v = np.meshgrid(np.linspace(0, 1, nx), np.linspace(0, 1, ny))
    uv = np.column_stack([u.ravel(), v.ravel()]).astype(np.float32)
    pos = (uv*2 - 1) * [w, h] @ origin[:2, :3]
    pos = pos[:, [0, 2, 1]]
    pos[:, 1] *= -1
    # Three.PlaneGeometry starts at +Y on the local, unrotated plane.
    pos[:, 2] = np.asarray(data['elevation']).reshape(ny, nx)[::-1].ravel()
    indices = np.arange(nx*ny, dtype=np.int32).reshape(ny, nx)[:-1, :-1].reshape(-1, 1)
    faces = (indices + np.array([0, 1, nx+1, nx], np.int32)).ravel()
    mesh.clear_geometry()
    mesh.vertices.add(len(uv))
    mesh.vertices.foreach_set('co', np.ascontiguousarray(pos, dtype=np.float32).ravel())
    mesh.loops.add(len(faces))
    mesh.loops.foreach_set('vertex_index', faces)
    mesh.polygons.add(len(indices))
    mesh.polygons.foreach_set('loop_start', np.arange(0, len(faces), 4, dtype=np.int32))
    mesh.update(calc_edges=True)
    mesh.polygons.foreach_set('use_smooth', np.ones(len(indices), dtype=np.bool_))
    mesh.uv_layers.new().data.foreach_set('uv', uv[faces].ravel())
    pixels = np.empty(len(image.pixels), np.float32)
    image.pixels.foreach_get(pixels)
    x, y = (uv*(np.asarray(image.size)-1)).round().astype(np.int32).T
    layer = mesh.color_attributes.new(name='Albedo', type='BYTE_COLOR', domain='POINT')
    layer.data.foreach_set('color', pixels.reshape(image.size[1], image.size[0], 4)[y, x].ravel())
    mesh.color_attributes.active_color = layer


printed_images = {}
def surface(n, item):
    name = item['name']
    origin = np.asarray(item['matrix']).reshape(4, 4)
    w, h = item['width'] / 2, item['height'] / 2
    uv = [(0, 0), (1, 0), (1, 1), (0, 1)]
    mesh = bpy.data.meshes.new(name + ' 贴面')
    mesh.from_pydata([xyz(np.array([w*(2*u-1), h*(2*v-1), 0]) @ origin[:3, :3]) for u, v in uv], [], [(0,1,2,3)])
    layer = mesh.uv_layers.new()
    for i, pair in enumerate(uv):
        layer.data[i].uv = pair
    which = item['image']
    if which not in printed_images:
        path = source.with_name('surface-%02d.png' % which)
        path.write_bytes(base64.b64decode(data['images'][which].split(',')[1]))
        image = bpy.data.images.load(str(path), check_existing=False)
        image.name = name + ' 图像'
        image.pack()
        image.filepath = '//' + path.name
        printed_images[which] = image
    image = printed_images[which]
    if name.startswith('场地'):
        ground_grid(mesh, image, w, h, origin)
    mat = bpy.data.materials.new(name + ' 图文')
    mat.use_nodes = True
    t = mat.node_tree
    tex = t.nodes.new('ShaderNodeTexImage')
    tex.image = image
    tex.location = (-400, 300)
    t.nodes.active = tex
    bsdf = t.nodes.get('Principled BSDF')
    t.links.new(tex.outputs['Color'], bsdf.inputs['Base Color'])
    t.links.new(tex.outputs['Alpha'], bsdf.inputs['Alpha'])
    bsdf.inputs['Roughness'].default_value = .83
    if name.startswith('场地'):
        tex.location = (-2530, 660)
        paving(t, tex.outputs['Color'], bsdf)
    if item.get('ink') in ('paper','slate'):
        # Fine fibre/enamel scatters the light from the room. Never backlight writing.
        paper=item['ink']=='paper'
        bsdf.inputs['Roughness'].default_value=.88 if paper else .69
        detail=grain(t,node(t,'TexCoord',-1210,-330).outputs['Object'],445 if paper else 294,-952,-330)
        height_normal(t,bsdf,detail,.00023 if paper else .00039,.19)
    if item.get('projector'):
        mat['教学屏幕']=True
        tex.location=(-708,258)
        screen=node(t,'MixRGB',-365,228)
        screen.inputs[1].default_value=(.017,.022,.024,1)
        t.links.new(tex.outputs['Color'],screen.inputs[2])
        t.links.new(screen.outputs['Color'],bsdf.inputs['Base Color'])
        t.links.new(tex.outputs['Color'],bsdf.inputs['Emission Color'])
        circuit=item.get('circuit')
        mat['放映分区']=circuit or 'study'
        def projector_level(d):
            daylight=1.-d['schedule']['exterior']
            use=1. if not circuit else daylight+(1.-daylight)*d['schedule'][circuit]
            return d['schedule']['projection']*use
        school.animate(screen.inputs[0],'default_value',projector_level)
        school.animate(bsdf.inputs['Emission Strength'],'default_value',lambda d:.46*projector_level(d))
        bsdf.inputs['Roughness'].default_value=.395
    if 'monitor' in item:
        ch=item['monitor']
        path=source.with_name('night-%02d.png'%ch)
        path.write_bytes(base64.b64decode(data['nightScreens'][ch].split(',')[1]))
        img=bpy.data.images.load(str(path),check_existing=False)
        img.name='模拟画面 夜景 '+str(ch+1)
        img.pack()
        img.filepath='//'+path.name
        alt=node(t,'TexImage',-630,-130)
        alt.image=img
        tex.location=(-630,245)
        switch=node(t,'MixRGB',-308,160)
        t.links.new(tex.outputs['Color'],switch.inputs[1])
        t.links.new(alt.outputs['Color'],switch.inputs[2])
        t.links.new(switch.outputs['Color'],bsdf.inputs['Base Color'])
        t.links.new(switch.outputs['Color'],bsdf.inputs['Emission Color'])
        bsdf.inputs['Emission Strength'].default_value=.89
        school.animate(switch.inputs[0],'default_value',lambda d:d['dark'])
    if name.startswith('运动区/面层') and '篮球场' not in name:
        pos=node(t,'NewGeometry',-2260,0).outputs['Position']
        rgb=tex.outputs['Color']
        # Green-dominant turf and red polyurethane share one linework atlas.
        channels=node(t,'SeparateColor',-1810,644)
        t.links.new(rgb,channels.inputs[0])
        green=op(t,'GREATER_THAN',channels.outputs[1],channels.outputs[0],-1560,680)
        blade=grain(t,scale(t,pos,(5.,1.,1.),-1880,160),54,-1540,169)
        chips=node(t,'TexVoronoi',-1530,-298)
        t.links.new(pos,chips.inputs['Vector'])
        chips.inputs['Scale'].default_value=263.
        crumb=op(t,'SUBTRACT',1.,chips.outputs['Distance'],-1164,-271)
        height=mix(t,'MIX',green,crumb,blade,-890,40)
        patch=grain(t,pos,2.74,-1510,435)
        shade=op(t,'ADD',op(t,'MULTIPLY',height,1.78,-698,0),op(t,'MULTIPLY',patch,.97,-922,490),-512,246)
        shade=op(t,'SUBTRACT',shade,.385,-338,245)
        pigment=mix(t,'MULTIPLY',green,rgb,(.52,.85,.58,1.),-852,721)
        t.links.new(mix(t,'MULTIPLY',.91,pigment,shade,-165,431),bsdf.inputs['Base Color'])
        height_normal(t,bsdf,height,.0021,.58)
    elif name.startswith('运动区/面层'):
        detail=grain(t,node(t,'NewGeometry',-1480,-170).outputs['Position'],91,-932,-362)
        height_normal(t,bsdf,detail,.0026,.42)
    mesh.materials.append(mat)
    ob = link(name + ' 图文', mesh, xyz(origin[3]))
    if name.startswith('场地'):
        ob.hide_select = True
    return ob


atlas_path = source.with_name('leaves.png')
atlas_path.write_bytes(base64.b64decode(data['atlas'].split(',')[1]))
atlas = bpy.data.images.load(str(atlas_path), check_existing=False)
atlas.name = '枝叶剪影'
atlas.pack()
atlas.filepath = '//' + atlas_path.name
card_mats = np.fromfile(source.with_name('leaves.bin'), dtype='<f4').reshape(data['sprays'], data['cards'], 4, 4)
spray_kinds = np.asarray(data['sprayKinds'], dtype=np.int32)
assert len(spray_kinds) == data['sprays'] and set(spray_kinds) == {0,1,2,3}
leaf_indices = defaultdict(list)
next_spray = 0
batches = defaultdict(lambda: defaultdict(list))
for label, key, matrix, color in data['pieces']:
    batches[label][key].append((matrix, color))
    if key == 'spray':
        leaf_indices[label].append(next_spray)
        next_spray += 1
assert next_spray == data['sprays']
for label, group in batches.items():
    build(label, group)
for number, item in enumerate(data['surfaces']):
    surface(number, item)
# Shared mesh data keeps thousands of detailed desks editable without baking
# another copy of the geometry for every student. Text planes rotate with the board.
modules = {}
seq = len(data['surfaces'])
for key, spec in data['kits'].items():
    objects = [build('室内模块/'+key, spec['batches'])]
    for item in spec['labels']:
        objects.append(surface(seq, item))
        seq += 1
    modules[key] = [(o.data, o.location.copy()) for o in objects]
    for o in objects:
        bpy.data.objects.remove(o, do_unlink=True)
bpy.data.collections.remove(collections.pop('室内模块'))

bulb_variants={}
def lamp_override(ob,usage):
    for slot in ob.material_slots:
        if slot.material!=materials.get('教室吊灯'):continue
        k='室内吊灯 · '+usage
        if k not in bulb_variants:
            copied=slot.material.copy()
            copied.name=k
            bulb_variants[k]=copied
            mat=copied.node_tree.nodes.get('Principled BSDF')
            school.emission(mat,3.84,usage)
        slot.link='OBJECT'
        slot.material=bulb_variants[k]

for room in data['roomPlan']+data['officePlan']+data['suitePlan']:
    title = room['name']+'/'+str(room['number'])+' '
    for serial, (key, u, v, angle, *rise) in enumerate(room['items']):
        rotation = Matrix.Rotation(angle, 3, 'Z')
        position = xyz((room['x']+u, room['y']+(rise[0] if rise else 0), room['z']+v))
        for n, (mesh, center) in enumerate(modules[key]):
            if key.startswith('工位'):
                label = '工位 %02d' % serial
            elif key.startswith('座位'):
                label = '课桌 %02d' % (serial-3)
            else:
                label = '讲台' if key.startswith('讲台') else key
            if n:
                label += ' 图文 %02d' % n
            ob = link(title+label, mesh, position+rotation @ center)
            ob.rotation_euler.z = angle
            lamp_override(ob,room.get('circuit',room.get('group','study')))
            if key.startswith('工位') and not n:
                ob['座向'] = '西' if abs(angle)<.001 else '东'
                ob['行列'] = [1+(serial-1)//4,1+(serial-1)%4]
            if key.startswith('讲台') and not n:
                ob['板书'] = key[2:]
                ob['讲台方位'] = '西' if room['dir'] > 0 else '东'
                ob['照明'] = room['on']
for group, objects in bounds.items():
    anchor = bpy.data.objects.new(group + ' · 整体', None)
    collection(group).objects.link(anchor)
    anchor.empty_display_type = 'PLAIN_AXES'
    anchor.empty_display_size = .75
    limits = np.asarray([list(o.location) for o in objects])
    loc = (limits.min(0) + limits.max(0)) * .5
    loc[2] = 0
    anchor.location = loc
    for ob in objects:
        ob.parent = anchor
        ob.location -= Vector(loc)
    roots[group] = anchor
    collection(group).instance_offset = loc
    collection(group).asset_mark()

light = bpy.data.lights.new('预览日光', 'SUN')
light.energy = 2.94
light.angle = .054
light.color = (1, .89, .73)
sun = bpy.data.objects.new('预览日光', light)
collection('取景').objects.link(sun)
moon=bpy.data.objects.new('月光',bpy.data.lights.new('月光','SUN'))
collection('取景').objects.link(moon)
sun.rotation_euler = Vector((.69, .43, -.91)).to_track_quat('-Z', 'Y').to_euler()
# Legacy frame shortcuts and the complete day share one timetable.
def light_keys(obj,prop,values,kind=None):
    if prop=='energy':school.record(obj,values,kind)
    else:school.tint(obj,prop,values)

def emission(key, color, strength):
    if key not in materials:
        return
    bs = materials[key].node_tree.nodes.get('Principled BSDF')
    col = bs.inputs['Emission Color']
    for link in list(col.links):
        materials[key].node_tree.links.remove(link)
    col.default_value = (*color, 1)
    kind=key[4:-1] if key.startswith('win_') else purpose(key)
    school.emission(bs,strength,kind)


sky_tint = node(wt, 'MixRGB', -140, -120)
sky_tint.blend_type = 'MULTIPLY'
sky_tint.inputs[0].default_value = 1
wt.links.new(limit.outputs[0], sky_tint.inputs[1])
school.lighting(sun,moon,sky_rotate,sky_tint.inputs[2],bg.inputs[1])
wt.links.new(sky_tint.outputs[0], bg.inputs[0])
from sky_path import visible_sky
visible_sky(school,wt,sky_coord,sky_rotate,sky_tint,bg)
school.hands(collection,xyz)
for name,power in [('窗玻璃', .007), ('山林', .008)]:
    bs = materials[name].node_tree.nodes.get('Principled BSDF')
    light_keys(bs.inputs['Emission Strength'], 'default_value', (.055, .025, power))
for name, (color, gain) in data['windowGroups'].items():
    emission(name, [((color >> shift & 255)/255.)**2.2 for shift in (16,8,0)], gain*1.41)
    if name in materials:
        t = materials[name].node_tree
        b = t.nodes.get('Principled BSDF')
        tint = tuple(b.inputs['Emission Color'].default_value)
        uv = node(t, 'TexCoord', -1750, -530).outputs['Object']
        curtain = grain(t, scale(t, uv, (1.8, 1.8, .09), -1460, -533), 2.32, -1200, -420)
        value = op(t, 'MULTIPLY', curtain, 1.7, -802, -501)
        t.links.new(mix(t, 'MULTIPLY', 1, tint, value, -414, -318), b.inputs['Emission Color'])
emission('灯罩', (1,.76,.46), 6.8)
emission('日光灯', (.86,.91,1), 2.12)
emission('场地泛光灯',(.94,.967,1.),2.85)
for mat in ['羽毛球馆灯带','篮球馆灯带','食堂灯带','教室盥洗灯带','知行楼廊灯带','岗亭灯带']:
    emission(mat,(.97,.95,.88),4.19)
def fixture(label, position, watts, rgb, size, shape='POINT'):
    lamp = bpy.data.lights.new(label, shape)
    lamp.color = [((rgb >> shift & 255)/255.)**2.2 for shift in (16,8,0)]
    if shape=='AREA':
        hue=.019*math.sin(position[0]*.53+position[2]*.39+position[1]*.67)
        lamp.color=(lamp.color[0]*(1+hue),lamp.color[1],lamp.color[2]*(1-hue))
    if shape == 'POINT':
        lamp.shadow_soft_size = size
    else:
        lamp.shape = 'DISK'
        lamp.size = size
    light_keys(lamp, 'energy', (0, watts*.48, watts))
    ob = bpy.data.objects.new(label, lamp)
    collection('夜景照明').objects.link(ob)
    ob.location = xyz(position)
    return ob


def light_galleries():
    # Diffuse incoming light at windows, plus the luminaires below deep beams.
    # Separate keys prevent the daylight fill from keeping the stairs lit at night.
    def area(label, at, size, power, tint=0xfff4e2, normal=None):
        o = fixture(label, at, 0, tint, size, 'AREA')
        if normal:
            o.rotation_euler = Vector(normal).to_track_quat('-Z', 'Y').to_euler()
        light_keys(o.data, 'energy', power)
    for z in (-30, 10, 50):
        for floor in range(4):
            y = floor*3.65
            for label,landing,turn,dz in [('西梯',63.065,70.17,10.925),('东梯',127.73,132.61,11.06)]:
                area(label+'平台灯',(landing,y+3.11,z+dz),1.52,(98,82,53))
                if floor<3:
                    area(label+'折返灯',(turn,y+4.91,z+dz),1.15,(64,47,32))
            area('东梯采光',(127.92,y+2.02,z+12.76),1.06,(62,18,0),0xf0f6ff,(0,1,-.34))
            for j in range(6):
                area('教室外廊灯',(67+11*j,y+3.161,z+7.73),1.46,(5,14,18),0xfff7e4)
            area('办公室廊灯',(67,y+3.13,z+7.69),1.75,(51,48,29))
            area('办公室厅门',(61.46,y+3.12,z+12.14),1.24,(61,42,27))
            area('转角阳台灯',(70.55,y+3.11,z+19.74),1.07,(0,18,12))
            for x in (129.524,132.024):
                for t in (-3.3,3.12):
                    area('教室盥洗区',(x,y+3.121,z+t),1.08,(0,32,36))
                area('教室东梯门厅',(x-.284,y+3.097,z+7.61),1.04,(0,16,21))
    # Fixture positions match the strip rows and the half-open landings.
    for x,z,w in [(-195,-112,64),(-161,-80,59),(-130,-48,51),(35,-105,105),(35,-134,105)]:
        for floor in range(5):
            q=x-w/2+3
            while q<x+w/2:
                area('宿舍外廊灯',(q,.078+floor*3.65+3.025,z+7.393),1.22,(0,23,27),0xffefd7)
                q+=6.53
    area('科技楼后门',(8,3.52,-76.75),2.85,(71,61,42))
    for q in (3.22,8.5,13.78):
        for v in (-q,-132+q):
            area('看台架空层',(144.78,3.32,v),2.12,(62,35,18))
    # Dining uses only the registered physical fittings below. There is
    # no secondary row of large area lights between deck and diffuser.


light_galleries()
for room in data['roomPlan']:
    assert room['on']
    for dx in (-2.4,2.4):
        for dz in (-2.96,2.96):
            lamp=fixture('教室灯', (room['x']+dx,room['y']+2.76,room['z']+dz), 145, 0xfffaf0, 3.76, 'AREA')
            gain,tint=room['gain'],room['tint']
            lamp.data.color=(.958+tint,.938,.883-1.34*tint)
            lamp.data['分室系数']=gain
            lamp.data.shape='RECTANGLE'
            lamp.data.size_y=4.12
            light_keys(lamp.data,'energy',tuple(q*gain for q in (68,108,127)))
for room in data['officePlan']:
    for dx in (-2.32,2.32):
        for dz in (-1.65,1.65):
            light = fixture('办公室灯', (room['x']+dx,room['y']+2.88,room['z']+dz), 102, 0xfff8e9, 3.16, 'AREA')
            tint=.009*((room['wing']*5+room['level']*3)%7-3)
            light.data.color=(.98+tint,.91,.81-tint)
            light_keys(light.data, 'energy', (34,54,64))
for room in data['suitePlan']:
    group=room['group']
    if group=='meal':continue
    x,y,z=room['x'],room['y'],room['z']
    if room['name']=='科技楼' and room['number']=='天文观测厅':
        for key,u,v,angle,h in room['items']:
            if key!='双管灯':continue
            power=85 if v>3.3 else 111
            lamp=fixture('观测厅双管灯',(x+u,y+h-.125,z+v),power,0xfff6e9,1.27,'AREA')
            lamp.data.shape='RECTANGLE'
            lamp.data.size_y=.25
            lamp['室内分区']='科技楼 天文观测厅'
            school.record(lamp.data,(0,power*.84,power),'study')
        continue
    if room['name']=='知行楼' and str(room['number']).startswith('门厅'):
        for u in (7.78,14.11,19.67,26.04,32.53,38.29,44.04):
            lamp=fixture('知行楼走廊灯',(u,y+3.075,49.32),52,0xfff9ea,1.29,'AREA')
            lamp['室内分区']=room['name']+' '+str(room['number'])
            lamp.data.shape='RECTANGLE'
            lamp.data.size_y=.147
            school.record(lamp.data,(0,23,28),'study')
        continue
    a,b=room['halfX'],room['halfZ']
    A=2*a
    B=2*b
    # Spread soft sources under the louvres. Copying the animation data
    # leaves each fixture's location and size available for later correction.
    nx=max(1,round(A/6.96))
    nz=max(1,round(B/6.96))
    for i in range(nx):
        for j in range(nz):
            u=x+A*((i+.5)/nx-.5)
            v=z+B*((j+.5)/nz-.5)
            volume=4*a*b/(nx*nz)
            watts=min(294,volume*(4.35 if group=='dorm' else 6.46))
            size=min(5.46,.762*min(A/nx,B/nz))
            label=str(room['number']).split()[0]+'灯'
            if group=='dorm':v+=.62
            col=0xffe4c1 if group=='dorm' else 0xfff5e4 if group=='public' else 0xf9fbff
            if '办公室' in label:watts*=.33
            elif '走廊' in label or '门厅' in label:watts*=.36
            else:watts*=.78
            o=fixture(label,(u,y+room['height']-.464,v),watts,col,size,'AREA')
            o['室内分区']=room['name']+' '+str(room['number'])
            light_keys(o.data,'energy',(.359*watts,.819*watts,watts),room.get('circuit',group))
for j in range(7):
    for side in (-1,1):
        for shift in (-1,1):
            # The twin tubes are below the sloping ribs. Match their footprint
            # and let the actual openings supply the daylight component.
            z=-66.0+(j-3)*16.417+shift*3.964
            x=151.173+side*2.712
            soffit=3.16-.739+(158.26-max(x,147.002+2.046))*.388/.866
            h=min(3.744 if side>0 else 6.279,soffit-.526)
            o=fixture('羽毛球馆顶灯',(x,h-.093,z),167,0xfff8e8,.26,'AREA')
            o.data.shape='RECTANGLE'
            o.data.size_y=1.46
            school.record(o.data,(0,153,167),'arena')
directions=iter(data['floodAim'])
for x,y,z,power,color,width,label in data['emitters']:
    if label in ('球场灯','篮球场灯'):
        target=next(directions)
        court=label=='篮球场灯'
        lamp=fixture('篮球场投光' if court else '运动场投光',(x,y,z),power*(.34 if court else .49),color,.66 if court else .74,'AREA')
        lamp.data.shape='SQUARE'
        lamp.data.spread=math.radians(width*(3.34 if court else 2.62))
        lamp.rotation_euler=(xyz(target)-lamp.location).to_track_quat('-Z','Y').to_euler()
        continue
    if label.startswith('食堂'):
        ob=fixture(label,(x,y,z),power,color,1.38 if label!='食堂连廊' else 1.12,'AREA')
        ob.data.shape='RECTANGLE'
        ob.data.size_y=.13
        school.record(ob.data,(0,power*.86,power),'meal' if label=='食堂' else 'exterior')
        continue
    if label in ('院门顶灯','院门壁灯','科技楼后路灯'):
        sx,sy={'院门顶灯':(1.09,.19),'院门壁灯':(.185,.361),'科技楼后路灯':(.35,.84)}[label]
        lamp=fixture(label,(x,y,z),power,color,sx,'AREA')
        lamp.data.shape='RECTANGLE'
        lamp.data.size_y=sy
        if label=='院门壁灯':
            lamp.rotation_euler=(xyz((x,1.5,z+1.23))-lamp.location).to_track_quat('-Z','Y').to_euler()
        if label=='科技楼后路灯':
            lamp.rotation_euler=(xyz((x,.06,-87.8))-lamp.location).to_track_quat('-Z','Y').to_euler()
        continue
    if label=='雕塑照明':
        ob=fixture(label, (x,y,z),760,color,.64,'AREA')
        ob.rotation_euler=(xyz((0,8,0))-ob.location).to_track_quat('-Z','Y').to_euler()
        continue
    # A small upward component scatters onto the soffit above the strips.
    if label=='球馆' and abs(x-120)<15.5:
        # Rectangular downlights sit on the emitting face below the housing.
        panel=fixture('篮球馆顶灯',(x,y,z),power*.39,color,1.58,'AREA')
        panel.data.shape='RECTANGLE'
        panel.data.size_y=.36
        panel.data.spread=math.radians(122)
        school.record(panel.data,(0,power*.29,power*.39),'arena')
    elif label=='球馆' and x>146:
        bounce=fixture('羽毛球馆顶棚反射',(x,y,z),52,color,1.16,'AREA')
        bounce.rotation_euler[0]=3.14159265
        school.record(bounce.data,(0,46,52),'arena')
    else:
        fixture(label, (x,y,z), power, color, width*.025)
for j in range(-4,5,2):
    lamp=fixture('运动场棚下灯',(155.042,12.634,-66+j*3.624),58,0xfdf3dc,1.74,'AREA')
    lamp.data.shape='RECTANGLE'
    lamp.data.size_y=.21
for x in [-2, 4, 10, 16]:
    fixture('门廊', (x,3.12,-49.3), 154, 0xffd193, 1.65, 'AREA')
for point in [(-62,4.64,-10)]:
    fixture('门厅', point, 188, 0xffddaa, .34)
school.finish()
school.linear_curves()
scene['光照预设']='第1帧晴昼，第2帧黄昏，第3帧晚自习。第244至1684帧为一天。'
scene.frame_set(1)

shots=json.loads(Path(__file__).with_name('shots.json').read_text(encoding='utf8'))
for key, shot in shots.items():
    lens = bpy.data.cameras.new(key)
    lens.sensor_fit = 'VERTICAL'
    lens.sensor_height = 24
    lens.lens = 12/np.tan(np.deg2rad(shot[6])*.5)
    lens.clip_end = 4000
    cam = bpy.data.objects.new('Cam.' + key, lens)
    collection('取景').objects.link(cam)
    cam['曝光补偿'] = {'stoneGarden': .4, 'pavilionGarden': .72, 'pine': .52, 'grove': .52, 'scienceRear': .36, 'washrooms': .92, 'officeBalcony': .35, 'pingNorth': .41, 'pingSouth': .41, 'staff': .57, 'staffWest': .54, 'nightStaff': .74, 'west': .94, 'westHall': .86, 'diningWalk': .73, 'roomWest': .66, 'roomEast': .66, 'nightRoom': .78, 'rear': .66, 'podium': .63, 'desk': .68, 'classroom': .68, 'corridor': .48, 'trees': .35, 'wear': .38, 'east': 1.21, 'nightEast': .73, 'nightOverview': .76, 'nightCourt': .57, 'nightPlaza': .41, 'spine': .57, 'science': 2.05, 'junction': 1.82, 'stairs': .26, 'ginkgo': .38, 'lawn': .25, 'eastReturn': .95, 'officeLook': .48, 'nightQuay': .6, 'gateWalk': .2}.get(key, 0)
    cam.location = xyz(shot[:3])
    cam.rotation_euler = (xyz(shot[3:6]) - cam.location).to_track_quat('-Z','Y').to_euler()
    if key == 'gate':
        scene.camera = cam
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type == 'VIEW_3D':
            sp = area.spaces.active
            sp.clip_end = 5500
            sp.overlay.show_extras = False
            sp.overlay.show_floor = False
            sp.shading.type = 'SOLID'
            sp.shading.color_type = 'VERTEX'
            sp.shading.show_cavity = True
            sp.region_3d.view_location = (0, 39, 3)
            sp.region_3d.view_rotation = scene.objects['Cam.overview'].rotation_euler.to_quaternion()
            sp.region_3d.view_distance = 466
scene['阶段'] = '01 室内外与日照 · 第二十版 · 估绘，非测绘成果'
scene['食堂'] = '二、三层各有跨路连廊。两座外梯均在南立面，分别靠东楼东端和西楼西端，沿东西方向折返。高度及室内布局为估绘。'
scene['坐标'] = '雕塑原点，X东 Y北 Z上，单位米'
scene['河岸与水流'] = '校园 0 米，水面约 -5.8 米。第 4 至 243 帧日间水流，按渲染模式查看。高差和流向为估绘。'
scene['教学楼'] = 'A、B、C 三栋各四层，每层六间。每层由西至东讲台在西、东、西、东、西、东，课桌随讲台转向。每间60套桌椅。两端楼梯沿东西向折返，东端男女卫生间东西并排，均朝南开门，廊侧设高窗，西梯南侧为办公室，西墙与梯井齐平，东墙对齐第一间后门轴线。办公室西侧长廊为实墙，北门正对西梯大厅，梯段与外廊间为实墙。4行4列工位一律朝西，两条东西通道，书架分设东西墙，办公室东南角有内凹阳台。每层外廊五个弧形挑台对准第2至6间中心。东梯末跑由东向西。编号与尺寸为示意。'
scene['后栋'] = '科技楼以东的楼体按第四栋教学楼 D 估绘，楼层、用途及门位有待现场确认。'
scene['进校路线'] = '左侧双抬杆接图书馆停车场与广场西弧，右侧电动门接三段花带向知行楼南转，再沿东西直道至篮球场。檐下是双行人闸机。道路、河岸与河桥按卫星截图和航拍估绘。'
scene['取景提示'] = 'Cam.entryPlan 看校道，Cam.staff 看工位，Cam.officeBalcony 看东南凹阳台，Cam.eastReturn 看东梯，Cam.riverSteps 看下堤平台。'
scene['参考'] = 'IMG_7300 楼前砖地 / IMG_7326 西翼 / IMG_7332 转角 / IMG_7817 侧窗 / IMG_7760 连廊 / MVI_7773 及 MVI_7815 转角阳台 / 01-40 外廊 / 16-01 东端 / 01-06 钟楼 / 19-01 广场'
bpy.context.view_layer.update()
print('EXPORT', len(collections), 'collections', len(scene.objects), 'objects', sum(len(m.polygons) for m in bpy.data.meshes), 'faces')
bpy.ops.wm.save_as_mainfile(filepath=str(dest), compress=True)
