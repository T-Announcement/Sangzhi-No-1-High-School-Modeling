'use strict';
// Local elevations in metres, relative to the school courtyard. No survey datum is assumed.
const waterY=-5.8;
const easeSlope=(u,l,h)=>{const f=max(0,min(1,(u-l)/(h-l)));return f*f*(3-2*f)};
const riverSections=[];
let courseLength=0;
for(let k=1;k<shore.length;k++){
 const [x,z]=shore[k-1],[u,v]=shore[k],len=Math.hypot(u-x,v-z);
 riverSections.push({x,z,dx:(u-x)/len,dz:(v-z)/len,len,start:courseLength});
 courseLength+=len;
}
// A miter at every bend keeps the UVs, the two banks and the running water continuous.
function transverse(k,t,d){
 const seg=riverSections[k],prev=riverSections[k-1]||seg,next=riverSections[k+1]||seg;
 const join=s=>1/(1+seg.dx*s.dx+seg.dz*s.dz);
 const along=t*seg.len;
 const u0=join(prev)*(1-t),u1=join(next)*t;
 return [seg.x+along*seg.dx-d*((seg.dz+prev.dz)*u0+(seg.dz+next.dz)*u1),
         seg.z+along*seg.dz+d*((seg.dx+prev.dx)*u0+(seg.dx+next.dx)*u1)];
}
// Signed distances are evaluated separately. The outer side of the
// revetment is positive and the school side of the water is negative.
function lineFrames(points){
 return points.slice(1).map(([u,v],i)=>{
  const [x,z]=points[i],len=Math.hypot(u-x,v-z);
  return {x,z,dx:(u-x)/len,dz:(v-z)/len,len};
 });
}
const crestRuns=lineFrames(bankCrest),sideRuns=lineFrames(streetPlan.sideArm);
function lineDistance(runs,x,z){
 let r=1e12;
 for(const s of runs){
  const a=x-s.x,b=z-s.z,t=max(0,min(s.len,a*s.dx+b*s.dz));
  const dx=a-s.dx*t,dz=b-s.dz*t;
  r=min(r,dx*dx+dz*dz);
 }
 return sqrt(r);
}
function waterDistance(x,z){return lineDistance(riverSections,x,z)*(z<river(x)?-1:1)}
function fromCrest(x,z){
 return lineDistance(crestRuns,x,z)*(z<profileAt(bankCrest,x)?-1:1);
}
// The dressed stone runs either side of the broad public stair. The
// sloped blockwork and the recess underneath share one vertical profile.
const revetLeft=-26.57,revetRight=33.52;
function revetHeight(v){return -.094-5.285*easeSlope(v,25.9,34.55)}
function groundLevel(x,z){
 if(x*x+z*z<30.4*30.4)return -.73; // excavate beneath the plaza finish and its four stairs
 const d=waterDistance(x,z),r=abs(d);
 const ripple=sin(x*.43+z*.36)*.13+.27*sin(x*.173-z*.085)+.17*sin(.037*x+.079*z);
 if(r<42||d<0&&r<142&&z>profileAt(bankCrest,x)-18){
  const bed=waterY-2.7+1.7*easeSlope(r,15,24);
  const shoreRise=1.58*easeSlope(r,23.4,28);
  const toe=d>0?0:fromCrest(x,z);
  const rise=d>0?easeSlope(r,27.7,39.8):1-easeSlope(toe,.37,7.12);
  const bar=easeSlope(toe,9.1,23.5)*easeSlope(r,26,34);
  const mound=.325+.227*sin(z*.095+x*.007)+.19*sin(x*.053+z*.12);
  const level=bed+shoreRise+5.22*rise+mound*bar;
  const beach=ripple*easeSlope(r,15,24)*(1-rise)*(1-.25*bar);
  if(d<0&&toe>19&&x>235&&z>-143&&x<438){
   // A shallow anabranch reaches both ends of the large gravel bar. Its
   // bed and the main channel expose a single water surface at the same level.
   const w=4.48+1.55*sin(z*.067)+1.4*cos(x*.133+z*.077);
   const edge=lineDistance(sideRuns,x,z)+1.08*sin(x*.218-z*.149)+.38*sin(z*.51);
   const cut=1-easeSlope(edge,w*.56,w+5.15);
   return level+beach-1.925*cut*easeSlope(toe,19,26)*easeSlope(r,18,30);
  }
  if(d<0&&toe>-3.75&&abs(x-gatePlan.x)<54){
   const [u,v]=gateCoords(x,z);
   // Leave space behind the nosings and the foot of the river stairs.
   let skin=level+beach;
   const margin=min(u-revetLeft,revetRight-u);
   if(v>25.81&&v<36.58&&margin>0){
    const factor=easeSlope(margin,0,1.14)*easeSlope(v,25.81,27.13)*(1-easeSlope(v,34.86,36.58));
    skin=mix(skin,min(skin,revetHeight(v)-.41),factor);
   }
   if(abs(u)<9.85&&v>24.6&&v<42.34){
    const cut=-.47-min(5.04,max(0,(v-25.58)*.481));
    return mix(min(skin,cut),skin,max(easeSlope(abs(u),8.1,9.85),easeSlope(v,40.,42.34)));
   }
   return skin;
  }
  return level+beach;
 }
 if(d>0){
  // Riverside street, first terrace and the higher blocks set back from the bank.
  const terrace=1.65*easeSlope(d,42,54)+2.9*easeSlope(d,75,104)+3.65*easeSlope(d,110,146);
  const hills=(4.5+2.2*sin(x*.029)+1.41*cos(z*.026))*easeSlope(d,143,258);
  return terrace+hills+easeSlope(d,62,108)*(.43*cos(x*.053)+.21*sin(z*.067));
 }
 // The campus, its entrances, and the near-bank road have a common datum.
 const start=max(226,-profileAt(streetPlan.bypass,x)+16.5);
 return easeSlope(-d,42,84)*easeSlope(-z,start,start+92)*(9.2+2.1*sin(x*.031)+1.9*sin(z*.056));
}
function groundGeometry(){
 const g=new T.PlaneGeometry(1200,900,800,600),p=g.attributes.position;
 for(let j=0;j<p.count;j++)p.setZ(j,groundLevel(p.getX(j),-p.getY(j)));
 g.computeVertexNormals();return g;
}
function inRiverSteps(x,z,width){
 if(abs(x-gatePlan.x)>43)return false;
 const [u,v]=gateCoords(x,z);
 return abs(u)<width&&v>24&&v<41;
}
// Interpolate the two triangles of the actual 1.5 m ground grid. On the
// steepest bank the smooth design level can be noticeably above the mesh.
function bankMeshY(x,z){
 const a=1.5*floor(x/1.5),b=1.5*floor(z/1.5),f=(x-a)/1.5,g=(z-b)/1.5;
 const r=groundLevel(a+1.5,b),s=groundLevel(a,b+1.5);
 return f+g<1?f*r+g*s+(1-f-g)*groundLevel(a,b)
  :(1-g)*r+(1-f)*s+(f+g-1)*groundLevel(a+1.5,b+1.5);
}
function dressedBank(x,z){
 if(abs(x-gatePlan.x)>53)return false;
 const [u,v]=gateCoords(x,z);
 return u>revetLeft-.5&&u<revetRight+.5&&v>25.3&&v<34.76;
}
function riverBanks(){
 const saved=seed;seed=9163;
 riversideDistrict();
 // The far-side footpath follows the lower terrace around the bend.
 const walk=riverSections.map((s,k)=>transverse(k,0,49.2));
 walk.push(transverse(riverSections.length-1,1,49.2));
 path(walk,3.13,'#c8bdaa');
 part='沿河/护岸块石';
 for(let k=0;k<riverSections.length;k++){
  const seg=riverSections[k];
  part='沿河/护岸块石';
  for(let s of [-1,1]){
   // Weathered stone at the high-water line with occasional gravel tongues.
   let clump=0;
   for(let u=0;u<seg.len;u+=rand(.48,1.57)){
    if(rnd()<.076)clump=rand(3,12);
    const t=u/seg.len,[x,z]=transverse(k,t,s*rand(25.45,clump>0?28.33:27.21));
    if(abs(x)>599||inRiverSteps(x,z,9.4))continue;
    const r=rand(.205,.67)*(clump>0?1.34:.75);
    clump--;
    const y=bankMeshY(x,z),c=pick([0x8b8377,0x6b6961,0x5e6058,0x8d8d81,0x9d937d]);
    const facing=rnd()*PI,tilt=rand(-.3,.3),roll=rand(-.35,.35);
    if(!dressedBank(x,z))unit('rock',x,y-.09,z,r*1.15,r*.69,r*.87,c,facing,tilt,roll);
   }
  }
  part='沿河/对岸行道树';
  for(let u=3;u<seg.len;u+=rand(5.1,8.5)){
   const [x,z]=transverse(k,u/seg.len,45.9+rand(-.35,.6));
   if(abs(x)>573||abs(x-bridgePlan.x)<13||abs(bridgeOffset(x,z)[1])<13.5)continue;
   const r=rand(1.58,2.78);
   tree(x,z,r,pick(greens),true);
   if(rnd()<.69)for(let i=0;i<6;i++){
    const [u0,v0]=transverse(k,(u+i*.81)/seg.len,rand(41,42.96));
    unit('grove',u0,groundLevel(u0,v0)+.44,v0,.84,rand(.63,1.02),.75,pick([0x708339,0x717840,0x485634]),i);
   }
  }
  // Run variable-width gravel banks below the high-water line.
  // Run narrow, irregular clumps parallel to the waterline. Jitter in
  // metres so short segments do not stretch the reeds up the embankment.
  part='沿河/岸边草丛';
  for(let j=0;j<seg.len/5.72;j++){
   const t=rnd(),side=rnd()<.45?-1:1,offset=rand(27.05,31.17);
   const R=rand(1.03,2.95),scale=rand(.21,.41);
   for(let h=0;h<10;h++){
    const q=rand(-1,1);
    const [x,z]=transverse(k,max(.002,min(.998,t+q*R/seg.len)),side*(offset+rand(-.53,.54)*(1-.6*abs(q))));
    if(abs(x)>596||inRiverSteps(x,z,9.25)||dressedBank(x,z))continue;
    const r=scale*rand(.63,1.24),y=bankMeshY(x,z);
    if(y<waterY-.055)continue;
    const c=pick([0x65753f,0x708451,0x5f703b,0x899753,0x667846]);
    unit('sedge',x,y-.049,z,r*.97,r*rand(1.48,2.31),r*.91,c,rnd()*PI);
    if(h%4===0&&x>-153&&x<210){
     const length=r*rand(1.4,2.14);
     beam([x,y-.06,z],[x+.089,y+length,z],.008,0x7c8644,'twig');
     unit('twig',x+.096,y+length+.046,z,.015,.125,.015,0x986c46,0,0,-.16);
    }
   }
  }
 }
 buildCrest();
 exposedGravel();
 seed=saved;
}
function buildCrest(){
 part='沿河/挡墙与石压顶';
 for(const seg of crestRuns){
  const n=Math.ceil(seg.len/3.54),d=seg.len/n,yaw=Math.atan2(-seg.dz,seg.dx);
  for(let j=0;j<n;j++){
   const x=seg.x+seg.dx*d*(j+.5),z=seg.z+seg.dz*d*(j+.5);
   const [gu,gv]=gateCoords(x,z);
   if(abs(x-bridgePlan.x)<8.25||abs(x)>595||z < -206||gu>-17&&gu<20.1&&abs(gv-26.28)<2.5)continue;
   box(x,-.33,z,d-.018,1.18,.57,0x857d70,yaw);
   box(x,.282,z,d-.012,.147,.71,0xb4b0a4,yaw);
   if(j%2===0)for(let side of [-1,1])box(x+side*d*.41*cos(yaw),.686,z-side*d*.41*sin(yaw),.135,.79,.158,0x777773,yaw);
   for(let h of [.614,1.047])unit('steel',x,h,z,d+.008,.055,.056,0x656b66,yaw);
  }
 }
}
function exposedGravel(){
 // Small fans of rolled boulders and patches of grass on the dry
 // shoulder. Ground samples use the actual triangulation, not a plane.
 const saved=seed;seed=620502;
 part='沿河/浅滩与芦苇';
 path(streetPlan.sideArm,15.26,'#877c65');
 path(streetPlan.sideArm,10.13,'#777267');
 for(let k=0;k<riverSections.length;k++){
  const sec=riverSections[k];
  for(let j=0;j<sec.len/2.78;j++){
   const t=rnd(),near=transverse(k,t,-28.4);
   if(near[0]<-332||near[0]>470)continue;
   const depth=fromCrest(...near)-8.67;
   if(depth<.32)continue;
   const mid=28.4+depth*rand(.025,.962),span=rand(.62,3.51);
   const green=rnd()<.22,rock=rand(.14,.46),tint=pick([0x6c7a42,0x829155,0x848b47,0x556634]);
   const [px,pz]=transverse(k,t,-mid);
   if(depth>7)spot(px,pz,span*rand(.68,1.25),green?'#655d3b47':'#d9caa72f',span*rand(.37,.78));
   for(let i=0;i<(green?12:8);i++){
    const f=rand(-1,1),z0=mid+span*rand(-.56,.51)*(1-f*f);
    const x=px+sec.dx*f*span+(z0-mid)*sec.dz,z=pz+sec.dz*f*span-(z0-mid)*sec.dx;
    if(inRiverSteps(x,z,8.28)||dressedBank(x,z)||fromCrest(x,z)<8.5||waterDistance(x,z)>-26.4)continue;
    const y=bankMeshY(x,z);
    if(y<waterY-.14)continue;
    if(green){
     const r=rand(.16,.55)*(1-.35*abs(f));
     unit('sedge',x,y-.031,z,r,r*rand(1.45,2.28),r*.67,tint,rnd()*PI);
    }else{
     const r=rock*rand(.3,1.46),c=pick([0x756d5f,0x8a8879,0x969284,0x706e63,0x9e9074]);
     unit('rock',x,y-.132*r,z,1.375*r,.718*r,r,c,rnd()*PI,.097,.141);
    }
   }
  }
 }
 seed=saved;
}
function viaduct(){
 bridgeDeck(bridgePlan,(m,s)=>[bridgePlan.x+s,m],0,'胜蓝路');
 bridgeDeck(eastBridge,bridgePoint,Math.atan2(...eastBridge.unit),'东侧斜桥');
}
function bridgeDeck({start,north,south,end,piers},point,yaw,name){
 part='沿河/'+name+'桥面与引道';
 function slab(s,y,m,w,h,d,c,slope=0){
  const [x,z]=point(m,s);
  box(x,y,z,w,h,d,c,yaw,slope);
 }
 function pier(s,y,m,r,h,c){
  const [x,z]=point(m,s);
  cyl(x,y,z,r,h,c);
 }
 const nodes=[[start,.063],[north,2.18],[south,2.18],[end,1.69]];
 for(let j=1;j<nodes.length;j++){
  const [a,b]=nodes[j-1],[u,v]=nodes[j],l=Math.hypot(u-a,v-b),angle=Math.atan2(b-v,u-a),z=(u+a)/2,y=(b+v)/2;
  slab(0,y-.38,z,14,.76,l+.03,0x898c8c,angle);
  for(let s of [-1,1]){
   slab(s*6.24,y+.08,z,1.49,.21,l,0xb9b5a9,angle);
   slab(s*6.78,y+.392,z,.25,.46,l,stone,angle);
   for(let h of [.745,1.31])slab(s*6.78,y+h,z,.092,.077,l,gun,angle);
   const n=Math.ceil(l/2.82);
   for(let i=0;i<n;i++)slab(s*6.78,mix(b,v,i/n)+.945,mix(a,u,i/n),.094,.73,.108,gun);
  }
  for(let k=2;k<l-1;k+=6)slab(0,mix(b,v,k/l)+.018,mix(a,u,k/l),.142,.018,3,0xe4cb82,angle);
 }
 for(let z of [north,south]){
  slab(0,-1.61,z,13.7,6.02,1.86,0x9b9487);
  for(const s of [-1,1])slab(s*6.34,-.865,z+(z===north?-3.21:3.21),.67,4.26,5.55,stone);
 }
 for(let z of piers){
  slab(0,1.018,z,13.28,.924,1.54,stone);
  for(let s of [-1,1]){
   pier(s*4.22,-3.95,z,.893,9.1,0xa7a398);
   pier(s*4.22,-6.45,z,1.24,2.48,0x766f63);
  }
 }
}

