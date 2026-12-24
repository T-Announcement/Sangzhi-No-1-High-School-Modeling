'use strict';
// Shared fittings for the interactive scene and Blender. Metres, Y up.
const gun=0x40484a, zinc=0xa5a89e, bronze=0x80664c;
geo.strip=new T.BoxGeometry();
const tube=new T.MeshStandardMaterial({roughness:.4});
geo.led=new T.BoxGeometry();
geo.lens=new T.CylinderGeometry(1,.88,1,24);
geo.mast=new T.CylinderGeometry(.54,1,1,12);
geo.rim=new T.TorusGeometry(.231,.012,8,40);
geo.rim.rotateX(PI/2);
geo.meshCord=new T.CylinderGeometry(1,1,1,4);
geo.cap=new T.CylinderGeometry(.31,1,1,24);
const floodAim=[],emitters=[],warmLED=new T.MeshStandardMaterial({roughness:.28});
const windowGroups={},windowMats={};
function lightAt(x,y,z,power,tone,width,type='地灯'){
 emitters.push([x,y,z,power,tone,width,type]);
}
function footing(x,z,base,r){
 cyl(x,base+.075,z,r,.15,0x948b7b);
 unit('steel',x,base+.164,z,r*1.44,.036,r*1.44,gun);
 for(const a of [-1,1])for(const b of [-1,1])cyl(x+a*r*.55,base+.202,z+b*r*.55,.025,.047,zinc);
 cyl(x,base+.36,z,r*.46,.38,gun);
}
function plazaLamp(x,z){
 footing(x,z,.63,.34);
 unit('mast',x,3.66,z,.096,5.98,.096,0xbabcb8);
 for(const [y,r,h,c] of [[1.31,.135,.042,bronze],[6.23,.12,.09,zinc],[6.48,.22,.13,gun],[6.98,.47,.055,gun],[7.15,.143,.05,zinc]])cyl(x,y,z,r,h,c);
 unit('lens',x,6.748,z,.269,.479,.269,0xf4efdf);
 unit('cap',x,7.061,z,.493,.126,.493,gun);
 for(let i=0;i<6;i++){
  const a=i*PI/3;
  beam([x+.21*cos(a),6.46,z+.21*sin(a)],[x+.396*cos(a),6.97,z+.396*sin(a)],.018,gun,'steelRod');
 }
 lightAt(x,6.36,z,430,0xffd397,13,'庭院灯');
}
function avenueLamp(x,z,s,backStreet=false){
 footing(x,z,backStreet ? .066 : 0,.25);
 unit('mast',x,3.25,z,.099,6.4,.099,0xe6e5dc);
 for(const h of [.72,5.81,6.23])cyl(x,h,z,.109,.074,zinc);
 const angle=-Math.atan(avenueAxis(x+.5)-avenueAxis(x-.5));
 const head=(d,y)=>[x-d*s*sin(angle),y,z-d*s*cos(angle)];
 beam([x,6.21,z],head(1.66,6.62),.052,ivory,'steelRod');
 beam([x,5.82,z],head(1.15,6.49),.03,stone,'steelRod');
 box(...head(1.66,6.61),.45,.12,1.04,0x777b7f,angle);
 unit('led',...head(1.66,6.53),.38,.061,.89,0xf4f7ef,angle);
 for(let i=0;i<9;i++)box(...head(1.27+i*.087,6.69),.33,.046,.026,gun,angle);
 if(backStreet)lightAt(...head(1.66,6.41),360,x<0||x===31||x===86?0xffe4be:0xffeed7,17.2,'科技楼后路灯');
 else lightAt(...head(1.66,6.41),550,0xffe5c3,14,'校道灯');
}
function floodMast(x,z,s){
 footing(x,z,0,.76);
 unit('mast',x,11,z,.32,22,.32,zinc);
 for(let a of [-1,1])box(x,21.9,z+a*2.74,.13,3.22,.12,gun);
 for(let y of [20.38,21.9,23.42])box(x,y,z,.13,.13,6.4,gun);
 // Two banks of five independently aimed projector heads. Local -X*s
 // is the lens axis. Transform lens, housing and emitter by the same basis.
 for(let j=-2;j<=2;j++)for(let k of [-1,1]){
  const Z=z+j*1.27,Y=21.9+k*.785,A=x-s*.68;
  const tgt=[x-s*(k>0?59:26),0,z+(z< -60?1:-1)*(44+(z< -60?j:-j)*14)];
  const aim=V(...tgt).sub(V(A,Y,Z)).normalize();
  const yaw=Math.atan2(s*aim.z,-s*aim.x),tilt=-s*Math.asin(aim.y);
  const rot=new T.Euler(0,yaw,tilt,'YXZ');
  const at=(u,v,w)=>V(-s*u,v,w).applyEuler(rot).add(V(A,Y,Z)).toArray();
  beam([x,Y,Z],at(-.18,0,0),.083,gun,'steelRod');
  const panel=(u,v,w,l,h,b,c,key='box')=>unit(key,...at(u,v,w),l,h,b,c,yaw,0,tilt);
  panel(0,0,0,.34,1.02,.976,0x34414b);
  panel(.18,0,0,.04,.961,.93,0x75828a);
  for(let m=-3;m<=3;m++)panel(-.203,0,m*.12,.085,.89,.029,0x495461);
  for(let v of [-1,1])panel(.217,v*.477,0,.145,.034,.975,gun);
  for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)
   panel(.209,a*.179,b*.178,.019,.145,.144,0xe6eced,'led');
  const pos=at(.258,0,0);
  lightAt(...pos,k>0?1740:1160,(j+k)%3?0xe3efff:0xf6f7ff,k>0?18:22,'球场灯');
  floodAim.push(tgt);
 }
 for(let i=0;i<47;i++)box(x,1.43+i*.39,z,.069,.044,.85,zinc);
}
function basket(x,z,s){
 const b=z+s*11.65,p=b+s*1.48,r=b-s*.392,c=0x216461;
 const post=(u,h,v,U,H,V,w)=>beam([x+u,h,b+s*v],[x+U,H,b+s*V],w,c,'steelRod');
 box(x,.12,p,1.23,.24,1.57,0x616767);
 box(x,.46,p,1.09,.52,1.42,c);
 box(x,1.46,p,.42,2.22,.42,c);
 box(x,1.076,p-s*.265,.49,1.59,.12,0x275474);
 for(let d of [-1,1]){
  post(.13*d,2.5,1.49,.31*d,3.16,.09,.083);
  post(.08*d,2.17,1.51,.78*d,3.87,.06,.034);
  post(.12*d,.64,2.03,.12*d,1.87,1.52,.046);
 }
 unit('skylight',x,3.475,b,1.8,1.05,.055,0xc4dbd9);
 for(const [w,h,cy,t,col] of [[1.8,1.05,3.475,.047,ivory],[.59,.45,3.294,.039,0xd85834]]){
  for(let d of [-1,1]){
   box(x+d*(w-t)*.5,cy,b-s*.046,t,h,.041,col);
   box(x,cy+d*(h-t)*.5,b-s*.046,w,t,.041,col);
  }
 }
 box(x,2.93,b,1.83,.085,.118,c);
 box(x,3.047,b-s*.118,.16,.056,.23,0xcc5028);
 unit('rim',x,3.05,r,1,1,1,0xd14c25);
 const point=(i,j)=>{
  const a=(i+(j%2)*.5)*TAU/12,R=[.228,.197,.151,.128,.138][j];
  return [x+R*cos(a),3.04-j*.108,r+R*sin(a)];
 };
 for(let i=0;i<12;i++)for(let j=0;j<4;j++)for(const d of [0,j%2?1:-1])
  beam(point(i,j),point(i+d,j+1),.0058,0xf5ecd6,'meshCord');
}
function guardEnd(x,y,z,depth){
 const a=z+.058,b=z+depth-.04;
 box(x,y+.346,(a+b)/2,.165,.692,b-a,ivory);
 box(x,y+.708,(a+b)/2,.196,.056,b-a,stone);
 for(let i=0;i<=10;i++)box(x,y+.902,mix(a,b,i/10),.036,.36,.036,gun);
 for(let h of [.8,1.092])beam([x,y+h,a],[x,y+h,b],.037,gun,'steelRod');
}
function boundary(){
 // Both ends are the actual endpoints of the stone gate walls.
 const line=streetPlan.wall;
 for(let k=1;k<line.length;k++){
  const [a,b]=line[k-1],[u,v]=line[k],L=Math.hypot(u-a,v-b),n=Math.ceil(L/4.12);
  const rot=Math.atan2(b-v,u-a),step=L/n;
  part='校园围墙/区段 '+String(k).padStart(2,'0');
  for(let i=0;i<n;i++){
   const x=mix(a,u,(i+.5)/n),z=mix(b,v,(i+.5)/n),X=mix(a,u,i/n),Z=mix(b,v,i/n);
   box(X,1.12,Z,.477,2.32,.511,0xc4bcae,rot);
   box(X,2.302,Z,.564,.115,.579,0x817c71,rot);
   box(x,.96,z,step-.42,1.92,.295,0xc9b892,rot);
   box(x,.215,z,step-.42,.43,.37,0x928979,rot);
   box(x,1.93,z,step-.4,.124,.415,0x93897c,rot);
   for(const d of [-1,1])box(x+d*.15*sin(rot),1.124,z+d*.15*cos(rot),step-.74,1.16,.031,0xdecdaa,rot);
  }
 }
}

