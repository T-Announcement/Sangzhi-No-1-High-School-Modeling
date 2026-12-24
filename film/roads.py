"""Regenerate offline road solids and the shared street/river alignment (Shapely 2).
Coordinates in model metres, +x east, +z south. Not surveyed. No map tiles needed.
"""
import json
from math import atan2, cos, sin, hypot, pi, ceil
from pathlib import Path
from shapely import LineString, Point, Polygon, box, union_all, set_precision
from shapely.ops import nearest_points

dist = Path(__file__).resolve().parents[1] / 'sangzhi-campus' / 'dist'

# Registration of the 1189 x 742 reference against the plaza, roof ridges and
# sports field. These samples are hand picks, NOT georeferenced engineering data.
def from_map(u,v):
    p = complex(u-520,v-468) / complex(1.515,-.035)
    return p.real,p.imag

trace = [(93,281),(134,311),(185,350),(268,413),(340,472),(410,536),(454,573),
         (527,628),(552,641),(591,652),(727,637),(795,617),(834,577),
         (913,461),(995,345),(1100,218)]
map_road = [from_map(*p) for p in trace]
# Two additional views of the same river meander. The hand picks on the wide
# view are centreline observations. The close view resolves the levee and
# gate apron. A local affine fit handles the different zooms and slight skew.
# Keep only the observations, not the map images, in the distributable source.
def overview(u,v):
    return ((u-316.56-.018217*(v-375.55))/.728406,
            (v-375.55-.00176*(u-316.56))/.721876)
def detail(u,v):
    return ((u-453.09-.027504*(v-469.65))/1.46616,
            (v-469.65+.00246*(u-453.09))/1.45113)
wide_road=[overview(*p) for p in [(112,285),(149,314),(183,342),(232,382),(258,405),(287,426),
    (318,449),(349,462),(359,464),(391,461),(418,457),(440,453),(464,444),(481,419),
    (495,397),(511,375),(529,349),(546,326),(564,299),(582,273),(600,248),(623,191)]]
wide_water=[overview(*p) for p in [(115,348),(158,381),(210,422),(240,450),(283,488),
    (301,500),(333,511),(358,519),(397,515),(451,506),(503,484),(547,458),
    (575,444),(594,409),(609,360),(627,297),(658,227),(698,169),(738,129)]]
# Centre the opening on the near-view forecourt. Leave
# sufficient room on the west side for the opening beside the sign tower.
gx,gz = -44.5,57.4
yaw = .657
co,si = cos(yaw),sin(yaw)
street = 11.1
depth = 50.
gate = dict(x=gx,z=gz,angle=yaw,street=street,width=8.4,depth=depth)
def G(u,v=0):
    return (gx+co*u-si*v,gz+si*u+co*v)
def uv(x,z):
    return ((x-gx)*co+(z-gz)*si,(z-gz)*co-(x-gx)*si)

def bezier(a,b,c,d,count):
    def sample(i):
        t=i/count
        k=1-t
        return tuple(k**3*u+3*k*k*t*v+3*t*t*k*w+t**3*x for u,v,w,x in zip(a,b,c,d))
    return [sample(i) for i in range(count+1)]

# One continuous B-spline-like chain; a straight stretch in both directions at
# the gate is intentional. Terrace, crossing and river steps share this frame.
bridge_x=-282.
west=(bridge_x,-129.)
# The near-bank road runs past the *east* wall of the off-campus arena.
# A second, narrower street runs between that arena and the track. Both
# streets reach the divided north road. The eastern bridge crosses obliquely.
east=(423.,-247.)
top=(380.,-304.)
bypass=bezier((-555,-216),(-380,-226),(-113,-203),(0,-198.8),40)
bypass+=bezier(bypass[-1],(117,-194.46),(185,-211.65),(268,-242.4),41)[1:]
bypass+=bezier(bypass[-1],(309.5,-257.775),(341,-280.6),top,21)[1:]
bypass+=bezier(top,(436,-337.6),(471,-354),(533,-388),22)[1:]
highway=LineString(bypass)
junction=highway.intersection(LineString([(bridge_x,-280),west])).y
chain=[
    bezier(west,(-244,-99.7),(-211,-70.9),(-170,-33.8),27),
    bezier((-170,-33.8),(-140.48,-7.088),(-124.3,18.34),(-101.2,31.84),23),
    bezier((-101.2,31.84),(-94.27,35.89),G(-49,street),G(-40,street),12),
    [G(-40,street),G(0,street),G(41,street)],
    bezier(G(41,street),G(71,street),(21,121.5),(49,121.5),23),
    bezier((49,121.5),(90,121.5),(146.5,115.9),(175,105.),26),
    bezier((175,105.),(198,96.2),(217.5,96.97),(231.5,63.),23),
    bezier((231.5,63.),(247.6,23.93),(306.7,-56.2),(345,-112.),37),
    bezier((345,-112.),(377.5,-159.35),(402,-176.13),(415,-215.),23)]
