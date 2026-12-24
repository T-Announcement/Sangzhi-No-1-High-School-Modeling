'use strict';
// The close leaf layer and the branch meshes share the same shoot endpoints.
const greens=[0x365e3e,0x456c3b,0x5b7637,0x517133,0x405e37,0x406539];
const spurTips=[];
function leafSpray(){
 const pts=[],cols=[],idx=[];
 const limb=(p,q,thick)=>{
  const u=q.clone().sub(p).normalize(),v=u.clone().cross(V(0,1,0)).normalize(),w=u.clone().cross(v);
  // The finest twig can be one taper viewed from both sides. Its
  // azimuth follows the fork. Larger stems retain two crossing faces.
  for(const across of thick>.01?[v,w]:[v.addScaledVector(w,sin(q.z*14)).normalize()]){
   const k=pts.length/3;
   for(const [o,r] of [[p,-1],[p,1],[q,.37],[q,-.37]]){
    pts.push(...o.clone().addScaledVector(across,r*thick).toArray());
    cols.push(1.02,.52,.63);
   }
   idx.push(k,k+1,k+2,k,k+2,k+3);
  }
 };
 // Eight axillary stems, then four sprays per stem. Their interleaved order
 // keeps every side of a tree populated while the viewer thins distant tips.
 for(let j=0;j<8;j++){
  const a=j*2.39996,h=(j-3.5)*.224,r=sqrt(1-h*h);
  const axis=V(r*cos(a),h,r*sin(a)),across=V(-sin(a),0,cos(a));
  const up=across.clone().cross(axis).normalize();
  const elbow=axis.clone().multiplyScalar(rand(.325,.456));
  limb(V(),elbow,.012);
  for(let i=0;i<4;i++){
   const b=a+i*1.571+rand(-.18,.18),s=rand(.22,.406);
   const tip=axis.clone().multiplyScalar(rand(.61,.793))
    .addScaledVector(across,s*cos(b)).addScaledVector(up,s*sin(b));
   limb(elbow,tip,.0067);
   spurTips[i*8+j]=tip;
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pts,3));
 g.setAttribute('color',new T.Float32BufferAttribute(cols,3));g.setIndex(idx);g.computeVertexNormals();
 return g;
}
const plantSeed=seed;
// Each willow branch has long, narrow leaves in alternating pairs.
function tendrils(){
 const pts=[],idx=[],colors=[];
 for(let i=0;i<18;i++){
  const a=i*2.4,dx=cos(a)*rand(.24,1),dz=sin(a)*rand(.24,1),len=rand(1.55,2.15);
  const at=t=>V(dx*(.16+1.1*sin(t*1.62)),1-len*t,dz*(.18+1.16*sin(t*1.5)));
  for(let j=0;j<22;j++){
   const t=j/22,b=a+j*2.48,r=at(t),p=at(t+1/22);
   const w=V(.013,0,.014),v=V(-.061*sin(b),0,.061*cos(b));
   const end=r.clone().add(V(.27*cos(b),-rand(.086,.19),.27*sin(b)));
   const mid=r.clone().lerp(end,.5);mid.y+=.028;
   for(const quad of [[r,r.clone().add(w),p.clone().add(w),p],[r,mid.clone().add(v),end,mid.clone().sub(v)]]){
    const f=rand(.55,1.32),k=pts.length/3;
    for(const point of quad){pts.push(...point.toArray());colors.push(f,f,f)}
    idx.push(k,k+1,k+2,k,k+2,k+3);
   }
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pts,3));
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(idx);g.computeVertexNormals();
 return g;
}
geo.spray=leafSpray();geo.fronds=tendrils();
geo.crown=new T.IcosahedronGeometry(1,1);
{
 const g=geo.crown,p=g.attributes.position,colors=[];
 for(let i=0;i<p.count;i++){
  const v=V3(p,i),f=.79+.26*v.y+.06*sin(7*v.x-4*v.z);
  v.multiplyScalar(.889+.108*sin(13*v.x+v.y)*cos(18*v.z-v.y));
  p.setXYZ(i,v.x,v.y,v.z);colors.push(f*.97,f,f*1.03);
 }
 g.computeVertexNormals();g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 const n=g.attributes.normal;
 for(let i=0;i<p.count;i++){
  const u=V3(n,i).lerp(V3(p,i).normalize(),.74).normalize();
  n.setXYZ(i,u.x,u.y,u.z);
 }
}
// Lobed crowns for slopes and riverside windbreaks. Six unequal radial
// sectors at three heights break up the skyline while keeping geometry light.
function skylineTree(pine){
 const pts=[],idx=[],rgb=[],sides=6;
 const group=pine?[[-.406,.938],[-.193,.524],[-.114,.807],[.155,.413]]:
  [[-.326,.962],[.425,.951]];
 const vertex=(x,y,z)=>{
  const c=.875+(pine?.451:.236)*y+.118*sin(7*x-4*z);
  pts.push(x,y,z);rgb.push(c*.97,c,c*1.02);
 };
 vertex(0,pine?-.49:-.987,0);
 for(let i=0;i<group.length;i++){
  const [y,r]=group[i];
  for(let j=0;j<sides;j++){
   const a=TAU*j/sides+.438*i;
   const d=r*(1+.139*sin(7*j+4.15*i));
   vertex(cos(a)*d,y+(pine?.034:.149)*sin(2.48*j+i),sin(a)*d);
   const k=1+i*sides+j,s=1+i*sides+(j+1)%sides;
   if(i===0)idx.push(0,k,s);
   else idx.push(k-sides,k,s,s,s-sides,k-sides);
  }
 }
 const peak=pts.length/3;
 vertex(.048,pine?.501:1.009,-.086);
 for(let j=0;j<sides;j++)idx.push(peak,peak-sides+(j+1)%sides,peak-sides+j);
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pts,3));
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
 g.setIndex(idx);g.computeVertexNormals();
 return g;
}
geo.grove=skylineTree(false);geo.pine=skylineTree(true);
groveMat.vertexColors=true;
seed=plantSeed;
let specimenNumber=0;
function plant(type){part='植物 · '+type+'/'+type+' '+String(++specimenNumber).padStart(4,'0')}
function crown(x,y,z,w,h,d,c,kind='spray'){
 const a=rand(0,TAU);
 unit('crown',x,y,z,w*.75,h*.71,d*.75,c,a);
 unit(kind,x,y,z,w,h,d,c,a);
}
function tree(x,z,r=3,c=pick(greens),simple=false,type='常绿阔叶',lift=0){
 if(simple){
  const root=groundLevel(x,z);
  cyl(x,root+r*.76-.09,z,r*.059,r*1.52+.18,0x685446);
  const b=rnd()*PI,ratio=.79+.26*cos(x*.17+z*.27);
  for(let i=0;i<6;i++){
   const a=i*2.4+b,f=i===5?.14:.65+.14*sin(z+a);
   const w=r*(.78+.19*cos(x+2*a));
   unit('grove',x+f*r*cos(a),root+r*(i===5?2.13:1.39+.12*i)*ratio,z+f*r*sin(a),
    w,r*ratio*(1+.16*sin(a)),w*1.08,new T.Color(c).multiplyScalar(.92+.18*cos(4*a)),a,.16*sin(a));
  }
  return;
 }
 plantStream(x,z,type==='垂柳'?102:52,()=>regionalTree(x,z,r,c,type,lift));
}
function cedar(x,z,h,type='雪松'){
 plantStream(x,z,117,()=>conifer(x,z,h,type));
}
function bush(x,z,r,c=pick(greens),height=r*1.62,baseY=0){
 const a=rnd()*PI;
 const tone=new T.Color(c);
 unit('crown',x,baseY+height*.43,z,r*.955,height*.534,r*.925,tone,a);
 unit('spray',x,baseY+height*.51,z,r*.99,height*.57,r*.96,tone,a);
 for(const k of [-1,1])unit('lance',x+.407*r*k,baseY+height*(.547+.043*k),z+.23*r*sin(a),
  r*.616,height*.476,r*.59,tone.clone().multiplyScalar(1.21+.17*k),a+k);
 if(r>.415&&sin(x*13.92+z*6.72)>.24)for(let j=0;j<3;j++){
  const b=a+j*2.4,dx=.45+r*.12;
  unit('bloom',x+r*dx*cos(b),baseY+height*.713,z+r*dx*sin(b),
   .115,height*(.245+.038*cos(8*b)),.107,tone.r>tone.g?0xdb6b8e:0xefe5ca,b,.1);
 }
}
function plazaGarden(){
 beds();
 gateBed();
 for(const x of [-37.28,-31.41,-24,-17,30,38,46])cedar(x,x< -28?-47.41:-44,rand(12,16));
 plantBorder();
}
// Fan blades are real, folded meshes. The long stalk ends at the narrow
// part of each blade. Spur tips, petioles and the fan ribs share a root.
function foliageMesh(blades){
 const pts=[],idx=[],colors=[];
 const add=(p,f)=>{pts.push(...p.toArray());colors.push(f*.986,f,f*.945)};
 if(blades){
  // Broken meadow tufts with darker roots, curled blades and uneven tips.
  for(let i=0;i<30;i++){
   const a=2.39996*i+rand(-.42,.42),k=pts.length/3;
   const u=V(cos(a),0,sin(a)),v=V(-sin(a),0,cos(a));
   const base=u.clone().multiplyScalar(.537*sqrt(rnd())),reach=rand(.052,.301),h=rand(.48,1.17);
   const mid=base.clone().addScaledVector(u,.29*reach);mid.y=.674*h;
   const tip=base.clone().addScaledVector(u,reach);tip.y=h*(1.-.33*reach);
   tip.x+=.054*h;
   const tone=rand(.89,1.4),bent=i%2===0,w=bent?rand(.009,.022):rand(.009,.019);
   for(const s of [-1,1])add(base.clone().addScaledVector(v,s*w),.35*tone);
   if(bent){
    for(const s of [-1,1])add(mid.clone().addScaledVector(v,s*w*.69),tone*(1+.13*s));
    add(tip,rand(1.21,1.78)*tone);
    idx.push(k,k+1,k+2,k+1,k+3,k+2,k+2,k+3,k+4);
   }else{
    // Short, upright shoots only need a single triangle. Saving their bend
    // makes room for a denser surface at the same number of instanced tufts.
    tip.y*=.797;
    add(tip,rand(1.18,1.64)*tone);idx.push(k,k+1,k+2);
   }
  }
 }else for(let i=0;i<11;i++){
  const tip=spurTips[i*3%spurTips.length];
  const a=2.39996*i,leaves=3+i%3;
  for(let j=0;j<leaves;j++){
   const angle=a+(j-.5*(leaves-1))*.95+rand(-.23,.23);
   const u=V(cos(angle),rand(-1.1,.74),sin(angle)).normalize();
   const v=V(-sin(angle),rand(-.57,.53),cos(angle));
   v.addScaledVector(u,-u.dot(v)).normalize();
   const normal=v.clone().cross(u),len=rand(.045,.076);
   const root=tip.clone().addScaledVector(u,rand(.045,.086));
   const k=pts.length/3,tone=rand(.79,1.36)*(.89+.36*tip.y);
   add(tip.clone().addScaledVector(v,-.0025),.52);
   add(tip.clone().addScaledVector(v,.0025),.52);
   add(root,.87*tone);
   idx.push(k,k+1,k+2);
   for(let n=0;n<=8;n++){
    const b=(n-4)*.247,d=len*(n===4?rand(.48,.81):rand(.92,1.04));
    const p=root.clone().addScaledVector(u,cos(b)*d).addScaledVector(v,sin(b)*d);
    add(p.addScaledVector(normal,d*(.14*cos(2*b)+(n%2?.053:-.066))),tone*(n%2?1.38:1.11));
    if(n)idx.push(k+2,k+2+n,k+3+n);
   }
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pts,3));
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 g.setIndex(idx);g.computeVertexNormals();return g;
}
geo.grass=foliageMesh(true);geo.fan=foliageMesh(false);

