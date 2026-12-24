"""Check a reopened campus file and optionally render named camera views."""
import sys
from pathlib import Path

import bpy
from mathutils import Vector
import numpy as np

scene = bpy.context.scene
args = sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
assert scene.unit_settings.system == 'METRIC'
import json
shots=json.loads(Path(__file__).with_name('shots.json').read_text('utf8'))
cams={o.name[4:] for o in scene.objects if o.type=='CAMERA'}
assert len(cams)>=90 and cams==set(shots), (len(cams),cams^set(shots))
for label,n in [('男生宿舍 · ',3),('女生宿舍 · ',2),('西北楼（用途待核）',1)]:
    assert sum(c.name.startswith(label) for c in bpy.data.collections)==n, label
for name in ['知行楼', '食堂 · 东', '食堂 · 西', '教学楼 A', '教学楼 B', '教学楼 C', '图书馆', '科技楼', '校门', '池园（估）', '教学区连廊', '运动区']:
    assert bpy.data.collections[name].objects
images = [i for i in bpy.data.images if i.source == 'FILE' and i.type == 'IMAGE']
assert len(images) >= 29 and all(i.packed_file and i.size[0] for i in images)
assert any('puresky_4k' in i.name and tuple(i.size)==(4096, 2048) for i in images)
assert sum('tree_bark_03' in i.name and i.size[0]==1024 for i in images)>=2
stems = [o for c in bpy.data.collections if c.name.startswith('植物 · ') and '绿篱' not in c.name for o in c.objects]
assert len(stems) >= 400 and len(bpy.data.collections['近景细叶'].objects) >= len(stems)
for leaf in bpy.data.collections['近景细叶'].objects:
    assert leaf.parent and leaf.data.uv_layers and not leaf.hide_render
for mesh in bpy.data.meshes:
    v = np.empty(len(mesh.vertices)*3, dtype=np.float32)
    mesh.vertices.foreach_get('co', v)
    assert len(v) and np.isfinite(v).all() and len(mesh.polygons), mesh.name
    assert not mesh.validate(verbose=False, clean_customdata=False), mesh.name
# Both rigid parts and Cycles-only leaves need clearance after reopening.
bpy.context.view_layer.update()
def rectangle(ob):
    coords = np.array([list(ob.matrix_world @ v) for v in map(Vector, ob.bound_box)])
    return np.array([coords[:, 0].min(), coords[:, 0].max(), coords[:, 1].min(), coords[:, 1].max()])


def union(items):
    q = np.array([rectangle(ob) for ob in items if ob.type == 'MESH'])
    return [min(q[:, 0]), max(q[:, 1]), min(q[:, 2]), max(q[:, 3])]


east, west = [union(bpy.data.collections['食堂 · ' + code].objects) for code in ['东', '西']]
assert east[0] > west[1] and np.allclose(east[2:], west[2:], atol=.001)
signs = [o for o in bpy.data.collections['知行楼'].objects if '外墙题字' in o.name]
assert len(signs) == 2
wall = rectangle(bpy.data.objects['知行楼/端墙'])
assert all(rectangle(o)[1] < 5.5 - .69 and rectangle(o)[2] > wall[2] and rectangle(o)[3] < wall[3] for o in signs)
# Test each wing, including its balcony overhangs, independently of the placement algorithm.
wings = [union(bpy.data.collections[n].objects) for n in ['知行楼', '食堂 · 东', '食堂 · 西']]
# A single box over an L-shaped block would incorrectly exclude the entire
# forecourt. Use separate bounds for the projecting office and west flights.
for code in 'ABC':
    bodies = [ob for ob in bpy.data.collections['教学楼 '+code].objects if ob.type == 'MESH']
    def extension(o):
        return any(word in o.name for word in ('/西梯','/办公室','/西端结构'))
    wings.extend([union([ob for ob in bodies if extension(ob)==flag]) for flag in [False,True]])
trees = np.array([union([o, *o.children]) for o in stems])
for l, r, b, t in wings:
    overlap = (trees[:, 1] > l) & (trees[:, 0] < r) & (trees[:, 3] > b) & (trees[:, 2] < t)
    if overlap.any():
        print('INTERSECTIONS', [(o.name, trees[i]) for i, o in enumerate(stems) if overlap[i]], (l,r,b,t), flush=True)
    assert not overlap.any()
print('CLEARANCE', len(stems), 'trees including fine leaves against', len(wings), 'parts of 6 buildings', flush=True)
print('CHECKED', len(bpy.data.meshes), 'meshes', len(images), 'packed images')
for c in bpy.data.collections:
    if c.name.startswith('植物'):
        print(c.name, len(c.objects))
assert not any(o.name.startswith('长廊筒灯') or '校园设施/连廊照明' in o.name for o in bpy.data.objects)
print('PASS unlit north-south spine: no lamp assemblies or area lights',flush=True)
# Sample the actual reopened scene, including rails, door frames and stair supports.
deps = bpy.context.evaluated_depsgraph_get()
sys.path.insert(0,str(Path(__file__).resolve().parent))
from mesh_probes import cast
def point(x, z, height):
    return Vector((x, -z, height))


