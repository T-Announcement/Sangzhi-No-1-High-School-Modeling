'use strict';

// A shared axis for the science lobby, its rear porch, the gate and the passage
// through the front residence. The widths, floor levels and finishes are estimates.
function splitScienceCore(left,right,z,d,h,c,base){
 for(const [a,b] of [[left,5.88],[10.12,right]]){
  box((a+b)/2,h/2,z,b-a,h,d,c);
  if(base)box((a+b)/2,.53,z,b-a,1.06,d+.16,stone);
 }
 box(8,(h+3.85)/2,z,4.24,h-3.85,d,c);
}
function scienceNorthDoor(){
 const floor=.775,grade=.066,metal=0x8c9293;
 part='科技楼/贯通门厅';
 // Both openings face directly into the double-height atrium.
 // The portal edges and gallery fascia belong to the curtain wall.
 for(const [z,d] of [[-50.95,1],[-75.5,-1]]){
  for(const s of [-1,1]){
   const x=8+s*1.814;
   box(x,2.122,z,.119,2.694,.117,metal);
   const v=z-d*.872;
   unit('skylight',x,2.058,v,.018,2.456,1.688,0x8ca2aa);
   box(x,2.086,z-d*1.733,.086,2.524,.088,metal);
   for(const h of [.907,1.76,3.346])box(x,h,v,.093,h===.907?.21:.083,1.736,metal);
   const u=x-s*.086,w=z-d*1.563;
   beam([u,1.53,w],[u,2.188,w],.024,0x756e63,'steelRod');
   for(const h of [1.53,2.188])box(x-s*.043,h,w,.095,.035,.033,metal);
  }
  box(8,floor-.016,z,3.71,.052,.291,0x888679);
  box(8,3.383,z,3.71,.153,.137,metal);
 }

 part='科技楼/后门雨篷与台阶';
 rect(8,-80.1,9.342,9.19,'#c8bfaf');
 box(8,floor/2,-77,8.72,floor,3,stone);
 box(8,3.985,-77.248,9.22,.302,3.83,ivory);
 box(8,4.16,-77.248,8.99,.067,3.676,0x968e84);
 box(8,3.928,-79.15,9.234,.181,.109,0xb5947e);
 for(let k=0;k<5;k++){
  const top=floor-(floor-grade)*k/5,z=-78.7-k*.4;
  box(8,top/2,z,6.72,top,.4,stone);
  box(8,top+.002,z-.144,6.64,.004,.036,0x817363);
 }
 for(const s of [-1,1]){
  const x=8+s*3.875,u=8+s*3.166;
  box(x,2.3,-78.058,.478,3.136,.478,ivory);
  box(x,1.098,-78.058,.546,.655,.546,0xa48d79);
  box(x,3.747,-77.183,.48,.255,3.351,stone);
  cyl(x+s*.261,2.084,-78.328,.059,4.107,0x897e73);
  for(let j=0;j<2;j++){
   const p=[u,1.799-j*.338,-78.69],q=[u,1.09-j*.338,-80.69];
   beam(p,q,.032,metal,'steelRod');
   beam(p,[u,p[1],-77.58],.032,metal,'steelRod');
  }
  for(const [z,y] of [[-77.58,floor],[-78.69,floor],[-79.69,.421],[-80.69,grade]])
   cyl(u,y+.507,z,.029,1.037,metal);
  unit('strip',8+s*1.6,3.806,-77.51,1.423,.047,.253,0xfff4de);
 }
 lightAt(8,3.613,-77.51,114,0xffe9c8,6.7,'科技楼北门');
}