// A planted strip and small banks. Outer edge meets the existing ground at zero slope.
const banks=[[35,88,13,2.11,.34],[70,90.2,10.4,2.51,.31],[103,87.8,14,2.13,.37],
 [132,86.15,6.1,1.98,.35],[87,-6,5.5,3.1,.18],[118,-4,4.5,2.5,.22],
 [86.5,35,4.35,3.4,.16],[117.5,35,4.45,2.87,.19],[-77,-65,8.4,8.4,0],
 [-142,-145,18,9,.72],[-38,-146,16,8,.6],[-206,-138,15,5,.56],
 [87,-154,32,6.7,.83],[12,-154,36,7,.54]];
function landRise(x,z){
 for(const [a,b,w,d,h] of banks){
  if(abs(x-a)>w||abs(z-b)>d)continue;
  const q=((x-a)/w)**2+((z-b)/d)**2;
  if(q<1)return h*(1-q)**2*(1+.24*sin(x*.84+z*.44)+.18*sin(z*1.34-x*.11)+.06*cos(2.2*x-z));
 }
 return 0;
}
function embankments(){
 part='草坡/缓坡和露石';
 for(const [x,z,w,d,h] of banks){
  const g=new T.PlaneGeometry(2*w,2*d,Math.ceil(w*5),Math.ceil(d*5));g.rotateX(-PI/2);
  const p=g.attributes.position,uv=g.attributes.uv;
  for(let i=0;i<p.count;i++){
   const X=x+p.getX(i),Z=z+p.getZ(i);
   p.setY(i,max(-.025,landRise(X,Z)-.007));
   uv.setXY(i,.5+X/1200,.5-Z/900);
  }
  g.computeVertexNormals();
  // Reuse the grass base colour. The same displaced triangles are baked into Blender.
  const m=new T.Mesh(g,new T.MeshStandardMaterial({color:0x829954,roughness:.94}));
  m.position.set(x,0,z);m.receiveShadow=true;place(m);
  for(let j=0;j<3;j++){
   const a=x+rand(-.77,.77)*w,b=z+rand(-.52,.52)*d;
   for(let k=0;k<13;k++){
    const X=a+rand(-1.28,1.28),Z=b+rand(-.64,.64);
    const size=rand(.048,.21)*(k===0?1.98:1);
    const h=size*rand(.45,.96),color=pick([0x918575,0x767064,0xb7aca1,0x625d53]);
    if(x!==-77)unit('rock',X,landRise(X,Z)-.014,Z,size*1.47,h,size,color,j+k,.19*k);
   }
  }
 }
}
function bins(x,z){
 for(let k of [-1,1]){
  const X=x+k*.266,c=k===1?0x365b73:0x4c7760;
  box(X,.48,z,.508,.89,.52,c);
  box(X,.956,z,.534,.13,.554,gun);
  box(X,.84,z+.262,.353,.128,.02,0x1d2425);
  sign(k===1?'可回收物':'其他垃圾',X,.585,z+.272,.362,.105,0,'#ffffff00','#ebeadc');
 }
 box(x,.039,z,1.13,.078,.58,slate);
}
// All four gate faces and the interface share a single canvas, clipped to the printed circle.
function crest(){return sealCanvas}
// Small irregular paint losses near the floor and on the corners, no floating decals.
function flakes(){
 const saved=seed;seed=5163;
 for(const z of teachingAxes){
  part='表面修缮/教学楼北外墙 '+z;
  const pts=[],colors=[],idx=[];
  // Only sheltered flecks below outdoor window sills. Leave the entire corridor untouched.
  for(const [cx,cy] of (z===-30?[[65.2,.49],[112.6,7.96]]:z===10?[[81.44,.5],[95.2,4.2],[125.7,11.41]]:[[68.5,4.22],[101.2,.44]])){
   for(let k=0;k<10;k++){
    const d=k===0?.039:rand(.003,.021),x=cx+(k?rand(-.091,.091):0),h=cy+rand(-.039,.039);
    const c=new T.Color(pick([0xb69982,0xc8aa91,0xc5af9b,0xbc9274]));
    const i=pts.length/3;
    pts.push(x,h,z-6.502-k*.00014);colors.push(...c.toArray());
    for(let m=0;m<11;m++){
     const a=-TAU*m/11,r=d*rand(.57,1.43);
     pts.push(x+r*cos(a)*1.52,h+r*sin(a),z-6.502-k*.00014);colors.push(...c.toArray());
     idx.push(i,i+1+m,i+1+(m+1)%11);
    }
   }
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(idx);g.computeVertexNormals();
  const m=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));m.receiveShadow=true;place(m);
 }
 seed=saved;
}