def clear(p, q):
    delta = q-p
    hit, pos, _, _, ob, _ = cast(deps, p, delta.normalized(), distance=delta.length)
    assert not hit, (ob.name, tuple(pos), tuple(p), tuple(q))


def floor_at(x, z, height, clearance=.37):
    hit, pos, _, _, ob, _ = cast(deps, point(x, z, height+clearance), Vector((0, 0, -1)), distance=clearance+.06)
    assert hit and abs(pos.z-height) < .016, (x, z, height, tuple(pos), ob and ob.name)


for level in range(4):
    y = 3.65*level+.05
    for off in (-.47, 0, .47):
        for a, b, c, d in [(56.75+off,-60.5,56.75+off,58.32), (43.4,50+off,56.75,50+off)] + [
                (56.75,z+off,132.9,z+off) for z in (-22.25,17.75,57.75)]:
            for high in (.21, 1.06, 1.95):
                clear(point(a,b,y+high),point(c,d,y+high))
            for t in np.linspace(0,1,int(np.hypot(a-c,b-d)*2)+2):
                floor_at(a*(1-t)+c*t,b*(1-t)+d*t,y)
print('PASS four storeys, five passage axes each, three offsets, floor and headroom', flush=True)
for i in range(12):
    floor_at(-78+23.25-i*.5, -10, (i+1)*.16, 2.02)
for n in range(5):
    y = 1.92+3.46*n
    floor_at(-69.6,-7.18,y,2.02)
    if n == 4:
        break
    floor_at(-69.6,-12.77,y+1.73,2.02)
    for k in range(2):
        for i in range(10):
            floor_at(-78+(7.05 if k else 9.77), -10+(1 if k else -1)*((i+.5)*.328-1.64),
                     y+k*1.73+(i+1)*.173, 2.02)
print('PASS library 92 treads and 9 landings', flush=True)
for side in ['教学楼侧', '花园侧']:
    row = bpy.data.collections['植物 · 银杏 · '+side].objects
    assert len(row) == (19 if side=='教学楼侧' else 21)
    for tree in row:
        x, z, _ = tree.location
        axis=80.
        expected=axis+(-4.72 if side=='教学楼侧' else 4.82)
        assert abs(-z-expected)<.11,(tree.name,x,z,expected)
grass = sum(len(ob.data.polygons) for ob in bpy.data.collections['草地'].objects if ob.type == 'MESH')
assert grass > 1000000
print('GRASS', grass, 'turf and flower faces', flush=True)
# Verify both doors per classroom and the unobstructed east landing.
for wing, z in zip('ABC', (-30,10,50)):
    group = bpy.data.collections['教学楼 '+wing]
    rooms = [o for o in group.objects if '/教室 ' in o.name]
    assert len(rooms) == 24 and not any('/门牌 ' in o.name for o in group.objects)
    for i in range(4):
        y = 3.65*i + .05
        for j in range(6):
            room = bpy.data.objects['教学楼 '+wing+'/教室 '+str(100*(i+1)+j+1)]
            wood = room.data.materials.find('木门')
            assert wood >= 0 and sum(f.material_index == wood for f in room.data.polygons) >= 12
            for x in [62.33+11*j, 71.67+11*j]:
                # Open doors must be usable; verify the timber leaf to one side.
                for dx in (-.32,0,.32):
                    for k in (.17,1.11,2.04):
                        clear(point(x+dx,z+7.16,y+k),point(x+dx,z+5.27,y+k))
                side=-1 if x < 67+11*j else 1
                hit, pos, _, _, ob, _ = cast(deps,point(x,z+5.77,y+.8),Vector((side,0,0)),distance=.52)
                assert hit and ob==room and .32 < abs(pos.x-x) < .48, (room.name,ob,pos)
                floor_at(x,z+6.86,y)
            clear(point(62.33+11*j,z+5.39,y+1.12),point(71.67+11*j,z+5.39,y+1.12))
        for x in [130.84, 132.9]:
            floor_at(x,z+8.02,y,2.04)
        for x in [127.12,128.22]:floor_at(x,z+10.83,y,2.04)
        hit, pos, _, _, ob, _=cast(deps,point(132.85,z+7.8,y+.45),Vector((1,0,0)),distance=1.05)
        if i:
            assert hit and '东梯门厅' in ob.name, (ob,tuple(pos))
            hit,pos,_,_,ob,_=cast(deps,point(132.85,z+7.61,y+1.72),Vector((1,0,0)),distance=1.05)
            assert hit and '东梯门厅' in ob.name and abs(pos.x-133.423)<.008,(wing,i,ob,pos)
        else:
            for q in (-.47,0,.47):
                clear(point(132.11,z+7.81+q,1.6),point(134.87,z+7.81+q,1.6))
    # Solid upper eave visible in the oblique view. No extra floor of rails.
    clear(point(95,z+8.98,15.63),point(95,z+11,15.63))
    shelves=[o for o in group.objects if '/外廊挑台 ' in o.name and o.type=='MESH']
    assert len(shelves)==15
    for floor in range(1,4):
        for r in range(2,7):
            x=67+(r-1)*11
            y=3.65*floor+.05
            ob=bpy.data.objects['教学楼 '+wing+'/外廊挑台 '+str(floor)+'-'+str(r)]
            xyz=np.array([list(ob.matrix_world@v.co) for v in ob.data.vertices])
            front=xyz[xyz[:,1]<-z-9.75,0]
            assert abs((front.min()+front.max())/2-x)<.03,(ob.name,x)
            floor_at(x,z+9.52,y,.48)
            clear(point(x,z+7.76,y+1.66),point(x,z+9.52,y+1.66))
    exterior = bpy.data.objects['表面修缮/教学楼北外墙 '+str(z)]
    low, high = rectangle(exterior)[2:]
    assert -z+6.501 < low < high < -z+6.505
