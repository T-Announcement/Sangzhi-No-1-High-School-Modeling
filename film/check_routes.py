"""Additional connections across independently generated wings.
Make the checks independent of the code that cut the openings.
The coordinates and school-day routes below refer to the local model.
"""
from collections import Counter
from math import isclose

def connections(plan):
    added=[]
    def walk(ref,y,*points,r=.273):
        added.append(dict(label=ref,y=y,points=points,r=r))
    for f in range(5):
        y=.05+f*3.65
        if f<4:
            walk('科技楼至知行楼 · 南北长廊',y,(56.75,-56.62),(56.75,50),(45.53,50),r=.39)
            for z in (-30,10,50):
                walk('教学楼 · 东西走廊',y,(56.75,z+7.64),(132.31,z+7.64))
        walk('后栋资料室',y,(92.48,-58.75),(92.48,-68.36),r=.244)
        for x in (-29,45):
            for s in [-1,1]:
                if s<0 and f==4 or s>0 and not f:continue
                u=x+s*4.51/4
                walk('科技楼梯厅',y,(u,-65.913),(u,-63.923),r=.36)
        if f<2:
            walk('东桥至后栋走道',y,(56.75,-58.75),(81.71,-58.75),r=.48)
        if f:
            # Pass through both wing partitions. Level 2 skirts the atrium.
            if f==1:
                walk('挑空二层 · 北侧环廊',y,(-8.82,-65.913),(-3.68,-65.913),
                     (-3.68,-73.747),(20.75,-73.747),(20.75,-65.913),(24.134,-65.913),r=.386)
                walk('挑空二层 · 南侧环廊',y,(-3.83,-58.147),(-3.83,-55.15),
                     (20.75,-55.15),(20.75,-65.913),r=.395)
            else:
                walk('实验楼贯通道',y,(-9,-65.913),(25.387,-65.913),r=.391)
        walk('知行楼两道会议室门前的横廊',y,(29.504,50),(45.81,50),r=.47)
        for u in (32.522,44.735):
            walk('知行楼 · 会议室',y,(u,49.572),(u,52.355),r=.275)
        for u in (88.265,90.235):
            if u<89 and f==4 or u>89 and not f:continue
            walk('后栋梯口',y,(u,-58.75),(u,-60.28))
        for door in plan['doors']:
            name=door['label']
            if not isclose(door['y'],y,abs_tol=.001):continue
            x,z=door['x'],door['z']
            if name.startswith('教学楼 ') and '/教室 ' in name:
                walk(name+' 外廊至门内',y,(x,z+1.547),(x,z-.935),r=.231)
            elif name.startswith('科技楼/') and door['style'] in ('glazed','pair') and z<-62:
                inside=z+(.999 if z>-66 else -.999)
                walk(name+' 两翼通道',y,(x,-65.913),(x,inside),r=.229)
            elif '卫生间' in name and door['style']=='通口':
                assert door['a']==0
                walk(name+' 南廊至洗手台',y,(x,z+1.24),(x,z-3.47),(x+.586,z-3.47),r=.2)
                walk(name+' 至隔间',y,(x-.09,z-2.81),(x-.09,z-11.64),r=.245)
            elif door['style']=='cubicle':
                walk(name,y,(x-.503,z),(x+.337,z),r=.173)
    for y in (4.26,8.16):
        walk('食堂东西贯通',y,(-113,-108.5),(-53,-108.5),r=1.39)
    # Extra approaches independent of the geometry's room registrations.
    walk('西侧人行道至科技楼',.05,(-61.35,-65.913),(-51,-65.913),r=.92)
    walk('知行楼南门外人行道',.05,(25.79,56.91),(25.79,69.21),(29,71.09),(29,78),r=.63)
    walk('知行楼西停车坪入口',.05,(17,78),(17,68.82),(9.84,68.82),r=1.14)
    walk('知行楼东部花坛后通道',.05,(32.19,57.69),(48.25,57.69),r=.709)
    walk('C 栋南侧水泥地',.05,(48.25,54.24),(48.25,78),r=.641)
    walk('C 栋南侧水泥地东段',.05,(56.75,59.34),(56.75,78),r=.741)
    walk('C 栋出口至校道横向净宽',.05,(46.87,75.28),(60.14,75.28),r=.71)
    walk('田径场南门通塑胶面层',.05,(140.57,3.1325),(171.42,3.1325),r=1.59)
    walk('景观石入园步道',.045,(77,83.85),(77,84.82),(77.49,86.29),(79.17,88.93),(79.66,90.38),r=.48)
    walk('篮球场一侧入园步道',.045,(125,83.86),(125,91.43),r=.48)
    walk('后栋主入口',.05,(103.99,-55.109),(103.99,-58.75),r=.48)
    walk('广场入厅',.775,(8,-45.133),(8,-53.365),r=.71)
    walk('大厅中轴至首层西梯',.775,(21.236,-65.913),(-5.261,-65.913),r=.403)
    walk('厅内楼梯入口',.775,(-3.83,-65.913),(-3.83,-64.637),r=.45)
    for st in plan['stairs']:
        if '宿舍' not in st['name'] and '知行' not in st['name']:continue
        for f in range(5):
            for k in [-1,1]:
                if k==-1 and f==4 or k==1 and not f:continue
                x=st['x']+k*st['w']*.25
                z=st['z']
                walk(st['name']+' 梯口',st['y']+st['H']*f,(x,z+.297),(x,49.57 if '知行' in st['name'] else z+2.728))
    counts=Counter()
    for door in plan['doors']:
        if door['style']!='bath':continue
        x,z,y=door['x'],door['z'],door['y']
        mate=next(p for p in plan['doors'] if p['label']==door['label'] and p['style']=='glazed')
        u=mate['x']
        counts[door['label']]+=1
        walk(door['label']+' 进浴室',y,(u,z),(x-.426,z),r=.215)
    assert len(counts)==349 and set(counts.values())=={1}
    return added

def open_stairs(support):
    # Check every tread plus the top and foot of each flight. Door tests alone
    # would not reveal a missing tread or a slab crossing the head space.
    for d in (-.61,0,.61):
        for i in range(-1,19):
            support('atrium','大厅楼梯',i,-3.83+d,-64.2+(i+.5)*.315,.775+min(18,i+1)*2.925/18,.02)
        for s in (-1,1):
            for j in range(-1,6):
                x=8+s*(13.65+.3*j)
                support('side steps','连通科技楼两翼',j,x,-65.913+d,max(.05,.775-(j+1)*.145),.019)
        for i in range(5):
            support('arrival','广场台阶',i,8+d,-42.55-i*.55,.16+i*.15,.023)
            support('arrival','科技楼北门台阶',i,8+d,-78.7-i*.4,.775-i*.1418,.023)