function womenPassage(x,w,z,d,h,c,name){
 // Leave a real ground-level opening into the second court. Above it the
 // building keeps its existing rooms, rain pipes, windows and south gallery.
 for(const [a,b] of [[x-w/2,5.96],[10.04,x+w/2]]){
  box((a+b)/2,h/2,z,b-a,h,d,c);
  box((a+b)/2,.53,z,b-a,1.06,d+.16,stone);
 }
 part=name+'/过街门洞';
 box(8,(h+3.22)/2,z,4.08,h-3.22,d,c);
 box(8,3.142,z,4.08,.156,d,ivory);
 for(let s of [-1,1]){
  const u=8+s*1.985,v=z+s*d/2;
  box(u,1.561,z,.114,3.112,d,0xeedecd);
  box(u-s*.076,.571,z,.066,1.137,d,0xd6c9b8);
  box(u-s*.081,.146,z,.082,.235,d,0x887c70);
  for(let t of [-1,1])box(8+2.079*t,1.661,v,.422,3.315,.342,ivory);
  box(8,3.204,v,4.71,.302,.399,ivory);
 }
 for(const v of [-100.7,-105,-109.3]){
  box(8,3.005,v,1.324,.128,.245,stone);
  unit('strip',8,2.934,v,1.242,.022,.172,0xfff3d0);
 }
 lightAt(8,2.822,z,84,0xffe8c5,7.38,'宿舍过廊');
}
function dormitoryEntrance(name,x,z,edge,h){
 // Recess the projecting stair entrance so that the old canopy piers no
 // longer stand on the drive. The stair lobby terminates at its inner doors.
 part=name+'/楼梯间入口';
 box(x,(h+3.034)/2,edge,6.2,h-3.034,1,0xe7a47e);
 for(let s of [-1,1]){
  box(x+s*2.617,1.514,edge,.966,3.042,1,ivory);
  box(x+s*2.617,.389,edge+.052,1.018,.778,1.008,stone);
  box(x+s*2.65,2.379,edge+.534,.238,.363,.102,0x616968);
  unit('strip',x+s*2.65,2.38,edge+.61,.143,.25,.068,0xffedbe);
  box(x+s*2.001,1.578,edge-.27,.108,3.069,1.538,0xb0ada4);
  unit('pane',x+s*.773,1.34,edge-2.322,1.501,2.498,.065,shadow);
  box(x+s*.059,1.34,edge-2.268,.074,2.53,.122,0x8d9290);
  box(x+s*.207,1.28,edge-2.185,.046,.53,.074,0xa59470);
  for(let b of [.338,1.073,2.492])box(x+s*.773,b,edge-2.265,1.554,.097,.123,0x8d9290);
 }
 box(x,.033,edge-1.002,5.76,.066,2.996,0xc9c1b6);
 box(x,3.114,edge,5.84,.244,1.036,0xc0bfb3);
 box(x,3.166,edge+.733,7.715,.265,1.31,ivory);
 box(x,3.292,edge+.72,7.57,.069,1.208,0x999587);
 unit('strip',x,2.978,edge-.742,1.225,.043,.274,0xffefd3);
 lightAt(x,2.863,edge-.796,62,0xffe5b8,4.4,'宿舍入口');
 if(!name.startsWith('西北楼')){
  box(x,3.165,edge+1.386,3.273,.429,.084,0x496965);
 }
}
function residenceWall(){
 const left=-22.5,right=92.8,north=-146.4,south=-93.6;
 const cap=0x89847b,base=0xac9d88,brick=0xdacaae;
 part='女生宿舍院/围墙';
 function panel(x,z,X,Z,end=false){
  const n=Math.ceil(Math.hypot(X-x,Z-z)/4.15),rot=Math.atan2(z-Z,X-x),L=Math.hypot(X-x,Z-z)/n;
  for(let j=0;j<=n;j++){
   const a=mix(x,X,j/n),b=mix(z,Z,j/n);
   if(j<n||end){
    box(a,1.128,b,.415,2.256,.415,0xeee2cd);
    box(a,.255,b,.466,.51,.466,base);
    box(a,2.259,b,.492,.097,.492,cap);
   }
   if(j===n)break;
   const u=mix(x,X,(j+.5)/n),v=mix(z,Z,(j+.5)/n);
   box(u,.984,v,L-.375,1.968,.241,brick,rot);
   box(u,.236,v,L-.375,.472,.314,base,rot);
   box(u,1.947,v,L-.375,.144,.341,cap,rot);
   for(const k of [-1,1])box(u+.124*k*sin(rot),1.186,v+.124*k*cos(rot),L-.731,1.068,.024,0xe3d7c1,rot);
  }
 }
 panel(4.982,south,left,south);panel(left,south,left,north);
 panel(left,north,right,north);panel(right,north,right,south);panel(right,south,11.018,south,true);
 part='女生宿舍院/门楼';
 const col=0x454e52;
 for(const s of [-1,1]){
  const x=8+s*2.959;
  box(x,1.819,south,.675,3.56,.873,ivory);
  box(x,.534,south,.77,1.069,.958,base);
  box(x,3.328,south,.835,.252,1.026,stone);
  box(x,2.497,south+.455,.291,.512,.128,col);
  unit('strip',x,2.49,south+.53,.197,.393,.084,0xffebbe);
  // Steel gate leaves folded inside the yard, clear of the pedestrian axis.
  const a=8+s*2.539;
  box(a,1.186,south-1.637,.08,.536,2.326,col);
  for(let j=0;j<=15;j++)box(a,1.179,south-.504-j*.151,.036,1.938,.036,col);
  for(let h of [.215,1.471,2.133])box(a,h,south-1.637,.094,.087,2.34,col);
  for(let h of [.373,1.877])cyl(a,h,south-.494,.064,.166,0x797572);
  box(a,1.202,south-2.755,.089,2.024,.094,col);
  const ceilingX=8+s*1.531;
  unit('strip',ceilingX,3.431,south,1.137,.049,.202,0xffefcf);
  lightAt(ceilingX,3.346,south,78,0xffebce,5.45,'院门顶灯');
  lightAt(x,2.49,south+.618,21,0xffdeb1,2.87,'院门壁灯');
 }
 box(8,3.636,south,7.863,.355,2.45,ivory);
 box(8,3.835,south,8.092,.122,2.612,cap);
 box(8,3.922,south,7.846,.076,2.341,0x736e68);
 box(8,3.565,south+1.23,4.35,.545,.123,0x396660);
}

