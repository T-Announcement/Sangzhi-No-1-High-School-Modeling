"""Accelerated ray casting on the actual evaluated Blender meshes.

Build one local BVH per linked mesh. A conservative 3D grid only filters
object bounding boxes, never individual triangles. Use CAMPUS_NATIVE_RAYS=1
to repeat an audit entirely with Scene.ray_cast.
"""
import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from math import floor
from collections import defaultdict
import os

scene=bpy.context.scene
native=scene.ray_cast
index=None
def coord(x):return floor(x*.25)
def cells(a,b):
    for i in range(coord(a[0]),coord(b[0])+1):
        for j in range(coord(a[1]),coord(b[1])+1):
            for k in range(coord(a[2]),coord(b[2])+1):
                yield i,j,k

class ProbeGrid:
    def __init__(self,deps):
        self.refs=[]
        self.trees={}
        self.grid=defaultdict(list)
        self.global_ids=[]
        for ob in scene.objects:
            if ob.type!='MESH' or ob.hide_get() or ob.hide_viewport:continue
            ref=ob.evaluated_get(deps)
            world=ref.matrix_world.copy()
            inv=world.inverted_safe()
            coords=tuple(zip(*(world@Vector(p) for p in ref.bound_box)))
            lo=tuple(min(v)-.0005 for v in coords)
            hi=tuple(max(v)+.0005 for v in coords)
            size=1
            for a,b in zip(lo,hi):size*=coord(b)-coord(a)+1
            key=ob.as_pointer() if len(ob.modifiers) else ob.data.as_pointer()
            i=len(self.refs)
            self.refs.append((lo,hi,key,ob,world,inv))
            if size>2500:self.global_ids.append(i)
            else:
                for c in cells(lo,hi):self.grid[c].append(i)
    def cast(self,deps,p,direction,distance):
        d=direction.normalized()
        q=p+d*distance
        xmin,ymin,zmin=min(p.x,q.x),min(p.y,q.y),min(p.z,q.z)
        xmax,ymax,zmax=max(p.x,q.x),max(p.y,q.y),max(p.z,q.z)
        active=set(self.global_ids)
        for cell in cells((xmin,ymin,zmin),(xmax,ymax,zmax)):active.update(self.grid.get(cell,()))
        best=(False,None,None,-1,None,None)
        for i in active:
            lo,hi,key,ob,world,inv=self.refs[i]
            if lo[0]>xmax or lo[1]>ymax or lo[2]>zmax or hi[0]<xmin or hi[1]<ymin or hi[2]<zmin:continue
            if key not in self.trees:self.trees[key]=BVHTree.FromObject(ob,deps)
            tree=self.trees[key]
            a=inv@p
            v=(inv@q)-a
            h,n,t,dist=tree.ray_cast(a,v,v.length)
            if h is None:continue
            loc=world@h
            depth=(loc-p).length
            if depth>distance:continue
            distance=depth
            best=(True,loc,(inv.to_3x3().transposed()@n).normalized(),t,ob,world)
        return best

def cast(deps,p,direction,distance):
    global index
    if os.environ.get('CAMPUS_NATIVE_RAYS')=='1':
        return native(deps,p,direction,distance=distance)
    if index is None:index=ProbeGrid(deps)
    return index.cast(deps,p,direction,distance)