print('PASS 72 rooms with 144 timber doors, 12 east lobbies, north exterior wear only',flush=True)


def positions(ob):
    v = np.empty((len(ob.data.vertices),3),np.float32)
    ob.data.vertices.foreach_get('co',v.ravel())
    m = np.array(ob.matrix_world)
    return v @ m[:3,:3].T + m[:3,3]


# Check linked furniture by evaluated world positions, not the declared number of classrooms.
for code, z in zip('ABC', (-30.,10.,50.)):
    group = bpy.data.collections['教学楼 '+code]
    furniture = [o for o in group.objects if ' 课桌 ' in o.name]
    assert len(furniture)==24*60 and len({o.data.name for o in furniture})==24
    for f in range(1,5):
        for r in range(1,7):
            base='教学楼 '+code+'/'+str(f*100+r)+' '
            board=bpy.data.objects[base+'讲台']
            rear=bpy.data.objects[base+'后墙']
            sign=1 if r%2 else -1
            center=67+(r-1)*11
            assert board['讲台方位']==('西' if r%2 else '东')
            assert (center-board.matrix_world.translation.x)*sign>4
            assert (rear.matrix_world.translation.x-center)*sign>4.7
            students=[ob for ob in furniture if ob.name.startswith(base)]
            assert len(students)==60
            for ob in students:
                assert ob.matrix_world[0][0]*sign>.999
                p=ob.matrix_world.translation
                assert -.03 < p.z-(.05+(f-1)*3.65)<.03
                assert -2.79<(p.x-center)*sign<4.16 and abs(p.y+z)<4.73
            # Sub-centimetre variation can cross a fixed grid boundary. Compare
            # all six groups of ten actual centres and the spacing between rows.
            xs=sorted((ob.matrix_world.translation.x-center)*sign for ob in students)
            rows=np.array(xs).reshape((6,10))
            assert np.all(np.ptp(rows,axis=1)<.13) and np.allclose(np.diff(rows.mean(axis=1)),1.206,atol=.152)
            ordered=sorted(students,key=lambda ob: (ob.matrix_world.translation.x-center)*sign)
            for k in range(0,60,10):
                lateral=sorted(ob.matrix_world.translation.y+z for ob in ordered[k:k+10])
                assert min(np.diff(lateral))>.59