// A single leader, rising scaffolds and hanging fans beneath the avenue canopy.
// The upper and lower branches have different turns. The crowns broaden toward
// the open road. Branches behind the lamps are clipped in fitTrees().
function ginkgo(x,z,side){
 plantStream(x,z,114,()=>{
  plant(side<0?'银杏 · 教学楼侧':'银杏 · 花园侧');
  const h=rand(10.32,13.13),w=rand(2.31,2.83),r=rand(.167,.238);
  const bark=pick([0x645649,0x62564a,0x66594a,0x756757]),lime=pick([0xd4d0bf,0xcac7b6,0xd7d5c7]);
  const c=new T.Color(pick([0x829c34,0x87a437,0x709537,0x95ac40,0x73962f]));
  const lean=rand(-.26,.26),reach=rand(.13,.66),phase=rand(0,TAU),paint=rand(1.04,1.31);
  const at=t=>[x+lean*t+.067*sin(t*6.8)*t,t*h,z-side*reach*t+.15*sin(4*t)*t];
  ao(x,z,3.91,.87);
  // The first trunk length remains centred in its well for clearance checks.
  unit('twig',x,paint/2,z,r*1.526,paint,r*1.536,lime);
  for(let k=0;k<5;k++){
   const a=k*1.257+phase,d=rand(.273,.362);
   beam([x,.249,z],[x+d*cos(a),.009,z+d*sin(a)],.068,0x928c74,'twig');
  }
  const cut=paint/h;
  beam([x,paint-.034,z],at(.47),r*.829,bark,'twig');
  beam(at(.466),at(.762),r*.457,bark,'twig');
  beam(at(.758),at(.987),r*.253,bark,'twig');
  const axis=t=>t<.47?at(.47).map((v,i)=>mix([x,paint-.034,z][i],v,(t-cut)/(.47-cut))):
   t<.762?at(.47).map((v,i)=>mix(v,at(.762)[i],(t-.47)/.292)):at(.762).map((v,i)=>mix(v,at(.987)[i],(t-.762)/.225));
  const tuft=(p,s,t,a,sag)=>{
   const col=c.clone().multiplyScalar(rand(.82,1.28)*(.94+.43*t));
   const yaw=-a,dy=rand(1.03,1.29)*s,dz=rand(.85,1.11)*s;
   unit('crown',...p,s*.782,dy*.728,dz*.734,col,yaw,0,sag);
   unit('spray',...p,s,dy,dz,col,yaw,0,sag);
   unit('fan',...p,s,dy,dz,col,yaw,0,sag);
  };
  // Prefer exposed sectors without forcing evenly spaced horizontal tiers.
  const directions=[];
  for(let j=0;j<21;j++){
   const t=j/21;
   let a,best=-Infinity;
   for(let k=0;k<5;k++){
    const b=phase+2.4*j+rand(-.89,.89),open=1-.19*side*sin(b);
    const score=open-Math.max(-1,...directions.slice(-4).map((v,n)=>cos(v-b)*(.69+.08*n)));
    if(score>best){best=score;a=b}
   }
   directions.push(a);
   const d=w*(1-.72*t*t)*rand(.82,1.11),dx=cos(a)*d,dz=sin(a)*d*(1.16-.27*side*sin(a));
   const origin=axis(.251+.623*t),y=h*(.445+.47*t+.027*cos(x+j));
   const mid=[origin[0]+.44*dx,mix(origin[1],y,.61),origin[2]+.44*dz];
   const elbow=[origin[0]+.77*dx,y-rand(.05,.51),origin[2]+.77*dz];
   const end=[origin[0]+dx,y,origin[2]+dz];
   const thick=r*(.327-.199*t);
   // Off-axis branch collars and a slight bend avoid cylindrical forks.
   const knuckle=origin.map((p,i)=>mix(p,mid[i],.441));
   knuckle[0]+=.078*sin(a+j);
   knuckle[1]+=.063+.09*cos(j+phase);
   knuckle[2]+=.112*sin(a+phase);
   beam(origin,knuckle,thick*1.09,bark,'twig');
   beam(knuckle,mid,thick*.763,bark,'twig');
   beam(mid,elbow,thick*.503,bark,'twig');
   beam(elbow,end,thick*.38,bark,'twig');
   const s=rand(.975,1.255)*(1-.34*t);
   tuft(end,s,t,a,rand(-.54,.37));
   const q=j%2?1:-1;
   const spur=[mid[0]+.23*dx-.267*dz*q,y+rand(-.2,.6),mid[2]+.23*dz+.267*dx*q];
   beam(mid,spur,thick*.44,bark,'twig');
   if(j%3!==2)tuft(spur,s*.794,t,a+.81*q,-.43);
   else{
    unit('spray',...spur,.577,.669,.566,c,-a+.87,0,-.43);
    unit('fan',...spur,.577,.669,.566,c,-a+.87,0,-.43);
   }
   if(j<10&&j%2===0){
    const lower=[elbow[0]+.144*dz*q,max(3.91,y-.93),elbow[2]-.144*dx*q];
    beam(elbow,lower,.017,bark,'twig');
    tuft(lower,.739,t,a-.73*q,-.89);
   }
  }
  tuft(axis(.97),.861,1,phase,.12);
 });
}
function lawn(){
 const saved=seed;seed=9301;
 const pixels=ground.getImageData(0,0,4096,3072).data;
 const green=(x,z)=>{
  const k=4*(floor(2048+x*scale)+4096*floor(1536+z*scale));
  return pixels[k+1]>pixels[k]*1.12&&pixels[k+1]>pixels[k+2]*1.21;
 };
 function band(label,l,r,n,s,gap,fine){
  const delta=gap;
  for(let i=l;i<r;i+=delta)for(let j=n;j<s;j+=delta){
   const x=i+rand(.04,.96)*delta,z=j+rand(.04,.96)*delta;
   // Exclude covered decks and entrance aprons even where the ground
   // colour is green or darkened by tree shadows.
   if(x>44.65&&x<62&&z>-59&&z<60.6)continue;
   if(x>6.94&&x<60.97&&z>58.88&&z<72.59)continue;
   if(z>72&&z<77&&['vehicle','foot','apron'].some(key=>{
    const [a,b]=streetPlan.parking.zhixing[key];
    return x>a-.5&&x<b+.5;
   }))continue;
   if(x>141.7&&x<175&&((z>.29&&z<5.92)||(z< -132.31&&z> -137.97)))continue;
   if(z>83&&z<96&&x>73&&x<149&&southGardenTurfCut(x,z))continue;
   if(x>=59&&x<137&&[-30,10,50].some(c=>z>c-8.8&&z<c+13.36))continue;
   if(x>=59&&x<137&&[-30,10].some(c=>z>c+9&&z<c+17.92))continue;
   if(x>=60&&x<125&&courtExclusion(x,z))continue;
   if(x>=59&&x<137&&z>59&&z<50+courtEnd(x)+.63)continue;
   if(x>4&&x<132&&abs(z-avenueAxis(x))<avenueEdge(x,4.25)-avenueAxis(x))continue;
   if(x>75.6&&x<78.4||x>123.6&&x<126.4){
    if(z>60&&z<avenueAxis(x))continue;
   }
   if(x>-56&&x<72&&z>-77&&z<-54)continue;
   if(x>-100&&x<-48&&z>-31&&z<11)continue;
   if(x>2&&x<48&&z>37&&z<60.45)continue;
   if(z>river(x)-54||!green(x,z)||((x+119.8)/9.16)**2+((z+26)/6.83)**2<1)continue;
   const courtyard=x>60&&x<125&&(z>-52&&z< -38||z> -13&&z<2||z>27&&z<42);
   const verge=x>7&&x<134&&z>60&&z<89;
   const island=Math.hypot(x+77,z+65)<9;
   if(fine!==Boolean(courtyard||verge||island))continue;
   const size=delta*rand(1.04,1.353),q=size*.756+.13;
   if(!green(x-q,z)||!green(x+q,z)||!green(x,z-q)||!green(x,z+q))continue;
   part='草地/'+label+' '+floor(x/40)+'_'+floor(z/40);
   const c=new T.Color(pick([0x789141,0x65853e,0x759446,0x81984a,0x809c4d,0x91a552]));
   c.multiplyScalar(.96+.17*sin(x*1.13+sin(z*1.4))+.12*sin(z*2+x*.72));
   const height=rand(.068,.165),spin=rand(0,TAU);
   if(!island)unit('grass',x,landRise(x,z)-.006,z,size,height,size,c,spin);
   // Occasional patches of taller herbaceous shoots grow inside the same
   // footprint as verified grass, never on a path or a car stall.
   if(fine&&sin(2.41*z+.74*sin(x))+.79*sin(1.41*x+.99*z)>1.36&&sin(x*84.1+z*15.63)>.52){
    if(!island)unit('bloom',x,landRise(x,z),z,.077,.16+height*.57,.067,sin(x+z)>0?0xf1eacb:0xf0cb91,spin);
   }
  }
 }
 band('银杏道',7,134,60,89,.32,true);
 // Extra shoots along the low inspection path under the two rows.
 band('林下细草',55,95,84,89,.165,true);
 band('坡地细草',57,83,89,92.3,.32,false);
 for(const [n,s] of [[-52,-38],[-13,2],[27,42]])band('庭院',60,125,n,s,.334,true);
 band('环岛',-86,-68,-74,-56,.38,true);
 band('校园',-244,142,-153,92,1.47,false);
 // The field is farther east than the general campus scatter. Keep low
 // bunches on the approach and away from the track and the paved walk.
 const vergeSeed=seed;seed=730019;
 for(let i=0;i<68;i++)for(let j=0;j<29;j++){
  const x=147.3+(i+rand(.01,.99))*.42,z=6.25+(j+rand(.01,.99))*.423;
  if(z<6.63&&x>161||Math.hypot(x-159,z-6)<1.12||
     Math.hypot(x-trackCentre,z-trackZ-trackHalf)<trackRadius+4.56)continue;
  const cover=.44+.27*cos(.51*x+.41*z)+.21*sin(z*1.12+.23*x);
  part='草地/田径场南门';
  const c=new T.Color(0x557038).multiplyScalar(rand(.91,1.14)+.17*cover);
  unit('grass',x,.002,z,.52,rand(.049,.14)+.043*cover,.53,c,rand(0,TAU));
 }
 seed=vergeSeed;
 band('河畔林带',7,208,92,109,.61,false);
 seed=saved;
}
// 11-17, 02-24: the announcement cases face west, with trees behind them.
// Keeping beds split at the tower approaches leaves both corridor entrances clear.
const courtBeds=[
 [-23.06,3.02,[-20.28,-15.14,-10,-4.86,.28]],
 [21.04,41.36,[23.88,28.75,33.62,38.49]]
];
// Five narrow, glazed notices under a folded metal rain hood, facing the plaza.
// Simplified layouts use no photographs, personal information or fabricated notices.
function noticeCases(z,n,offset){
 const x=46.5,pitch=2.34,d=pitch*n;
 part='中心广场/宣传栏 '+(offset+1);
 box(x,1.624,z,.178,1.71,d,0x8e9591);
 box(x-.107,1.624,z,.072,1.56,d-.11,0x384c54);
 box(x,2.577,z,1.25,.108,d+.42,0xd8d5c9,0,0,-.047);
 unit('steel',x-.61,2.584,z,.067,.202,d+.47,0xb5bbb8);
 for(let j=0;j<=n;j++){
  const u=z-d/2+j*pitch;
  unit('steel',x-.167,1.64,u,.059,1.612,.08,0x909a9b);
  box(x-.202,1.88,u,.016,.193,.026,stone);
  if(j===0||j===n||j===Math.floor(n/2)){
   box(x+.054,.09,u,.422,.18,.441,0xb9b197);
   unit('steel',x+.047,1.32,u,.131,2.56,.14,0x818d90);
   beam([x+.11,1.984,u],[x+.45,2.528,u],.035,gun,'steelRod');
  }
 }
 const c=canvas(500*n,314);
 const tags=['校园风采','读书园地','体育健康','学习园地','校园文化','社团活动','科学小报','安全教育'];
 for(let k=0;k<n;k++){
  const idx=offset+k,hue=['#476879','#2a6676','#866958','#4c7770'][idx%4];
  c.fillStyle='#eeeade';c.fillRect(500*k,0,500,314);
  c.fillStyle=hue;c.fillRect(500*k,0,500,55);
  c.fillStyle='#ececda';c.font='bold 33px "Microsoft YaHei",sans-serif';
  c.fillText(tags[idx%tags.length],k*500+23,40);
  for(let side of [0,1]){
   const X=k*500+16+side*242;
   for(let m=0;m<14;m++){
    c.fillStyle=m%7===0?hue:'#9d9c92';
    c.fillRect(X,72+16*m,164+((m+idx*4+side*3)*17)%57,m%7===0?6:3);
   }
   if((idx+side)%3===0){
    c.fillStyle='#d1d8cf';c.fillRect(X,67,217,102);
    for(let b=0;b<8;b++){
     const h=21+(17*b+7*idx)%63;
     c.fillStyle=b%3===0?'#ab7655':hue;c.fillRect(X+11+b*25,164-h,16,h);
    }
   }
  }
 }
 surface(c,x-.153,1.624,z,d-.047,1.437,-PI/2);
 for(let y of [.864,2.389])unit('steel',x-.169,y,z,.061,.103,d+.04,0x9ba3a2);
}
function courtyardTrees(){
 const state=seed;seed=6157;
 noticeCases(-16.36,5,0);noticeCases(-3.68,5,5);
 noticeCases(26.37,3,10);noticeCases(35.98,3,13);
 for(const [a,b,centres] of courtBeds){
  const x=49.66,z=(a+b)*.5,l=b-a;
  part='中心广场/告示栏后花坛 '+(a<0?1:2);
  rect(x,z,3.82,l,'#878457');
  // Granite apron, joints in the capstones, recessed earth and mulch.
  box(x,.103,z,3.71,.21,l,0x8a8073);
  box(x,.237,z,3.58,.174,l-.094,0x928476);
  box(x,.33,z,3.24,.061,l-.43,0x614b37);
  for(let s of [-1,1]){
   const count=Math.ceil(l/1.4);
   for(let k=0;k<count;k++)box(x+1.7*s,.3575,a+(k+.5)*l/count,.281,.085,l/count-.014,(k%3===0?0xbfb49e:0xc9bda7));
   for(let k=-1;k<=1;k++)box(x+1.046*k,.3575,z+s*(l/2-.139),1.031,.085,.278,0xc9bfac);
  }
  part='植物 · 绿篱/广场展板背后 '+(a<0?1:2);
  for(let j=0;j<2;j++)for(let u=a+.56;u<b-.34;u+=.52){
   const c=pick((u-a)%7<1.75?[0x7c3837,0x6d3534,0x813d35]:[0x486329,0x63772d,0x6b792c]);
   const h=rand(.286,.316),X=x+(j===0?-1.12:1.12)+rand(-.059,.059);
   unit('crown',X,.37+h*.68,u,.378,h,.35,c,u);
   unit('spray',X,.37+h*.74,u,.401,h*1.17,.39,c,u);
  }
  for(let j=0;j<l*2.4;j++){
   const u=rand(a+.34,b-.34),X=x+rand(-.88,.88);
   unit('grass',X,.355,u,.24,.114,.24,pick([0x5c733e,0x556d3b,0x788142]),j);
  }
  for(const u of centres)tree(x,u,rand(2.73,3.35),pick(greens),false,'广场花坛乔木',1.99);
 }
 seed=state;
}

