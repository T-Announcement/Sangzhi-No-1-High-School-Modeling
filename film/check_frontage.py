"""Reopen .blend and sample the real mesh rather than the planning polylines.
Runs alone (Blender --background file.blend --python check_frontage.py)
or as part of check_blend.py. No external packages required.
"""
import bpy
import json
from pathlib import Path
from math import sin,cos,hypot,pi
from mathutils import Vector
import numpy as np

source = Path(__file__).resolve().parents[1]/'sangzhi-campus/dist/roads.js'
plan = json.loads(source.read_text('utf8').split('const streetPlan=',1)[1].strip().rstrip(';'))
g = plan['gate']
co,si=cos(g['angle']),sin(g['angle'])
bridge=plan['bridge']
errors=[]
samples=0
def require(ok, label, *values):
    if not ok:
        if len(errors)<24:print('FAULT',label,*values,flush=True)
        errors.append(label)
def xyz(x,z,y):
    return Vector((x,-z,y))
def G(u,v):
    return (g['x']+u*co-v*si,g['z']+u*si+v*co)
scene=bpy.context.scene
import sys
sys.path.insert(0,str(Path(__file__).resolve().parent))
from mesh_probes import cast
bpy.context.view_layer.update()
deps=bpy.context.evaluated_depsgraph_get()
def hit(p,q):
    global samples
    samples+=1
    d=q-p
    ok,loc,n,idx,obj,_=cast(deps,p,d.normalized(),distance=d.length)
    return (obj.name,tuple(round(a,4) for a in loc)) if ok else ('',(0.,0.,0.))
def top(name,x,z,y,clear=1.91,tol=.018):
    ob,loc=hit(xyz(x,z,y+clear),xyz(x,z,y-.095))
    require(bool(ob) and abs(loc[-1]-y)<tol,name,round(x,3),round(z,3),y,ob,loc)
def passage(name,a,b,highs=(.26,1.34,2.54)):
    for y in highs:
        ob,loc=hit(xyz(*a,y),xyz(*b,y))
        require(not ob,name,ob,loc)
def road(name,path,offsets,spacing=2.91):
    prev={}
    for i,(x,z) in enumerate(path):
        a,b=path[max(0,i-1)]
        c,d=path[min(len(path)-1,i+1)]
        w=hypot(c-a,d-b)
        for shift in offsets:
            r=x-shift*(d-b)/w
            s=z+shift*(c-a)/w
            if i:
                m,n=prev[shift]
                passage(name,(m,n),(r,s))
                count=int(hypot(m-r,n-s)/spacing)+1
                for k in range(count):
                    top(name,m+(r-m)*k/count,n+(s-n)*k/count,.062,2.33)
            prev[shift]=r,s
# Keep this file independent of the generation code and use actual rays for
# clearance, including the opened gate, hatching, bridge and stair geometry.
road('gate to courts',plan['avenue'],[-2.38,0,2.38])
road('external drive',plan['quay'],[-3.01,0,3.01],4.4)
road('north G353',plan['bypass'],[-6.85,-2.41,2.41,6.85],5.8)
road('arena link',plan['gymRoad'],[-2.55,0,2.55])
east=plan['eastBridge']
def deck(m,s=0):
    a,b=east['origin']
    u,v=east['unit']
    return a+u*m+v*s,b+v*m-u*s
road('east to G353',[east['top'],east['origin'],deck(east['start'])],[-4.45,0,4.45])
for s in (-4.18,.68,4.18):
    for m,y in [(0,.062),(east['start']+.37,.10),(east['north'],2.18),
                (east['piers'][1],2.18),(east['south'],2.18),(east['end']-.32,1.69)]:
        top('east deck',*deck(m,s),y,2.5,.041)
    passage('east bridge route',deck(east['start'],s),deck(east['end'],s),(2.67,3.39))
