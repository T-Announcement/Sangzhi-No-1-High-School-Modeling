'use strict';
// Visible forms are based on 01-13/28, 03-07, 06-02, 09-02, 16-01 and the
// avenue sequence. Botanical profiles are modelling references, not a census.
// Isolate each plant's seed. Changing its branching cannot move its neighbours.
function plantStream(x,z,advance,fn){
 const state=seed;
 seed=(Math.imul(Math.round(x*137),73856093)^Math.imul(Math.round(z*137),19349663)^0x12db67)>>>0;
 fn();
 seed=state;
 for(let i=0;i<advance;i++)rnd();
}
function leafForm(kind){
 const pos=[],col=[],idx=[];
 function add(p,f){pos.push(...p.toArray());col.push(f*.984,f,f*.947)}
 const n=kind==='needle'?12:kind==='sedge'?16:kind==='lance'?39:19;
 for(let j=0;j<n;j++){
  const a=j*2.39996+rand(-.21,.21),v=V(-sin(a),0,cos(a)),u=V(cos(a),0,sin(a));
  const h=rand(-.94,.94),root=u.clone().multiplyScalar(sqrt(1-h*h)*rand(.77,1.04));root.y=h;
  if(kind==='needle'){
   // Combs of short needles point outward along the secondary sprays.
   for(let t=0;t<9;t++){
    const p=root.clone().multiplyScalar(.28+t*.083);
    const side=t%2?1:-1,k=pos.length/3;
    p.y+=.23*sin(t*.39);
    add(p,.46);add(p.clone().addScaledVector(u,.084),.79);
    const tip=p.clone().addScaledVector(v,side*rand(.119,.26)).addScaledVector(u,.132);
    tip.y+=rand(-.12,.18);add(tip,rand(.92,1.48));idx.push(k,k+1,k+2);
   }
  }else if(kind==='sedge'){
   // Arching strap leaves around individual tufts of ground cover.
   const reach=rand(.376,1),height=rand(.45,.982);
   for(let t=0;t<4;t++){
    const q=t/3,k=pos.length/3,p=u.clone().multiplyScalar(.198+reach*q*q);
    p.y=height*sin((1.74+.61*reach)*q);
    p.z+=.109*q;
    if(t===3){
     add(p,1.34);idx.push(k-2,k-1,k);
    }else{
     for(const s of [-1,1])add(p.clone().addScaledVector(v,s*(.051-.046*q)),.43+1.24*q+.093*s);
     if(t)idx.push(k-2,k-1,k,k-1,k+1,k);
    }
   }
  }else if(kind==='lance'){
   const k=pos.length/3,len=rand(.148,.269),w=rand(.037,.074);
   u.y=rand(-.78,1.12);u.normalize();
   const start=root.clone().multiplyScalar(.849);
   for(const [q,s,b] of [[0,0,.53],[.38,-1,.96],[.54,1,1.24],[.863,-.46,1.22],[1,0,1.47]]){
    const p=start.clone().addScaledVector(u,q*len).addScaledVector(v,s*w);
    p.y+=len*(.19*q-.41*q*q-.121*s*s);
    add(p,b*(.91+.23*h));
   }
   idx.push(k,k+1,k+2,k+1,k+3,k+2,k+2,k+3,k+4);
  }else{
   // Five unequal lobes meet at a narrow petiole.
   const k=pos.length/3;
   add(root,.54);
   for(let i=0;i<11;i++){
    const angle=(i-5)*.306,d=i%2?.21-.016*abs(i-5):.077;
    const p=root.clone().addScaledVector(u,d*cos(angle)).addScaledVector(v,d*sin(angle));
    p.y+=.31*d*cos(angle)-.044*abs(sin(angle));add(p,i%2?1.28:.92);
    if(i)idx.push(k,k+i,k+i+1);
   }
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();
 return g;
}
plantStream(-1,-1,0,()=>{
 for(const k of ['needle','sedge','lance','palmatum'])geo[k]=leafForm(k);
});
// Low wildflowers have a branching stem, curved petals
// and a raised disc. The entire inflorescence shares a single draw template.
function blossomSpray(){
 const pts=[],idx=[],rgb=[];
 const add=(p,r,g,b)=>{pts.push(...p.toArray());rgb.push(r,g,b)};
 const stem=(p,q,d)=>{
  const k=pts.length/3;
  for(const tip of [p,q])for(let j=0;j<3;j++){
   const t=j*TAU/3;
   add(tip.clone().add(V(cos(t)*d,0,sin(t)*d)),.18,.45,.09);
   if(tip===q){const a=k+j,b=k+(j+1)%3;idx.push(a,b,a+3,b,b+3,a+3)}
  }
 };
 const branch=V(0,.51,0);
 stem(V(),branch,.026);
 for(let i=0;i<5;i++){
  const a=i*2.39996,d=i===0?.02:rand(.33,.706);
  const p=V(d*cos(a),1-.31*d+.055*sin(5*i),d*sin(a)),radius=rand(.158,.241);
  stem(branch,p,.018);
  const petals=i%2?5:6;
  const edge=[];
  for(let j=0;j<petals;j++){
   const b=a+j*TAU/petals,dir=V(cos(b),.36+.29*cos(a-b),sin(b)).multiplyScalar(radius);
   const width=V(-sin(b),.08,cos(b)).multiplyScalar(radius*.39);
   const k=pts.length/3,tip=p.clone().add(dir);
   add(p,.97,.56,.18);
   for(const side of [-1,1]){
    const mid=p.clone().addScaledVector(dir,.61).addScaledVector(width,side);
    mid.y-=.11*radius;
    add(mid,1.08,.91,.72);
   }
   add(tip.clone().addScaledVector(width,-.53),1.17,1.16,1.19);
   add(tip.clone().addScaledVector(width,.53),1.14,1.16,1.18);
   idx.push(k,k+1,k+2,k+2,k+1,k+3,k+3,k+4,k+2);
   edge.push(k+5);add(p.clone().addScaledVector(dir,.29),1.17,.72,.15);
  }
  const middle=pts.length/3;add(p.clone().add(V(0,radius*.29,0)),1.37,.98,.31);
  for(let j=0;j<petals;j++)idx.push(middle,edge[j],edge[(j+1)%petals]);
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pts,3));
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
 g.setIndex(idx);g.computeVertexNormals();return g;
}
plantStream(-2,-7,0,()=>geo.bloom=blossomSpray());

const plantForms={
 camphor:[2.72,.83,.66,.61,[0x3a633b,0x416938,0x436833,0x517136]],
 magnolia:[2.96,.64,.71,.88,[0x37593f,0x32573c,0x425f35,0x32583a]],
 sweetgum:[2.8,.74,.61,.79,[0x557a34,0x61813b,0x54713a,0x618340]],
 osmanthus:[2.43,.76,.68,.7,[0x47682d,0x405f32,0x4a6a37,0x657c39]],
 willow:[2.61,.91,.53,.53,[0x597735,0x638038,0x6b8842]]
};
function regionalTree(x,z,r,c,type,lift){
 const willow=type==='垂柳',garden=type==='教学庭院乔木',stand=type==='看台路乔木';
 const profile=willow?'willow':type.includes('枫')?'sweetgum':type.includes('桂花')?'osmanthus':
  type.includes('广玉兰')?'magnolia':type.includes('香樟')?'camphor':stand||type==='广场花坛乔木'?'camphor':
  pick(garden?['osmanthus','sweetgum','magnolia','camphor']:['camphor','camphor','magnolia','sweetgum','osmanthus']);
 const [ratio,span,depth,full,colours]=plantForms[profile];
 if(type==='常绿阔叶')type=({camphor:'香樟型',magnolia:'广玉兰型',sweetgum:'枫香型',osmanthus:'桂花型'})[profile];
 plant(type);
 const h=r*ratio*rand(.91,1.09),radius=r*rand(.057,.083);
 const bark=pick([0x635142,0x605149,0x6b5949,0x6c6352,0x6f6958]);
 const tone=new T.Color(pick(colours)).lerp(new T.Color(c),.2);
 const skew=rand(0,TAU),aspect=rand(.75,1.14),wind=r*rand(.07,.27);
 const low=lift+h*(profile==='osmanthus'?.19:.29);
 const at=t=>[x+wind*t*cos(skew),mix(low,lift+h*.93,t),z+wind*t*sin(skew)];
 ao(x,z,r*1.26,.91);
 unit('twig',x,low/2,z,radius,low,radius,bark);
 // at(t) is linear. Continue the .55-radius tip as one taper and bury
 // its base just inside the lower trunk, avoiding stacked collars.
 beam(at(-.012),at(1),radius*.548,bark,'twig');
 if(willow||stand)cyl(x,.54,z,radius*1.09,1.08,0xddd7c3);
 for(let i=0;i<4;i++){
  const a=i*1.571+skew+rand(-.35,.35),d=rand(1.29,2.45)*radius;
  beam([x,.39,z],[x+cos(a)*d,.026,z+sin(a)*d],radius*.46,bark,'twig');
 }
 const steps=willow?10:floor(rand(9,14)),start=rand(0,TAU);
 const octaves=rand(1.99,2.69);
 for(let j=0;j<steps;j++){
  const t=j/steps,a=start+j*octaves+rand(-.38,.38);
  const d=r*span*rand(.65,1.24)*(1-.53*t*t);
  const dx=d*cos(a),dz=aspect*d*sin(a);
  const origin=at(.76*t),height=at(t)[1]+h*rand(.11,.22);
  const mid=[origin[0]+.52*dx,height-h*rand(.05,.11),origin[2]+.52*dz];
  const end=[origin[0]+dx,height,origin[2]+dz];
  const k=j%2?1:-1;
  const fork=[mid[0]+dx*.27+k*dz*.43,height+rand(-.12,.24)*r,mid[2]+dz*.27-k*dx*.43];
  beam(origin,mid,r*(.031-.014*t),bark,'twig');
  beam(mid,end,r*(.019-.008*t),bark,'twig');
  beam(mid,fork,r*.013,bark,'twig');
  const b=r*depth*rand(.71,1.16)*(1-.18*t),f=b*full*rand(.78,1.18);
  const tint=tone.clone().multiplyScalar(rand(.72,1.19)*(.81+.38*t));
  const cluster=(p,w,H,d,col,form)=>{
   const yaw=rand(0,TAU);
   const tilt=rand(-.29,.29),depth=rand(.988,1.108);
   unit('crown',...p,w*.722,H*.766,d*.743,col,yaw,tilt);
   unit(form,...p,w*1.086,H*depth,d*1.067,col,yaw,tilt);
  };
  cluster(end,b,f,b*aspect,tint,'spray');
  // Secondary shoots fill inward gaps beneath exposed leaders. Do not
  // cross a neighbouring branch if both already occupy the same sector.
  if(j%3===1&&!willow){
   const side=-k,lower=[mid[0]+dx*.31+side*.204*dz,mid[1]+.21*b,mid[2]+dz*.31-side*dx*.204];
   beam(mid,lower,.018*r,bark,'twig');
   cluster(lower,.776*b,.92*f,.8*b*aspect,tint.clone().multiplyScalar(.925),'spray');
  }
  const detail=profile==='sweetgum'?'palmatum':'lance';
  cluster(fork,b*.66,f*.81,b*.72,tint.clone().multiplyScalar(rand(.88,1.32)),detail);
  if(willow)for(let m=-1;m<=1;m++){
   const b=a+.32*m,l=min(height-.67,rand(.73,1.21)*r);
   const X=x+d*1.04*cos(b),Z=z+d*1.04*sin(b);
   beam(end,[X,height-.18,Z],.021,bark,'twig');
   unit('fronds',X,height-.16,Z,.64,l,.65,tint,b);
  }
 }
 const head=at(1);
 crown(...head,r*.59,r*depth,r*.51,tone.clone().multiplyScalar(1.18));
}
function conifer(x,z,h,type){
 plant(type);ao(x,z,h*.28);
 const bark=pick([0x534738,0x514337,0x544b43]),lean=rand(-.025,.025);
 const base=rand(.16,.23),swivel=rand(0,TAU),R=rand(.187,.239);
 const trunk=t=>[x+lean*h*max(0,t-.56)*2.27,h*t,z];
 unit('twig',x,h*.28,z,h*.0188,h*.56,h*.0188,bark);
 beam([x,h*.554,z],trunk(1),h*.0102,bark,'twig');
 const layers=floor(rand(10.3,13.89));
 for(let i=0;i<layers;i++){
  const t=i/layers,q=base+t*(.98-base);
  const n=max(3,6-floor(t*2.75));
  const center=trunk(q);
  for(let j=0;j<n;j++){
   const a=swivel+i*2.41+j*TAU/n+rand(-.28,.28);
   const r=h*R*(1-.86*t)*rand(.76,1.13);
   const p=(d,f)=>[center[0]+cos(a)*r*d,center[1]+r*f,center[2]+sin(a)*r*d];
   const sag=rand(.08,.29)*(1-t);
   const mid=p(.55,-sag),tip=p(1,.08-sag+rand(-.07,.17));
   beam(center,mid,.026+r*.013,bark,'twig');
   beam(mid,tip,.013+r*.008,bark,'twig');
   const c=new T.Color(pick([0x2b5945,0x2d5148,0x40654d,0x2f5745])).multiplyScalar(rand(.73,1.19)*(.87+t*.38));
   const u=p(.68,.04-sag),d=.23+r*.29;
   unit('crown',...u,.49*r,.56*d,1.09*d,c,-a,0,.09);
   for(const side of [-1,1]){
    const branch=mid,end=p(.86,.057-sag);
    end[0]-=sin(a)*side*r*.241;end[2]+=cos(a)*side*r*.241;
    end[1]-=side>0?.18:.092;
    beam(branch,end,.012+r*.003,bark,'twig');
    unit('needle',...end,.756*d,.649*d,1.054*d,c,-a+side*.56,.14*side,-.27);
   }
   unit('needle',...u,.702*r,d*.92,d*1.71,c,-a,0,.16);
   if(t<.76){
    const bud=p(.38,.11-sag*.51);
    unit('needle',...bud,.353*r,.684*d,.973*d,c.clone().multiplyScalar(1.149),-a-.43,.24,.07);
   }
   if(j%2===0)unit('spray',...tip,.86*d,.78*d,d*1.22,c,-a);
  }
 }
 crown(...trunk(.986),.38,.68,.39,0x4b7153,'needle');
}

// Wing offices project into the lawns. Keep the rear path, eave and two
// passages through the pavilion free, including the procedural grass blades.
const dormSites=[[-195,-112,64],[-161,-80,59],[-130,-48,51],[-172,-151,72],[35,-105,105],[35,-134,105]];
const dormBounds=[
 ...dormSites
  .map(([x,z,w])=>[x-w/2-.7,x+w/2+.7,z-7.3,z+9.12]),
 [2.9,13.1,-79.2,-75.5],[3.6,12.4,-95.6,-92]
];
// The four-sided pavilion is beside the basketball courts. The raised
// stone dais has two equal risers and a through passage from north to south.
function fourCornerPavilion(x,z){
 const red=0x763e2c,brown=0x603927,ash=0x4e5053,rock=0xada797;
 part='南园/四角亭台基';
 rect(x,z,4.91,4.91,'#857763');
 for(const [w,h,H,c] of [[4.74,.061,.122,rock],[4.36,.174,.104,0xb7ac98],[4.18,.242,.032,0xd0c4ad]])
  box(x,h,z,w,H,w,c);
 for(let j=-2;j<=2;j++)if(j){
  box(x+j*.739,.258,z,.01,.003,4.12,0xb0a28a);
  box(x,.258,z+j*.739,4.12,.003,.01,0xb0a28a);
 }
 part='南园/四角亭木架';
 for(const a of [-1,1])for(const b of [-1,1]){
  const px=x+a*1.717,pz=z+b*1.717;
  box(px,.362,pz,.446,.216,.446,rock);
  cyl(px,.493,pz,.201,.146,rock);
  cyl(px,1.805,pz,.139,2.561,red);
  for(const h of [.568,2.657,2.778])cyl(px,h,pz,.152,.053,brown);
  for(let k=0;k<3;k++){
   box(px+a*k*.087,2.907+k*.126,pz+b*k*.087,.316+.171*k,.135,.308+.171*k,brown);
   box(px+a*k*.087,2.971+k*.126,pz+b*k*.087,.316+.171*k,.027,.308+.171*k,0xb48249);
  }
  for(const [u,v] of [[a*.535,0],[0,b*.535]]){
   beam([px,2.48,pz],[px-u,2.855,pz-v],.076,brown,'timber');
   beam([px-u*.21,2.64,pz-v*.21],[px-u*.69,2.871,pz-v*.69],.049,red,'timber');
  }
 }
 for(const s of [-1,1]){
  const px=x+s*1.717;
  for(const y of [.743,.903,1.116])box(px,y,z,.073,.079,3.23,brown);
  for(let k=-8;k<=8;k++){
   const u=z+.18*k;
   box(px,.932,u,.054,.409,.041,red);
   if(k%2===0)box(px,1.028,u-.09,.052,.037,.18,red);
  }
  for(let j=0;j<5;j++)box(px-s*(.04+j*.074),.682,z,.069,.054,3.37,j%2?0x965237:0x8c4a32);
  for(let j=-1;j<=1;j++)box(px-s*.187,.472,z+1.384*j,.31,.384,.127,brown);
  box(px,1.226,z,.144,.091,3.31,red);
  for(const h of [2.88,3.118]){
   box(px,h,z,.138,.182,4.11,red);
   box(x,h,z+s*1.717,4.11,.182,.138,red);
  }
  for(let j=-7;j<=7;j++){
   box(px,3,z+.211*j,.055,.254,.048,brown);
   box(x+.211*j,3,z+s*1.717,.048,.254,.055,brown);
  }
 }
 // Curved tiled roof. The panel ends meet at four lifted hips, each
 // finished with a larger ridge roll, rather than overlapping square caps.
 part='南园/四角亭瓦顶';
 const pos=[],rgb=[],idx=[];
 for(let side=0;side<4;side++){
  const a=side*PI/2;
  const roof=(u,v,dy=0)=>{
   const r=.076+v*2.688,f=u*2-1;
   return [x+r*(sin(a)+f*cos(a)),3.244+1.688*max(0,1-v)**1.736+.398*v**3*f**4+dy,z+r*(cos(a)-f*sin(a))];
  };
  for(let j=0;j<22;j++){
   for(let k=0;k<13;k++){
    const n=pos.length/3,c=new T.Color(pick([0x50585c,0x535b60,0x656868,0x51565b])).multiplyScalar(rand(.91,1.1));
    for(const [u,v] of [[0,0],[0,1],[1,1],[1,0]]){
     pos.push(...roof((j+u)/22,(k+v)/13));rgb.push(c.r,c.g,c.b);
    }
    idx.push(n,n+1,n+2,n,n+2,n+3);
   }
   for(let k=0;k<8;k++)beam(roof(j/22,k/8,.025),roof(j/22,(k+1)/8,.025),j?.024:.099,ash);
   if(j%2===0)for(let k=0;k<4;k++)beam(roof(j/22,.041+k*.239,-.087),roof(j/22,.28+k*.239,-.087),.078,brown,'timber');
   beam(roof(j/22,1,-.067),roof((j+1)/22,1,-.067),.104,brown,'timber');
  }
  beam(roof(0,.958,.031),roof(0,1.017,.18),.096,ash);
 }
 gardenMesh(pos,idx,rgb);
 for(const [h,r,w] of [[4.969,.237,.131],[5.081,.158,.113],[5.186,.087,.134]])cyl(x,h,z,r,w,ash);
 orb(x,5.316,z,.134,.176,ash);
 part='南园/亭灯';
 cyl(x,3.819,z,.018,1.984,brown);
 for(const y of [2.678,2.989])box(x,y,z,.413,.067,.413,brown);
 unit('led',x,2.821,z,.334,.276,.334,0xffdda8);
 for(const u of [-.167,.167])for(const v of [-.167,.167])box(x+u,2.835,z+v,.038,.337,.038,brown);
 lightAt(x,2.562,z,126,0xffd698,6.8,'园亭灯');
}

// White concrete pergola over eight bays of the existing garden path.
// The top remains slatted; twisting stems and hanging shoots cast the shade.
function vineWalk(){
 const finish=0xe3e1d6,edge=0xc1bfb5;
 const pos=[],rgb=[],idx=[];
 const leaf=(p,a,r)=>{
  const tint=new T.Color(pick([0x627e2b,0x466629,0x466423,0x72963c,0x54722b]));
  const dip=rand(.25,1.38),tilt=rand(-.42,.42),k=pos.length/3;
  // Creased blades with a pointed tip, not flat textured cards.
  for(const [u,v,h] of [[0,0,0],[.047,-.262,.02],[.36,-.402,.01],[.681,-.248,-.059],[1,0,-.24],[.681,.248,-.059],[.36,.402,.01],[.047,.262,.02],[.435,0,.148]]){
   const d=u*cos(dip);
   pos.push(p[0]+r*(cos(a)*d-v*sin(a)),p[1]+r*(h+v*tilt-u*sin(dip)),p[2]+r*(sin(a)*d+v*cos(a)));
   const f=.81+u*.34+h;
   rgb.push(tint.r*f,tint.g*f,tint.b*f);
  }
  for(let i=0;i<8;i++)idx.push(k+8,k+i,k+(i+1)%8);
 };
 const shoot=(curve,n,w,tone,leafy)=>{
  let p=curve(0);
  const phase=rand(0,TAU);
  for(let i=1;i<=n;i++){
   const t=i/n,q=curve(t);
   beam(p,q,w*(1-.48*t),tone,'meshCord');
   if(leafy){
    for(let j=0;j<3;j++){
     const dir=phase+i*2.39+j*2.094;
     const size=rand(.092,.177),tip=[q[0]+size*.813*cos(dir),q[1]+.019,q[2]+size*.813*sin(dir)];
     beam(q,tip,w*.182,0x6e7742,'meshCord');
     leaf(tip,dir,size);
     leaf(tip,dir+1.18,size*.74);
     leaf(tip,dir-1.18,size*.82);
    }
   }
   p=q;
  }
 };
 for(let i=0;i<=8;i++){
  const x=88+3*i,z=southTrail(x);
  part='南园/白水泥廊架';
  for(const s of [-1,1]){
   const a=z+1.55*s;
   box(x,.099,a,.461,.198,.461,0xa5a197);
   box(x,1.564,a,.246,2.844,.246,finish);
   box(x,.316,a,.294,.238,.294,edge);
   box(x,2.85,a,.369,.109,.369,edge);
   box(x,2.948,a,.473,.111,.404,finish);
   if(i<8){
    const q=southTrail(x+3)-z;
    box(x+1.5,3.076,a+q/2,Math.hypot(3,q)+.105,.255,.206,finish,-Math.atan2(q,3));
   }
   part='南园/攀援老藤';
   const f=s<0?1:-1;
   shoot(t=>{
    const b=i*1.37+f*t*8.6;
    const r=.153/max(abs(sin(b)),abs(cos(b)))+.008*cos(b*3)+.237*max(0,1-t*5);
    return [x+r*cos(b),.015+t*3.34,a+r*sin(b)];
   },24,.048,0x584534,true);
   if(i<8){
    shoot(t=>[x+3*t,3.377+.052*sin(6*t),southTrail(x+3*t)+s*(1.55+.092*sin(t*9))],
      14,.032,0x61452c,true);
    const rim=(u)=>[u,.047,southTrail(u)+s*1.232];
    const p=rim(x),q=rim(x+3);
    box(x+1.5,.047,(p[2]+q[2])/2,Math.hypot(3,q[2]-p[2])-.01,.005,.057,0xa18c70,-Math.atan2(q[2]-p[2],3));
   }
   for(let j=0;j<3;j++){
    const u=x+(.24+j*.147)*sin(j+i),v=landRise(u,a+.405*s);
    unit('sedge',u,v,a+.405*s,.44,.63,.44,0x556332,i+j);
   }
   part='南园/白水泥廊架';
  }
  const count=i<8?6:1;
  for(let j=0;j<count;j++){
   const u=x+j*.5,v=southTrail(u);
   box(u,3.244,v,.125,.157,3.944,finish);
   box(u,3.185,v,.127,.039,3.952,edge);
   if(i!==8){
    part='南园/藤蔓与叶幕';
    const s=j%2?1:-1;
    const p=rand(-.31,.31);
    shoot(t=>[u+p*sin(t*5),3.365+.052*sin(t*9.4),v+s*(1.61-3.18*t)],11,.022,0x695333,true);
    for(let k=-2;k<=2;k++){
     const r=rand(.333,.667),a=v+k*.717;
     if(rnd()<.18+.14*(k===0))continue;
     const tint=pick([0x567432,0x79973e,0x425d27,0x384d21,0x65843a]);
     unit('spray',u,3.423,a,r,.288,r*1.079,tint,k+u);
     unit('lance',u,3.397,a,r,.294,r*1.077,tint,u);
    }
    const drop=rand(.48,1.418);
    shoot(t=>[u+.151*sin(4.32*t),3.361-drop*t,v+s*(1.731+.32*sin(t*2.591))],8,.014,0x526336,true);
    part='南园/白水泥廊架';
   }
  }
  if(i%2===1){
   box(x,3.11,z,.183,.119,.584,0x534f41);
   unit('led',x,3.036,z,.148,.033,.55,0xffdc9f);
   lightAt(x,2.982,z,82,0xffddaa,5.91,'园廊灯');
  }
 }
 part='南园/藤叶';
 gardenMesh(pos,idx,rgb);
}

function courtExclusion(x,z){
 if(z> -13&&z<2)return abs(x-102)<1.4||Math.hypot(x-102,z+5.05)<3.46;
 if(z>27&&z<42)return ((x-102)/5.16)**2+((z-35)/3.54)**2<1;
 return false;
}
function gardenMesh(pos,idx,rgb,facets=false){
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
 g.setIndex(idx);g.computeVertexNormals();
 const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.84});
 etched(m,`
  float stain=texture2D(asphalt_02,(vMetres.xz+vMetres.yy*.51)/2.14).r;
  float pores=texture2D(painted_plaster_wall,(vMetres.xy+.61*vMetres.zy)/1.3).r;
  diffuseColor.rgb*=clamp(1.+(stain-.35)*.84+(pores-.67)*.95,.69,1.27);
 `,true);
 m.flatShading=facets;
 const mesh=new T.Mesh(g,m);mesh.castShadow=true;mesh.receiveShadow=true;place(mesh);
}
function readingPavilion(x,z){
 part='教学庭院/后庭 汀步';
 path([[x,-12.1],[x,1.12]],2.08,'#837a6a');
 spot(x,z,3.05,'#846e54');
 for(const [n,s] of [[-12.08,z-2.57],[z+2.57,1.12]]){
  const N=Math.ceil((s-n)/.53);
  for(let j=0;j<N;j++)for(const k of [-1,0,1]){
   box(x+.686*k,.023,n+(s-n)*(j+.5)/N,.674,.046,(s-n)/N-.017,pick([0xb0a496,0xc0b49f,0xb1a797,0xbfb6a3]));
  }
 }
 const wood=0x73422b,shade=0x52342c,slate=0x4d5454;
 const point=(i,r,y)=>[x+r*sin(PI/6+i*PI/3),y,z+r*cos(PI/6+i*PI/3)];
 part='教学庭院/后庭 亭台';
 for(const [r,y,h,c] of [[2.85,.057,.114,0x958978],[2.73,.165,.104,0xb1aa97],[2.66,.247,.06,0xc1b79e]])
  unit('pavilion',x,y,z,r,h,r,c,PI/6);
 for(let i=0;i<6;i++){
  const [X,,Z]=point(i,2.27,0);
  cyl(X,.416,Z,.218,.32,0xaaa393);
  cyl(X,.604,Z,.187,.074,0x524a43);
  cyl(X,1.83,Z,.134,2.53,wood);
  for(const h of [.67,2.64,2.94])cyl(X,h,Z,.161,.064,shade);
  const edge=(t,h,r=2.27)=>{
   const a=point(i,r,h),b=point(i+1,r,h);
   return [mix(a[0],b[0],t),h,mix(a[2],b[2],t)];
  };
  for(const h of [2.8,3.037])beam(edge(0,h),edge(1,h),.145,wood,'timber');
  for(const s of [0,1]){
   beam(edge(s,2.36),edge(mix(s,1-s,.25),2.89),.093,wood,'timber');
   for(let j=0;j<3;j++){
    const p=point(i,2.41+j*.14,2.88+j*.128);
    box(...p,.336,.136,.71,wood,i*PI/3+PI/6);
   }
  }
  for(let j=1;j<10;j++)beam(edge(j/10,2.81),edge(j/10,3.06),.041,shade,'timber');
  if(i===2||i===5)continue;
  for(const y of [.56,1.113,1.226])beam(edge(0,y),edge(1,y),.094,wood,'timber');
  for(let j=1;j<=12;j++){
   beam(edge(j/13,.55),edge(j/13,1.14),.044,shade,'timber');
   if(j%2===0)beam(edge(j/13,.804),edge((j-1)/13,.804),.052,wood,'timber');
  }
 }
 part='教学庭院/后庭 亭顶';
 const pos=[],rgb=[],idx=[];
 for(let i=0;i<6;i++){
  const panel=(t,q,dy=0)=>{
   const r=.11+3.52*q,a=point(i,r,0),b=point(i+1,r,0);
   const y=3.075+1.84*(1-q)**1.64+.351*(2*t-1)**4*q**3;
   return [mix(a[0],b[0],t),y+dy,mix(a[2],b[2],t)];
  };
  // Radial battens, courses of overlapping slate tiles, and upturned hips.
  const N=16,M=12;
  for(let j=0;j<N;j++){
   for(let k=0;k<M;k++){
    const n=pos.length/3;
    const c=new T.Color(pick([0x505659,0x525a5c,0x545855,0x555d5e])).multiplyScalar(rand(.88,1.13));
    for(const [a,b] of [[0,0],[0,1],[1,1],[1,0]]){
     pos.push(...panel((j+a)/N,(k+b)/M));rgb.push(c.r,c.g,c.b);
    }
    idx.push(n,n+1,n+2,n,n+2,n+3);
   }
   for(let k=0;k<7;k++)beam(panel(j/N,k/7,.023),panel(j/N,(k+1)/7,.023),j?.021:.087,slate);
   if(j%2===0)for(let k=0;k<4;k++)beam(panel(j/N,.035+k*.238,-.098),panel(j/N,.273+k*.238,-.098),.067,shade,'timber');
   beam(panel(j/N,1,-.075),panel((j+1)/N,1,-.075),.094,shade,'timber');
  }
  beam(panel(0,.95,.053),panel(0,1,.156),.088,slate);
 }
 gardenMesh(pos,idx,rgb);
 for(const [h,r,d] of [[4.934,.253,.15],[5.033,.191,.074],[5.18,.078,.23]])cyl(x,h,z,r,d,slate);
 orb(x,5.226,z,.137,.182,slate);
}
function weatheredStone(x,z,w,h,d,tilt,c){
 const pos=[],idx=[],rgb=[],n=36,m=22,spin=rand(0,TAU);
 const fac=Array.from({length:n},(_,i)=>{
  const a=i*TAU/n;
  return .97+.08*cos(a*3+spin)+.044*cos(a*7+spin*3)+rand(-.025,.025);
 });
 const edge=v=>Math.sign(v)*abs(v)**.63;
 const ledge=[1.04,1.03,1.02,.98,.89,.96,.93,.84,.87,.78,.785,.67];
 for(let k=0;k<=m;k++){
  const t=k/m,i=k*.5,shoulder=mix(ledge[floor(i)],ledge[Math.ceil(i)],i%1);
  const band=(i===4||i===7?.66:.91)+.051*cos(i*4.5+spin)+.103*t;
  for(let j=0;j<n;j++){
   const a=j*TAU/n+.07*sin(t*8+spin),k0=pos.length/3;
   const rr=fac[j]*shoulder*rand(.976,1.024);
   const y=t+.069*sin(j*TAU/n+spin)+rand(-.011,.011);
   const tint=new T.Color(c).multiplyScalar(band*rand(.88,1.14));
   if(t<.295)tint.lerp(new T.Color(0x6a7444),rand(.26,.73));
   pos.push(x+w*(rr*edge(cos(a))+tilt*t),h*y-.13,z+d*(rr*edge(sin(a))+.084*cos(7*t)));
   rgb.push(tint.r,tint.g,tint.b);
   if(k){
    const b=j===n-1?k0-n+1:k0+1;
    idx.push(k0-n,k0,b,b,b-n,k0-n);
   }
  }
 }
 const top=pos.length/3,tint=new T.Color(c);
 pos.push(x+tilt*w,h-.063,z);rgb.push(tint.r,tint.g,tint.b);
 for(let j=0;j<n;j++)idx.push(top,m*n+(j+1)%n,m*n+j);
 gardenMesh(pos,idx,rgb,true);
}
function scholarStone(x,z){
 part='教学庭院/前庭 叠石';
 spot(x,z,4.88,'#776550',3.21);
 unit('round',x,.024,z,4.82,.048,3.16,0x756754);
 weatheredStone(x-.12,z,1.78,3.09,.925,.278,0xbab2a4);
 weatheredStone(x-2.01,z+.78,.944,1.61,.75,.053,0x989587);
 weatheredStone(x+1.95,z-.66,1.23,1.82,.92,-.157,0x989384);
 weatheredStone(x+.98,z+1.13,1.05,.98,.604,-.335,0x868177);
 for(let j=0;j<58;j++){
  const a=j*2.4,r=rand(.67,.96),w=rand(.087,.394);
  unit('rock',x+4.53*r*cos(a),.061,z+2.88*r*sin(a),w,w*rand(.46,1.02),w*.74,
    pick([0x8e8c80,0x89877b,0xa39485,0x574c40]),a);
 }
}
function undergrowth(x,z,w,d,n,ground=.0){
 part='植物 · 绿篱/林下地被 '+Math.round(z);
 const species=pick([0x386437,0x506f32,0x587037,0x52632e,0x656c34]);
 for(let i=0;i<n;i++){
  const a=i*2.4,r=sqrt(rnd()),X=x+w*r*cos(a),Z=z+d*r*sin(a);
  const y=ground+landRise(X,Z),s=rand(.21,.46);
  const c=new T.Color(species).multiplyScalar(rand(.69,1.35));
  unit('sedge',X,y,Z,s,s*rand(.66,1.49),s*.75,c,a,.083*sin(a),.18*cos(Z*3));
  if(i%4===2)unit('palmatum',X,y+s*.37,Z,s*.81,s*.51,s*.95,c,a);
  for(let j=0;j<3;j++){
   const b=a+j*2.39996,R=s*(.47+.13*j),q=X+s*.66*cos(b),t=Z+s*.66*sin(b);
   unit('sedge',q,ground+landRise(q,t),t,R,R*(.84+.14*sin(a+j)),R*.924,
    c.clone().multiplyScalar(.96+.22*j),b);
  }
  if(i%6===0){
   const h=s*rand(1.02,1.39);
   // One colour family per patch, with smaller daughter heads near its edge.
   const hue=sin(2*x+z*.97);
   const bloom=hue<-.43?0xd98998:hue>.54?0xf3cc81:0xf5ecd1;
   for(let j=0;j<3;j++){
    const b=a+2.39996*j,d=s*j*.28,f=rand(.851,1.11);
    unit('bloom',X+d*cos(b),y,Z+d*sin(b),.126*f,h*f,.132*f,bloom,b,.046*sin(b));
   }
  }
 }
}
function teachingGardens(){
 const saved=seed;seed=415026;
 readingPavilion(102,-5.05);scholarStone(102,35);
 seed=291702;
 // Third garden, between the back row and the adjacent general-purpose block.
 // Preserve both the cross-lane and a clear walk along each facade.
 for(const [a,b] of [[61.03,72.8],[80.21,124.1]]){
  rect((a+b)/2,-44.97,b-a,12.72,'#87a362');
  for(const z of [-51.33,-38.61])box((a+b)/2,.051,z,b-a,.102,.152,0xb9b3a7);
  for(const x of [a,b])box(x,.051,-44.97,.152,.102,12.72,0xc6bdae);
 }
 rect(76.505,-44.97,7.25,17.22,'#c3bcb0');
 for(let j=0;j<21;j++)box(76.505,.015,-53.04+j*.82,7.24,.03,.808,j%5===0?0xb5aca1:0xc2baac);
 for(const [x,z,h] of [[66.56,-3.65,14.6],[66.02,36.94,15.13],[66.91,-45.05,13.93]]){
  cedar(x,z,h,'连廊大松');
  undergrowth(x,z,4.78,3.16,58);
 }
 const rows=[
  [[84.2,-8.18,2.95],[85.6,-2.02,3.49],[90.84,-6.3,3.82],[95.09,-1.97,2.47],
   [108.78,-8.16,2.81],[111.53,-1.68,3.17],[115.87,-6.95,3.46],[120,-3.54,2.71]],
  [[83.8,36.81,3.47],[87.7,31.87,2.47],[90.42,37.87,3.31],[95.03,34.18,3.73],
   [109.18,37.86,2.78],[113.52,31.74,3.57],[116.34,37.23,2.52],[120.22,34.28,3.23]],
  [[83.67,-46.87,3.56],[86.95,-42.49,2.17],[90.19,-47.78,2.81],[94.57,-44.27,3.94],
   [99.73,-47.53,3.55],[101.97,-42.39,2.26],[106.57,-45.85,3.25],[111.15,-48.14,2.47],
   [114.38,-43.73,3.87],[119.19,-47.04,3.51],[121.53,-41.95,2.14]]
 ];
 for(const [i,list] of rows.entries()){
  const north=i===2,origin=[-5,35,-45][i];
  for(const [j,[x,z,r]] of list.entries()){
   const name=north?'北庭混交林':'教学庭院乔木';
   tree(x,z,r,pick(greens),false,name,r>3?.73:.58);
   undergrowth(x,z,1.93,1.51,16);
   part='植物 · 绿篱/庭院灌木 '+i;
   const depth=z<origin?1:-1;
   for(let k=0;k<(j%3)+2;k++){
    const X=x+rand(-1.62,1.62),Z=z+depth*rand(.93,2.63),R=rand(.38,.83);
    bush(X,Z,R,pick([0x73413b,0x693945,0x44662f,0x486a36,0x546f2a]),R*rand(.95,1.68),landRise(X,Z));
   }
  }
 }
 for(let j=0;j<9;j++){
  const a=j*TAU/9;
  undergrowth(102+3.73*cos(a),35+2.31*sin(a),.73,.49,12,.039);
  if(abs(cos(a))>.46)undergrowth(102+3.54*cos(a),-5.05+3.37*sin(a),.86,.68,14);
 }
 seed=saved;
}