quay=chain[0]+[p for c in chain[1:] for p in c[1:]]
quay+=bezier(quay[-1],(418.9,-226.66),(420,-238.5),east,12)[1:]
quay_line=LineString(quay)
assert quay_line.is_simple
def tangent(p0,p1):
    a,b=p0;c,d=p1
    l=hypot(c-a,d-b)
    return (c-a)/l,(d-b)/l
def stations(line,spacing,first,offset):
    result=[]
    for i in range(ceil((line.length-first)/spacing)):
        m=first+spacing*i
        p=line.interpolate(m)
        dx,dz=tangent(line.interpolate(max(0,m-.9)).coords[0],
                      line.interpolate(min(line.length,m+.9)).coords[0])
        x,z=p.x-offset*dz,p.y+offset*dx
        if x<bridge_x+14 or z < -189:continue
        result.append([round(x,4),round(z,4),round(atan2(dz,dx),6)])
    return result
# The matching shore is calculated perpendicular to the drive, with longer
# calm curves upstream where a direct plane offset would fold over itself.
def shifted(points,offset):
    out=[]
    for i,(x,z) in enumerate(points):
        dx,dz=tangent(points[max(i-1,0)],points[min(i+1,len(points)-1)])
        out.append((x-offset*dz,z+offset*dx))
    return out
# The near revetment follows the road. Its alignment must not be obtained
# by buffering the moving water: a wide point bar opens up east of the gate.
bank_guide=[
    (-673,-110),(-525,-139),(-426,-128),(-361,-104),(-314,-91),
    (-248,-36),(-216,-9.6),(-191,13.83),(-156,49.1),(-132,68),
    G(-28,street+depth),G(-17,street+depth),G(0,street+depth),G(20.1,street+depth),G(41,street+depth)]
southern=shifted(chain[4]+[p for c in chain[5:] for p in c[1:]],depth)
bank_guide+=list(LineString(southern).simplify(.43).coords)[1:]+[(502,-283),(571,-345),(700,-406)]
def miter(points,d):
    axes=[tangent(a,b) for a,b in zip(points,points[1:])]
    out=[]
    for i,(x,z) in enumerate(points):
        a,b=axes[max(i-1,0)]
        c,e=axes[min(i,len(axes)-1)]
        f=d/(1+a*c+b*e)
        out.append((x-(b+e)*f,z+(a+c)*f))
    return out
crest=miter(bank_guide,-34.82)
assert all(b[0]>a[0] for a,b in zip(crest,crest[1:])),crest
# Use the visible ribbon of water between the broad outline and the
# narrower channel on the close-up image. Smooth changes of heading across
# the bend without interpolating a hard corner at every map sample.
def spline(ctrl):
    out=[]
    for i,(a,b) in enumerate(zip(ctrl,ctrl[1:])):
        u,v=ctrl[max(0,i-1)],ctrl[min(len(ctrl)-1,i+2)]
        p=tuple(x+(y-w)/6 for x,y,w in zip(a,b,u))
        q=tuple(y-(w-x)/6 for x,y,w in zip(a,b,v))
        out+=bezier(a,p,q,b,12)[:-1]
    return list(LineString(out+[ctrl[-1]]).simplify(.36).coords)
shore=spline([(-683,-90),(-547,-132),(-435,-114),(-367,-91),(-320,-72),
   (-268,-36),(-217,4),(-160,56),G(-28,68),G(13,68),(-18,164),
   (37,188),(100,190),(169,179),(238,156),(309,119),(353,83),
   (385,29),(404,-37),(426,-111),(459,-181),(493,-242),
   (535,-298),(590,-345),(678,-386)])
assert all(b[0]>a[0] for a,b in zip(shore,shore[1:])),shore
river=LineString(shore)
# Approximate shallow course inside the exposed east point bar.
side_arm=spline([(245,150),(276,105),(285,91),(305,64),(326,36),(347,8),
                 (356,-25),(364,-51),(378,-70),(395,-89),(421,-125)])
assert max(river.distance(Point(p)) for p in side_arm)<55.
# Stop the crossing bridge on the lower south terrace. Intersecting actual
# section offsets avoids a floating road when the western bend is edited.
def river_z(x):
    for (a,b),(c,d) in zip(shore,shore[1:]):
        if a<=x<=c:return b+(x-a)*(d-b)/(c-a)
def offset_z(x,offset):
    lo=river_z(x)-180;hi=lo+360
    for _ in range(38):
        mid=(lo+hi)*.5
        value=river.distance(Point(x,mid))*(1 if mid>=river_z(x) else -1)
        if value<offset:lo=mid
        else:hi=mid
    return (lo+hi)*.5
bridge=dict(x=bridge_x,join=west[1],start=west[1]+12,
            north=offset_z(bridge_x,-29),south=offset_z(bridge_x,29),
            end=offset_z(bridge_x,54.75),far=offset_z(bridge_x,59.),
            piers=[offset_z(bridge_x,d) for d in (-16,0,16)])
# The eastern abutments meet the same two terraces. All measurements on
# that crossing are distances along the deck, never offsets in world Z.
ux,uz=tangent(top,east)
def over(m,s=0):
    return east[0]+ux*m+uz*s,east[1]+uz*m-ux*s