road('bridge approach',[(bridge['x'],plan['junction']),(bridge['x'],bridge['start'])],[-4.15,0,4.15])
road('stand drive',[(139.65,70.35),(139.65,-144)],[-2.29,0,2.27])
neck=plan['gardenJoint']
start=plan['garden'][0]
passage('park neck',neck,start,(.105,1.5,2.09))
for f in (.15,.4,.85):
    top('park neck',*[v+f*(w-v) for v,w in zip(neck,start)],.045,1.94)
for a,b in zip(plan['garden'],plan['garden'][1:]):
    passage('park trail',a,b,(.25,1.51))
    top('park trail',*a,.045,2.,.017)
# Short median beds in the NW approach fit within their stone edging.
require(len(plan['islands'])==5,'NW island count')
for (x,z),(u,v) in plan['islands']:
    name,at=hit(xyz((x+u)/2,(z+v)/2,1.4),xyz((x+u)/2,(z+v)/2,.11))
    require(bool(name) and .23<at[2]<1.,'median',name,at)
road('western arc',plan['plazaArc'],[-2.31,0,2.31])
road('library link',plan['libraryLane'],[-2.02,0,2.02])
road('west entry',plan['westEntry'][1:],[-2.05,0,2.05])
road('east entry',plan['eastEntry'],[-2.12,0,2.12])
road('northwest fork',plan['radial'],[-3.62,-1.61,1.61,3.62])
for u in (10.0355,11.2645):
    for offset in (-.255,0,.255):
        passage('pedestrian gate',G(u+offset,4.38),G(u+offset,-3.29),(.172,1.01,2.03))
for label in ('入口','出口'):
    require(bpy.data.objects.get('校门/车辆'+label+'抬杆') is not None,label)
for label in ('电动推拉门','雨棚下人行闸机'):
    require(bpy.data.objects.get('校门/'+label) is not None,label)
for u in (-11.,-6.86):
    for offset in (-.971,0,.971):
        passage('two boom lanes',G(u+offset,6),G(u+offset,-5.3),(.21,))
        for v in (4.1,1.4,-.21,-2.88,-4.8):
            top('lane grade',*G(u+offset,v),.062,.61)
# Separate metal rods from accidental debris. The west boom is down, the
# other tilted up. The test is at the centre of each arm, not the cabinets.
for sign in (-1,1):
    u=g['vehicle']+sign*(.121+1.73*(1 if sign<0 else cos(1.068)))
    h=1.174+(1.73*sin(1.068) if sign>0 else .014)
    ob,loc=hit(xyz(*G(u,sign*.617),h+.28),xyz(*G(u,sign*.617),h-.3))
    require('抬杆' in ob,'arm pose',sign,ob,loc)
for u in (15.44,16.62,17.97):
    passage('crossing',G(u,4.58),G(u,22),(.175,1.3,2.03))
    for v in (4.89,5.35,6.73,11.1,15.47,17.9,21.7):
        top('crossing',*G(u,v),.058,2.2,.039)