// True narrow painted markings keep the half-court lines legible close to ground.
// Four opposing heads per court. Shared poles stand in the 0.95 m strips.
function courtMasts(){
 for(let j=0;j<2;j++)for(let i=0;i<=4;i++)for(const end of [-1,1]){
  const x=hoopColumn(i)-8.175+(i===0?-.68:i===4?.68:0),z=36+28*j+end*7.65;
  part='运动区/篮球灯塔 '+(j*10+2*i+(end>0?2:1));
  footing(x,z,.014,.29);
  unit('mast',x,5.14,z,.148,10.24,.148,zinc);
  for(const y of [.53,9.72,10.23])cyl(x,y,z,.105,.085,gun);
  for(const s of [-1,1]){
   if(i===0&&s>0||i===4&&s<0)continue;
   const tgt=[hoopColumn(s>0?i-1:i),.02,36+28*j+end*5.7];
   const center=V(x-s*.59,10.12,z),axis=V(...tgt).sub(center).normalize();
   const yaw=Math.atan2(s*axis.z,-s*axis.x),tilt=-s*Math.asin(axis.y);
   const rot=new T.Euler(0,yaw,tilt,'YXZ');
   const at=(u,v,w)=>V(-s*u,v,w).applyEuler(rot).add(center).toArray();
   const head=(u,v,w,a,b,c,t,key='box')=>unit(key,...at(u,v,w),a,b,c,t,yaw,0,tilt);
   beam([x,10.23,z],at(-.175,0,0),.06,gun,'steelRod');
   beam([x,9.72,z],at(-.175,0,0),.029,zinc,'steelRod');
   head(0,0,0,.195,.563,.814,gun);
   for(let n=-5;n<=5;n++)head(-.136,0,n*.068,.078,.49,.021,0x485560);
   head(.104,0,0,.024,.51,.752,0x88969f);
   for(const a of [-1,1])head(.162,a*.273,0,.151,.025,.815,gun);
   for(let a=-1;a<=1;a++)for(let b=-2;b<=2;b++)
    head(.126,a*.155,b*.143,.023,.137,.125,0xe6eeee,'led');
   lightAt(...at(.18,0,0),410,(i+j+end)%2?0xeaf3ff:0xfffaf1,27,'篮球场灯');
   floodAim.push(tgt);
  }
 }
}
function courts(){
 courtMasts();
 for(let i=0;i<4;i++)for(let j=0;j<2;j++){
  const x=hoopColumn(i),z=36+j*28,c=0xeee9ce;
  part='运动区/球场 '+(i+4*j+1);
  box(x,.005,z,15.4,.018,26,(i+j)%2?0x4a958b:0x4f968c);
  box(x,.022,z,15.02,.012,.065,c);
  arc(x,.021,z,1.8,.011,.069,c,0,TAU,64);
  for(let s of [-1,1]){
   box(x,.019,z+s*9.73,4.88,.009,5.73,0xbd7253);
   box(x+s*7.48,.022,z,.069,.013,25.37,c);
   box(x,.022,z+s*12.64,15.02,.013,.069,c);
   box(x,.03,z+s*6.87,4.87,.011,.069,c);
   for(let d of [-1,1]){
    box(x+d*2.43,.03,z+s*9.74,.069,.01,5.78,c);
    for(let n=0;n<4;n++)box(x+d*2.53,.031,z+s*(8.8+n*.77),.21,.012,.064,c);
    box(x+d*6.42,.029,z+s*11.96,.075,.009,1.31,c);
   }
   const a=s>0?PI:0;
   arc(x,.029,z+s*11.28,6.42,.009,.068,c,a-PI*.5,a+PI*.5,68);
   arc(x,.031,z+s*6.89,1.8,.008,.071,c,a-PI*.5,a+PI*.5,36);
   for(let k=0;k<12;k++){
    const t=a+PI*.5+k*PI/12;
    arc(x,.032,z+s*6.89,1.8,.007,.063,c,t,t+.148,3);
   }
  }
 }
}
function passageLighting(){
 // The north/south spine has roof ties but no luminaires. Only the
 // east/west classroom galleries have a lit pool below each fixture.
 part='校园设施/南北长廊顶梁';
 for(let i=0;i<12;i++)box(56.75,14.37,-52+10*i,7.4,.105,.087,gun);
 for(let f=0;f<4;f++){
  const y=f*floorH;
  for(let i=0;i<3;i++)for(let u=0;u<6;u++)
    passagePools.push([roomCentre(u),y+.066,[-22.3,17.7,57.7][i],4.73,.222]);
 }
}
const passagePools=[];
function plantBorder(){
 const state=seed;seed=915;
 part='植物 · 绿篱/科技楼前';
 // Segments are clipped in roads.py by the ACTUAL street union. Include
 // the leaf-card envelope, not just the centres of the shrubs.
 const stretches=[streetPlan.westHedge,...streetPlan.hedges.map(([a,b])=>[[a,-36.96],[b,-36.96]])];
 for(const line of stretches)for(let k=1;k<line.length;k++){
  const [x,z]=line[k-1],[u,v]=line[k],L=Math.hypot(u-x,v-z);
  const dx=(u-x)/L,dz=(v-z)/L,rot=-Math.atan2(dz,dx);
  box((u+x)/2,.18,(v+z)/2,L,.36,1.427,0x68533f,rot);
  for(const s of [-1,1]){
   box((x+u)/2-dz*.756*s,.178,(z+v)/2+dx*.756*s,L,.356,.104,0xada18b,rot);
   const slabs=Math.ceil(L/1.12);
   for(let i=0;i<slabs;i++){
    const u=(i+.5)*L/slabs;
    box(x+dx*u-dz*.756*s,.378,z+dz*u+dx*.756*s,L/slabs-.006,.044,.143,0xcac0aa,rot);
   }
   box(x+dx*(s<0?.053:L-.053),.2,z+dz*(s<0?.053:L-.053),.105,.4,1.406,0xbdb09d,rot);
   for(let j=.22;j<L;j+=.381){
    const t=s*.277+rand(-.095,.095),a=x+j*dx-t*dz,b=z+j*dz+t*dx;
    const r=rand(.351,.518),h=rand(.488,.543);
    const c=pick(j%9<6?[0x526e2d,0x496532,0x627b34]:[0x72323d,0x853e43]);
    unit('crown',a,.612,b,r,h*.54,r,c,j);
    unit('spray',a,.652,b,r,h*.49,r,c,rand(0,6));
   }
  }
 }
 rect(-22,-36.81,7.84,3.61,'#d0c4b0');
 northwestBeds();seed=state;
}
function fittings(){
 const saved=seed;seed=18013;
 boundary();embankments();flakes();courts();passageLighting();
 part='校园设施/分类桶';
 for(const x of [-14.56,27,44])bins(x,-34.1);
 for(const z of teachingAxes){
  const front=z+6.5;
  part='校园设施/走廊灯与服务箱 '+z;
  for(let j=0;j<4;j++){
   const y=j*floorH;
   for(let i=0;i<6;i++){
    const X=roomCentre(i);
    box(X,y+3.326,front+1.22,1.42,.11,.29,0x92948e);
    for(let s of [-1,1])unit('strip',X,y+3.256,front+1.22+s*.076,1.32,.045,.058,ivory);
   }
   // Recessed hydrant and movement joints.
   box(60.416,y+.87,z+4.49,.184,1.25,.85,0xb44636);
   box(60.313,y+.87,z+4.49,.036,1.12,.741,0x813d35);
   sign('消火栓',60.284,y+.95,z+4.49,.61,.217,-PI/2,'#ffffff00','#f7ecd7');
   for(let v of [-5,0,5])box(60.486,y+1.77,z+v,.036,3.53,.029,0xa16c50);
  }
  part='校园设施/公示栏与排水 '+z;
  box(134.63,1.73,z,.19,1.61,4.25,gun);
  box(134.748,1.71,z,.073,1.4,4.05,0x275954);
  sign('校 园 公 告 栏',134.809,2.23,z,2.18,.24,PI/2,'#ffffff00','#fff0c4');
  for(let u=-3;u<=3;u++){
   box(134.8,1.58,z+u*.53,.021,.76,.452,u%3?ivory:0xefdca6);
   for(let j=0;j<7;j++)box(134.815,1.78-j*.061,z+u*.53,.012,.012,.335,0x958d84);
  }
  for(let s of [-1,1])box(134.64,.52,z+s*1.89,.079,1.04,.09,gun);
  box(134.66,2.569,z,.88,.101,4.51,zinc,0,0,-.14);
 }
 part='校园设施/路边雨水篦';
 for(let x=14;x<130;x+=12)for(let s of [-1,1]){
  const offset=s*3.32,z=avenueEdge(x,offset);
  const yaw=-Math.atan(avenueEdge(x+.5,offset)-avenueEdge(x-.5,offset));
  box(x,.066,z,.812,.016,.343,0x373b3a,yaw);
  for(let i=-5;i<=5;i++)box(x+i*.071*cos(yaw),.077,z-i*.071*sin(yaw),.034,.017,.34,0x6d706e,yaw);
 }
 part='运动区/草坪球门网';
 for(let s of [-1,1]){
  let b=trackZ+s*50;
  for(let j=-18;j<=18;j++)beam([trackCentre+j*.2,2.4,b],[trackCentre+j*.2,.025,b+s*1.8],.009,ivory,'meshCord');
  for(let j=0;j<13;j++)beam([trackCentre-3.68,2.4-.198*j,b+s*.15*j],[trackCentre+3.68,2.4-.198*j,b+s*.15*j],.009,ivory,'meshCord');
 }
 seed=saved;
}

