"""Use the same school-day samples that generated the browser scene.
Stored keyframes, shared light actions and local model screens only.
No handlers, drivers or scripts are needed to open the delivered .blend.
"""
from math import tau
import bpy
from mathutils import Vector
from collections import defaultdict

OFFSET=244

def envelope(samples,prop):
    for i,p in enumerate(samples):
        if i==0 or i==len(samples)-1 or not (samples[i-1][1]==p[1]==samples[i+1][1]):
            yield p

def set_keys(block,prop,samples,idx=-1):
    for frame,value in envelope(samples,prop):
        if idx>=0:getattr(block,prop)[idx]=value
        else:setattr(block,prop,value)
        block.keyframe_insert(data_path=prop,frame=frame,index=idx)

def purpose(label):
    if '办公室' in label or '教室' in label or '知行楼' in label:return 'study'
    if '寝室' in label or '洗衣房' in label:return 'dorm'
    if '门卫' in label or '岗亭' in label:return 'watch'
    if '羽毛球' in label or '球馆' in label:return 'arena'
    if '场地泛光灯' in label or '球场' in label or '球馆' in label or '运动场' in label:return 'sport'
    if '食堂' in label and '连廊' not in label and '门廊' not in label:return 'meal'
    if '图书馆' in label:return 'read'
    if '书店' in label or '超市' in label:return 'shop'
    if '实验室' in label or '机房' in label:return 'lab'
    return 'exterior'