// The opposite bank in the wide view has a second road south of the
// bridge and oblique blocks east of the water. Use street tangents and
// the terrain grid for these distant volumes, without inventing addresses.
function riversideDistrict(){
 const saved=seed,oldPart=part;seed=15880;
 const town=streetPlan.town;
 part='城镇/对岸沿街房屋（估）';
 for(const [x,z,a,w,d,f] of town.blocks){
  const co=cos(a),si=sin(a),h=3.16*f+.36;
  const pt=(u,y,v)=>[x+co*u-si*v,y,z+si*u+co*v];
  const heights=[];
  for(const l of [-1,0,1])for(const k of [-1,0,1]){
   const [X,,Z]=pt(l*w/2,0,k*d/2);heights.push(bankMeshY(X,Z));
  }
  const base=max(...heights)+.061,lo=min(...heights)-.14;
  const c=pick([0xd0d1c7,0xd8c7ae,0xe6e1d1,0xf2e1c1,0xe3ccb4,0xb99980,0xdec3ad]);
  const tile=pick([0x8b5650,0x946154,0x817368,0x586875,0x596977,0x787871]);
  const stone=pick([0x958f86,0x848580,0x9d9790]),window=pick([0x3e525a,0x516064,0x605f54,0x5f6263]);
  function panel(u,y,v,b,t,l,col,k='hill',rx=0){
   unit(k,...pt(u,base+y,v),b,t,l,col,-a,rx);
  }
  ground.save();ground.translate(x,z);ground.rotate(a);
  rect(0,0,w+2.72,d+3.18,'#b0aea1');
  rect(0,-d/2-.88,w-1,1.33,'#c3bdaf');ground.restore();
  panel(0,(lo-base)/2,0,w+.28,base-lo,d+.28,stone);
  panel(0,h/2,0,w,h,d,c);
  panel(0,.68,0,w+.16,1.36,d+.14,stone);
  panel(0,h,0,w+.93,.306,d+.91,stone);
  const split=Math.max(3,Math.round(w/4.3)),pitch=(w-1.31)/split;
  const balcony=f>4&&rnd()>.19;
  for(let j=0;j<f;j++){
   const y=1.89+j*3.16;
   panel(0,y,-d/2,w-1.37,1.67,.222,window);
   panel(0,y,d/2,w-1.25,1.45,.188,window);
   if(j>0){
    for(let s of [-1,1])panel(s*w/2,y,.36,.14,1.43,d*.42,window);
    if(balcony){
     panel(0,y-1.29,-d/2-.413,w*.6,.2,1.07,stone);
     panel(0,y-.812,-d/2-.92,w*.6,.765,.141,c);
     panel(0,y-.372,-d/2-.92,w*.6,.14,.182,window);
    }
    if(rnd()<.58)panel(pick([-1,1])*(w*.435),y-1.12,-d/2-.37,1.021,.65,.656,0xc4c1b4);
   }
   // Keep procedural roof choices stable when changing the night windows.
   if(rnd()<.42)rnd();
   for(const s of [-1,1])for(let k=0;k<split;k++){
    const key=cityPane(x,z,j,k,s);
    if(!key)continue;
    const u=(k-(split-1)*.5)*pitch;
    panel(u,y,s*(d/2+.133),pitch-1.14,s<0?1.52:1.36,.044,window,key);
   }
  }
  for(let i=0;i<=split;i++){
   const u=(i-split*.5)*pitch;
   for(const s of [-1,1]){
    panel(u,h/2,s*d/2,1.06,h,.31,c);
    if(i<split)panel(u+pitch*.5,h/2,s*d/2,.13,h,.264,c);
   }
  }
  for(let s of [-1,1]){
   panel(s*w/2,h/2,.35,.29,h,1.47,c);
   panel(s*w/2,h*.5,-d*.082,.27,h,.14,c);
  }
  panel(0,1.32,-d/2-.192,2.12,2.67,.49,window);
  panel(0,2.84,-d/2-.73,w*.41,.247,1.73,stone);
  if(f<=5&&rnd()<.66){
   for(const s of [-1,1]){
    panel(0,h+1.01,s*d*.25,w+.982,.34,d*.536,tile,'hill',s*.208);
    panel(0,h+.591,s*d*.22,w,.964,d*.435,c);
   }
   panel(0,h+1.82,0,w+1.01,.24,.388,tile);
  }else{
   panel(0,h+.074,0,w-.33,.233,d-.37,0x928e85);
   for(const s of [-1,1]){
    panel(0,h+.35,s*(d/2-.185),w,.57,.29,stone);
    panel(s*(w/2-.2),h+.35,0,.29,.57,d,stone);
   }
   const u=rand(-w*.264,w*.264),v=rand(-d*.175,d*.175);
   panel(u,h+1.43,v,4.23,2.81,3.69,c);
   panel(u,h+2.882,v,4.725,.252,4.19,tile);
   if(rnd()<.57)panel(-u*.7,h+.601,d*.33,2.27,.837,1.444,stone);
  }
 }
 // Rasterise the polygon union on the relief itself. The retaining walls
 // and bridge decks are solid geometry at the two junctions.
 for(const layer of ['walk','drive'])for(const loops of town[layer]){
  ground.beginPath();
  for(const loop of loops){
   loop.forEach(([x,z],i)=>i?ground.lineTo(x,z):ground.moveTo(x,z));
   ground.closePath();
  }
  ground.fillStyle=layer==='drive'?'#828684':'#b7b1a2';ground.fill('evenodd');
 }
 path(town.main,.32,'#e2c16d',false,[3.87,5.14]);
 for(const route of town.routes)path(route,.28,'#e4d296',false,[3.89,5.82]);
 part='城镇/街区绿化';
 for(const [x,z] of town.planting){
  const r=rand(1.92,3.45);
  tree(x,z,r,pick(greens),true);
  if(r<2.83){
   const c=pick([0x4e623a,0x425832,0x426640]);
   for(let k=-1;k<=1;k++){
    const u=x+1.36*k,v=z+rand(.47,1.25);
    unit('grove',u,bankMeshY(u,v)+.35,v,.99,.72,.746,c,rnd()*PI);
   }
  }
 }
 part='沿河/对岸路灯';
 for(const [x,z,a] of town.lights)riversideLamp(x,z,a,bankMeshY(x,z));
 part=oldPart;seed=saved;
}