// 01-14: individual tree pits sit on the paved court side of the street.
// The kerb return stops at the cross-aisle between the stand and the courts.
const athleticsTrees=[
 [-101,-93,-85,-77,-69,-61,-53,-45,-38,-31,7],
 [25.7,33,40.3,47.6,54.9,62.2,69.5]
];
function standDrive(){
 const saved=seed;seed=31247;
 const x=143.45;
 part='运动区/看台后路';
 // One 5.5 m lane from the blue-roof hall to the avenue, clear of both the
 // frontage bulletin cases and the basketball paint. Flush side entrances.
 // Asphalt is part of the unified road. The gutters follow its edge.
 for(const [a,b] of [[-147,10.9],[21.36,71.3]]){
  const z=(a+b)/2,L=b-a,wide=b<20;
  const width=wide?4.42:2.03;
  rect(142.4+width*.5,z,width,L,'#b9b2a3');
  box(142.4+width*.5,.044,z,width,.088,L,0xaea79c);
  for(let j=0,n=Math.ceil(L/1.92);j<n;j++){
   const u=a+L*(j+.5)/n;
   const gate=abs(u-3.1325)<3.2||abs(u+135.1325)<3.2;
   if(!gate)box(142.46,.058,u,.196,.116,L/n-.013,j%2?0xc7bdaa:0xc2b9aa);
   if(!gate&&j%5===3){
    box(142.154,.064,u,.252,.012,.664,0x4f5450);
    for(let k=-4;k<=4;k++)box(142.154,.076,u+k*.07,.242,.016,.023,0x898b82);
   }
  }
  // Paver insets with soil and drainage bars around each trunk.
  for(let j=0;j<athleticsTrees[wide?0:1].length;j++){
   const u=athleticsTrees[wide?0:1][j];
   part='运动区/东侧树池';
   box(x,.099,u,1.66,.033,1.78,0x685441);
   for(let s of [-1,1]){
    box(x+s*.78,.113,u,.126,.104,1.81,0xc7bba8);
    box(x,.113,u+s*.842,1.48,.104,.126,0xbbaf9d);
    for(let m=-4;m<=4;m++){
     const d=abs(m)<2?.387:.716;
     box(x+s*(.712-d/2),.13,u+m*.17,d,.022,.062,0x515e59);
    }
   }
   if(wide)box(x+2.23,.089,u,.025,.008,2.6,0x918879);
   tree(x,u,rand(2.13,2.59),pick(greens),false,'看台路乔木',2.19);
   part='运动区/看台后路';
  }
 }
 seed=saved;
}