print('PASS all 72 front and rear walls, 4320 desk/chair sets and W E W E W E orientation',flush=True)
# Walk from the spine along each gallery, through the door facing the west stair hall and up
# both flights. Probe the fitted scene, including the actual furniture.
for wing,z in zip('ABC',(-30.,10.,50.)):
    group=bpy.data.collections['教学楼 '+wing]
    for i in range(4):
        y=3.65*i+.05
        prefix='教学楼 '+wing+'/办公室 '+str(i+1)+' 工位 '
        desks=[o for o in group.objects if o.name.startswith(prefix) and '图文' not in o.name]
        assert len(desks)==16, (prefix,len(desks))
        centers=[]
        for desk in desks:
            v=positions(desk)
            assert abs(v[:,2].min()-y)<.024
            assert abs(desk.rotation_euler.z)<.0001 and desk['座向']=='西'
            centers.append((np.mean([v[:,0].max(),v[:,0].min()])-66.085,
                            -np.mean([v[:,1].max(),v[:,1].min()])-z-16.965))
        for u in (-3.43,-1.56,.31,2.18):
            for v in (-2.98,-.64,.64,2.98):
                assert sum(abs(u-a)<.10 and abs(v-b)<.1 for a,b in centers)==1, (prefix,centers)
        # Enter using only the west landing, then traverse both E-W aisles,
        # the cross-aisle beside the shelves and the recessed corner balcony.
        partname='教学楼 '+wing+'/办公室'
        door=bpy.data.objects[partname+'厅门 '+str(i+1)]
        wood=door.data.materials.find('木门')
        assert wood>=0 and sum(p.material_index==wood for p in door.data.polygons)==6
        # The gallery and the full landing now share the whole south bay.
        # Test to the office wall, across the former west wall and ABOVE
        # the former lintel. Keep the enclosed flights and the east stairs.
        for dx in (56.75,59.86,60.77,63.5,64.7):
            for height in (.23,1.04,1.92,2.51,3.01):
                clear(point(dx,z+7.58,y+height),point(dx,z+12.31,y+height))
            for offset in (9.3,10.93,12.29):
                floor_at(dx,z+offset,y,2.01)
        for offset in (9.39,10.93,12.23):
            for height in (.28,.81,1.75,2.94):
                clear(point(55.63,z+offset,y+height),point(64.77,z+offset,y+height))
        if wing=='C':
            for dx in (53.87,56.75,59.58):
                start=point(dx,z+12.15,y+.61)
                if i:
                    hit,pos,_,_,ob,_=cast(deps,start,Vector((0,-1,0)),distance=.72)
                    assert hit and '教学区连廊' in ob.name and abs(pos.y+z+12.53)<.01, (i,dx,ob)
                else:
                    clear(start,point(dx,z+13.2,y+.61))
        # Follow the visible white band along the office and stair wall.
        # No exposed half-storey slab is allowed to interrupt this line.
        if i:
            for dz in (10.93,13.58,16.44,19.18):
                hit,pos,_,_,ob,_=cast(deps,point(72.21,z+dz,y-.136),Vector((-1,0,0)),distance=.65)
                assert hit and abs(pos.x-71.704)<.006, (wing,i,dz,pos,ob)
        for u,depth,sgn,label in [(60.5,17.62,1,'办公室外墙'),
                                  (71.67,13.58,-1,'办公室外墙'),(71.67,10.95,-1,'西梯井'),
                                  (126.6,11.2,1,'东梯井'),(133.5,10.9,-1,'东梯井')]:
            hit,pos,_,_,ob,_=cast(deps,point(u-.33*sgn,z+depth,y+1.379),Vector((sgn,0,0)),distance=.47)
            assert hit and label in ob.name and abs(pos.x-u)<.008,(wing,i,ob,tuple(pos))
        deck=rectangle(bpy.data.objects[partname+'转角阳台 '+str(i+1)])
        assert np.allclose(deck,[69.50,71.67,-z-21.20,-z-18.119],atol=.095),deck
        if i:
            pots=positions(bpy.data.objects[partname+'窗台盆栽 '+str(i+1)])
            # Check the full saucer, stem and leaf envelopes against BOTH rails.
            above=pots[pots[:,2]>y+1.000]
            assert len(above)>800 and above[:,0].max()<71.67-.109 and -above[:,1].min()<z+21.20-.109,(wing,i)
            assert abs(pots[:,2].min()-(y+.9415))<.002
            for x0,z0 in [(69.897,20.866),(70.487,20.866),(71.336,18.503),(71.336,18.996)]:
                feet=above[(np.abs(above[:,0]-x0)<.114)&(np.abs(above[:,1]+z+z0)<.114)]
                assert len(feet)>50 and feet[:,2].max()>y+1.21,(wing,i,x0,z0)
        for off in (-.277,0,.277):
            for dh in (.18,.76,1.85):
                clear(point(61.53+off,z+7.72,y+dh),point(61.53+off,z+15.155,y+dh))
                for v in (15.155,18.775):
                    clear(point(61.556,z+v+off,y+dh),point(70.514,z+v+off,y+dh))
                clear(point(69.095+off,z+15.155,y+dh),point(69.095+off,z+18.775,y+dh))
                clear(point(70.51+off,z+18.775,y+dh),point(70.51+off,z+20.61,y+dh))
            for t in (8.09,9.38,11,12.77,14,15.15):
                floor_at(61.53+off,z+t,y+(.024 if t==12.77 else 0),2.01)
            for v in (15.155,18.775):
                for x in (61.58,63.5,67.32,70.51):
                    floor_at(x,z+v+off,y+(.026 if x>69.50 and v>18 else .01),2.01)
            if i>0:
                clear(point(70.51+off,z+19.4,y+1.57),point(70.51+off,z+21.61,y+1.57))
                clear(point(70.51,z+19.4+off,y+1.57),point(72.17,z+19.4+off,y+1.57))
        for a,b,side in [(65.63,71.67,'西'),(128.86,133.5,'东')]:
            for x in np.linspace(a+.32,b-.4,7):
                for dh in (.44,1.58,2.62):
                    hit,pos,_,_,ob,_=cast(deps,point(x,z+8.42,y+dh),Vector((0,-1,0)),distance=.97)
                    assert hit and side+'梯内隔墙' in ob.name,(wing,i,x,ob)
        # Closed return towards the old east bypass, and a solid south sill.
        for x in (65.1,69.15,70.34):
            hit,pos,_,_,ob,_=cast(deps,point(x,z+12.54,y+1.2),Vector((0,-1,0)),distance=.38)
            assert hit and '办公室外墙' in ob.name, (prefix,tuple(pos))
        hit,pos,_,_,ob,_=cast(deps,point(66.1,z+20.62,y+.61),Vector((0,-1,0)),distance=.7)
        assert hit and '办公室外墙' in ob.name
        # Verify both south-facing entrances, their corridor-side glazing,
        # and the now-solid west wall next to the staff room.
        for x in (129.234,131.734):
            for off in (-.34,0,.34):
                floor_at(x+off,z+6.42,y+.018,2.01) # stone threshold
                clear(point(x+off,z+7.75,y+1.65),point(x+off,z+5.46,y+1.65))
            hit,pos,_,_,ob,_=cast(deps,point(x+1.115,z+7,y+2.1),Vector((0,1,0)),distance=.83)
            assert hit and '卫生间' in ob.name and abs(pos.y+z+6.50)<.005,(wing,i,x,ob,pos)
        for v in (13.31,14.12,15.18):
            for h in (1.1,1.9,2.6):
                hit,pos,_,_,ob,_=cast(deps,point(60.24,z+v,y+h),Vector((1,0,0)),distance=.35)
                assert hit and '办公室外墙' in ob.name and abs(pos.x-60.5)<.006,(wing,i,ob)
        # The full-level landings open north to the gallery. At each end
        # flights change X only, returning along the second half of the well.
        for start,d,v,step in [(65.63,1,10.925,.295),(128.86,1,11.06,.27)]:
            x0=start-d*.92
            for dh in (.25,1.98):
                clear(point(x0,z+7.75,y+dh),point(x0,z+v+.802,y+dh))
            for t in (8.,9.02,9.32,v+.802):
                floor_at(x0,z+t,y,2.01)
            # Cross the landing edge too. Sampling individual treads would
            # miss a rail across the return flight on the fourth floor.
            for dz in (-.35,.35):
                for dh in (.31,1.01,1.87):
                    if i>0:
                        clear(point(x0,z+v+.802+dz,y+dh),point(start+d*.17,z+v+.802+dz,y+dh))
                    if i<3:
                        clear(point(x0,z+v-.802+dz,y+dh),point(start+d*.17,z+v-.802+dz,y+dh))
            if i==3:continue
            for off in (-.8,0,.8):floor_at(start+d*(11*step+.78),z+v+off,y+3.65/2,2.02)
            for run in (0,1):
                for k in range(11):
                    x=start+d*(.5+(10-k if run else k))*step
                    h=y+3.65*(11*run+k+1)/22
                    for off in (-.48,0,.48):
                        Z=z+v+(.802 if run else -.802)+off
                        floor_at(x,Z,h,2.02)
                        clear(point(x,Z,h+.03),point(x,Z,h+2.02))
    for t in (10.78,11.22,12.31,13.87,15.24):
        for dh in (.21,.88,1.91):
            clear(point(74.46,z+t,dh),point(122.62,z+t,dh))
        for x in (78.8,96.2,113.34,122.38):
            floor_at(x,z+t,.024)
