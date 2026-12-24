"""Physical door, approach, corridor, floor, landing and stair audit in Blender.
Camera motion is unrestricted. A shot from inside is not evidence of access.
"""
import bpy, json, os, sys, time
from pathlib import Path
from collections import Counter,defaultdict
from math import hypot,cos,sin,ceil
from mathutils import Vector
here=Path(__file__).resolve().parent
sys.path.insert(0,str(here))
from mesh_probes import cast,native
from check_routes import connections,open_stairs
start=time.monotonic()
scene=bpy.context.scene
bpy.context.view_layer.update()
deps=bpy.context.evaluated_depsgraph_get()
text=bpy.data.texts.get('空间通行检查.json')
if text:
    plan=json.loads(text.as_string())
else:
    plan=json.loads((here/'temp/model/scene.json').read_bytes())['fabric']
errors=[]
traces=Counter()
comparisons=0
use_native=os.environ.get('CAMPUS_NATIVE_RAYS')=='1'
rays_done=0
def issue(group,ref,tag,obj,pos,p,q):
    def coords(v):
        return [round(float(k),4) for k in (v.x,-v.y,v.z)] if v is not None else []
    errors.append(dict(group=group,ref=ref,tag=tag,hit=obj.name if obj else 'no supporting face',
                       point=coords(pos),a=coords(p),b=coords(q)))
def pt(x,z,y):return Vector((x,-z,y))
def shoot(group,ref,tag,p,q,floor=None,tol=.045):
    global comparisons,rays_done
    traces[group]+=1
    rays_done+=1
    if use_native and (rays_done in (100,1000) or rays_done%10000==0):
        print('RAYS',rays_done,round(time.monotonic()-start,2),'s',flush=True)
    d=q-p
    if d.length<.00001:raise ValueError((group,ref,p,q))
    hit,pos,_,_,obj,_=cast(deps,p,d.normalized(),distance=d.length)
    # Independent spot checks with Blender's stock scene query.
    if not use_native and (traces[group] in (1,7,36,82) or traces[group]%1759==0):
        ok,v,_,_,other,_=native(deps,p,d.normalized(),distance=d.length)
        if hit!=ok or hit and (pos-v).length>.003:issue('native',ref,tag,other,v,p,q)
        comparisons+=1
    if (floor is None and hit) or (floor is not None and (not hit or abs(pos.z-floor)>tol)):
        issue(group,ref,tag,obj,pos,p,q)
def support(group,ref,tag,x,z,y,tol=.045):
    shoot(group,ref,tag,pt(x,z,y+1.951),pt(x,z,y-tol-.029),y,tol)

for no,door in enumerate(plan['doors']):
    x,y,z=door['x'],door['y'],door['z']
    r=min(.307,door['w']*.328)
    reach=door['reach']
    a=door.get('angle',0)
    cs,sn=cos(a),sin(a)
    def place(h,v):
        u,w=(v,h) if door['a'] else (h,v)
        return x+cs*u-sn*w,z+sn*u+cs*w
    ref=str(no)+' '+door['label']
    for offset in (-r,0,r):
        a,b=place(offset,-reach),place(offset,reach)
        for Y in (.197,.775,1.057,1.413,1.927):
            shoot('door',ref,door['style'],pt(*a,y+Y),pt(*b,y+Y))
        for dist in (-reach*.944,0,reach*.944):
            u,w=place(offset,dist)
            support('sill',ref,door['style'],u,w,y,.067)
print('door scan',len(plan['doors']),len(errors),'issues',round(time.monotonic()-start,1),'s',flush=True)
# Verify the complete projection from the outer seats along both rows.
for f in range(5):
    y=.05+f*3.65
    for x in (34.031,37.117,40.198,43.27):
        for eye in (52.22,54.51):
            for z in (51.756,53.365,54.974):
                for h in (.952,2.674):
                    shoot('sight','知行楼会议室 '+str(f+1),(x,eye),pt(x,eye,y+1.252),pt(31.366,z,y+h))
open_stairs(support)
all_routes=plan['routes']+connections(plan)
for n,walk in enumerate(all_routes):
    path,r,y=walk['points'],walk['r'],walk['y']
    ref=str(n)+' '+walk['label']
    for j,(a,b) in enumerate(zip(path,path[1:])):
        vx,vz=b[0]-a[0],b[1]-a[1]
        dist=hypot(vx,vz)
        if dist<1.e-4:continue
        for d in (-r,0,r):
            x,z=a[0]-d*vz/dist,a[1]+d*vx/dist
            for k in (.203,.471,.936,1.277,1.923):
                shoot('walk',ref,j,pt(x,z,y+k),pt(x+vx,z+vz,y+k))
            steps=ceil(dist/.725)
            for i in range(steps+1):
                t=i/steps
                support('paving',ref,j,x+t*vx,z+t*vz,y,.065)
print('route scan',len(all_routes),len(errors),'issues',round(time.monotonic()-start,1),'s',flush=True)
for n,st in enumerate(plan['stairs']):
    x,y,z,h,D,w,run=(st[a] for a in ('x','y','z','H','d','w','run'))
    span=run*11
    for level in range(st['n']-1):
        ref=str(n)+' '+st['name']+' '+str(level+1)+'F'
        for side in (-1,1):
            origin=x+side*w/4
            v=z if side==-1 else z+D*span
            grade=-side*D
            base=y+h*level+(0 if side==-1 else h/2)
            for off in (-.32,0,.32):
                u=origin+off
                for i in range(11):
                    support('tread',ref,(side,i),u,v+(i+.5)*run*grade,base+(i+1)*h/22,.016)
                support('stair landing',ref,side,u,z-.377*D,base+(0 if side<0 else h*.5),.032)
        for delta in (.393,.78,1.096):
            v=z+D*(span+delta)
            for k in (.22,.82,1.51,1.921):
                shoot('turn',ref,delta,pt(x-w*.25,v,y+h*(level+.5)+k),pt(x+w*.25,v,y+h*(level+.5)+k))
            for u in (x-w/4,x,x+w/4):support('return',ref,delta,u,v,y+h*(level+.5),.016)
result=dict(doors=len(plan['doors']),routes=len(all_routes),stairCores=len(plan['stairs']),
            nativeComparisons=comparisons,traces=dict(traces),elapsed=round(time.monotonic()-start,2),
            rays=sum(traces.values()),faults=len(errors),errors=errors)
result['backend']='Blender Scene.ray_cast' if use_native else 'mesh BVH'
out=here/'temp/incremental'/('access_native.json' if use_native else 'access.json')
out.parent.mkdir(parents=True,exist_ok=True)
out.write_text(json.dumps(result,ensure_ascii=False,indent=1),encoding='utf8')
for t,n in Counter((e['group'],e['hit']) for e in errors).most_common(14):print('FAULT',n,t,flush=True)
print('SPACE TEST',{k:v for k,v in result.items() if k!='errors'},flush=True)
assert not errors,(len(errors),'unresolved, see',out)
print('PASS interior and field routes, door sections, landings',result['rays'],'rays, 0 errors',flush=True)