for u in (-6.5,-1.24,1.16,6.54):
    passage('terrace',G(u,16.22),G(u,26.18),(.24,1.4,2.1))
    for i in range(33):
        v=26.245+i*.302+(i//11)*.84+.151
        y=.084-(i+1)*.1585
        top('river stair',*G(u,v),y,2.1,.016)
        if i%11==10:top('river landing',*G(u,v+.58),y,2.02)
    top('stair foot',*G(u,39.03),.084-33*.1585,2.)
# Probe the sloped stonework and both deep side walls from outside the steps.
for side in (-1,1):
    for u in (9.6,13.,18.,23.):
        for v in (27.8,29.71,31.2,32.85,34.01):
            t=(v-25.9)/8.65
            y=-.094-5.285*t*t*(3.-2.*t)
            x,z=G(side*u,v)
            ob,loc=hit(xyz(x,z,y+.46),xyz(x,z,y-.45))
            require('石砌护坡' in ob and abs(loc[2]-y)<.15,'bank masonry',side,u,v,ob,loc)
    for v,y in ((31.2,-3.04),(34.,-4.8),(36.4,-5.23)):
        ob,loc=hit(xyz(*G(side*7.15,v),y),xyz(*G(side*8.78,v),y))
        require('三跑宽石阶' in ob,'stair return',side,v,ob,loc)
# The approach begins at road level and reaches the lower terrace.
for x in (bridge['x']-3.37,bridge['x']+.47,bridge['x']+3.37):
    for z,y in [(bridge['join'],.062),(bridge['start']+.27,.095),(bridge['north'],2.18),
                (bridge['piers'][1],2.18),(bridge['south'],2.18),(bridge['end']-.32,1.69)]:
        top('bridge',x,z,y,2.6,.041)
    passage('bridge above', (x,bridge['start']),(x,bridge['end']),(2.59,3.18))
for x in (77.,125.):
    for dx in (-.72,0,.72):
        passage('north link',(x+dx,60),(x+dx,80),(.22,1.21,2.04))
        for z in (62.2,68.7,72.79,74.3,75.3,76.23):
            top('north link',x+dx,z,.036 if z>75 else .027,1.91,.022)
# All 14 m of the west C-wing apron must be solid concrete up to the
# asphalt. In particular, sample both former tree wells and the old lamp.
for j in range(27):
    x=47+j*.5
    # The extended landing now ends at Z 62.73. One paired column at
    # X 53.12 stands between the two independent openings on this side.
    approach=62.81 if x==53 else 59.43
    passage('C forecourt clear',(x,approach),(x,77.97),(.107,.72,1.5,2.07))
    for z in (59.48,61.95,62.81,65.51,71.96,72.15,73.14,74.62,75.28,76.08,76.33):
        top('C concrete to avenue',x,z,.056,1.91,.017)
    top('avenue grate' if x==50 else 'avenue edge',x,76.55,.0855 if x==50 else .062,1.91,.012)
for x in (15.72,17.,18.28,28.19,29.,29.81):
    passage('west parking or foot entry',(x,67.53),(x,77.48),(.211,1.3,2.01))
    for z in (68.,72.73,75.2,76.34,76.92):
        top('west access',x,z,.062 if z>76.38 else .056,1.93,.017)
bed_groups={obj.name for group in ['植物 · 绿篱','草地','知行楼南庭']
            for obj in bpy.data.collections[group].objects}
for x in (31.5,35,39.5,43.5,45.67):
    for z in (60.95,63.4,66.79,70.99):
        ob,loc=hit(xyz(x,z,3.12),xyz(x,z,.105))
        require(ob in bed_groups and .147<loc[2]<2.87,'planted bed',x,z,ob,loc)
cars=[o for o in bpy.data.collections['知行楼南庭'].objects if '/车辆 ' in o.name]
require(len(cars)==3,'Zhixing car count',len(cars))
for o in cars:
    coords=[o.matrix_world@Vector(v) for v in o.bound_box]
    require(all(8.3<p.x<23.44 and 60.19<-p.y<65.69 for p in coords),'west car positions',o.name)
    require(abs(min(p.z for p in coords)-.056)<.003,'west car grade',o.name)
# Test both arcs and the finish straight for stray trunks or light poles.
track=plan['track']
for radius in (track['r']-9,track['r']-.58):
    for sign in (-1,1):
        cx=track['x']
        cz=track['z']+track['h']*sign
        for i in range(41):
            x=cx+radius*cos(i*pi/40)
            z=cz+sign*radius*sin(i*pi/40)
            top('track',x,z,0.,2.05)
        passage('running straight',(cx+radius*sign,track['z']-track['h']),
                 (cx+radius*sign,track['z']+track['h']),(.25,1.4,2.02))
sp=track['sprint']
require(abs(sp['finish']-sp['start']-100)<1e-6 and abs(sp['south']-sp['finish']-17)<1e-6,'sprint length')
require(abs(sp['east']-sp['west']-8*1.22)<1e-6,'sprint width')
require(abs(4*track['h']+2*pi*(track['inner']+.30)-400)<.002,'400 m lap')
for lane in range(8):
    x=sp['west']+1.22*(lane+.5)
    passage('sprint and run-out',(x,sp['north']),(x,sp['south']),(.103,1.21,2.04))
    for i in range(66):
        top('sprint lane',x,sp['north']+2*i,.009,2.03,.012)
for z in (1.67,3.1325,4.60):
    passage('south track entrance',(141.88,z),(171.2,z),(.204,1.36,2.13))
    for x in (147,150,155,158.66,160.7,161.9,162.32,162.51,163.37,167.87):
        top('south approach',x,z,.054 if x<=162.35 else .009,2.04,.036)
for z in (1.82,4.44):
    ob,_=hit(xyz(146.54,z,4.91),xyz(147.38,z,4.91))
    require(not ob,'old gate removed',ob)
    ob,_=hit(xyz(161.88,z,4.91),xyz(162.88,z,4.91))
    require('田径场' in ob,'new gate at end of walk',ob)
for side,offset in [('教学楼侧',-4.72),('花园侧',4.82)]:
    items=bpy.data.collections['植物 · 银杏 · '+side].objects
    centres=[8+6*j for j in range(21) if not(offset<0 and j in (7,8))]
    require(len(items)==len(centres),'tree count',side,len(items))
    row=sorted((o.matrix_world.translation.x,-o.matrix_world.translation.y) for o in items)
    for j,((x,z),target) in enumerate(zip(row,centres)):
        require(abs(x-target)<.11 and abs(z-(80+offset))<.11,'aligned trees',side,j,x,z)
for lamp in bpy.data.collections['夜景照明'].objects:
    if not lamp.name.startswith('校道灯'):continue
    x,y,z=lamp.matrix_world.translation
    require(abs(abs(-y-80)-3.1)<.14,'lamp throw',lamp.name,x,y,z)
for i,(x,z) in enumerate(plan['wall'][1:-1]):
    ob,loc=hit(xyz(x,z,3.21),xyz(x,z,1.97))
    require('校园围墙' in ob,'fence join',i,ob,loc)
# The far streets are mapped to the ground itself. Verify the full lane
# up to cab height, including the routes continuing both bridges.
for i,path in enumerate([plan['town']['main'],*plan['town']['routes']]):
    for (x,z),(u,v) in zip(path,path[1:]):
        n=int(hypot(x-u,z-v)/6.25)+1
        for m in range(n):
            a=x+(u-x)*m/n
            b=z+(v-z)*m/n
            if not(-565<a<571 and -155<b<349):continue
            ob,loc=hit(xyz(a,b,31),xyz(a,b,-3))
            require(ob.startswith('场地/地表') and 1.3<loc[2]<23.,'opposite road',i,round(a,2),round(b,2),ob,loc)
for x,z,angle,_ in plan['median'][::11]:
    ob,loc=hit(xyz(x,z,7.04),xyz(x,z,.219))
    require('北侧绿化带' in ob,'median shrubs',x,z,ob,loc)
    # The lowest leaf tip reaches 0.2203 m. Probe directly underneath
    # to ensure the 0.218 m soil sits on top of the 0.206 m kerb.
    ob,loc=hit(xyz(x,z,.2192),xyz(x,z,.12))
    require('种植土' in ob and abs(loc[2]-.218)<.0008,'bypass planting',x,z,ob,loc)
# The free camera does not prove that the new pergola is walkable.
# Sample the centre and both sides of the model path up to the pavilion.
garden=plan['garden']
def trail(x):
    a,b=next((a,b) for a,b in zip(garden,garden[1:]) if a[0]<=x<=b[0])
    return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0])
for offset in (-.67,0.,.67):
    a=None
    for i in range(133):
        x=79+i*.5
        z=trail(x)+offset
        top('south garden walk',x,z,.045,2.04,.021)
        if a:passage('vine clearance',a,(x,z),(.24,1.48,2.06))
        a=x,z
    for s in (-1,1):
        for shift,y in [(2.27,.122),(2.137,.226),(2.019,.258),(.23,.258)]:
            top('pavilion step',144+offset,84+s*shift,y,1.99,.012)
    passage('pavilion', (144+offset,81.6),(144+offset,86.4),(.56,1.82,2.20))
print('FRONTAGE',samples,'rays,',len(errors),'errors',flush=True)
assert not errors,sorted(set(errors))