// Upper valley, looking north from the supplied drone photograph. Massing and
// silhouettes only. Keep these buildings outside the signed campus boundary.
function upperValley(){
 const oldPart=part,saved=seed;
 part='城镇/帅乡中路北侧远景';seed=51859;
 const occupied=(x,z,w,d)=>townSites.some(([u,v,b,l])=>abs(x-u)<(w+b)*.5+1.6&&abs(z-v)<(d+l)*.5+1.6);
 function lot(x,z,w,d,levels,tower=false){
  if(occupied(x,z,w,d)||reserveStreet(x,z,Math.hypot(w*.5+.94,d*.5+1))||
     abs(waterDistance(x,z))<56)return false;
  const heights=[];
  for(let u of [-.5,0,.5])for(let v of [-.5,0,.5])heights.push(groundLevel(x+w*u,z+d*v));
  const top=max(...heights)+.06,low=min(...heights)-.73;
  const h=levels*3.07,wall=tower?pick([0xcdd4db,0xd3d6de,0xe2e0dc]):pick([0xcec0ab,0xc0beb4,0xdfdcd0,0xdbd3c7]);
  const roof=tower?0xb7bdc4:pick([0x636569,0x784f49,0x687880,0xc0bbb1]);
  const put=(u,y,v,a,b,c,paint)=>unit('hill',x+u,top+y,z+v,a,b,c,paint);
  townSites.push([x,z,w,d]);
  rect(x,z,w+2.1,d+1.8,'#aaa798');
  put(0,(low-top)/2,0,w+.32,top-low,d+.32,0x847a72);
  put(0,h/2,0,w,h,d,wall);
  put(0,h+.184,0,w+.47,.368,d+.44,roof);
  put(w*.134,h+1.245,-d*.113,w*.272,2.21,d*.318,wall);
  put(w*.134,h+2.43,-d*.113,w*.296,.192,d*.354,roof);
  const bays=tower?8:4,spacing=(w-1.62)/bays;
  for(let i=0;i<levels;i++){
   const y=i*3.07+1.7;
   put(0,y,0,w-1.38,1.81,d+.105,pick([0x40505c,0x425a66,0x344251]));
   put(0,y-.98,0,w-1.23,.131,d+.21,wall);
   for(let s of [-1,1]){
    put(0,y,-s*d*.224,w+.11,1.71,1.42,0x47525a);
    if(tower)put(s*spacing*2,y-.543,0,spacing*1.75,.886,d+.588,pick([0x808d98,0x6f7c8c,0x667583]));
   }
   for(const s of [-1,1])for(let k=0;k<bays;k++){
    const key=cityPane(x,z,i,k,s);
    if(!key)continue;
    const u=(k-(bays-1)*.5)*spacing;
    const trim=tower&&(k===3||k===4);
    unit(key,x+u+(trim?(k===3?-.33:.33):0),top+y,z+s*(d*.5+.087),spacing-(trim?1.38:.71),1.69,.046,0x435564);
   }
   if(tower||i%2)put((i%3-1)*spacing*.67,y-.646,d*.5+.24,.83,.45,.38,0xb4b5b1);
  }
  for(let j=0;j<=bays;j++){
   const a=(j/bays-.5)*(w-1.62);
   put(a,h/2,0,j%2?.27:.68,h,d+.237,wall);
   if(tower&&!((j+1)%4))put(a,h*.492,0,.75,h*.983,d+.81,0x8e8987);
  }
  if(tower)put(0,h*.494,0,1.946,h*.988,d+.65,wall);
  return true;
 }
 for(const spec of [[138,-290,22.8,14.1,15],[165,-284,21.7,15.3,16],
                     [192,-295,23.4,14.5,16],[221,-291,23.5,15.1,15]])lot(...spec,true);
 for(let x=-85;x<247;x+=21)lot(x,-263+rand(-4,5),rand(13.1,17.4),rand(11.2,15.6),floor(rand(5.2,8.1)));
 for(let x=116;x<174;x+=19)lot(x,-244,14,13,6);
 // Hold back the forest where the roofs and balconies project. Keep the
 // original random stream for the campus and all its indoor furnishings.
 part=oldPart;seed=saved;
}