// IMG_7300/7617/7769: staggered grey pavers and the drain wrap the turned
// office corner. The open strip in front of the classroom gallery remains
// clear of trees and upstands all the way to the east stair window.
const courtGreens=[
 [60.78,72.53,21.76,31.12,1.28],
 [80.21,123.5,17.92,31.12,2.29]
];
function cornerInset(v,n,s,r){
 const d=max(0,r-min(v-n,s-v));
 return r-sqrt(max(0,r*r-d*d));
}
function courtEnd(x){
 // The straight avenue now leaves room for the full paved apron.
 return 22.15;
}
function courtyardGround(z,i){
 const old=seed;seed=72149+i;
 const pts=[],rgb=[],idx=[],wing='ABC'[i],lawns=courtGreens,last=i===2;
 const body=0xa9a49b,brick=.623,joint=.008;
 const east=136.9,west=60.5;
 const cover=(x0,x1,a,b)=>rect((x0+x1)/2,z+(a+b)/2,x1-x0,b-a,'#716e66');
 cover(133.5,east,-6.5,13);
 if(last){
  const ends=Array.from({length:78},(_,j)=>[60+j,z+courtEnd(60+j)]);
  path([[60,z+9.12],[137,z+9.12],...ends.reverse()],0,'#716e66',true);
 }else{
  cover(west,east,9.12,33.5);
  for(const [l,r,n,s,rad] of lawns){
   ground.fillStyle='#8cae60';ground.beginPath();
   ground.roundRect(l,z+n,r-l,s-n,rad);ground.fill();
   part='楼前场地/'+wing+' 草缘';
   // Stone units turn around the grass, never across a walking line.
   function edging(a,b,u,v){
    const L=Math.hypot(b-a,v-u),N=Math.ceil(L/.91);
    for(let k=0;k<N;k++){
     const t=(k+.5)/N;
     box(mix(a,b,t),.062,z+mix(u,v,t),L/N-.005,.125,.151,k%3?0xc1b8a9:0xb1ada5,Math.atan2(u-v,b-a));
    }
   }
   for(const v of [n,s]){
    if(i===0&&l>80){
     edging(l+rad,100.94,v,v);edging(103.06,r-rad,v,v);
    }else edging(l+rad,r-rad,v,v);
   }
   for(const x of [l,r])edging(x,x,n+rad,s-rad);
   for(const [a,b,f] of [[l+rad,n+rad,PI],[r-rad,n+rad,1.5*PI],[r-rad,s-rad,0],[l+rad,s-rad,.5*PI]]){
    for(let j=0;j<10;j++){
     const t=f+j*PI/20,q=t+PI/20;
     edging(a+rad*cos(t),a+rad*cos(q),b+rad*sin(t),b+rad*sin(q));
    }
   }
  }
 }
 let course=0;
 // Tile quads are independent faces, including the cut pieces against the
 // two curved lawns. Vertex tints and real joints survive the Blender export.
 function band(a,b,segments){
  const rows=Math.ceil((b-a)/.339);
  for(let k=0;k<rows;k++,course++){
   const p=mix(a,b,k/rows),q=mix(a,b,(k+1)/rows),v=(p+q)/2;
   const cuts=segments(v);
   for(const [left,right] of cuts){
    for(let x=left-(course%2)*brick/2;x<right;x+=brick){
     const u=max(left,x)+joint/2,w=min(right,x+brick)-joint/2;
     if(w-u<.012)continue;
     const base=pts.length/3;
     const c=new T.Color(pick([body,0xbab5ae,0xb2afa9,0xb6b2ab,0xbbb5a9,0xb5b1aa])).multiplyScalar(rand(.956,1.042));
     for(const [X,t] of [[u,p+joint/2],[u,q-joint/2],[w,q-joint/2],[w,p+joint/2]]){
      pts.push(X,.024,z+t);rgb.push(c.r,c.g,c.b);
     }
     idx.push(base,base+1,base+2,base,base+2,base+3);
    }
   }
  }
 }
 band(-6.5,9.12,()=>[[133.5,east]]);
 band(9.12,13,()=>[[officeHi,eastStairLo],[133.5,east]]);
 if(last){
  band(13,officeSouth,()=>[[officeHi,east]]);
  band(officeSouth,22.15,()=>[[west,east]]);
  // Two flush links to the avenue, between pairs of tree trunks.
  for(const a of [76,124]){
   const end=avenueEdge(a+1,-3.53),n=z+courtEnd(a+1);
   // A continuous screed sits below the paver joints. Bring the last two
   // courses up to the asphalt lip so no grass or drop shows at the kerb.
   box(a+1,.009,(n+end)/2,2,.018,end-n,0x857e72);
   for(let j=0;j<6;j++){
    const x=a+(j+.5)/3,N=z+courtEnd(x),S=avenueEdge(x,-3.62);
    for(let k=0;k<7;k++){
     const h=.024+.009*max(0,k-3),L=(S-N)/7;
     box(x,.5*h,N+L*(k+.5),.327,h,L-.005,(j+2*k)%3?0xbab6ad:body);
    }
   }
   cover(a,a+2,n-z,end-z);
  }
 }else{
  band(13,17.92,()=>[[officeHi,east]]);
  for(const [a,b] of [[17.92,officeSouth],[officeSouth,21.76],[21.76,31.12],[31.12,33.5]]){
   band(a,b,v=>{
    const row=[];
    let cursor=v<officeSouth?officeHi:west;
    for(const [l,r,n,s,rad] of lawns){
     if(v<n||v>s)continue;
     const dx=cornerInset(v,n,s,rad);
     if(l+dx>cursor)row.push([cursor,l+dx]);
     cursor=r-dx;
    }
    row.push([cursor,east]);return row;
   });
  }
 }
 part='楼前场地/'+wing+' 错缝灰砖';
 const geom=new T.BufferGeometry();
 geom.setAttribute('position',new T.Float32BufferAttribute(pts,3));
 geom.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
 geom.setIndex(idx);geom.computeVertexNormals();
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.84});
 etched(mat,`
  float grit=texture2D(concrete_pavement,vMetres.xz/4.81).r;
  float wear=texture2D(asphalt_02,vMetres.xz/2.71).r;
  diffuseColor.rgb*=clamp(.97+.73*(grit-.57)+.38*(wear-.35),.71,1.18);
 `,true);
 const pavement=new T.Mesh(geom,mat);pavement.receiveShadow=true;place(pavement);
 part='楼前场地/'+wing+' 台口与排水';
 for(let k=0;k<55;k++){
  const step=(eastStairLo-officeHi)/55,x=officeHi+(k+.5)*step;
  box(x,.034,z+9.255,step-.003,.032,.267,k%5===2?0xab6856:0xb97766);
  box(x,.048,z+9.339,step-.003,.009,.025,0xdab6a2);
 }
 // Recessed L-grille at the staff wing, with individual slot ribs and steel rails.
 function drain(x,v,L,vertical){
  const put=(u,h,d,l,H,t,c)=>vertical?box(x+d,h,z+v+u,t,H,l,c):box(x+u,h,z+v+d,l,H,t,c);
  put(L/2,.026,0,L,.01,.319,0x393b3b);
  for(const offset of [-.15,0,.15])put(L/2,.035,offset,L,.013,.022,0x88857e);
  const n=Math.ceil(L/.77);
  for(let i=0;i<n;i++){
   put(i*L/n+.012,.034,0,.024,.014,.293,0x878784);
   for(let j=1;j<11;j++)put((i+j/11)*L/n,.034,0,.033,.013,.287,0x898b89);
  }
 }
 drain(74.2,9.4,11.91,true);
 drain(60.58,21.47,13.78,false);
 seed=old;
}
function avenuePavement(){
 // Asphalt, verge and all curb cuts come from film/roads.py.
 part='林荫道/路缘与标线';
 const {vehicle,foot,apron}=streetPlan.parking.zhixing;
 for(const s of [-1,1]){
  const cuts=s<0?[vehicle,foot,apron]:[];
  let start=12;
  for(const [reach,next] of [...cuts,[75.78,78.22],[123.78,126.22],[130,130]]){
   const length=reach-start,N=Math.ceil(length);
   for(let i=0;i<N;i++){
    const x=start+(i+.5)*length/N;
    box(x,.163,avenueEdge(x,s*3.719),length/N-.008,.014,.195,i%4?0xb7b3a9:0xc6beb0);
   }
   box((start+reach)/2,.066,avenueEdge(start,s*2.93),length,.008,.106,ivory);
   start=next;
  }
 }
 for(let j=1;j<21;j++)box(8+6*j,.066,streetPlan.axis,2.44,.008,.125,0xe2b75b);
 markApproach();
}
// The front garden sits across the avenue, independent of the two
// classroom courtyards. Fit the arbour to the surveyed path centreline.
function southTrail(x){
 const nodes=streetPlan.garden,i=nodes.findIndex(([u])=>u>=x);
 if(i<1)return i===0?nodes[0][1]:nodes.at(-1)[1];
 const [u,v]=nodes[i-1],[a,b]=nodes[i];
 return mix(v,b,(x-u)/(a-u));
}
function gardenEntry(z){
 // Swing east to miss the planted bank below the first Ginkgo row.
 const t=max(0,min(1,(z-84.82)/5.56));
 return 77+2.66*t*t*(3-2*t);
}
function southGardenTurfCut(x,z){
 return z>83.5&&(abs(x-gardenEntry(z))<1.36||abs(x-125)<1.32&&z<93.1||
    abs(x-144)<1.45&&z<90.1||abs(x-144)<2.87&&z<86.74||
    ((x-82.47)/2.47)**2+((z-88.94)/1.93)**2<1||
    x>87.23&&x<112.7&&abs(z-southTrail(x))<2.01);
}
function southGardenReserved(x,z,tree){
 if(x<70||x>152||z<78)return false;
 const pad=tree?2.22:1.05;
 return z<95&&(abs(x-gardenEntry(z))<1+pad||abs(x-125)<1+pad)||
    abs(x-144)<2.98+pad&&abs(z-84)<3.34+pad||
    x>87.44-pad&&x<112.56+pad&&abs(z-southTrail(x))<2+pad||
    ((x-82.47)/(2.37+pad))**2+((z-88.94)/(1.87+pad))**2<1;
}
function southGarden(){
 const saved=seed;seed=174421;
 // Irregular stone joints follow each change in tangent without gaps.
 function link(a,b,centre,w){
  const n=Math.ceil((b-a)/.437);
  const pos=[],rgb=[],idx=[];
  const pt=(i,d)=>[centre(mix(a,b,i/n))+d,mix(a,b,i/n)];
  path(Array.from({length:n+1},(_,j)=>pt(j,0)),2*w+.1,'#9c917b');
  for(let j=0;j<n;j++){
   const p=pt(j,0),q=pt(j+1,0);
   const bands=[-w,-w+.12,-w*.31,w*(j%2?.32:.54),w-.12,w];
   for(let i=0;i<5;i++){
    const c=new T.Color(i===0||i===4?0x989184:pick([0xc5b598,0xcfc3ad,0xbcaf96,0xbdb196]));
    const k=pos.length/3;
    for(const [f,g] of [[0,0],[1,0],[1,1],[0,1]]){
     const [x,z]=pt(j+(f?.991:.009),bands[i+g]+(g?-.005:.005));
     pos.push(x,.054,z);rgb.push(c.r,c.g,c.b);
    }
    idx.push(k,k+1,k+2,k,k+2,k+3);
   }
   // Follow both edges with the same stations as the paving stones.
   // A row of axis-aligned supports would protrude on the outside bend.
   const base=pos.length/3;
   for(const [u,v] of [p,q])for(const side of [-1,1])for(const h of [.049,-.009]){
    pos.push(u+side*w,h,v);rgb.push(.294,.245,.186);
   }
   for(const f of [0,4,6,0,6,2,0,1,5,0,5,4,2,6,7,2,7,3])idx.push(base+f);
  }
  gardenMesh(pos,idx,rgb);
 }
 part='南园/教学楼入园小径';
 link(83.61,southTrail(79.66)-1.016,gardenEntry,.969);
 link(83.61,southTrail(125)-1.071,()=>125,.978);
 link(78.47,81.81,()=>144,1.15);
 link(86.19,southTrail(144)-1.006,()=>144,1.15);
 part='南园/景观石';
 const x=82.47,z=88.94;
 spot(x,z,2.08,'#827762',1.55);
 unit('round',x,.019,z,2.11,.038,1.58,0x786449);
 weatheredStone(x,z,1.358,2.35,.743,.193,0xa59781);
 weatheredStone(x+.83,z-.62,.79,1.11,.594,.29,0x8b8975);
 weatheredStone(x-1.14,z+.39,.538,.87,.407,-.145,0x716b5e);
 for(let j=0;j<45;j++){
  const a=j*2.4,r=rand(.76,.977),w=rand(.071,.236);
  unit('rock',x+2.09*r*cos(a),.046,z+1.57*r*sin(a),w,w*rand(.458,.87),w*.81,pick([0x887a6b,0x958f81,0x786b5b]),a);
 }
 for(const [u,v,n] of [[82.19,87.77,23],[83.87,89.19,31],[81.79,89.92,17],[142.13,86.86,8],[145.73,81.45,12]]){
  undergrowth(u,v,.501,.39,n);
 }
 for(const [u,v,w,d] of [[80.53,86.92,1.19,.39],[83.15,90.62,1.32,.34],
      [140.41,82.01,.64,1.43],[147.69,84.15,.49,1.47],[137.19,88.02,1.59,.39]]){
  undergrowth(u,v,w,d,31);
  part='南园/低矮常绿花灌木';
  for(const k of [-1,0,1]){
   const xx=u+k*w*.6,zz=v+k*d*.35;
   bush(xx,zz,rand(.271,.482),pick([0x4b662f,0x5c7839,0x577130,0x4f342b]),rand(.318,.554),landRise(xx,zz));
  }
 }
 // A low light behind the stone; the northern approach remains open.
 for(const [u,v] of [[83.9,87.97],[87.1,94.9],[113,90.69],[121.4,94.94],[140.47,86.1]]){
  part='南园/草坪灯';
  const h=landRise(u,v);
  box(u,h+.29,v,.166,.58,.166,0x454746);
  unit('led',u,h+.637,v,.15,.112,.15,0xffe2ae);
  box(u,h+.711,v,.196,.04,.196,0x43433f);
  lightAt(u,h+.741,v,54,0xffda91,4.6,'园路灯');
 }
 fourCornerPavilion(144,84);
 vineWalk();
 seed=saved;
}