def east_section(offset):
    a,b=0,238.
    for _ in range(42):
        m=(a+b)*.5
        x,z=over(m)
        if river.distance(Point(x,z))*(1 if z>=river_z(x) else -1)<offset:a=m
        else:b=m
    return (a+b)*.5
east_bridge=dict(origin=east,unit=(ux,uz),top=top,start=15.,
                 north=east_section(-29),south=east_section(29),
                 end=east_section(53.45),far=east_section(59),
                 piers=[east_section(d) for d in (-16,0,16)])
# 1657 x 946 user map, 60 inliers against the former oblique near view.
# +Z is south. Pick the planted axis, ring, library lane and roundabout
# separately. Nothing below needs online tiles or private images to run.
def interior_map(u,v):
    return (.40916412*u-.01151985*v-269.81037,.00923153*u+.40948254*v-240.88155)
picks=[(566,693),(590,659),(589,633),(575,577),(585,535),(595,507),
       (612,500),(517,432),(591,476),(540,607),(571,628),(527,631),(556,659),
       (592,708),(612,681),(628,652),(644,643),(633,692),(660,749),
       (666,768),(837,771),(1006,768)]
axis=80.
turn_radius=9.65
corner=139.65-turn_radius
# The two barrier lanes lead to the west crescent and the library parking
# spur. The much wider sliding gate is at the foot of the east branch.
# No road runs across the sculpture steps. The tip stops at a flush apron.
def on_crescent(t):
    return 39.05*sin(t),39.05*cos(t)
crescent=[on_crescent(-2.357+1.844*i/56) for i in range(57)]
west_entry=[G(-8.94,street),G(-8.94,-5.5)]
west_entry+=bezier(west_entry[-1],G(-8.94,-13),(-39.8,40.5),(-36.87,33.2),16)[1:]
west_entry+=bezier(west_entry[-1],(-34.65,28.3),(-34.87,24.4),on_crescent(-1.046),10)[1:]
library_lane=[(-78,22),G(-40.6,-13),G(-24.25,-13)]
library_lane+=bezier(library_lane[-1],G(-18,-13),G(-12.4,-12.6),west_entry[7],11)[1:]
library_join=[(-59.02,15.76),(-53.9,16.9),(-46.19,19.986),on_crescent(-1.015)]
# A second diagonal, independent of the gate diagonal, leads NW to dining.
radial=[(-64.27,-57.41),(-57.4,-51.87),(-41.08,-38.13),on_crescent(-2.357)]
spine=[G(1.59,street),G(1.59,-2.6)]
spine+=bezier(spine[-1],G(1.59,-6.3),G(5.79,-8.1),G(5.79,-13.7),17)[1:]
spine+=[G(5.79,-31.82),crescent[-1]]
# The shaded drive peels off BEFORE reaching the plaza. A short canted
# section follows Zhixing's western approach. Clearing the south corner,
# the road is straight to the courts. Keep the bed on the left throughout.
entry=spine[:14]
entry+=bezier(entry[-1],(-29.371,46.72),(-23.117,44.371),(-19.68,49.96),28)[1:]
entry+=[(-6.607,71.23)]
entry+=bezier(entry[-1],(-2.858,77.331),(1.713,axis),(12,axis),18)[1:]
avenue=entry+[(corner,axis)]+[(corner+turn_radius*sin(pi*i/48),
        axis-turn_radius+turn_radius*(cos(pi*i/48))) for i in range(1,25)]
gate.update(vehicle=-8.94,sliding=1.59,passenger=10.65,
            beds=[[-.574,-17.11,3.91,3.81],[-.574,-22.915,3.91,5.45],[-.574,-28.115,3.91,2.937]])
# Both rotaries are retained. The library now has a second, southern car park.
rings=[(-77,-65,13),(-78,-10,32)]
park_angle=.75
def lot(u,v):
    return [-141.65+u*cos(park_angle)-v*sin(park_angle),-27.6+u*sin(park_angle)+v*cos(park_angle)]
parking=dict(origin=lot(0,0),angle=park_angle,first=4.55,gap=2.735,depth=4.82,slots=14,
             wall=[lot(44,8.9),lot(.61,8.9),[-156.74,-33.31]])
# Fence travels clockwise from the two ends of the pre-modelled gate wings.
wall=[G(-36.34),[-95.35,23.64],*parking['wall'],[-185,-61.56],[-220.83,-92.5],[-245,-112.7],
      [-267,-131.1],[-267,-171],[-184,-175],[56,-166],[244,-167],[265.6,-144],[265.6,-30],[263.1,-16],[258.3,-3],[249.6,9.7],
      [238.9,19.8],[227.6,30],[216,58],[214.62,79.67],[171,95],[112,103],[62,106],[25,101],G(39.5)]
spur_x=272.64
gym_line=LineString([(spur_x,-260),(spur_x,35)])
gym_road=[(spur_x,highway.intersection(gym_line).y),(spur_x,-119.),(spur_x,-44.),
          (spur_x,quay_line.intersection(gym_line).y)]