print('PASS 12 open west landings, slab bands, south rail, 12 hall entries, 192 west-facing desks, 24 E-W aisles, 12 inset corner balconies, 45 gallery bays, 24 stair walls, 24 washrooms, 396 east-west steps, 3 forecourts',flush=True)
for title,n in [('连廊大松',3),('教学庭院乔木',16),('北庭混交林',11)]:
    assert len(bpy.data.collections['植物 · '+title].objects)==n
for v in (-6.2,-5.05,-3.9):
    floor_at(102,v,.277,2.02)
clear(point(102,-8.8,1.73),point(102,-1.3,1.73))
print('PASS garden tree groups and pavilion passage',flush=True)
# The north door and the residence portal share the x=8 centreline.
for x in (6.65, 8., 9.35):
    for high in (.19, 1.15, 2.06):
        clear(point(x, -47, .775+high), point(x, -78.48, .775+high))
        clear(point(x, -78.48, .775+high), point(x, -80.55, .066+high))
        clear(point(x, -80.55, .066+high), point(x, -114.5, .066+high))
    for z in (-50.91, -59.9, -72, -75.51, -77.93):
        floor_at(x, z, .775, 2.06)
    for k in range(5):
        floor_at(x, -78.7-.4*k, .775-k*(.775-.066)/5, 2.06)
    for z in (-80.63, -84.98, -88.01, -91.03, -93.61, -98.54, -105, -111.56, -114.5):
        floor_at(x, z, .066, 2.06)
for high in (.26, 1.22, 2.13):
    clear(point(8, -114.5, high), point(35, -114.5, high))
    clear(point(35, -114.5, high), point(35, -126, high))
for x, z in [(17, -114.5), (34.9, -114.5), (35, -118.5), (35, -125.9)]:
    floor_at(x, z, .066, 2.04)
# Require actual paired jambs and a perimeter, not just unobstructed space.
for z, width in [(-75.5, 1.768), (-93.6, 2.622)]:
    for s in (-1, 1):
        hit, pos, _, _, ob, _ = cast(deps, point(8, z, 1.6), Vector((s, 0, 0)), distance=3.1)
        assert hit and abs((pos.x-8)*s-width)<.06, (z, s, tuple(pos), ob and ob.name)