function avenue(){
 for(const [i,z] of [-30,10,50].entries())courtyardGround(z,i);
 avenuePavement();
 for(let j=0;j<21;j++){
  const x=8+j*6;
  for(let s of [-1,1]){
   const d=s<0?-4.72:4.82;
   const [left,right]=streetPlan.parking.zhixing.apron;
   // Keep the downstream planting seed stable after removing both trunks.
   if(s<0&&x>left&&x<right){for(let n=0;n<114;n++)rnd()}
   else ginkgo(x,avenueEdge(x,d),s);
   if(j%3===0){
    part='林荫道/灯杆';
    const u=s<0&&(x===26||x===44)?x-3:x+3;
    avenueLamp(u,avenueEdge(u,d),s);
   }
  }
 }
 teachingGardens();
 // Keep off-campus placements stable after replacing the two old grids.
 for(let n=0;n<20*55+76;n++)rnd();
 courtyardTrees();
 standDrive();
 // Preserve the planting pattern downstream of the two replaced rows.
 for(let n=0;n<20*54;n++)rnd();
 // Dormitory landscaping is generated with the buildings in residential.js.
 for(let n=0;n<42*54;n++)rnd();
 for(let j=0;j<26;j++){
  const a=j*TAU/26;
  if(cos(a)<.72&&cos(a)>-.71)tree(-78+27*cos(a),-10+27*sin(a),rand(2.28,3.3));
 }
 for(let x=23;x<211;x+=7){
  plantSouthWalk(x);
 }
 fillSouthBelt();
 southGarden();
}
geo.pavilion=new T.CylinderGeometry(.88,1,1,6);
geo.rock=new T.DodecahedronGeometry(1,0);
geo.pad=new T.CylinderGeometry(1,.94,1,18,1,false,0,TAU-.18);
function pondGarden(){
 // Provisional footprint. Entire garden can be moved using the Blender parent.
 const x=-119.8,z=-26;
 part='池园（估）/驳岸';
 path([[-145.6,-30.1],[-142,-33.26],[-139,-33.45],[-119.8,-33.45],[-112,-33.4],[-108,-31]],2.36,'#c1b7a2');
 path([[x,-19.85],[x,-18.78],[x+3.02,-17.05],[-116.13,-13.56]],2.2,'#c1b7a2');
 pondSurface(x,z);
 part='池园（估）/青石池沿';
 const curb=sculpt();
 for(let k=0;k<84;k++){
  const a=k*TAU/84,b=a+TAU/84-.0013;
  const c=[0x888881,0x96948c,0x837f74,0x95948a][k%4];
  const rim=(t,h,d)=>[x+(8.12+d)*cos(t),h,z+(5.76+d)*sin(t)];
  const rings=[[-.165,.015],[-.165,.24],[-.196,.257],[-.196,.316],[-.181,.333],[.191,.333],[.21,.311],[.21,.26],[.165,.238],[.165,.009]];
  for(let i=1;i<rings.length;i++){
   const [d,h]=rings[i-1],[D,H]=rings[i];
   curb.grid(2,1,(u,v)=>rim(mix(a,b,u),mix(h,H,v),mix(d,D,v)),i===4?0xbfb9a9:i<3?0x525748:c);
  }
 }
 curb.show();
 for(let j=0;j<52;j++){
  const a=j*TAU/52,b=(j+1)*TAU/52;
  if(abs(cos(a))<.184||abs(cos(b))<.184)continue;
  const px=x+8.12*cos(a),pz=z+5.76*sin(a),qx=x+8.12*cos(b),qz=z+5.76*sin(b);
  box(px,.761,pz,.162,.86,.162,0xbfbdb1);
  box(px,.404,pz,.228,.151,.228,stone);
  box(px,1.172,pz,.207,.067,.207,stone);
  box(px,1.219,pz,.168,.033,.168,0xe0dac9);
  for(let y of [.523,1.058])beam([px,y,pz],[qx,y,qz],.079,stone,'box');
  for(let k=1;k<4;k++)box(mix(px,qx,k/4),.793,mix(pz,qz,k/4),.042,.514,.042,0xb5b3a9);
 }
 part='池园（估）/木拱桥';
 for(let j=0;j<24;j++){
  const a=-6+j*.5,y=t=>.16+1.02*(1-t*t/36);
  box(x,y(a+.25),z+a+.25,3,.19,.51,0x906548,0,.0567*(a+.25));
  for(let s of [-1,1]){
   const X=x+s*1.42;
   if(j%3===0){
    box(X,y(a)+.58,z+a,.14,1.17,.14,0x674333);
    for(let h of [.27,1.04])beam([X,y(a)+h,z+a],[X,y(a+1.5)+1.31-h,z+a+1.5],.09,0x75513a,'box');
   }
   beam([X,y(a)+1.13,z+a],[X,y(a+.5)+1.13,z+a+.5],.089,0x694534);
  }
 }
 for(let s of [-1,1])box(x+s*1.42,.74,z+6,.14,1.17,.14,0x674333);
 part='池园（估）/凉亭';
 const tx=-145.6,tz=-29.6;
 path([[tx,-33.94],[tx,tz],[tx+2,-25.86]],2.4,'#c1b7a2');
 cyl(tx,.1,tz,3.34,.22,stone);
 for(let i=0;i<6;i++){
  const a=i*PI/3,X=tx+2.71*cos(a),Z=tz+2.71*sin(a);
  cyl(X,1.69,Z,.146,3.38,0x68412b);
  for(let y of [2.99,3.24])beam([X,y,Z],[tx+2.71*cos(a+PI/3),y,tz+2.71*sin(a+PI/3)],.16,0x60331f,'box');
  beam([tx,4.92,tz],[tx+3.86*cos(a),3.18,tz+3.86*sin(a)],.09,0x492c20);
 }
 for(let i=0;i<11;i++){
  const r=3.9-.348*i;
  unit('pavilion',tx,3.24+.15*i,tz,r,.24,r,i%2?0x764931:0x68412f,PI/6);
 }
 cyl(tx,4.97,tz,.18,.44,0x513326);
 part='池园（估）/假山';
 const state=seed;
 for(let j=0;j<5;j++){
  const bx=-129.82+rand(-.68,.68),bz=z-2.79+rand(-1.07,1.07);
  for(let i=0;i<5-j;i++){
   unit('rock',bx+rand(-.5,.5),.35+i*.83,bz+rand(-.4,.4),rand(.8,1.27),rand(.9,1.42),rand(.7,1.1),pick([0xb1aca2,0x887e77,0x929092]),j+i,.4*i);
  }
 }
 seed=state;
 pondPlants(x,z);
 // Preserve the downstream V15 planting stream. The old 134 pads used
 // six draws each for side, two coordinates, radius, height and tint.
 for(let i=0;i<134*6;i++)rnd();
 for(let [dx,dz] of [[-6.85,4.2],[8.49,-4.2],[5.27,5.13],[-9.33,-5.07]])tree(x+dx,z+dz,2.64,0x639343,false,'垂柳');
}