routes=[
    (7.2,gym_road),(11.5,[top,east,over(east_bridge['start'])]),
    (7,[(-83,-134),(-83,-89),(-77,-78)]),
    (7,[(-77,-52),(-78,-42)]),
    (7,[(-158,-64),(-90,-65)]),
    (9.64,radial),(7.18,crescent),(8.46,west_entry),(6.96,spine),
    (6.52,library_lane),(5.6,library_join),
    (5,[(-138,-88),(-28,-88)]),
    (4,[(-226,-101),(-166,-101),(-147,-100),(-147,-88),(-138,-88)]),
    (4,[(-187,-69),(-158,-69),(-153,-64)]),
    (4,[(-153.4,-37),(-110,-37),(-100,-33.2)]),
    (7,[lot(5,-2.5),lot(24,-2.5),(-109.95,-10)]),

    (7,[(-104,-135),(-83,-135),(-83,-132)]),
    (7.24,avenue), (8.4,quay),
    (5.5,[(139.65,axis-turn_radius),(139.65,-147)]),
    (6,[(-28,-88),(139.65,-88)]),
    (11,[(bridge_x,junction),west,(bridge_x,bridge['start'])]),(17,bypass)
]
parts=[Point(x,z).buffer(r+3.35,quad_segs=40).difference(
       Point(x,z).buffer(r-3.35,quad_segs=40)) for x,z,r in rings]
parts += [LineString(line).buffer(w*.5,quad_segs=8) for w,line in routes]
apron=Polygon([lot(u,v) for u,v in [(2.72,7.79),(42.2,7.79),(42.2,-3.35),(12,-5),(2.85,-5.5)]])
parts.append(apron)
# Short-stay parking along the inside face of the boundary. Kerbs and
# stalls share the local gate system instead of a separate guessed rotation.
parking['library']=dict(u=-38.35,v=-6.484,gap=2.71,slots=6)
# West bays, separate entry on foot and the full width concrete apron
# at the C-wing end. The latter replaces two tree pits, not just one slot.
parking['zhixing']=dict(first=10.71,gap=2.77,slots=5,vehicle=[14.85,19.15],
                        foot=[27.48,30.52],apron=[46.5,60.5])
parts.append(Polygon([G(x,z) for x,z in [(-40.1,-14.),(-22.93,-14.),(-22.93,-3.51),(-40.1,-3.51)]]))
road=set_precision(union_all(parts).buffer(1.29).buffer(-1.29),.002)
walls=LineString(wall)
edges=LineString([G(-36.34),G(-16.34)]).union(LineString([G(19.5),G(39.5)]))
# Read the planted verges as separate from the warm stone gate paving.
# Terminate the paved apron on real street edges, not arbitrary triangles
# continuing from the guard room across the lawn.
apron_neck=Polygon([G(-19,6.9),G(20.4,6.9),G(20.4,-4.8),G(15.19,-6.1),
                   G(11.78,-10.76),G(10.73,-18.46),G(12.54,-36.69),
                   G(1.16,-42.78),G(-8.42,-39),G(-11.53,-20.4),G(-14.45,-5.46),G(-19,-3.7)])
forecourt=apron_neck.buffer(-1.34).buffer(1.34)
# Median between the north-west roundabout and the garden.
radial_line=LineString(radial)
islands=[]
for t in [8.,14.68,21.36,28.04,34.72]:
    start=radial_line.interpolate(t)
    end=radial_line.interpolate(t+5.51)
    bed=LineString([start,end]).buffer(.747,cap_style=2)
    assert road.contains(bed.buffer(2.88))
    islands.append([start.coords[0],end.coords[0]])
verge=road.buffer(1.04)
curb=road.buffer(.197).difference(road)
# Flush joints at planted crosswalks, classroom aprons, service doors, and all
# places where a pre-existing detailed curb or a bridge abutment takes over.
slots=union_all([Point(*p).buffer(r) for p,r in [
        (crescent[0],5.3),(crescent[-1],5.8),((-38,-30),6),((-104,-135),5),((-113,-91),7),((-53,-91),7),((-54,-29),3),
        ((bridge_x,bridge['start']),8),((bridge_x,junction),9),(east,9),(top,9),(over(east_bridge['start']),8.5)]]+
        [forecourt,Polygon([G(-24,4),G(23,4),G(23,16.8),G(-24,16.8)]),
         # Flush approaches to the new south parking court, garden and science west door.
         *(box(l,73,r,78) for l,r in (parking['zhixing'][k] for k in ('vehicle','foot','apron'))),
         box(75.78,82,78.22,86),box(123.78,82,126.22,86),
         box(-64.25,-68.132,-54.47,-63.704),
         box(75.78,73,78.22,78),box(123.78,73,126.22,78),
         Point(bypass[0]).buffer(11),Point(bypass[-1]).buffer(11),
         box(132,-152,147,70.55),box(-27.824,-93,139.65,-83),
         # Keep raised granite clear of the five dormitory footprints.
         box(-227.1,-118.6,-162.9,-103.47),box(-190.6,-86.6,-131.4,-71.49),
         box(-155.6,-54.6,-104.4,-39.47),box(-17.62,-111.6,87.62,-96.43),
         box(-17.62,-140.6,87.62,-125.43)])
