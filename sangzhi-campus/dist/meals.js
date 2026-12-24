'use strict';
// Local +X points to the bridge. Kitchens occupy the OUTER long side of
// each hall. Keep the bridge aisle and the south gallery fully open.
function mealRoom(c,d,y,f,name){
 const {partition,record,walk,D,room,board}=spaces;
 const outer=c-19.63*d,level=f+1;
 part=name+'/备餐间 '+level;
 const p=(x,h,z,w,H,D,color,k='box')=>unit(k,outer+d*x,y+h,z,w,H,D,color);
 partition(1,-102.18,-98.263,outer,y,3.65,[D(-100.348,1.306,'备餐间','glazed',1)],d,0xdedfd8);
 const service=room(name,'窗口 '+level,outer,y,-110,4.84,12,'meal',3.65,38);
 const courses=['家常小炒','一荤一素','营养套餐','特色米粉','面点粥品','汤  品'];
 for(let j=0;j<6;j++){
  const z=-121.736+(j+.5)*3.2593;
  part=name+'/取餐窗 '+level+'-'+(j+1);
  p(0,.465,z,.202,.93,3.2593,0xdee1d7,'ceramic');
  p(0,2.977,z,.2,1.346,3.2593,0xdad9c9);
  p(0,1.61,z-1.55,.223,1.538,.159,0xd3d3c7);
  p(.105,.951,z,1.063,.071,3.254,0xb2b6ae,'steel');
  p(.092,.179,z,.146,.191,3.25,0x858579);
  for(const q of [-1,1]){
   p(.173,1.656,z+q*1.442,.116,1.389,.067,0x879295,'steel');
   p(.561,1.286,z+q*1.439,.046,.634,.047,0x879295,'steel');
   p(.369,1.605,z+q*1.439,.425,.039,.047,0x879295,'steel');
  }
  p(.548,1.47,z,.02,.33,2.884,0xabbec2,'skylight');
  p(.527,1.649,z,.047,.063,2.886,0x868f8d);
  p(.066,2.354,z,.833,.118,3.178,0x758483);
  p(.064,2.284,z,.171,.019,2.617,0xfff0d5,'strip');
  board(1,z,y+2.768,outer+.144*d,2.98,.533,'0'+(j+1)+'   '+courses[(j+f*2)%6],d,j%3?'#27625c':'#975437');
  service('餐盘'+((j+f)%3),0,z+110,d>0?PI/2:-PI/2);
  if(j%2===0){
   const q=z+1.544;
   for(let k of [1.1,2.631])p(k,.494,q,.055,.965,.055,0x606d6c,'steel');
   p(1.866,.975,q,1.593,.053,.055,0x808d89,'steel');
  }
 }
 for(let j=0;j<6;j++){
  const z=-119.87+j*3.45;
  p(-3.741,.481,z,1.103,.916,2.975,0x94a29d);
  p(-3.741,.962,z,1.219,.077,3.128,0xbfc3bb,'steel');
  for(const q of [-1,1]){
   p(-3.144,.434,z+q*.692,.112,.502,1.243,0x72827f);
   p(-3.099,.536,z+q*.418,.115,.103,.054,0xc6c9c4,'steel');
  }
  if(j%2){
   p(-3.664,2.433,z,1.566,.362,2.812,0x929b98,'steel');
   p(-3.78,3.117,z,.657,1.097,1.114,0x929b98);
  }
 }
 const set=room(name,'就餐区 '+level,c,y,-110,24.5,12,'meal',3.56,34);
 part=name+'/餐桌与座位 '+level;
 const offsets=[-14.73,-10.96,-7.37,-3.491,3.491,7.37,10.96,14.73,18.624,22.027];
 const tables=[];
 for(const [j,z] of [-99.739,-102.812,-105.574,-113.515,-116.28,-120.042].entries())for(const [i,u] of offsets.entries()){
  if(z>-101.12&&u< -13)continue;
  if(z<-119.5&&u>12&&u<19.5)continue;
  tables.push([u*d,z+110]);
  set('连排餐桌'+((i+j+f*2)%4),u*d,z+110);
 }
 spaces.plans.at(-1).tableCount=tables.length;
 // Actual serving entrance, central bridge, and both upper gallery doors.
 if(f===0){
  record(0,c,-98.124,y,3.58,part.split('/')[0]+'/正门',.929,'双开');
  walk(name+' 大厅',y,[[c,-95.99],[c,-108.5]],.403);
 }else spaces.door(0,c,-98.109,y,2.776,1,'pair');
 if(f>0){
  const x=c+24.37*d;
  record(1,-108.5,x,y,3.66,name+(f===1?'/二楼连廊':'/三楼连廊'),1.078,'通口');
  // Fully opened glass leaves beside the bridge, outside the 2.9 m through route.
  for(const k of [-1,1]){
   const z=-108.5+1.859*k;
   unit('skylight',x-d*.926,y+1.442,z,1.746,2.617,.017,0xb8ccc9);
   for(let h of [.133,1.122,2.784])box(x-d*.926,y+h,z,1.809,.067,.064,0x70807e);
   for(let u of [.045,1.821])box(x-u*d,y+1.452,z,.07,2.749,.072,0x70807e);
  }
 }
 // Walk around the two open leaves on the entrance apron at grade.
 const entry=f?[[c,-99],[c,-97.095]]:[[c,-99],[c,-96.366],[c-3.22*d,-96.366],[c-3.22*d,-97.095]];
 walk(name+' 南廊接外梯 '+level,y,[...entry,[c-23.3*d,-97.095],[c-23.3*d,-93.16]],.285);
 walk(name+' 穿堂 '+level,y,[[c-16.19*d,-108.5],[c+21.25*d,-108.5]],.5);
 walk(name+' 取餐 '+level,y,[[c-16.502*d,-119.93],[c-16.502*d,-100.348],[outer-.881*d,-100.348]],.189);
}
function mealKits(){
 const metal=0x7c908e,ink=0x435855,white=0xe9e5d7;
 for(let i=0;i<4;i++)kit('连排餐桌'+i,()=>{
  unit('deskEdge',0,.756,0,2.493,.065,.789,i===2?0xd5bd9e:0xd7d6c5);
  box(0,.697,0,2.294,.05,.068,metal);
  for(let s of [-1,1]){
   const u=s*.892;
   box(u,.372,0,.074,.691,.117,metal);
   box(u,.044,0,.119,.087,1.522,metal);
   for(let k of [-1,1]){
    box(u,.232,k*.672,.064,.384,.078,metal);
    box(u,.013,k*.688,.159,.026,.159,ink);
   }
   unit('deskEdge',0,.438,s*.68,2.337,.077,.333,[0x52857d,0xb4754d,0x708e89,0x428188][i]);
   for(let j of [-1,0,1]){
    for(let k of [-1,1])cyl(j*.76+k*.316,.479,s*.68,.009,.008,metal);
   }
  }
  if(i===1){
   box(-.891,.842,0,.163,.101,.134,0xa26442);
   box(-.891,.899,0,.134,.029,.019,white);
  }
  if(i===3){
   unit('deskEdge',.33,.811,.146,.362,.043,.25,0xabb5b4);
   for(let j of [-1,1])box(.33+.082*j,.833,.146,.131,.008,.196,0x829394);
   cyl(.666,.837,.097,.085,.094,white);cyl(.666,.887,.097,.073,.004,0xb69b6f);
  }
 });
 for(let v=0;v<3;v++)kit('餐盘'+v,()=>{
  const food=[0xc18c49,0x679049,0xbc6547,0xe8ddba,0x927451];
  for(let i=-2;i<=2;i++){
   const x=.526*i;
   unit('deskEdge',x,1.046,0,.507,.116,.521,0x9dacac);
   unit('deskEdge',x,1.108,0,.452,.011,.473,0x556661);
   unit('deskBag',x,1.117,.003,.437,.047,.44,food[(i+v+2)%5]);
   for(let j=0;j<13;j++){
    const a=j*2.4,r=.05+.012*j;
    unit('leaves',x+sin(a)*r,1.142,cos(a)*r,.046,.02,.042,food[(i+v+2+(j%7===1?2:0))%5]);
   }
  }
  box(-1.113,1.251,.279,.214,.277,.083,ink,0,-.17);
  box(-1.113,1.272,.331,.16,.116,.024,0x9bbebb,0,-.17);
 });
}