// Include glazing, downpipes, balconies and all leaf cards in the clearance check.
// Individual trees keep their branching pattern, including the fine-leaf layer.
function fitTrees(mesh,cards){
 const wings=[...[-30,10,50].flatMap(z=>[
  [60.1,74.1,z+9.12,z+21.57],[59.4,134.6,z-7.7,z+13.68],[45.1,60.4,z-6.4,z+6.4]
 ]),...dormBounds,
  [52.4,60.6,-56.5,59.13],[4,47.48,37.6,60],
  [-143.54,-87.45,-123.25,-91.6],[-78.5,-22.46,-123.25,-91.6],
  [-55.4,71.3,-76.3,-54.6],[-8,24,-55,-41], [79.4,128.5,-76,-52]];
 const trees=new Map();
 const tmp=new T.Box3(),mat=new T.Matrix4();
 for(const [key,rows] of Object.entries(groups)){
  const geometry=geo[key];geometry.computeBoundingBox();
  rows.forEach(([m,c,name],i)=>{
   if(!name.startsWith('植物 · ')||name.includes('绿篱'))return;
   if(!trees.has(name))trees.set(name,{bounds:new T.Box3(),mats:[],ids:[]});
   const t=trees.get(name);
   t.mats.push(m);
   if(key==='twig'&&!t.root)t.root=[m.elements[12],m.elements[14]];
   t.bounds.union(tmp.copy(geometry.boundingBox).applyMatrix4(m));
   if(key==='spray')for(let j=i*cards;j<(i+1)*cards;j++){
    mesh.getMatrixAt(j,mat);t.ids.push(j);
    tmp.min.set(-.5,-.5,-.078);tmp.max.set(.5,.5,0);
    t.bounds.union(tmp.applyMatrix4(mat));
   }
  });
 }
 for(const [name,t] of trees){
  const [x,z]=t.root,b=t.bounds;
  const hit=(u,v,sx,sz)=>wings.find(([l,r,n,s])=>u+(b.max.x-x)*sx>l-.28&&u+(b.min.x-x)*sx<r+.28&&v+(b.max.z-z)*sz>n-.28&&v+(b.min.z-z)*sz<s+.28);
  // Trees in masonry planters must not move away from their wells. Clip their
  // crown spread (all twig and fine-leaf batches together) about the fixed trunk.
  const inBed=name.startsWith('植物 · 广场花坛乔木'),onDrive=name.startsWith('植物 · 看台路乔木');
  const ginkgo=name.startsWith('植物 · 银杏'),school=name.includes('教学庭院')||name.includes('连廊大松')||name.includes('北庭');
  const dorm=name.startsWith('植物 · 宿舍');
  if(inBed||onDrive||ginkgo||school||dorm){
   const west=x-b.min.x,east=b.max.x-x,south=b.max.z-z,north=z-b.min.z;
   let sx=1,sz=1;
   if(inBed||onDrive){
    sx=min(1,(inBed?1.89:2.68)/east,(inBed?1.87:3.8)/west);
    sz=min(1,(inBed?2.62:3.21)/max(north,south));
   }
   if(ginkgo){
    // Lamp posts stand midway between successive pairs, three metres away.
    const lamps=z<80?[11,23,41,65,83,101,119]:[11,29,47,65,83,101,119];
    if(lamps.some(u=>abs(x+3-u)<.1))sx=min(sx,2.59/east);
    if(lamps.some(u=>abs(x-3-u)<.1))sx=min(sx,2.59/west);
   }
   if(school){
    if(x<75)sz=min(sz,3.92/max(north,south));
    else if(z> -25)sz=min(sz,4.08/max(north,south));
    if(x<100&&z> -25)sx=min(sx,(97.96-x)/east);
    if(x>100&&z> -25)sx=min(sx,(x-106.04)/west);
   }
   // A fixed tree well may not migrate. Shorten only the axis that meets
   // the nearest wall, keeping the longer, unobstructed branch direction.
   for(let i=0;i<wings.length;i++){
    const conflict=hit(x,z,sx,sz);
    if(!conflict)break;
    const [l,r,n,s]=conflict;
    const X=x<l?(l-x-.32)/east:(x-r-.32)/west;
    const Z=z<n?(n-z-.32)/south:(z-s-.32)/north;
    if(max(X,Z)<.09)throw Error('No planter space '+name+' at '+x+','+z);
    if(X/sx>Z/sz)sx=min(sx,X);else sz=min(sz,Z);
   }
   if(hit(x,z,sx,sz))throw Error('Planter clearance '+name);
   const mtx=new T.Matrix4().makeScale(sx,1,sz).setPosition(x*(1-sx),0,z*(1-sz));
   for(const m of t.mats)m.premultiply(mtx);
   for(const i of t.ids){mesh.getMatrixAt(i,mat);mesh.setMatrixAt(i,mat.premultiply(mtx))}
   continue;
  }
  if(!hit(x,z,1,1))continue;
  let best=Infinity,transform;
  for(const sx of [1,.9,.8,.7,.6,.5,.4,.32])for(const sz of [1,.9,.8,.7,.6,.5,.4,.32]){
   const cost=(2-sx-sz)*4;
   if(cost>=best)continue;
   for(let k=0;k<=22;k++)for(let j=0;j<(k?12:1);j++){
    const dx=k*.25*sin(j*PI/6),dz=k*.25*cos(j*PI/6);
    if(k*.25+cost>=best||hit(x+dx,z+dz,sx,sz))continue;
    if(name.includes('银杏')&&k>1)continue;
    best=k*.25+cost;
    transform=new T.Matrix4().makeScale(sx,1,sz).setPosition(x*(1-sx)+dx,0,z*(1-sz)+dz);
   }
  }
  if(!transform)throw Error('Tree clearance '+name);
  for(const m of t.mats)m.premultiply(transform);
  for(const i of t.ids){mesh.getMatrixAt(i,mat);mesh.setMatrixAt(i,mat.premultiply(transform))}
 }
}
// Four sectors of a local, generated leaf texture. UV order is shared with
// the Blender exporter. No site photos or downloaded plant assets are used.
function sprayKind(name){
 return name.includes('银杏')?1:name.includes('松')?2:
  name.includes('绿篱')||name.includes('绿地')||name.includes('垂柳')||name.includes('校门')||name.includes('藤蔓')?3:0;
}
function twigAtlas(){
 const c=canvas(1024);
 const stroke=(x,y,u,v,w,color)=>{
  c.lineWidth=w;c.strokeStyle=color;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();
 };
 const fan=(x,y,angle,r)=>{
  c.save();c.translate(x,y);c.rotate(angle);
  const k=rand(.46,.91)*r;
  stroke(0,0,k,0,1.67,'#d3d485');c.translate(k,0);
  c.beginPath();c.moveTo(0,0);
  const notch=rand(.49,.86),span=rand(.76,1.07);
  for(let j=-10;j<=10;j++){
   const a=span*j/10,len=r*(j===0?notch:rand(.92,1.06))*(1-.0013*j*j);
   c.lineTo(len*cos(a),len*sin(a));
  }
  c.closePath();
  const grad=c.createLinearGradient(0,0,r,.16*r);
  grad.addColorStop(0,'#a3bc81');grad.addColorStop(.61,pick(['#e7f6c8','#f4ffd6','#f9ffcb','#d6e7bc']));
  grad.addColorStop(1,'#ffffdb');c.fillStyle=grad;c.fill();
  c.clip();
  for(let i=-9;i<=9;i++){
   const a=span*i/10;
   stroke(0,0,r*cos(a),r*sin(a),.84,i%2?'rgba(91,121,54,.29)':'rgba(255,255,218,.64)');
  }
  c.restore();
 };
 for(let id=0;id<4;id++){
  c.save();c.translate((id%2)*512,floor(id/2)*512);
  c.beginPath();c.rect(4,4,504,504);c.clip();c.translate(256,256);
  c.lineCap='round';
  const n=id===1?7:id===2?9:10;
  for(let i=0;i<n;i++){
   c.save();c.rotate(2.39996*i+rand(-.21,.21));
   const length=rand(142,203),bend=rand(-41,41);
   c.lineWidth=2.61;c.strokeStyle='#9a7852';c.beginPath();c.moveTo(0,0);
   c.quadraticCurveTo(length*.45,bend*.11,length,bend);c.stroke();
   if(id===2){
    for(let j=0;j<13;j++){
     const t=(j+.45)/13,b=(j%2?-1:1)*rand(.58,1.24);
     const dx=length*t,dy=bend*t*t,L=rand(43,86)*(1.27-.6*t);
     stroke(dx,dy,dx+L*cos(b),dy+L*sin(b),2.12,'#c8b794');
     for(let m=0;m<32;m++){
      const q=m/32,a=b+(m%2?1:-1)*rand(.45,1.26),d=rand(15,33)*(1.23-.51*q);
      const x=dx+L*q*cos(b),y=dy+L*q*sin(b);
      stroke(x,y,x+d*cos(a),y+d*sin(a),rand(1.31,3.62),pick(['#e0f5d5','#def4da','#b2c9b7','#fafcef']));
     }
    }
   }else for(let j=1;j<=8;j++){
    const q=(j+rand(-.21,.19))*.119;
    const xx=length*q,yy=bend*q*q;
    if(id===1){
     const num=j<6?3+j%3:1;
     for(let l=0;l<num;l++)fan(xx,yy,(j%2?1:-1)*(.31+.55*l)+rand(-.38,.38),rand(17,27));
     continue;
    }
    for(const side of [-1,1]){
     c.save();c.translate(xx,yy);c.rotate(side*rand(.48,1.29));
     const l=rand(34,62)*(1.19-.33*q),w=l*(id===3?rand(.165,.277):rand(.33,.49));
     const g=c.createLinearGradient(0,-w,1,w);
     g.addColorStop(0,'#bfd99b');g.addColorStop(.47,pick(['#e7ffe1','#f6ffef','#fffecb']));
     g.addColorStop(.54,'#acc8a6');g.addColorStop(1,'#e5f9bb');
     c.fillStyle=g;c.beginPath();c.moveTo(0,0);
     c.bezierCurveTo(l*.25,-w,l*.74,-w*.74,l,w*.05);
     c.bezierCurveTo(l*.78,w*.51,l*.48,w*1.16,0,0);c.fill();
     stroke(0,0,l,.05*w,1.45,'#e5eac2');
     for(let s of [-1,1])for(let k=2;k<=5;k++)stroke(l*k/8,.01*w,l*(k+.9)/8,w*.43*s,.78,'#cfe4ae');
     c.restore();
    }
   }
   c.restore();
  }
  c.restore();
 }
 return c;
}
function fineLeaves(){
 const saved=seed;seed=1702;
 const atlas=twigAtlas(),cards=spurTips.length;
 const src=groups.spray,kinds=new Uint8Array(src.length);
 const mat=new T.MeshLambertMaterial({map:texture(atlas),side:T.DoubleSide,alphaTest:.37});
 const blade=new T.PlaneGeometry(1,1,2,1),pos=blade.attributes.position;
 for(let i=0;i<pos.count;i++)pos.setZ(i,-.156*abs(pos.getX(i)));
 blade.computeVertexNormals();
 const mesh=new T.InstancedMesh(blade,mat,cards*src.length);
 mesh.userData.sprayKinds=kinds;
 let n=0;
 for(let j=0;j<src.length;j++){
  const [m,color,name]=src[j],e=m.elements;
  const kind=kinds[j]=sprayKind(name);
  const width=Math.hypot(e[0],e[1],e[2]);
  const depth=Math.hypot(e[8],e[9],e[10]);
  const radius=.57*width+.43*depth;
  for(let i=0;i<cards;i++){
   const tip=spurTips[i],p=tip.clone().applyMatrix4(m);
   const size=radius*rand(.713,1.11)*(kind===2?.865:1);
   dummy.position.copy(p);
   dummy.rotation.set(rand(-1.36,1.36),i*2.39996+rand(-.44,.44),rand(-1.19,1.19),'YXZ');
   dummy.scale.set(size,size*rand(.82,1.16),size);dummy.updateMatrix();
   mesh.setMatrixAt(n,dummy.matrix);
   mesh.setColorAt(n++,color.clone().multiplyScalar(rand(.91,1.37)*(.985+.33*tip.y)));
  }
 }
 mesh.receiveShadow=mesh.castShadow=true;
 fitTrees(mesh,cards);
 mesh.userData.cardCount=cards;
 scene.add(mesh);
 seed=saved;
}