for x, z, dx, dy in [(-21, -121, -1, 0), (91.3, -121, 1, 0), (35, -144.9, 0, 1), (35, -95.1, 0, -1)]:
    hit, pos, _, _, ob, _ = cast(deps, point(x, z, 1.56), Vector((dx, dy, 0)), distance=2)
    assert hit and '女生宿舍院' in ob.name, (x, z, tuple(pos), ob and ob.name)
print('PASS science lobby, rear steps, road, residence gate, four walls and two residence halls', flush=True)

# q is the distance inwards from the north or south end of the stand.
def check_stand_end(end, direction):
    def z(q):
        return end + direction*q

    floor_at(144.79, z(26.05), .088, 2.02)
    for flight, landing in enumerate((20.54, 14.18, 7.82, 1.34)):
        for k in range(12):
            q = 25.70 - 6.36*flight - .33*(k+.5)
            floor_at(144.79, z(q), .088+.161*(12*flight+k+1), 2.02)
        floor_at(144.79, z(landing), .088+1.932*(flight+1), 2.02)
    # Turn through the opening in the rear rail and descend the end aisle.
    for x in (146.65, 147.12):
        floor_at(x, z(.884), 7.816, 2.02)
    for h in (.17, 1.03, 1.95):
        clear(point(144.79, z(.884), 7.816+h), point(147.67, z(.884), 7.816+h))
    for j in range(25):
        floor_at(158.26-.433*(j+.5), z(.884), 3.16+.194*j, 2.02)
    # Probe both halves, net tape, two clear side paths and overhead space.
    for q in (3.22, 8.50, 13.78):
        for off in (-.62, .62):
            floor_at(144.5, z(q+off), .848, 2.02)
        floor_at(144.78, z(q), 1.0005, 2.02)
    for x, h in ((143.51, .68), (146.01, .68), (144.79, 2.50)):
        clear(point(x, z(.71), h), point(x, z(17.40), h))


assert sum('乒乓球台' in ob.name for ob in bpy.data.collections['运动区'].objects) == 6
check_stand_end(-132., 1)
check_stand_end(0., -1)
print('PASS both grandstand stairs, 96 treads, 8 landings, 2 end aisles and 6 tables under the stairs', flush=True)
for finish in ('羽毛球馆运动地胶','球馆模压塑料'):
    assert bpy.data.materials[finish].users>0,finish
# No exposed terrain between the pavement, threshold and inner floor edge.
for z in (-126.14,-5.86):
    for dx in (146.804,146.837,146.876,146.957,147.033,147.053,147.085):
        for offset in (-.76,0,.76):
            floor_at(dx,z+offset,.088,1.67)
print('PASS both hall thresholds, 42 pavement and sill samples',flush=True)
# Check the mobile posts and all four linked chair banks at each court.
# Measure the fixed shapes as exported, independently of the passage test.
for i in range(7):
    z=-66+(i-3)*16.417
    name='运动区/蓝色联排椅 '+str(i+1)
    chairs=positions(bpy.data.objects[name])
    seat_points=chairs[chairs[:,2]>.47]
    for side in (-1,1):
        x=151.173+side*3.063
        hit,pos,_,_,ob,_=cast(deps,point(x,z,2.11),Vector((0,0,-1)),distance=.58)
        assert hit and '羽毛球场' in ob.name and abs(pos.z-1.663)<.008,(i,pos,ob)
        for direction in (-1,1):
            bank=seat_points[((seat_points[:,0]-151.36)*side>3.3)&((-seat_points[:,1]-z)*direction>1.6)]
            assert len(bank)>0 and .88<bank[:,2].max()<.98,(i,side,direction)
            span=bank[:,1]
            center=(span.min()+span.max())/2
            assert 1.90<span.max()-span.min()<1.95,(i,side,direction)
            for j in range(4):
                u=center+(j-1.5)*.491
                assert np.any((np.abs(span-u)<.091)&(bank[:,2]>.87)), (i,j,side,direction)
            for j in (-1,0,1):
                assert np.all(np.abs(span-center-j*.491)>.012),(i,j,side,direction)
    for q in (-3.75,3.75):
        floor_at(151.8,z+q,.0965,2.02)
        clear(point(151.8,z+q,.18),point(151.8,z+q,4.22))
print('PASS 7 court floors and clearances, 14 portable posts, 28 four-seat banks',flush=True)

for h in (4.26,8.16):
    for lane in (-1.45,0,1.45):
        for dh in (.22,1.01,1.99):
            clear(point(-113,-108.5+lane,h+dh),point(-53,-108.5+lane,h+dh))
        for x in np.linspace(-113,-53,111):
            floor_at(x,-108.5+lane,h)
for lane in (-3.4,0,3.4):
    for dh in (.32,1.9,3.6):
        clear(point(-83+lane,-122,dh),point(-83+lane,-97,dh))
