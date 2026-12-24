"""Verify the animation after reopening an offline, packed file in Blender.
No attached scripts, world-clock access, or original model data required.
"""
import bpy
import math
from mathutils import Vector
from collections import Counter
scene=bpy.context.scene
assert (scene.frame_start,scene.frame_end,scene.render.fps)==(1,1684,24)
hands=list(bpy.data.collections['校园时钟'].objects)
assert len(hands)==200
assert sum('时针' in h.name for h in hands)==100
assert sum('分针' in h.name for h in hands)==100
sun=bpy.data.objects['预览日光']
moon=bpy.data.objects['月光']
assert sun.data.type=='SUN' and moon.data.type=='SUN'
sky=scene.world.node_tree.nodes['太阳方向'].inputs[0]
lamps=[o.data for o in bpy.data.collections['夜景照明'].objects]
groups=Counter(l.get('用途') for l in lamps)
assert None not in groups and groups['arena']==60 and groups['watch']>=2,groups
for label,count,group in [('篮球馆顶灯',18,'arena'),('科技楼后路灯',9,'exterior'),('院门顶灯',2,'exterior'),('院门壁灯',2,'exterior')]:
    bank=[l for l in lamps if l.name.startswith(label)]
    assert len(bank)==count and all(l.type=='AREA' and l.shape=='RECTANGLE' and l['用途']==group for l in bank),(label,len(bank))
assert sum(l.name.startswith('办公室灯') for l in lamps)==68
assert sum(l.name.startswith('教室灯') for l in lamps)==348
assert all(l['用途']=='study' for l in lamps if l.name.startswith(('办公室灯','教室灯')))
zhixing=[o for o in bpy.data.collections['夜景照明'].objects if o.get('室内分区','').startswith('知行楼')]
assert sum(o.data.name.startswith('知行楼走廊灯') for o in zhixing)==35
assert len(zhixing)>=35 and all(o.data['用途']=='study' or o.data['用途'].startswith('zone') for o in zhixing)
sports=[o for o in bpy.data.collections['夜景照明'].objects if o.name.startswith('运动场投光')]
basket_lamps=[o for o in bpy.data.collections['夜景照明'].objects if o.name.startswith('篮球场投光')]
assert len(sports)==40 and len(basket_lamps)==32
sports+=basket_lamps
assert len(sports)==72 and all(o.data.type=='AREA' and o.data['用途']=='sport' for o in sports)
dining=[o for o in bpy.data.collections['夜景照明'].objects if o.name.startswith('食堂')]
assert len(dining)==220 and all(o.data.type=='AREA' and o.data.shape=='RECTANGLE' for o in dining)
assert sum(o.data['用途']=='meal' for o in dining)==210
assert all(o.data['用途']=='exterior' for o in dining if '廊' in o.name)
assert sum(l.name.startswith('教室盥洗区') for l in lamps)==48
meal_strip=bpy.data.materials['食堂灯带'].node_tree.nodes['Principled BSDF'].inputs['Emission Strength']
screens=[]
for o in bpy.data.collections['校门'].objects:
    if '岗亭监控墙' in o.name and '图文' in o.name:
        mix=[n for n in o.active_material.node_tree.nodes if n.type=='MIX_RGB']
        assert len(mix)==1
        screens.append(mix[0].inputs[0])