// Shared indexed surfaces for botanical folds, ceramic profiles and the observatory.
function sculpt(){
 const p=[],c=[],f=[];
 function grid(n,m,fn,tint){
  for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
   const a=i/n,b=j/m,k=p.length/3;
   p.push(...fn(a,b));
   const col=typeof tint==='function'?tint(a,b):tint;
   c.push(...(col.isColor?col:new T.Color(col)).toArray());
   if(i&&j)f.push(k-m-2,k-1,k,k-m-2,k,k-m-1);
  }
 }
 function show(roughness=.62,metalness=0){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('color',new T.Float32BufferAttribute(c,3));
  g.setIndex(f);g.computeVertexNormals();g.computeBoundingSphere();
  const o=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness,metalness}));
  o.castShadow=o.receiveShadow=true;place(o);return o;
 }
 return {grid,show};
}
function islandGarden(){
 const old=part,state=seed;seed=43151;
 const x=-77,z=-65;
 part='校园道路/苏铁花坛';
 geo.bedRound=new T.CylinderGeometry(1,1,1,128);
 unit('bedRound',x,.18,z,9.02,.36,9.02,0x5b4532);
 for(let i=0;i<88;i++){
  const a=i*TAU/88,b=a+TAU/88-.00065;
  arc(x,.173,z,9.1,.346,.214,i%3?0xa59c8d:0xafa291,a,b,1);
  arc(x,.373,z,9.1,.054,.263,i%2?0xd2c4ad:0xc9bda8,a,b,1);
 }
 part='植物 · 绿篱/环岛色带';
 for(let i=1;i<=12;i++){
  const r=1.1+i*.613,N=Math.ceil(TAU*r/.596);
  for(let j=0;j<N;j++){
   const a=(j+.48*(i%2))*TAU/N,t=r+.57*sin(3*a+.59*r);
   const tint=i===12||t<2.86?0x94a73c:t>5.38&&t<6.98?0x862e3e:i<7?0x557932:0x365e31;
   const C=new T.Color(tint).multiplyScalar(rand(.78,1.17)),X=x+r*sin(a),Z=z+r*cos(a),h=rand(.244,.281);
   unit('clipped',X,.605,Z,.446,h,.445,C,a);
   unit('spray',X,.663,Z,.438,h*.94,.442,C,a);
  }
 }
 part='校园道路/环岛苏铁';
 const plant=sculpt();
 cyl(x,1.094,z,.387,1.468,0x513826);
 for(let i=0;i<12;i++)for(let j=0;j<13;j++){
  const a=(j+.5*(i%2))*TAU/13;
  unit('rock',x+.375*sin(a),.43+i*.103,z+.375*cos(a),.112,.144,.103,pick([0x674932,0x795739,0x533d29]),a,.46);
 }
 // Separate pinnae form a shallow V on either side of each arched rachis.
 for(let i=0;i<48;i++){
  const a=i*2.39996,t=i/47,L=2.37-1.61*t*t,H=.88+1.05*t,D=1.48*(1-t),s=sin(a),q=cos(a);
  const stem=u=>[x+s*(.191+L*u),1.46+.32*t+H*(2*u-u*u)-D*u*u,z+q*(.191+L*u)];
  for(let j=0;j<12;j++)beam(stem(j/12),stem((j+1)/12),.024-.016*j/12,0x657325);
  for(let j=0;j<37;j++)for(const side of [-1,1]){
   const u=.109+.0239*j,[X,Y,Z]=stem(u),l=(.082+.271*sin(PI*u)**.65)*(1-.29*t);
   const col=new T.Color(i>39?0x809f36:pick([0x275528,0x356d37,0x396c2b,0x225638]));
   plant.grid(3,2,(v,w)=>{
    const b=side*l*v,g=.45*l*v+(w-.5)*.039*(1-v**3);
    return [X+q*b+s*g,Y+l*v*(.65+t*.57-.48*v)+.012*(1-abs(2*w-1)),Z-s*b+q*g];
   },(v,w)=>col.clone().multiplyScalar(.62+.63*v+.18*w));
  }
 }
 plant.show(.44);part=old;seed=state;
}