# Follow the inside edge of the plaza approach all the way to the bend.
# The broad gate paving and both former end setbacks clipped this edge;
# keep the opposite, planted island and the flush vehicle apron untouched.
plaza_arc=next(piece for piece in curb.intersection(box(-30,20,-13,46.6)).geoms
               if piece.distance(Point(-15.55,34))<.2)
assert 6.9<plaza_arc.area<7.4 and plaza_arc.distance(Point(-28,21.5))<.6
curb=curb.difference(slots.difference(plaza_arc.buffer(.04)))
assert plaza_arc.difference(curb).area<.005
# Avoid a strip under the two tree rows or the pavers behind the stands.
verge=verge.difference(box(4,72,130,88).difference(road.buffer(.29)))
verge=verge.difference(box(136.87,-147,143.75,71.3).difference(road))
verge=verge.difference(box(135.5,-147,136.871,71.3).difference(road))
walk=verge
# Hint for interior planting and promenade. Their alignment is station-based too.
garden_path=bezier((-3.0,83.68),(5.56,87.91),(23.5,87.34),(34,92.95),20)
garden_path+=bezier(garden_path[-1],(57.1,105.315),(79,90.3),(100,92.18),32)[1:]
garden_path+=bezier(garden_path[-1],(134.65,95.282),(159.76,86.47),(161.175,78.5),28)[1:]
park_line=LineString(garden_path)
# A short flush joint between the curved street and the first trunk. Its
# inner edge snaps to asphalt; the opening follows the tangent of the bend.
neck=nearest_points(road,Point(garden_path[0]))[0]
join=LineString([(1.12*neck.x-.12*garden_path[0][0],1.12*neck.y-.12*garden_path[0][1]),garden_path[0]])
cut=join.buffer(1.628)
park=park_line.buffer(1.32).union(join.buffer(1.54)).difference(road).difference(box(142.5,21.5,211.62,78.5))
curb=curb.difference(cut)
# No overlapping pale plinth below the street at the two bridge ends.
assert park_line.distance(road)>1.32
assert park.intersection(road).area<.0001
joint_length=park.boundary.intersection(road.boundary.buffer(.003)).length
assert park.geom_type=="Polygon" and 2.9<joint_length<3.6, joint_length
promenade=LineString(miter(bank_guide,-38.8)).buffer(1.82).intersection(box(bridge_x+7.1,-201,600,250))
# Remove the crosswalk gap at the actual stone terrace, which is built in
# three dimensions. Keep the promenade level and inside the parapet.
riverside=Polygon([G(-17,15.3),G(20.1,15.3),G(20.1,26.18),G(-17,26.18)])
promenade=promenade.difference(riverside)
# World Athletics, Track and Field Facilities Manual (2019), Fig. 2.2.1.1a.
# The existing centre and west (grandstand) side are site estimates. Both
# views use the same tangent and separate the sprint apron from the turns.
track=dict(x=207.75,z=-71.15,r=46.26,h=42.195,inner=36.5,lane=1.22,lanes=8,mark=.05,
           gateSouth=162.35)
def sprint_plan(t):
    finish=round(t['z']+t['h'],3)
    start=round(finish-100,3)
    west=round(t['x']-t['r'],3)
    return dict(west=west,east=round(west+t['lane']*t['lanes'],3),start=start,
                finish=finish,north=round(start-13,3),south=round(finish+17,3))
sprint=track['sprint']=sprint_plan(track)
assert abs(4*track['h']+2*pi*(track['inner']+.3)-400)<.002
assert abs(track['r']-track['inner']-track['lane']*track['lanes'])<1e-6
oval=LineString([(track['x'],track['z']+s*track['h']) for s in (-1,1)]).buffer(track['r']+4,quad_segs=96)
sprint_lanes=box(sprint['west'],sprint['north'],sprint['east'],sprint['south'])
assert sprint_lanes.distance(Point(159,-138))>2.4
assert sprint_lanes.distance(box(147,-132,158.26,0))>3.1
athletics=oval.union(sprint_lanes.buffer(1.6))
courts=box(142.5,21.5,211.62,78.5)
assert athletics.intersection(courts).area<.00001
assert athletics.distance(walls)>2.6 and courts.distance(walls)>1.65
# Mixed groups along the inner track fence, never in the lanes or against
# the light masts. Keep an open service strip next to the courts.
grove=[(234,-161),(241,-157),(247,-153),(252,-148),(257.1,-144),
       (261.3,-129),(261.6,-123),(262.01,-114),(261.95,-107),(262.2,-99),(261.9,-92),
       (261.6,-85),(262.05,-78),(261.6,-71),(261.4,-64),(261.9,-57),(262.17,-49),
       (261.68,-42),(261.75,-35),(261.8,-28),(260.72,-21),(231.5,21),
       (224.7,27.2),(222.1,33.6),(219.7,39.33),(216.2,46.1)]