// Preserve the four radial stair openings. Angles measured from +Z as in arc().
// Clipped boxwood and red fringe flower. Inner leaves stay in place when
// the viewer sheds the fine leaf layer at long distances.
function clippedShrub(){
 const saved=seed;seed=82716;
 const g=new T.IcosahedronGeometry(1,3);
 const p=g.attributes.position,color=[];
 for(let i=0;i<p.count;i++){
  const v=V3(p,i),r=.924+.024*sin(v.x*9.2+v.z)*cos(v.y*11.7-v.z);
  const l=.82+v.y*.26+r*.038;
  v.multiplyScalar(r);p.setXYZ(i,v.x,max(-.82,v.y),v.z);color.push(l,l,l*.968);
 }
 g.setAttribute('color',new T.Float32BufferAttribute(color,3));g.computeVertexNormals();
 geo.clipped=g;
 const pts=[],rgb=[],ids=[];
 // A pruned shoot bends around the envelope. Its leaves face both the
 // exterior and the sky. Stems are slightly recessed under the sheared tips.
 for(let j=0;j<677;j++){
  const a=j*2.39996,b=rand(-.79,.999),t=sqrt(1-b*b),v=V(t*cos(a),b,t*sin(a));
  const across=V(-sin(a),0,cos(a)),up=V().crossVectors(across,v);
  const r=v.clone().multiplyScalar(rand(.791,.908)),tone=rand(.83,1.37)*(.92+b*.26);
  for(let n=0;n<3;n++){
   const angle=n*2.094+j*1.418;
   const tip=r.clone().addScaledVector(v,rand(.048,.104))
    .addScaledVector(across,.076*cos(angle)).addScaledVector(up,.082*sin(angle));
   tip.y+=.024;
   const mid=r.clone().lerp(tip,.54),k=pts.length/3;
   const delta=across.clone().multiplyScalar(-sin(angle)).addScaledVector(up,cos(angle)).multiplyScalar(rand(.023,.041));
   for(const [pt,w] of [[r,.58],[mid.clone().add(delta),.86],[mid.clone().sub(delta),1.15],
      [mid.clone().lerp(tip,.69).addScaledVector(delta,.61),1.13],[tip,1.28]]){
    const c=tone*w;
    pts.push(pt.x,pt.y,pt.z);rgb.push(c*.988,c,c*.954);
   }
   ids.push(k,k+2,k+1,k+2,k+3,k+1,k+2,k+4,k+3);
  }
 }
 const leaves=geo.topLeaves=new T.BufferGeometry();
 leaves.setAttribute('position',new T.Float32BufferAttribute(pts,3));
 leaves.setAttribute('color',new T.Float32BufferAttribute(rgb,3));leaves.setIndex(ids);leaves.computeVertexNormals();
 seed=saved;
}
clippedShrub();
function northwestBeds(){
 const state=seed;seed=36991;
 for(const [[x,z],[u,v]] of streetPlan.islands){
  const L=Math.hypot(u-x,v-z),a=Math.atan2(v-z,u-x),dx=cos(a),dz=sin(a);
  const P=(t,b)=>[x+dx*t-b*dz,z+dz*t+b*dx];
  const fill=(t,y,b,w,h,d,col)=>{
   const [X,Z]=P(t,b);box(X,y,Z,w,h,d,col,-a);
  };
  part='校园道路/西北斜路中央分隔带';
  fill(.5*L,.237,0,L,.35,1.284,0x715840);
  for(const s of [-1,1]){
   fill(s<0?.056:L-.056,.262,0,.112,.4,1.49,0xc1bbaa);
   for(let j=0;j<6;j++)fill(.109+(.5+j)*(L-.218)/6,.262,s*.682,(L-.218)/6-.009,.4,.126,pick([0xb2aa99,0xaaa495]));
  }
  part='植物 · 绿篱/西北斜路分隔带';
  for(let j=0;j<12;j++)for(let s of [-1,1]){
   const [X,Z]=P(.324+j*(L-.648)/11,s*.231+rand(-.02,.02));
   const h=rand(.26,.284),c=pick([0x48562f,0x637639,0x577041]);
   unit('crown',X,.675,Z,.324,h,.382,c,-a);
   unit('lance',X,.701,Z,.37,h,.38,c,-a+.15);
  }
 }
 seed=state;
}
const gardenLights=[];
function beds(){
 const saved=seed;seed=7765;
 for(let k=0;k<4;k++){
  const a=k*PI/2+.223,b=(k+1)*PI/2-.223;
  part='中心广场/花池石材 '+(k+1);
  arc(0,.293,0,28.84,.586,3.69,0x65513b,a,b,48);
  for(const r of [27.03,30.65]){
   for(let j=0;j<36;j++){
    const lo=mix(a,b,j/36),hi=mix(a,b,(j+1)/36)-.00061;
    arc(0,.316,0,r,.632,.219,pick([0xb1a595,0xab9e8b,0xb9ac9b]),lo,hi,1);
    arc(0,.658,0,r,.082,.293,pick([0xd0bfaa,0xc4b7a7,0xc6b9a8]),lo,hi,1);
   }
  }
  for(let t of [a,b])box(28.84*sin(t),.349,28.84*cos(t),.16,.698,3.84,stone,t);
  const stops=k===1?[.16,.82]:[.102,.5,.898];
  for(let f of stops){
   const t=mix(a,b,f),x=29.34*sin(t),z=29.34*cos(t);
   gardenLights.push([x,z]);
   box(x,.62,z,.95,.14,.95,stone,t);
   part='中心广场/灯柱';plazaLamp(x,z);
  }
  part='植物 · 绿篱/广场花坛';
  function nearPost(t,r,d){
   return gardenLights.some(([x,z])=>Math.hypot(r*sin(t)-x,r*cos(t)-z)<d);
  }
  for(let j=0;j<12;j++)for(const outer of [false,true]){
   const r=outer?29.721:27.964;
   const t=mix(a,b,(j+(outer?.52:.47))/12)+rand(-.004,.004);
   if(nearPost(t,r,outer?1.32:.96))continue;
   const R=outer?rand(.905,1.216):rand(.602,.811),h=R*rand(.87,1.17);
   const X=r*sin(t),Z=r*cos(t),Y=.586+.661*h;
   const c=pick(outer?[0x355535,0x385936,0x39552a,0x426437]:[0x67313a,0x6b353d,0x73343c,0x743e43]);
   unit('clipped',X,Y,Z,R*.819,h*.806,R*.774,c,t);
   unit('spray',X,Y,Z,R*.805,h*.793,R*.762,c,t);
   unit('topLeaves',X,Y,Z,R,h,R*.917,c,t);
  }
  // Continuous low golden border around the staggered red and green shrubs.
  for(let j=0;j<75;j++)for(const r of [27.43,30.233,28.793]){
   const t=mix(a,b,(j+.5)/75);
   if(nearPost(t,r,.65))continue;
   const X=r*sin(t),Z=r*cos(t),h=rand(.129,.202);
   const c=pick([0x838f41,0x879646,0x9ba64f,0x718237]);
   unit('crown',X,.67,Z,.387,h*.878,.325,c,t);
   unit('lance',X,.765,Z,.395,h*1.11,.332,c,t);
   if(j%2===0)unit('spray',X,.814,Z,.31,h,.274,c,t);
  }
 }
 part='中心广场/雕塑石边';
 for(let j=0;j<64;j++)arc(0,.405,0,8.17,.37,.32,pick([0xbaafa2,0xc1b3a3,0xc8b9aa]),j*TAU/64,(j+1)*TAU/64-.002,1);
 part='植物 · 绿篱/雕塑地被';
 for(let i=0;i<660;i++){
  const t=i*2.39996,r=sqrt(rand(9.7,61)),x=r*sin(t),z=r*cos(t);
  const c=pick(sin(t*3+r*.83)>.37?[0x762b38,0x923f48]:[0x889536,0x59783a,0x6c872e]);
  const h=rand(.19,.42);
  unit('crown',x,.64,z,.427,h,.39,c,t);
  unit('spray',x,.719,z,.51,h,.47,c,t);
  if(i%13===0)for(let j=0;j<4;j++){
   const b=t+j*2.4;
   unit('bloom',x+rand(-.221,.221),.66+h*.57,z+rand(-.22,.22),.122,.183+.069*sin(b),.116,
    pick([0xe5cb82,0xedd8c2,0xd56a7c]),b,.18*cos(b));
  }
 }
 seed=saved;
}
// Consistent lighting within each bay, varying by floor and building.
const schemes={
 study:[1,0xffdda7,1.58],lab:[1,0xe3eaff,1.13],dorm:[.46,0xffad68,.83],
 meal:[.23,0xffc58b,.65],read:[.44,0xffedc8,1.25],watch:[1,0xffd198,1.32]
};
// Warm incandescent and cooler LED windows, independent of the dorm circuits.
[0xffc387,0xffdbac,0xffebc9,0xc8deff,0xffc58a,0xffe7ba,0xe0edff,0xffcf99].forEach((c,i)=>{
 schemes['city'+i]=[1,c,i===0?.68:1.35];
});
function cityPane(x,z,f,i,side){
 const s=Math.sin(x*13.57+z*41.71+f*73.52+i*9.251+side*3.84)*45927.713;
 const q=s-Math.floor(s);
 if(q>.68)return '';
 const profile=q<.018?0:q<.059?1:2+Math.min(5,Math.floor((q-.059)*9.66));
 return 'win_city'+profile+(s*7-Math.floor(s*7)<.42?'1':'2');
}
for(const [group,[chance,color,gain]] of Object.entries(schemes)){
 for(let j=1;j<=2;j++){
  const key='win_'+group+j;
  geo[key]=geo.pane;
  windowGroups[key]=[color,gain*(j===1?.44:.89)];
  const mat=lit.clone(),glassShader=lit.onBeforeCompile;
  mat.onBeforeCompile=shader=>{
   glassShader(shader);
   shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`
    #include <emissivemap_fragment>
    vec2 roomUV=vec2(vMetres.x+vMetres.z,vMetres.y);
    float blinds=texture2D(painted_plaster_wall,roomUV*vec2(1.3,.032)).r;
    float falloff=fract(roomUV.y/3.65);
    totalEmissiveRadiance*=clamp(.52+falloff*.52+(blinds-.64)*1.69,.2,1.18);
   `);
  };mat.customProgramCacheKey=()=>'occupied-glass';
  windowMats[key]=mat;
 }
}
function paneGroup(name,x,y,z){
 if(name.includes('/办公室外墙 '))return staffOn('ABC'.indexOf(name[4]),floor((y-.22)/floorH))?'win_study1':'pane';
 const group=name.startsWith('教学楼')?'study':/^(公寓|男生宿舍|女生宿舍|西北楼)/.test(name)?'dorm':name.startsWith('食堂')?'meal':
 name.startsWith('科技楼')?'lab':name.startsWith('知行楼')?'study':name.startsWith('图书馆')?'read':name.startsWith('校门')?'watch':null;
 if(!group)return 'pane';
 const room=name.startsWith('教学楼')&&name.includes('/教室 ');
 if(room)return 'win_study1';
 const f=floor((y-.22)/floorH),bay=room?floor((x-roomLeft)/roomPitch):floor((x-60.5)/8.875);
 const wing=room?name.charCodeAt(4):floor(z/12);
 const h=sin(bay*91.1+wing*328.91+f*57.82)*42733.5;
 const q=h-floor(h);
 return q<schemes[group][0]?'win_'+group+(q<schemes[group][0]*.4?1:2):'pane';
}
function setLights(t,load){
 lightRooms(t,load);
 lit.emissive.setHex(0x03080d).multiplyScalar(1-.87*t);
 for(const [k,m] of Object.entries(windowMats)){
  const [c,p]=windowGroups[k];
  const kind=k.slice(4,-1);
  m.emissive.copy(lit.emissive).lerp(new T.Color(c).multiplyScalar(p),load[kind]??t);
 }
 tube.emissive.setRGB(.88,.91,1).multiplyScalar(t*1.4);
 warmLED.emissive.setRGB(1,.82,.587).multiplyScalar(t*1.84);
}
function poolLights(){
 // Only distant outdoor lamps have a small optical core. Ground light
 // and indoor highlights come from the shadow-tested volume.
 for(const [x,y,z,power,color,width,type] of emitters){
  if(['校道灯','科技楼后路灯','滨河路灯','步道灯','庭院灯','园路灯'].includes(type))halo(x,y,z,.49);
 }
}