for edge,s in ((-136.94,1),(-29.06,-1)):
    for f in range(3):
        y=.36+f*3.9
        for lane in (-.24,0,.24):
            for dz in (-93.16,-94.1,-95.04):
                floor_at(edge+s*(.64+lane),dz,y,2.05)
            clear(point(edge+s*(.64+lane),-97.1,y+1.16),point(edge+s*(.64+lane),-93.16,y+1.16))
            if f==2:continue
            x=edge+s*(4.98+lane)
            clear(point(x,-93.16,y+3.63),point(x,-95.04,y+3.63))
            for dz in (-93.16,-94.1,-95.04):
                floor_at(x,dz,y+1.95,2.01)
        if f==2:continue
        for run in range(2):
            for t in range(12):
                x=edge+s*(1.26+.26*(.5+(11-t if run else t)))
                h=y+.1625*(t+1+12*run)
                for offset in (-.535,0,.535):
                    z=(-95.04 if run else -93.16)+offset
                    floor_at(x,z,h,2.03)
                    clear(point(x,z,h+.05),point(x,z,h+2.01))
    for i in range(2):
        floor_at(edge+s*.6,-91.63-.38*i,.12*(i+1),2.04)
print('PASS 96 outdoor treads, landings, two bridge decks and clear road underneath',flush=True)
for f in range(2):
    h=.05+3.65*f
    for side in [-.47,0,.47]:
        for dh in [.21,1.06,1.95]:
            clear(point(56.75,-58.75+side,h+dh),point(87.7,-58.75+side,h+dh))
        for x in np.linspace(56.75,87.7,66):
            floor_at(x,-58.75+side,h)
assert sum(o.type=='MESH' and '通行层' in o.name for o in bpy.data.collections['科技楼东连廊'].objects)==2
dome = positions(bpy.data.objects['科技楼/三角分格球顶'])
base = positions(bpy.data.objects['科技楼/球顶基座'])
assert abs(dome[:,2].min()-base[:,2].max())<.08 and 29.5<dome[:,2].max()<29.64
# The old triangulated sphere stays above a separate, walkable observing floor.
main_scope=positions(bpy.data.objects['科技楼/天文台主镜'])
assert abs(main_scope[:,2].min()-18.30)<.008 and 20.8<main_scope[:,2].max()<21.22
assert np.allclose(main_scope[:,0].mean(),8,atol=.1)
for X,Z in [(8,-55.6),(2.56,-60),(17,-60),(10.5,-54.8),(-4.3,-63.2)]:
    floor_at(X,Z,18.3)
    clear(point(X,Z,18.38),point(X,Z,20.35))
for a in np.linspace(-.216,.216,27)[1::2]:
    # Sample inside the jamb on the outermost pair.
    a=np.clip(a,-.192,.192)
    p=point(8+26*np.sin(a),-76+26*np.cos(a),20.15)
    hit,pos,_,_,ob,_=cast(deps,p,Vector((-np.sin(a),np.cos(a),0)),distance=1.3)
    assert hit and '弧形窗带' in ob.name and abs((pos-p).length-1.071)<.008,(ob,pos)
assert -main_scope[:,1].min() < -51.49
for t in np.arange(4)*np.pi/2:
    for dt in (-.14,0,.14):
        for r,h in [(9.,-.584),(24.1,-.584),(26.4,-.438),(26.91,-.292),(27.42,-.146),(27.93,0),(28.72,.002)]:
            floor_at(r*np.sin(t+dt),r*np.cos(t+dt),h,.79)
print('PASS 13 closed observatory panes, 3 exits, 9 east windows and 84 plaza elevations',flush=True)
for type_name,count,x0 in [('广场花坛乔木',9,49.66),('看台路乔木',18,143.45)]:
    row=bpy.data.collections['植物 · '+type_name].objects
    assert len(row)==count
    for tree in row:
        p=tree.matrix_world.translation
        assert abs(p.x-x0)<.001
        l,r,b,t=union([tree,*tree.children])
        if count==9:
            assert l>47.73 and r<51.65
            assert -23.05<-p.y<7.03 or 21.04<-p.y<41.36
        else:
            assert r<146.39
            assert p.x>142.4 and (-103<-p.y<-27 or 5<-p.y<10.9 or 21.36<-p.y<71.31)
for x in (137.28,139.65,141.83):
    for y in (.35,1.62,2.75):
        clear(point(x,6,y),point(x,-134,y))
    for z in range(-131,7,8):
        floor_at(x,z,.062)
print('PASS 9 trees behind signs, 18 roadside trees and clear 5.5 m carriageway samples',flush=True)