for t in grove:
    p=Point(t)
    assert (Polygon(wall).contains(p) and p.distance(walls)>3 and p.distance(athletics)>2.5
            and p.distance(courts)>3.2 and all(p.distance(Point(m))>4.75 for m in [(256,-138),(247,12)])),t
def encode(p):
    return [[[round(x,4),round(y,4)] for x,y in list(ring.coords)[:-1]]
            for ring in [p.exterior,*p.interiors]]
def polygons(shape):
    clean=set_precision(shape.simplify(.012),.001)
    items=[clean] if clean.geom_type=='Polygon' else list(clean.geoms)
    return [encode(p) for p in items if p.area>.02]
def compact(sequence):
    return [[round(a,4),round(b,4)] for a,b in sequence]

def vegetation():
    # Low median plantings leave the crossing mouths clear. Sample the
    # southern belt *after* cutting the footpath, not from a rectangular grid.
    from random import Random
    from shapely import prepare
    rng=Random(46515)
    openings=union_all([Point(p).buffer(16.8) for p in
                         [(bridge_x,junction),gym_road[0],top,bypass[0],bypass[-1]]])
    strip=highway.buffer(.85).difference(openings)
    bed=strip.buffer(-.17)
    assert strip.difference(road).is_empty
    median=[];lamps=[]
    for i in range(0,int(highway.length),3):
        pos=highway.interpolate(i)
        if not bed.contains(pos):continue
        dx,dz=tangent(highway.interpolate(max(0,i-.7)).coords[0],
                      highway.interpolate(min(highway.length,i+.7)).coords[0])
        angle=round(atan2(dz,dx),5)
        median.append([round(pos.x,3),round(pos.y,3),angle,i%15==0])
        if i%36==0:
            side=9.44 if i%72==0 else -9.44
            x=pos.x-side*dz
            z=pos.y+side*dx
            if road.distance(Point(x,z))>.7:lamps.append([round(x,3),round(z,3),angle+(pi if side<0 else 0)])
    safe=Polygon(wall).buffer(-1.63).intersection(box(-7,87.59,199,112))
    safe=safe.difference(park.buffer(1.46)).difference(road.buffer(2.4))
    prepare(safe)
    low=[];trees=[]
    for i in range(1650):
        pt=Point(rng.uniform(-6,199),rng.uniform(87.6,105.1))
        if not safe.contains(pt):continue
        x,z=pt.coords[0]
        if i<1000 and walls.distance(pt)>2.95 and park.distance(pt)>2.52:
            if all(hypot(x-a,z-b)>5.75 for a,b in trees):trees.append((x,z))
        elif len(low)<115 and all(hypot(x-a,z-b)>1.53 for a,b in low):low.append((x,z))
    return dict(medianWall=polygons(strip),medianSoil=polygons(bed),median=median,
                bypassLamps=lamps,southTrees=compact(trees),southLow=compact(low))
