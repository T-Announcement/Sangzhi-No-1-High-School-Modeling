'use strict';
mainHall();
academy();
library();
residences();
entrance();
sculpture();
stadium();
fieldFence();longJump();fitness();
layRoads();
plazaGarden();
avenue();
pondGarden();
islandGarden();

riverBanks();viaduct();
riverFront();
sportGrove();
part='沿河/北侧林带';
for(let i=0;i<240;i++){
 let x=rand(-317,313),z=rand(-176,-152);
 if(Math.hypot(x-trackCentre,max(0,abs(z-trackZ)-trackHalf))<trackRadius+11.6)continue;
 const sector=streetPlan.wall.slice(8,15);
 if(sector.some(([a,b],j)=>{
  const [u,v]=sector[j+1]||[a+1,b];
  const t=max(0,min(1,((x-a)*(u-a)+(z-b)*(v-b))/((u-a)**2+(v-b)**2)));
  return Math.hypot(a+t*(u-a)-x,b+t*(v-b)-z)<4.5;
 }))continue;
 if(x<252&&!reserveStreet(x,z,9.8)&&abs(x-bridgePlan.x)>11.8&&!(x>-212&&x<-130&&z>-162))tree(x,z,rand(3.8,6.24),pick(greens),true)
}
parkingLot();
part='城镇/远景';
// River town and ridgelines. Each building rests on its own stepped foundation.
const townSites=[];
function town(x,z,w,h,d){
 let c=pick([0xffe6c5,0xe2e8e4,0xeed6b9,0xbecfd2,0xd1d3cd,0xffeee0]);
 const cornerHeights=[groundLevel(x,z)];
 for(let a of [-1,1])for(let b of [-1,1])cornerHeights.push(groundLevel(x+a*w/2,z+b*d/2));
 const plinth=max(...cornerHeights)+.118,low=min(...cornerHeights)-.42;
 const tint=pick([0xb46855,0x6b8899,0x819fae,0xe09676]);
 const bank=waterDistance(x,z);
 if((x>261&&x<425&&z<-71&&z>-239)||reserveStreet(x,z,Math.hypot(w/2+1,d/2+1))||(bank>0?bank<78:bank>-54)||abs(x-bridgePlan.x)<w/2+9&&z<48||z< -262&&x>-180&&x<260)return;
 if(townSites.some(([u,v,b,l])=>abs(x-u)<(w+b)*.5+1.25&&abs(z-v)<(d+l)*.5+1.25))return;
 townSites.push([x,z,w,d]);
 rect(x,z,w+3.4,d+3,'#b9b3a2');
 unit('hill',x,(plinth+low)/2,z,w+.36,plinth-low,d+.36,0x8f8c83);
 unit('hill',x,plinth+h/2,z,w,h,d,c);
 unit('hill',x,plinth+h,z,w+1,1,d+1,tint);
 for(let i=3;i<h;i+=4)unit('hill',x,plinth+i,z,w+.15,1.44,d+.15,0x8397a3);
 const panes=Math.max(3,Math.round(w/4));
 for(let j=3;j<h-.37;j+=4)for(const s of [-1,1])for(let i=0;i<panes;i++){
  const key=cityPane(x,z,j,i,s);
  if(key)unit(key,x+(w-1.4)*((i+.5)/panes-.5),plinth+j,z+s*(d/2+.119),(w-1.4)/panes-1.53,1.36,.048,0x536977);
 }
 for(let i=0;i<=panes;i++)unit('hill',x+(w-1.4)*(i/panes-.5),plinth+h/2,z,1.44,h,d+.33,c);
}
for(let x=-470;x<350;x+=24){if(abs(x)<72||x<-180)town(x,-237,rand(14,23),rand(10,24),17)}
for(let j=0;j<85;j++){
 let x=rand(-480,460),z=rand(-278,-227);
 if(abs(x-120)<100||x<-350||x>255||j%4===0)town(x,z,rand(12,21),rand(6,17),14);
}
upperValley();
for(let j=0;j<670;j++){
 let x=rand(-492,450),z=rand(-298,-219),r=rand(3,10);
 if(z>-248&&x>290||x>261&&z>-262||abs(x-gymRoad[0][0])<12&&z>-261)continue;
 if(abs(waterDistance(x,z))<42||reserveStreet(x,z,r*1.23))continue;
 const pigment=pick([0x375641,0x525e36,0x496543,0x455841]),turn=rnd()*PI;
 if(townSites.some(([a,b,w,d])=>abs(x-a)<w*.5+r*1.13&&abs(z-b)<d*.5+r))continue;
 const y=groundLevel(x,z);
 for(let i=0;i<4;i++){
  const a=turn+i*2.0944,b=i?.528*r:0;
  unit('grove',x+b*sin(a),y+(i?.48:.81)*r,z+b*cos(a),r*.587,r*(i?.74:.59),r*.62,pigment,a);
 }
}
fittings();
part='沿河/灯杆';
const land=new T.Mesh(groundGeometry(),pavingMaterial(texture(ground)));
land.rotation.x=-PI/2;land.receiveShadow=true;scene.add(land);
const base=new T.Mesh(new T.PlaneGeometry(6500,6500),new T.MeshLambertMaterial({color:0x679f75}));base.rotation.x=-PI/2;base.position.y=-12;scene.add(base);
const flowingRiver=makeRiver();
// Deterministic terrain. Coarser folds establish the skyline. Finer gullies
// carry through the crest, so the far ranges do not form a row of soft cones.
function ridgeNoise(x,z){
 const i=floor(x),j=floor(z),a=x-i,b=z-j;
 const f=a*a*(3-2*a),g=b*b*(3-2*b);
 const sample=(u,v)=>{
  let n=Math.imul(u,1635301)^Math.imul(v,3890657);
  n=Math.imul(n^(n>>>16),0x45d9f3b);n=Math.imul(n^(n>>>16),0x45d9f3b);
  return ((n^(n>>>16))>>>0)/2147483648-1;
 };
 return mix(mix(sample(i,j),sample(i+1,j),f),mix(sample(i,j+1),sample(i+1,j+1),f),g);
}
function terrain(){
 let g=new T.PlaneGeometry(4300,3800,528,464);g.rotateX(-PI/2);
 let p=g.attributes.position,colors=[];
 const original=seed;seed=6143;
 for(let i=0;i<p.count;i++){
  let x=p.getX(i),z=p.getZ(i),f=max(abs(x)/549,abs(z)/(z<0?262:401));
  const kink=59*ridgeNoise(x*.0032+2.61,z*.0043);
  const a=ridgeNoise((x+kink)*.0046,z*.0057);
  const b=ridgeNoise(x*.012-3.94,(z+kink)*.011);
  const c=ridgeNoise((x+kink)*.033,z*.0311);
  const r=ridgeNoise(x*.103,z*.088);
  const depth=easeSlope(f,1.02,2.76),distance=easeSlope(f,2.1,6.6);
  const nearer=1.-easeSlope(f,1.42,3.09);
  const crest=1.-easeSlope(abs(z+469),0,263);
  const mound=crest*(37+69*(1.-easeSlope(abs(x-45),21,269))+36*easeSlope(x,90,390));
  const val=.97*a+.32*b+.16*c+.085*r;
  let y=(56+117*depth+121*distance)*(1+.472*val)+mound*nearer;
  y+=6.4*c+3.18*r-29*easeSlope(f,3.5,6.6);
  y=mix(-12,y*.573,easeSlope(f,.974,1.65));
  if(f<1||abs(z)<225&&abs(x)<445)y=-12;
  // Blend the mountain backdrop down to the terraces instead of cutting a cliff
  // along the rectangular boundary of the detailed terrain.
  // Keep the coarse mountain mesh under the re-aligned G353 and both
  // approaches to the diagonal bridge, including the outer shoulders.
  const slopeStart=max(286,38-profileAt(streetPlan.bypass,x));
  const edge=max(easeSlope(abs(x),567,752),easeSlope(-z,slopeStart,slopeStart+115),easeSlope(z,351,443));
  if(edge<1){
   const apron=groundLevel(x,z)-1.8;
   y=mix(min(y,apron),max(apron,y),edge);
  }
  if(z<268&&z>-486&&abs(x)<738){
   const opening=max(easeSlope(abs(waterDistance(x,z)),36,89),easeSlope(abs(x),654,738));
   y=mix(-12,y,opening);
  }
  p.setY(i,y);
  const value=min(1,max(0,.489+val*.39+.17*r+.16*c));
  const col=new T.Color(0x1a3329).lerp(new T.Color(0x526437),value);
  col.lerp(new T.Color(0x354e49),easeSlope(f,1.45,4.65)*.67);
  colors.push(col.r,col.g,col.b);
 }
 // Jitter the forest positions on the real hillside triangles. Clumps follow
 // the mid-frequency moisture field instead of the vertices of the grid.
 const w=g.parameters.widthSegments,H=g.parameters.heightSegments;
 for(let k=0;k<151000;k++){
  const s=rand(0,w-.001),t=rand(0,H-.001),i=floor(s)+floor(t)*(w+1);
  const x=(s/w-.5)*4300,z=(t/H-.5)*3800;
  if(x*x+z*z>1400*1400)continue;
  const a=s%1,b=t%1;
  const y=a+b<1?p.getY(i)*(1-a-b)+a*p.getY(i+1)+b*p.getY(i+w+1):
   (1-b)*p.getY(i+1)+(1-a)*p.getY(i+w+1)+(a+b-1)*p.getY(i+w+2);
  const f=max(abs(x)/549,abs(z)/(z<0?262:401));
  const moisture=ridgeNoise(x*.033-.32,z*.031);
  if(y<14||f<1.23||f>3.19||moisture<-.46)continue;
  const radius=rand(1.52,3.42)+.26*moisture,height=rand(2.14,4.91);
  const tone=new T.Color(0x1b3329).lerp(new T.Color(0x50643f),max(0,min(1,.53+.27*moisture+.23*ridgeNoise(x*.011,z*.014)+rand(-.22,.22))));
  unit('grove',x,y+.42*height,z,radius,height,radius*.92,tone,rnd()*PI);
  if(rnd()<.173)unit('pine',x,y+height,z,radius*.61,height*1.85,radius*.6,tone,rnd()*TAU);
 }
 seed=original;
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();
 let mat=new T.MeshLambertMaterial({vertexColors:true});mat.name='ridge';
 etched(mat,`
  float canopy=texture2D(aerial_grass_rock,vMetres.xz*.021).r;
  float tree=texture2D(asphalt_02,vMetres.xz*.037+vMetres.y*vec2(.013,.026)).r;
  float mixBands=texture2D(concrete_pavement,vMetres.xz*.0047).r;
  diffuseColor.rgb*=clamp(1.093+(canopy-.44)*1.62+(tree-.35)*.91+(mixBands-.5)*1.4,.49,1.66);
 `,true);
 let m=new T.Mesh(g,mat);place(m)
}
part='城镇/远山';terrain();part='沿河/灯杆';
// Amber pools of light at the plaza and on the river walk.
const glow=canvas(128),fade=glow.createRadialGradient(64,64,0,64,64,64);
fade.addColorStop(0,'#fffadd');fade.addColorStop(.16,'#ffe4a369');fade.addColorStop(.52,'#ffca7422');fade.addColorStop(1,'#ffb28700');
glow.fillStyle=fade;glow.fillRect(0,0,128,128);
const lamps=new T.SpriteMaterial({map:texture(glow),blending:T.AdditiveBlending,transparent:true,depthWrite:false});
function halo(x,y,z,r){let l=new T.Sprite(lamps);l.position.set(x,y,z);l.scale.set(r,r,1);scene.add(l)}
poolLights();
lawn();
sharedFixtures();libraryDesk();dormFixtures();scienceFixtures();mealKits();
buildInteriors();
spaces.build();
fineLeaves();
bake();