function residencePaths(){
 const paving=0xc9bfae;
 function pathSlab(l,r,a,b,col=paving){
  const x=(l+r)/2,z=(a+b)/2;
  rect(x,z,r-l,b-a,'#c9bfae');
  box(x,.033,z,r-l,.066,b-a,col);
 }
 part='校园道路/科技楼后校道';
 // The 6 m street joins the stand drive in the continuous asphalt mesh.
 const west=-27.824,east=136.9;
 for(const s of [-1,1]){
  const z=-88+3.749*s;
  pathSlab(west,east,z-.749,z+.749,0xccbeaa);
  for(const [a,b] of [[west,4.98],[11.02,east-.5]]){
   box((a+b)/2,.085,-88+3.086*s,b-a,.17,.172,0xb7b3a6);
   for(let x=a+2;x<b;x+=2.1)box(x,.172,-88+3.086*s,.018,.004,.172,0x938a7c);
  }
  for(let x=-20;x<130;x+=21.5){
   box(x,.07,-88+s*2.761,.821,.011,.315,0x606361);
   for(let k=-4;k<=4;k++)box(x+.078*k,.077,-88+s*2.761,.028,.006,.252,0x404341);
  }
 }
 for(let i=-3;i<=3;i++)box(8+i*.704,.069,-88,.37,.006,5.44,0xe7e3d7);
 pathSlab(4.212,11.788,-83.502,-80.5);
 for(const s of [-1,1])pathSlab(8+3.787*s-.411,8+3.787*s+.411,-80.5,-78.5);
 // Face the south side of the street from the dormitory kerb. Leave
 // the 6 m gate and its wheelchair crossing clear of poles on both sides.
 part='校园道路/科技楼后路灯';
 for(const x of [-18,.6,13.4,31,49,67,86,105,125])avenueLamp(x,-91.49,-1,true);
 part='女生宿舍院/院内走道';
 pathSlab(5.486,10.514,-95.504,-92.498);
 // Leave a flush opening at the central lobby of both halls.
 for(const z of [-105,-134]){
  const end=z+9.496;
  pathSlab(-19.65,32.12,z+6.5,end);
  pathSlab(37.88,90.015,z+6.5,end);
 }
 pathSlab(5.96,10.04,-113.122,-98.5);
 pathSlab(-19.65,90.015,-115.9,-113.122);
 pathSlab(33.07,36.93,-121.552,-115.9);
 pathSlab(-19.65,90.015,-124.504,-121.552);
 for(let i=0;i<2;i++){
  const x=i?88.926:-18.561;
  pathSlab(x-1.089,x+1.089,-113.122,-98.5);
  pathSlab(x-1.089,x+1.089,-121.552,-115.9);
 }
 for(let x=-19;x<90;x+=2.12){
  for(let z of [-114.511,-123.028])box(x,.067,z,.017,.003,2.75,0xa19586);
 }
}
function residencePlanting(){
 // Keep the local planting stream independent of the rest of the town.
 const state=seed;
 seed=83247;
 const species=[
  ['香樟',0x3d653f,2.45,.72],['桂花',0x60703d,1.943,.21],
  ['广玉兰',0x375e49,2.218,.42],['枫香',0x7c8047,2.37,.39]
 ];
 function broad(x,z,index,k=1,lift=0){
  const [type,c,r,h]=species[index];
  tree(x,z,k*r*rand(.924,1.086),c,false,'宿舍 · '+type,h+lift);
 }
 function verge(x,z,w,d,label){
  part='宿舍绿地/'+label;
  rect(x,z,w,d,'#879753');
  box(x,.099,z,w,.198,d,0x766650);
  box(x,.201,z,w-.214,.032,d-.214,0x76874f);
  for(const s of [-1,1]){
   box(x,.131,z+s*(d/2-.06),w,.262,.12,stone);
   box(x+s*(w/2-.06),.131,z,.12,.262,d,stone);
  }
  for(let k=-w/2+.473;k<w/2-.22;k+=.593)
   bush(x+k,z+d*.286,.308,pick([0x476732,0x5b7039,0x688044]),rand(.357,.553),.215);
 }
 // No tree well or canopy interrupts the axial view between the two portals.
 for(const [a,b,count] of [[-51.3,1.12,8],[14.88,70.55,9]]){
  verge((a+b)/2,-80.86,b-a,2.318,'科技楼北侧');
  for(let i=0;i<count;i++){
   const x=mix(a,b,(i+.5)/count);
   broad(x,-81.081,i%4===2?2:0,.927,.613);
  }
 }
 for(const [a,b,count] of [[-16.09,4,3],[12,30.8,3],[39.17,86.73,7]]){
  verge((a+b)/2,-118.692,b-a,3.539,'女生宿舍院');
  for(let i=0;i<count;i++){
   const x=mix(a,b,(i+.5)/count);
   if(i===0&&count>3)cedar(x,-118.916,8.63,'宿舍 · 雪松');
   else broad(x,-118.86,[1,3,2,1][i%4],.936);
  }
 }
 const westRows=[
  [-226,-164.4,-124.33,10],[-189.1,-145.35,-92.286,9],[-154.1,-105,-57.944,9]
 ];
 for(const [a,b,z,n] of westRows){
  for(let j=0;j<n;j++){
   const x=mix(a,b,j/(n-1))+rand(-.297,.297),v=z+rand(-.25,.25);
   if(j===0||j===n-1)cedar(x,v,rand(8.77,10.76),'宿舍 · 雪松');
   else broad(x,v,[1,0,2,1,3,0,2,3][(j+n)%8],n===10?1.104:.947);
  }
 }
 // Small clumps on the unpaved west flanks leave the apron clear along each facade.
 for(const [x,z] of [[-235,-116],[-198.8,-84.8],[-161.6,-52.18],[-121.7,-78.3]]){
  cedar(x,z-3.22,rand(9.62,12.71),'宿舍 · 雪松');
  broad(x+4.23,z+1.332,3,1.093);
  broad(x-2.31,z+3.718,1,.872);
 }
 seed=state;
}
function residentialCampus(){
 // Numbers are local model ordinals, not official residence numbers.
 const sites=dormSites;
 for(const [i,[x,z,w]] of sites.entries()){
  const name=i<3?'男生宿舍 · '+(i+1):i===3?'西北楼（用途待核）':'女生宿舍 · '+(i-3);
  if(i===3)block(name,x,z,w,13,5,0xeab38f,'dorm'); // Unknown building, exterior only.
  else dormBlock(name,x,z,w);
 }
 residenceWall();
 residencePaths();
 residencePlanting();
}