def opposite_bank():
    """Secondary routes follow the ground relief on the other bank.
    Place simplified facades along the streets, keeping their aprons apart.
    """
    from random import Random
    from shapely import STRtree, prepare
    rnd=Random(77155)
    far=LineString(miter(shore,59.))
    def across(x):
        return (x,far.intersection(LineString([(x,-530),(x,485)])).y)
    # The western crossing reaches a second, more southerly road. Both
    # join the same riverside street. Keep the far end of each deck clear.
    extension=bezier(across(bridge_x),(-286,103),(-299,157),(-304,219),36)
    extension+=bezier(extension[-1],(-310,293),(-301,364),(-348,489),24)[1:]
    west_lower=bezier((-631,175),(-507,185),(-425,199),(-304,219),20)
    west_lower+=bezier(west_lower[-1],(-184,238.84),(-107,235),(-53,243),22)[1:]
    west_lower+=bezier(west_lower[-1],(-19,248.04),(7,247),across(42),12)[1:]
    east_end=[over(east_bridge['far']),over(330)]
    # The inner bank near the east bridge has blocks both parallel and
    # perpendicular to the bridge. These are only massing estimates.
    slope=bezier(across(284),(381,158),(473,59),(621,-48),36)
    southern=bezier((-358,290),(-193,296),(-36,347),(78,312),25)
    southern+=bezier(southern[-1],(157,287.75),(310,283),across(366),24)[1:]
    access=[(12.85,list(far.coords)),(12.45,extension),(13,west_lower),(12,east_end),(10.82,slope),
        (7.6,southern),(7.25,[(-249,84),(-178,143),(-113,201),(-95,261),(-80,397)]),
        (6.54,[(-342,53),(-237,67),(-242,145),(-248,217),(-248,314)]),
        (6.84,[(63,249.25),(69,326)]),(6.4,[(180,231),(195,328)]),
        (6.47,[over(203,-113),over(203,115)]),(6.46,[over(265,-121),over(265,185)]),
        (6.34,[over(134,-57),over(317,-57)])]
    # Use actual crossings for the north/south residential lanes.
    access[6][1][0]=across(-249)
    access[7][1][1]=across(-237)
    access[8][1][0]=across(63)
    access[9][1][0]=across(180)
    def side_station(s):
        return far.intersection(LineString([over(101,s),over(264,s)])).coords[0]
    access[12][1][0]=side_station(-57)
    streets=[LineString(pts) for w,pts in access]
    surf=union_all([line.buffer(w/2,quad_segs=6) for line,(w,p) in zip(streets,access)]).buffer(1.5).buffer(-1.5)
    assert surf.geom_type=='Polygon' and surf.is_valid,surf.geom_type
    assert river.distance(surf)>46,river.distance(surf)
    sidewalk=surf.buffer(1.42)
    # Urban blocks on this side are deliberately schematic. Draw the
    # facade along the road tangent, the entrance looking towards the water.
    prepare(sidewalk)
    pads=[];blocks=[]
    def add(px,pz,angle,w,d,h):
        if not (-546<px<571 and -161<pz<362):return
        ca,sa=cos(angle),sin(angle)
        outline=Polygon([(px+a*(w/2+1.49)*ca-b*(d/2+1.67)*sa,pz+a*(w/2+1.49)*sa+b*(d/2+1.67)*ca)
                      for a,b in [(-1,-1),(1,-1),(1,1),(-1,1)]])
        if sidewalk.intersects(outline) or river.distance(outline)<65.65 or pz<river_z(px):return
        if any(outline.intersects(p) for p in pads):return
        pads.append(outline)
        blocks.append([round(px,3),round(pz,3),round(angle,5),round(w,2),round(d,2),h])
    for idx,offsets in [(0,[20.55,45.68]),(1,[22,-22]),(2,[21,-21,43,-43]),
                        (3,[20,-20,44,-44]),(4,[-20,20]),(5,[-17,17]),(0,[73.5,97]),(6,[18,-18]),(9,[18,-18])]:
        line=streets[idx]
        for offset in offsets:
            run=rnd.uniform(7,22)
            while run<line.length-9.5:
                w,d=rnd.uniform(12,26),rnd.uniform(11,18)
                pos=line.interpolate(run)
                a,b=tangent(line.interpolate(run-1.).coords[0],line.interpolate(run+1).coords[0])
                xx,zz=pos.x-b*offset,pos.y+a*offset
                h=rnd.choice([3,4,4,5,5,6,7,8])
                if xx<-321 and zz>3:h=rnd.choice([6,9,12,17])
                add(xx,zz,atan2(b,a)+(pi if offset<0 else 0),w,d,h)
                run+=w+rnd.uniform(3.9,7.15)
    assert len(STRtree(pads).query(pads,predicate='intersects')[0])==len(pads)
    # Town lamps follow the outside kerb on the river road. Omit the
    # intersection and both bridge approaches, including their sidewalks.
    lights=[]
    for i in range(0,int(far.length),31):
        point=far.interpolate(i)
        a,b=tangent(far.interpolate(max(0,i-1.)).coords[0],far.interpolate(min(far.length,i+1.)).coords[0])
        x,z=point.x-7.06*b,point.y+7.06*a
        if not (-420<x<543 and -148<z):continue
        if min(Point(x,z).distance(l) for l in streets[1:])<12.2:continue
        if Point(x,z).distance(surf)<.36:continue
        lights.append([round(x,3),round(z,3),round(atan2(b,a),6)])
    # Clusters in the open strips between blocks, outside the road union.
    index=STRtree(pads)
    green=[]
    for _ in range(1650):
        x,z=rnd.uniform(-425,569),rnd.uniform(-102,342)
        p=Point(x,z)
        if z<river_z(x) or river.distance(p)<72 or sidewalk.distance(p)<4.35:continue
        if len(index.query(p,predicate='dwithin',distance=4.65)):continue
        if all(hypot(x-a,z-b)>6.95 for a,b in green):green.append((x,z))
    print('Far side:',len(blocks),'est. volumes;',len(lights),'street lamps')
    return dict(planting=compact(green),walk=polygons(sidewalk),drive=polygons(surf),main=compact(far.coords),
        routes=[compact(p) for w,p in access[1:5]],blocks=blocks,lights=lights)