cars = [o for o in bpy.data.collections['停车区'].objects if '/车辆 ' in o.name]
assert len(cars) == 17
road_source=(Path(__file__).resolve().parents[1]/'sangzhi-campus/dist/roads.js').read_text('utf8')
street_plan=json.loads(road_source.split('const streetPlan=',1)[1].strip().rstrip(';'))
lot=street_plan['parking']
angle=lot['angle']
axis = np.array([np.cos(angle), -np.sin(angle),0])
outward = np.array([-np.sin(angle),-np.cos(angle),0])
k=next(i+1 for i,p in enumerate(street_plan['wall']) if np.linalg.norm(np.array(p)-lot['wall'][0])<.001)
wall = positions(bpy.data.objects['校园围墙/区段 %02d'%k])
origin = np.array([lot['origin'][0],-lot['origin'][1],0.])
dist = []
for car in cars:
    p = positions(car)
    if int(car.name.split(' ')[1])>14:
        short=lot['library']
        g=street_plan['gate']
        q=p-np.array([g['x'],-g['z'],0])
        a=g['angle']
        i=int(car.name.split(' ')[1])-15
        assert 0<=i<6 and i!=4
        assert max(abs(q@np.array([np.cos(a),-np.sin(a),0])-short['u']-i*short['gap']))<1.355
        v=q@np.array([-np.sin(a),-np.cos(a),0])
        assert max(abs(v-short['v']))<2.68 and abs(p[:,2].min()-.062)<.002
        dist.append(-v.max()-.21)
        continue
    proj = (p-origin) @ axis
    centre = lot['first']+lot['gap']*(int(car.name.split(' ')[1])-1)
    assert max(abs(proj-centre))<1.36
    assert abs(p[:,2].min()-.062)<.002, (car,p[:,2].min())
    dist.append(((wall-origin) @ outward).min()-((p-origin) @ outward).max())
assert min(dist)>1.2,dist
print('PASS 17 cars on apron and within individual spaces, minimum setback from wall %.3f m'%min(dist),flush=True)
flow = bpy.data.objects['沿河/流动水面']
assert flow.data.uv_layers.get('河道米坐标') and np.allclose(positions(flow)[:,2],-5.8)
midpoint=np.array(street_plan['shore'])
water_z=float(np.interp(87.,midpoint[:,0],midpoint[:,1]))
floor_at(87,water_z,-5.8)
crest=np.array(street_plan['crest'])
crest_z=float(np.interp(87.,crest[:,0],crest[:,1]))
floor_at(87,crest_z-7.14,0)
assert water_z-crest_z>49
# The floodplain is broader outside the courts than below the gate steps.
for x in (42.,103.,228.,268.,301.):
    level=float(np.interp(x,midpoint[:,0],midpoint[:,1]))
    high=float(np.interp(x,crest[:,0],crest[:,1]))
    assert level-high>40
    hit,pos,_,_,ob,_=cast(deps,point(x,high+14.,.75),Vector((0,0,-1)),distance=6.61)
    assert hit and -5.78<pos.z<-2.55,(x,high,pos,ob and ob.name)
floor_at(87,water_z+58,1.65)
for x,z in ((285,91),(305,64),(326,36),(347,8),(356,-25),(364,-51),(378,-70)):
    floor_at(x,z,-5.8)
    ok,pos,_,_,ob,_=cast(deps,point(x,z,-5.31),Vector((0.,0.,-1.)),distance=1.14)
    assert ok and ob==flow,('shallow water',x,z,ob and ob.name)
print('PASS main flow, dry gravel bar and seven cross-sections of side channel',flush=True)
ground = positions(bpy.data.objects['场地/地表 图文'])
assert np.min(ground[:,2])<-8.4 and np.max(ground[:,2])>8
river_nodes = bpy.data.materials['河水'].node_tree.nodes
movements = [n for n in river_nodes if n.label.startswith('水流位移')]
assert len(movements)==2
def flow_at(frame):
    scene.frame_set(frame)
    return np.array([n.inputs[1].default_value[0] for n in movements])
assert np.allclose(sorted(flow_at(25)-flow_at(1)),[-.86,-.55],atol=.004)
assert np.allclose(sorted(flow_at(243)-flow_at(1)),np.array([-.86,-.55])*242/24,atol=.045)
print('PASS floodplain elevation, UV channel and two downstream flow rates',flush=True)
badges=[o for o in bpy.data.collections['校门'].objects if '浮雕校徽' in o.name]
assert len(badges)==4 and all(len(ob.data.polygons)>8000 for ob in badges)
assert all(not ob.name.endswith('图文') for ob in badges)
assert sum('岗亭监控墙' in o.name and '图文' in o.name for o in bpy.data.collections['校门'].objects)==6
assert len([ob for ob in bpy.data.collections['运动区'].objects if '篮架' in ob.name])==8
assert len([ob for ob in bpy.data.collections['校园围墙'].objects if '区段' in ob.name])==len(street_plan['wall'])-1
lamps=[o for o in bpy.data.collections['夜景照明'].objects if o.name.startswith('庭院灯')]
assert len(lamps)==11 and all(abs(np.hypot(*o.location.xy)-29.34)<.01 for o in lamps)
for frame in [3,2,1]:
    scene.frame_set(frame)
    powers=[o.data.energy for o in lamps]
    assert all(p>0 for p in powers) if frame>1 else not any(powers)
    print('LIGHTING',frame,'courtyard W',round(sum(powers)),flush=True)
print('PASS 4 emblems, 11 bed lights, 16 hoops, continuous perimeter runs, east stair walls and roofs',flush=True)
import runpy
runpy.run_path(str(Path(__file__).with_name('check_day.py')))
runpy.run_path(str(Path(__file__).with_name('check_frontage.py')))
runpy.run_path(str(Path(__file__).with_name('check_spaces.py')))
if args:
    runpy.run_path(str(Path(__file__).with_name('render_views.py')))