let poolMesh;
const pondHeight=.16,pondClock={value:0},pondView={value:new T.Matrix4()},pondImage={value:null},pondWeight={value:0};
function pondSurface(x,z){
 part='池园（估）/涟漪水面';
 const sheet=sculpt();
 sheet.grid(224,96,(a,b)=>{
  const u=8.1*b*cos(TAU*a),v=5.75*b*sin(TAU*a);
  const h=.0026*sin(u*8.7+v*11.1+.6*sin(u*4))+.00161*cos(v*17.9-u*5.3)+.0019*sin(14*Math.hypot(u-3.5,v+2.4));
  return [x+u,pondHeight+h,z+v];
 },(a,b)=>new T.Color(0x1c5354).lerp(new T.Color(0x77947a),b**3).multiplyScalar((.94+.09*sin(19*a+7*b))*(1-.45*b**21)));
 poolMesh=sheet.show(.164,.09);
 poolMesh.castShadow=false;
 const m=poolMesh.material;
 m.name='pool';
 m.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{pondClock,pondView,pondImage,pondWeight});
  shader.vertexShader='varying vec3 poolP;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npoolP=position;');
  shader.fragmentShader='varying vec3 poolP;uniform sampler2D pondImage;uniform mat4 pondView;uniform float pondClock,pondWeight;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec2 qP=poolP.xz+vec2(119.8,26.);
   float timeP=pondClock;
   vec2 ripple=vec2(sin(16.*qP.x+23.*qP.y+timeP),cos(22.*qP.y-8.*qP.x-timeP));
   ripple+=.49*vec2(cos(37.*qP.x-43.*qP.y+timeP),sin(56.*qP.y+22.*qP.x-timeP));
   vec4 uvP=pondView*vec4(poolP,1.);
   vec3 dirP=normalize(cameraPosition-poolP);
   float facing=clamp(abs(dirP.y+dot(dirP.xz,ripple)*.033),0.,1.);
   vec2 refUV=uvP.xy/max(.001,uvP.w)*.5+.5+ripple*vec2(.0024,.0056);
   vec3 reflectedP=texture2D(pondImage,clamp(refUV,.003,.997)).rgb;
   float fresnelP=.19+.71*pow(1.-facing,3.);
   outgoingLight=mix(outgoingLight,reflectedP*vec3(.84,.965,.98),pondWeight*fresnelP);
   #include <opaque_fragment>
  `);
 };
}
function pondPlants(x,z){
 const prev=seed;seed=15921;
 part='池园（估）/睡莲与花苞';
 const buds=sculpt(),occupied=[];
 for(const [cx,cz,count] of [[-4.22,-1.47,21],[-3.86,2.35,14],[4.61,.29,25],[2.91,-3.59,10]]){
  for(let j=0;j<count;j++){
   const r=j===0?.283:rand(.124,.295);
   let X,Z,ok=false;
   for(let k=0;k<42;k++){
    const a=rand(0,TAU),d=j?rand(.22,1.94):0;
    X=cx+d*cos(a);Z=cz+.806*d*sin(a);
    if(abs(X)<1.84||(X/7.04)**2+(Z/4.89)**2>1||occupied.some(([u,v,l])=>Math.hypot(u-X,v-Z)<(r+l)*1.013))continue;
    ok=true;break;
   }
   if(!ok)continue;
   occupied.push([X,Z,r]);X+=x;Z+=z;
   const yaw=rand(0,TAU),H=.164+rand(0,.003),col=new T.Color(pick([0x437736,0x598a44,0x769637,0x336b47,0x609447]));
   const disk=(u,v)=>{
    const a=yaw+.036+u*(TAU-.072),l=r*v*(1+.036*sin(a*6)+.021*cos(a*13));
    return [X+l*sin(a),H+.018*v**4+.006*v*sin(6*a)+.005*v*cos(a*3),Z+l*cos(a)*.926];
   };
   buds.grid(36,6,disk,(u,v)=>col.clone().multiplyScalar((1+.13*cos(u*TAU*12))*(1-.21*v+.39*v**6)));
   for(let k=1;k<=11;k++){
    const t=k/12;
    buds.grid(1,5,(u,v)=>{
     const p=disk(t+(u-.5)*.011*(1-.93*v),v*.935);p[1]+=.0017;return p;
    },0x8da553);
   }
   if(j%9)continue;
   const Y=H+.085;
   cyl(X,(Y+.01)/2,Z,.008,Y-.01,0x678b38);
   const pink=sin(X*17)>.03;
   for(let k=0;k<28;k++){
    const a=k*2.39996,g=k/28,s=sin(a),c=cos(a);
    buds.grid(6,4,(u,v)=>{
     const w=(v-.5)*.071*sin(u*PI)**.65*(1-.42*g),l=.124*(1-.73*g)*u;
     return [X+l*s+w*c,Y+u*(.041+g*.064)+.016*u*u+.012*abs(v-.5),Z+l*c-w*s];
    },(u,v)=>new T.Color(0xffedcd).lerp(new T.Color(pink?0xe65c94:0xfffdf7),u*u+.14*abs(v-.5)));
   }
   orb(X,Y+.061,Z,.033,.029,0xfcc44b);
  }
 }
 buds.show(.41);
 part='池园（估）/水生鸢尾';
 const iris=sculpt();
 for(const a of [.41,1.02,2.62,3.64,4.12,5.47,5.94]){
  for(let k=0;k<14;k++){
   const t=a+rand(-.136,.136),l=rand(.892,.953),X=x+8.12*l*cos(t),Z=z+5.76*l*sin(t);
   unit('rock',X,rand(.083,.157),Z,rand(.112,.32),rand(.094,.244),rand(.133,.29),pick([0x616660,0x717267,0x454e49]),t,k*.56);
   for(let j=0;j<9;j++){
    const b=j*2.4,H=rand(.38,1.07),L=rand(.14,.36),c=new T.Color(pick([0x588341,0x759345,0x456e3a]));
    iris.grid(6,2,(u,v)=>{
     const w=(v-.5)*.047*(1-u**3),d=L*u*u+.013*(1-abs(v*2-1));
     return [X+d*sin(b)+w*cos(b),.117+H*u-.58*L*u**3,Z+d*cos(b)-w*sin(b)];
    },(u,v)=>c.clone().multiplyScalar(.48+.51*u+.21*v));
   }
  }
 }
 iris.show();seed=prev;
}