def save():
    assert road.geom_type=='Polygon' and road.is_valid
    assert all(road.contains(LineString(line)) for w,line in routes)
    for x,z,r in rings:
        assert road.distance(Point(x,z))>r-3.6,(x,z,road.distance(Point(x,z)))
    assert walls.distance(road)>.72 and edges.distance(road)>1.0
    assert quay_line.distance(river)>43.7
    assert park.distance(walls)>1.0 and park.distance(road)<.001
    assert highway.distance(river)>49. and quay_line.distance(river)>43.7
    assert highway.distance(walls)>26.
    assert east_bridge['north']>east_bridge['start']+15 and east_bridge['end']<east_bridge['far']
    assert road.contains(LineString([(12,axis),(corner,axis)]).buffer(3.61,cap_style=2))
    # 14 slots / 12 cars clear of the carriageway and retaining wall.
    for i in range(14):
        assert road.contains(Polygon([lot(parking['first']+i*parking['gap']+dx,4.82+dz)
                              for dx,dz in [(-1.32,-2.67),(1.32,-2.67),(1.32,2.67),(-1.32,2.67)]]))
    assert LineString(crest).distance(river)>33.3
    assert all(LineString(miter(shore,d)).is_simple for d in (-65,-31,31,59))
    for access in (gym_road,[top,east,over(east_bridge['start'])]):
        assert road.contains(LineString(access))
    layers={k:polygons(s) for k,s in [('walk',walk),('curb',curb),('drive',road),
          ('forecourt',forecourt),('promenade',promenade),('trail',park)]}
    # Derive clearance from the actual road polygon, including the outside
    # lip, foliage spray cards, and the nose of the north-west path.
    layers.update(vegetation())
    hedge_clear=road.buffer(1.83).union(Polygon([(-27.93,-41.86),(-16.07,-41.86),(-16.07,-35.28),(-27.93,-35.28)]))
    stretches=[]
    for x,to in [(-46,-12),(23,49.35)]:
        clipped=LineString([(x,-36.96),(to,-36.96)]).difference(hedge_clear)
        for section in getattr(clipped,'geoms',[clipped]):
            if section.length>1.7: stretches.append([round(section.bounds[0],3),round(section.bounds[2],3)])
    # Keep the diagonal strip beside the flags on the *planted* side
    # of the drive. Its endpoints receive the same crown clearance test.
    west_hedge=[(-37.4,-43.76),(-32.3,-40.98),(-28.52,-38.86)]
    assert road.distance(LineString(west_hedge))>1.83
    assert road.distance(box(-27.36,-41.35,-16.6,-36.67))>.81
    layers['westHedge']=west_hedge
    # Ignore small isolated remnants on the far side of the road.
    layers['hedges']=[(max(-35.95,u),v) for u,v in stretches if v> -33 and v-max(-35.95,u)>1.7]
    layers.update(islands=[compact(segment) for segment in islands],westEntry=compact(west_entry),libraryLane=compact(library_lane),plazaArc=compact(crescent),eastEntry=compact(spine),radial=compact(radial))
    assert min(road.distance(Point(0,0)),LineString(crescent).distance(Point(0,0))-3.59)>31.32
    for u,v,w,d in gate['beds']:
        bed=Polygon([G(u+i*w/2,v+j*d/2) for i,j in [(1,1),(1,-1),(-1,-1),(-1,1)]])
        assert road.distance(bed)>.29,(u,v,road.distance(bed))
    for a,b in layers['hedges']:
        assert road.distance(LineString([(a,-36.96),(b,-36.96)]))>1.82
    assert all(Point(G(u,v)).distance(road)<.01 for u in [-10.96,-6.94,1.65] for v in [-3,3,6])
    from statistics import median
    network=union_all([*(LineString(line) for line in (entry,spine,west_entry,crescent,library_lane,library_join,radial)),LineString(avenue)])
    residuals=[network.distance(Point(interior_map(*p))) for p in picks]
    print('Inside traces',len(picks),'median/max (m)',round(median(residuals),2),round(max(residuals),2),'Hedges',layers['hedges'])

    layers.update(town=opposite_bank(),track=track,sportsGrove=grove,parking=parking,gate=gate,bridge=bridge,wall=compact(wall),
        shore=compact(shore),sideArm=compact(side_arm),crest=compact(crest),gymRoad=compact(gym_road),eastBridge=east_bridge,quay=compact(quay),avenue=compact(avenue),approach=compact(entry),
        axis=axis,garden=compact(garden_path),gardenJoint=compact([neck.coords[0]])[0],
        bypass=compact(bypass),junction=round(junction,4),
        lamps=stations(quay_line,23.7,15,5.41),outerTrees=stations(quay_line,6.74,14,7.68),
        innerTrees=stations(quay_line,7.19,19,-6.33))
    (dist/'roads.js').write_text('// Generated by film/roads.py\nconst streetPlan='+
                json.dumps(layers,separators=(',',':'))+';\n',encoding='utf8',newline='\n')
    errors=[quay_line.distance(Point(x,z)) for x,z in map_road]
    print('Street plan: %.1f m2, %d wall runs; road-wall %.2f m, bank axis %.2f m' %
          (road.area,len(wall)-1,walls.distance(road),quay_line.distance(river)))
    from statistics import median
    for name,residuals in [('first map centreline',errors),
           ('wide view centreline',[quay_line.distance(Point(p)) for p in wide_road]),
           ('wide view river',[river.distance(Point(p)) for p in wide_water])]:
        print('%s (%d points, m): median %.2f / max %.2f'%(name,len(residuals),median(residuals),max(residuals)))
    print('Gate centre vs detail:',round(Point(*detail(390,555)).distance(Point(gx,gz)),2))
    print('Levee / channel axis: %.2f .. %.2f m'%(LineString(crest).distance(river),
          max(river.distance(Point(*pt)) for pt in crest if -240<pt[0]<380)))
if __name__=='__main__': save()