class School:
    def __init__(self,scene,data):
        self.scene=scene
        self.frames=data['lighting']
        self.clocks=data['clocks']
        self.lamps={}
        self.brackets=[(1,920),(2,1102),(3,1225),(4,920),(243,920)]
        self.time=dict(self.brackets+[(OFFSET+t['m'],t['m']) for t in self.frames])
        self.by_minute={s['m']:s for s in self.frames}
        self.cache={}
        self.samples=[(frame,self.by_minute[t]) for frame,t in self.time.items()]
        assert self.frames[-1]['m']==1440

        scene.frame_start,scene.frame_end=1,OFFSET+1440
        scene.render.fps=24
        scene['全天演示']='第244帧为00:00，此后1帧对应1分钟，1684帧回到次日零点。'
        scene['灯光逻辑']='06:30 到校，日间自然光，晚自习教学楼和店面亮灯，其余房间错时照明，22:30 离校后逐渐熄灯。校外住宅独立作息。春季代表日估算，非实测。'
        for label,frame in [('晴昼 15:20',1),('黄昏 18:22',2),('晚自习 20:25',3),('日间流水',4),
                            ('00:00',244),('06:30 到校',634),('12:00 午间',964),('18:30 傍晚',1354),
                            ('19:00 晚自习',1384),('22:30 离校',1594),('23:20 夜深',1644),('次日 00:00',1684)]:
            scene.timeline_markers.new(label,frame=frame)

    def animate(self,block,prop,fn):
        values=[(f,fn(d)) for f,d in self.samples]
        set_keys(block,prop,values)
    def tint(self,obj,key,values):
        def level(d):
            s,t=d['dusk'],d['dark']
            def mix(a,b,c):return (a+(b-a)*s)*(1-t)+c*t
            if isinstance(values[0],(float,int)):return mix(*values)
            return tuple(mix(*v) for v in zip(*values))
        self.animate(obj,key,level)
    def lighting(self,sun,moon,sky_rotate,sky_input,world_strength):
        lamp=sun.data
        self.animate(lamp,'energy',lambda d:d['direct']*.657)
        self.animate(moon.data,'energy',lambda d:d['lunar']*.657)
        moon.data.angle=.115
        moon.data.color=(.415,.572,1)
        self.tint(lamp,'color',((1,.92,.81),(1,.47,.223),(.415,.572,1)))
        self.tint(lamp,'angle',(.029,.061,.12))
        self.tint(sky_input,'default_value',((1,1,1,1),(1,.58,.417,1),(.28,.45,.98,1)))
        self.tint(world_strength,'default_value',(1.19,.483,.078))
        # Separate continuous orientations for solar and lunar light. A single
        # animated light flips through the ceiling in the minutes around sunset.
        for emitter,body in ((sun,'sun'),(moon,'moon')):
            rotations=[]
            last=None
            for f,d in self.samples:
                x,y,z=d[body]
                q=Vector((-x,z,-y)).to_track_quat('-Z','Y')
                a=q.to_euler('XYZ',last) if last is not None else q.to_euler('XYZ')
                rotations.append((f,tuple(a)))
                last=a
            set_keys(emitter,'rotation_euler',rotations)
        set_keys(sky_rotate.inputs['Angle'],'default_value',[(f,2.04814+(m-920)*tau/1440) for f,m in [*self.brackets,(244,0),(1684,1440)]])

    def record(self,lamp,values,group=None):
        kind=group if group else purpose(lamp.name)
        self.lamps[lamp]=(tuple(values),kind)
    def emission(self,bs,strength,group):
        self.animate(bs.inputs['Emission Strength'],'default_value',lambda d:strength*d['schedule'][group])
    def finish(self):
        # Share the action, not the transform. A duplicated desk light can be
        # moved individually and its timing remains consistent with its room.
        actions={}
        for lamp,(values,group) in self.lamps.items():
            lamp['用途']=group
            key=values,group
            if key in actions:
                action=actions[key]
                anim=lamp.animation_data_create()
                anim.action=action
                if hasattr(anim,'action_slot'):anim.action_slot=action.slots[0]
                continue
            day,evening,night=values
            def watts(d):
                natural=day*(1-d['dark'])*(1-d['dusk']*.81)
                lit=d['schedule'][group]
                return max(0,natural+lit*(evening*(1-d['dark'])+night*d['dark']))
            self.animate(lamp,'energy',watts)
            act=lamp.animation_data.action
            act.name='用光 · '+group+' · '+str(len(actions)+1)
            actions[key]=act
        print('LIGHT CURVES',len(actions),'profiles',len(self.lamps),'emitters',flush=True)

    @staticmethod
    def linear_curves():
        # Python keyframe_insert can ignore the editor interpolation preference.
        # A wall clock must not ease-in from midnight or drift at 06:30.
        for action in bpy.data.actions:
            for layer in action.layers:
                for strip in layer.strips:
                    for bag in strip.channelbags:
                        for curve in bag.fcurves:
                            for key in curve.keyframe_points:
                                key.interpolation='LINEAR'
                            curve.update()

    def hands(self,collection,xyz):
        coll=collection('校园时钟')
        actions={}
        steel=bpy.data.materials.new('时钟指针 · 深灰')
        steel.diffuse_color=(.019,.023,.025,1)
        steel.use_nodes=True
        bsdf=steel.node_tree.nodes.get('Principled BSDF')
        bsdf.inputs['Base Color'].default_value=(.019,.023,.025,1)
        bsdf.inputs['Roughness'].default_value=.395
        meshes={}
        for x,y,z,sign,size,name in self.clocks:
            for minute in (False,True):
                key=minute,size
                if key not in meshes:
                    length=size*(1. if minute else .706)
                    r=size*(.057 if minute else .074)
                    geo=bpy.data.meshes.new('分针' if minute else '时针')
                    geo.from_pydata([(u*r,v*r,w*length) for w in (-.164,1.) for u,v in [(-1,-1),(1,-1),(1,1),(-1,1)]],[],
                                    [(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)])
                    geo.materials.append(steel)
                    meshes[key]=geo
                hand=bpy.data.objects.new(name+(' · 分针' if minute else ' · 时针'),meshes[key])
                coll.objects.link(hand)
                hand.location=xyz((x-sign*minute*size*.073,y,z+(0 if sign else minute*size*.073)))
                k=minute,sign
                if k in actions:
                    act=actions[k]
                    anim=hand.animation_data_create()
                    anim.action=act
                    if hasattr(anim,'action_slot'):anim.action_slot=act.slots[0]
                else:
                    rate=(sign or 1)*tau/(60 if minute else 720)
                    set_keys(hand,'rotation_euler',[(f,m*rate) for f,m in [*self.brackets,(244,0),(1684,1440)]],0 if sign else 1)
                    actions[k]=hand.animation_data.action