assert len(screens)==6
projectors=[m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'] for m in bpy.data.materials if m.get('教学屏幕')]
assert len(projectors)==13,len(projectors)
lesson_screens=[m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'] for m in bpy.data.materials if m.get('放映分区')=='study']
meeting_screens=[m for m in bpy.data.materials if m.get('放映分区','').startswith('zone')]
assert len(lesson_screens)==8 and len(meeting_screens)==5
assert len({l.get('分室系数') for l in lamps if l.name.startswith('教室灯')})==13
panes=[m for m in bpy.data.materials if m.name.startswith(('win_study','室内吊灯 · study'))]
assert len(panes)>=1
panes.extend([bpy.data.materials['知行楼廊灯带'],bpy.data.materials['教室盥洗灯带']])
tubes=[m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'] for m in panes]
def minimum(label):
    return min(l.energy for l in lamps if l['用途']==label)
def maximum(label):
    return max(l.energy for l in lamps if l['用途']==label)
def compare_hand(h,t):
    office='办公室' in h.name
    sign=1 if office or h.name.startswith('钟楼') or int(h.name.split()[2])%2==0 else -1
    angle=sign*t*math.tau/(60 if '分针' in h.name else 720)
    direction=h.matrix_world.to_3x3() @ Vector((0,0,1))
    expect=Vector((math.sin(angle),0,math.cos(angle))) if office else Vector((0,-math.sin(angle),math.cos(angle)))
    assert (direction-expect).length<.00012,(h.name,direction,t)
def vector():
    return sun.matrix_world.to_3x3()@Vector((0,0,-1))
def sample(f,t):
    scene.frame_set(f)
    for h in hands:compare_hand(h,t)
    if t==1225:
        assert min(o.data.energy for o in sports)>0
        assert min(l.energy for l in lamps if l.name.startswith('教室灯'))>max(l.energy for l in lamps if l.name.startswith('办公室灯'))
        assert min(l.energy for l in lamps if l.name.startswith('办公室灯'))>max(l.energy for l in lamps if l.name.startswith('教室外廊灯'))
        assert not any(l.name.startswith('长廊筒灯') for l in lamps)
    if t in (1400,0):assert max(o.data.energy for o in sports)<.001
    if t==1140:
        assert minimum('meal')>10 and meal_strip.default_value>1
    if t in (1225,1350,1400,1440,0):
        assert maximum('meal')<.0001 and meal_strip.default_value<.001
    if t==1225:
        assert min(o.data.energy for o in dining if '廊' in o.name)>10
    assert minimum('watch')>0,(f,'watch')
    if t in (0,1360,1400,1440):assert max(m.default_value for m in projectors)<.001
    if 390<=t<=1350:assert min(m.default_value for m in lesson_screens)>.4
    if t in (1225,1275,1350):
        for mat in meeting_screens:
            if maximum(mat['放映分区'])<.001:
                assert mat.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value<.001
    if t in (390,1140,1225,1275,1350):
        assert minimum('study')>0 and minimum('shop')>0,(f,'study')
        assert min(q.default_value for q in tubes)>.05,(f,'tubes')
    if t in (0,1360,1400,1440):
        assert maximum('study')<.0001 and max(l.energy for l in lamps if l['用途'].startswith('zone') and 8<=int(l['用途'][4:])<=15)<.0001,(f,'off')
        assert max(q.default_value for q in tubes)<.0001,(f,'tubes off')
    if t in (390,720,920,1102,1225):assert minimum('arena')>20,(f,'arena')
    if t in (0,1350,1400,1440):assert maximum('arena')<.0001
    if t in (0,1225,1350,1400,1440):assert min(v.default_value for v in screens)>.99
    if t in (510,720,920):assert max(v.default_value for v in screens)<.001
    if t in (1225,1350):assert max(l.energy for l in lamps if l['用途'].startswith('zone') and int(l['用途'][4:])<8)>0
    if t==1225:
        for i in (0,8,16):
            levels=[l.energy for l in lamps if l['用途'].startswith('zone') and i<=int(l['用途'][4:])<i+8]
            assert min(levels)<.001 and max(levels)>15,(i,min(levels),max(levels))
    if t in (1400,1440,0):assert max(l.energy for l in lamps if l['用途'].startswith('zone') or l['用途']=='shop')<.0001
    if t in (1225,180):
        windows=[m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value for m in bpy.data.materials if m.name.startswith('win_city')]
        assert len(windows)>=12 and max(windows)>.1 and ((sum(v>.1 for v in windows)>=11) if t==1225 else (sum(v>.1 for v in windows)<=4))
    if t==510:assert vector().x<-.67 and vector().z<-.20
    if t==920:assert vector().x>.53 and vector().z<-.27
    if t==720:assert vector().z<-.84
    moon_vector=moon.matrix_world.to_3x3()@Vector((0,0,-1))
    disc=Vector(sky.default_value)
    assert (disc+vector()).length<.0001 and (disc-moon_vector).length<.0001,(t,disc,vector(),moon_vector)
    if t in (0,1225,1350,1440):assert sun.data.energy<.0001 and moon.data.energy>.03
    if t in (720,920):assert sun.data.energy>1 and moon.data.energy<.0001
    return [*vector(),sun.data.energy,moon.data.energy]+[l.energy for l in lamps]
try:
    presets={m:sample(f,m) for f,m in ((1,920),(2,1102),(3,1225),(244,0))}
    times=[180,390,510,720,920,1102,1140,1225,1275,1350,1360,1400,1440]
    for m in times:
        values=sample(244+m,m)
        if m%1440 in presets:
            assert max(abs(x-y) for x,y in zip(presets[m%1440],values))<.001,(m,'preset mismatch')
    print('PASS 24h animation',len(times)+len(presets),'frames, 100 clocks, 6 preview screens and',len(lamps),'lamps',dict(groups),flush=True)
finally:
    scene.frame_set(1)
