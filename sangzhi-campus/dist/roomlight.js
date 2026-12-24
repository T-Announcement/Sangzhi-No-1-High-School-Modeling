'use strict';
// A floor-indexed atlas holds contact shading and the footprints of the
// actual fluorescent fittings. Linked furniture stays out of distant draws,
// but its soft contact shadow and the ceiling light remain registered.
const roomField={value:null},schoolLoad={value:new T.Vector4()},otherLoad={value:new T.Vector4()};
function bakeRoomLight(){
 const w=1664,h=1024,N=6,stride=w*h;
 const pixels=new Uint8Array(stride*N*4),memo=new Map();
 const X=x=>(x+240)*4-.5,Z=z=>(z+164)*4-.5;
 function splat(l,x,z,a,b,depth,amount,ch,angle=0){
  const u=X(x),v=Z(z),p=cos(angle),q=sin(angle);
  const W=(abs(a*p)+abs(b*q)+depth)*4,H=(abs(b*p)+abs(a*q)+depth)*4;
  for(let j=max(0,Math.ceil(v-H));j<=min(h-1,floor(v+H));j++){
   let k=4*(l*stride+j*w)+ch;
   const t=(j-v)*.25;
   for(let i=max(0,Math.ceil(u-W));i<=min(w-1,floor(u+W));i++){
    const s=(i-u)*.25;
    const dx=max(0,abs(s*p-t*q)-a),dz=max(0,abs(t*p+s*q)-b);
    const r=(dx*dx+dz*dz)/(depth*depth);
    if(r>=1)continue;
    const f=4*i+k,value=amount*(1-r)*(1-r)/(1+2.78*r);
    pixels[f]=ch===1?min(255,pixels[f]+Math.round(value)):max(pixels[f],Math.round(value));
   }
  }
 }
 function measure(key){
  if(memo.has(key))return memo.get(key);
  const {shapes,geometry}=teachingKits[key];
  const b=new T.Box3(),small=[];
  for(const [kind,arr] of Object.entries(shapes))for(const [m] of arr){
   const p=m.elements;
   if(kind==='deskLamp'&&p[13]>-.1)small.push([p[12],p[14],p[13],abs(p[0])*.5,abs(p[10])*.5]);
   if(p[13]>.96||p[13]<-.09)continue;
   if(!geo[kind].boundingBox)geo[kind].computeBoundingBox();
   b.union(geo[kind].boundingBox.clone().applyMatrix4(m));
  }
  const size=b.getSize(V()),center=b.getCenter(V());
  const usable=!b.isEmpty()&&size.x<4.35&&size.z<4.35&&size.y>.188&&!/淋浴|灯|晾衣/.test(key);
  const d={a:size.x*.428,b:size.z*.427,u:center.x,v:center.z,usable,small};
  memo.set(key,d);return d;
 }
 const list=[...roomPlan,...officePlan,...spaces.plans];
 for(const p of list){
  const {x,y,z}=p,l=Math.min(N-1,floor(y/3.44));
  const dx=p.halfX||5.425,dz=p.halfZ||(p.topic?6.267:4.036);
  const ceiling=y+min(3.32,p.height||3.324);
  // Do not mark unlit rooms as emissive. They receive their neighbours' return.
  splat(l,x,z,dx-.148,dz-.158,.57,255,2);
  for(const [k,u,v,angle,off=0] of p.items){
   const spec=measure(k),c=cos(angle),s=sin(angle);
   const U=a=>x+u+c*a[0]+s*a[1],V=a=>z+v-s*a[0]+c*a[1];
   const center=[spec.u,spec.v];
   if(spec.usable)splat(l,U(center),V(center),spec.a,spec.b,.545,149,0,angle);
   for(const a of spec.small){
    if(y+off+a[2]<ceiling-1.)continue;
    splat(l,U(a),V(a),a[3],a[4],4.64,a[3]+a[4]>.44?107:54,1,angle);
   }
  }
 }
 // Project the dining strips only into their own storey. No volumetric
 // sprite or ground-level duplicate for an overhead fitting.
 for(const [x,y,z,power,color,r,label] of emitters){
  if(!label.startsWith('食堂'))continue;
  const l=floor((y-.36)/3.9);
  splat(l,x,z,.71,.078,r,155,1);
  if(label!=='食堂')splat(l,x,z,label==='食堂连廊'?1.33:5.8,1.58,.51,206,2);
 }
 // Reserve the fourth channel for light from the actual glazed openings.
 // Mark every floor independently. No additional shadow-casting lights are
 // created for the several thousand window units.
 const glazing=new Set([roomGlass,roomGlow,...Object.values(windowMats)]);
 for(const mesh of scene.children){
  if(!mesh.isInstancedMesh||!glazing.has(mesh.material))continue;
  const arr=mesh.instanceMatrix.array;
  for(let j=0;j<arr.length;j+=16){
   const x=arr[j+12],y=arr[j+13],z=arr[j+14];
   if(y<.55||(y>18.15&&!(abs(x-8)<15.66&&z> -66.6&&z< -50.9))||x< -240||x>170||z< -160||z>88)continue;
   const lib=abs(x+82)<9.86&&abs(z+10)<15,dining=abs(x+83)<55&&abs(z+110)<15;
   const H=lib?3.46:dining?3.9:3.65,base=lib?1.92:dining?.36:0;
   const l=floor((y-base)/H);
   if(l<0||l>=6)continue;
   const a=(abs(arr[j])+abs(arr[j+8]))*.5,b=(abs(arr[j+2])+abs(arr[j+10]))*.5;
   const paneArea=max(a,b)*2*abs(arr[j+5]);
   if(paneArea<.383)continue;
   splat(l,x,z,a*.92,b*.92,min(4.88,2.77+paneArea*.458),min(234,65+paneArea*52),3);
  }
 }
 // Reflected radiance for shared halls and circulation areas.
 for(let l=0;l<5;l++){
  for(const [x,z,a,b] of [[8,-65.92,62.1,1.71],[26,49.63,20.5,1.5],[104,-58.78,23.5,2.08]]){
   splat(l,x,z,a,b,.692,189,2);splat(l,x,z,a,b,.73,77,1);
  }
  for(const [x,z,w] of dormSites){
   if(x===-172)continue;
   splat(l,x,z+7.44,w*.5,.88,.83,146,2);
   splat(l,x,z+7.44,w*.5,.88,.84,80,1);
  }
  if(l<4){
   splat(l,56.75,-2,3.41,56.8,.62,184,2);
  }
  if(l<2){
   splat(l,8,-63.336,15.41,11.16,.86,247,2);
   splat(l,8,-63.336,14.8,11.3,.99,104,1);
   splat(l,151.36,-66,4.19,65.67,.513,248,2);
   splat(l,151.36,-66,3.76,65.67,.613,112,1);
  }
 }
 // Open access balconies are lit at the ceiling, independent of a room's switch.
 for(const z of teachingAxes)for(let l=0;l<4;l++){
  splat(l,131,z,2.36,6.33,.35,223,2);
  splat(l,131,z+7.76,2.35,1.15,.34,191,2);
  for(const x of [129.524,132.024]){
   for(const v of [-3.3,3.12])splat(l,x,z+v,.091,.62,3.72,153,1);
   splat(l,x-.284,z+7.61,.588,.09,2.39,116,1);
  }
  splat(l,94.5,z+7.82,33.45,1.36,1.11,166,2);
  splat(l,66.08,z+10.94,5.28,1.54,.39,183,2);
  splat(l,130.02,z+11.04,3.14,1.56,.39,183,2);
  for(let i=0;i<6;i++)splat(l,roomCentre(i),z+7.72,.65,.12,5.93,143,1);
 }
 bakePortals(list);
 const tex=roomField.value=new T.DataArrayTexture(pixels,w,h,N);
 tex.format=T.RGBAFormat;tex.minFilter=tex.magFilter=T.LinearFilter;tex.needsUpdate=true;
}
const circuitPower={value:new Float32Array(schoolDay.channels.length)};
const roomCode=`
 uniform highp sampler2DArray roomField,portalFlux;
 uniform highp sampler3D localEnergy;
 uniform vec4 schoolLoad,otherLoad;
 uniform float circuitPower[32];
 vec2 gridUV(vec3 p){return (p.xz+vec2(240.,164.))/vec2(416.,256.);}
 float floorAt(vec3 p){
  bool lib=abs(p.x+82.)<11.&&abs(p.z+10.)<15.;
  bool meal=abs(p.x+83.)<55.5&&abs(p.z+110.)<14.;
  if(abs(p.x-8.)<15.64&&p.z> -66.64&&p.z< -50.86&&p.y>=18.25)
   return 5.+max(0.,(p.y-18.3)/4.55);
  return max(0.,(p.y-(lib?1.88:meal?.33:.0))/(lib?3.46:meal?3.90:3.65));
 }
 // The bridge membrane sits below the top edge of the floor atlas.
 // Sample the outside of the roof as exterior, including the vertical flashing.
 bool diningRoof(vec3 p){
  return abs(p.x+83.)<55.1&&abs(p.z+109.)<13.55&&p.y>11.853;
 }
 vec2 roomLux(vec3 p){
  vec2 coord=gridUV(p);
  if(min(coord.x,coord.y)<0.||max(coord.x,coord.y)>1.||(p.y>19.8&&floor(floorAt(p))!=5.))return vec2(0.);
  return texture(portalFlux,vec3(coord,clamp(floor(floorAt(p)),0.,5.))).rg*1.18605;
 }
 float schoolPower(vec3 p){
  if(abs(p.x-120.)<15.5&&abs(p.z+123.)<24.&&abs(p.y-7.926)<.069)return otherLoad.w;
  if(abs(p.x+31.3)<5.&&abs(p.z-67.)<5.)return otherLoad.y;
  if((p.x>155.76&&p.z<21.)||(p.x>146.5&&p.y>12.&&p.z<0.))return otherLoad.x;
  if(p.x>146.5&&p.z<0.)return otherLoad.w;
  return roomLux(p).r;
 }
 vec3 lightColour(vec3 p){
  bool dorm=(p.z< -92.&&p.x> -23.&&p.x<91.)||(p.x< -96.&&p.z< -30.&&abs(p.z+110.)>10.);
  bool dining=abs(p.z+110.)<15.&&abs(p.x+83.)<55.5;
  vec3 c=dorm?vec3(1.04,.834,.633):dining?vec3(1.04,.895,.716):vec3(1.,.967,.891);
  float row=floor((p.z+50.)/40.);
  float bay=floor((p.x-61.5)/11.);
  float wing=row;
  if(p.z< -52.){wing=3.;bay=floor((p.x-93.5)/11.);}
  if(bay>=0.&&bay<(wing==3.?3.:6.)&&wing>=0.&&wing<=3.){
   float variant=mod(wing*5.+floor(floorAt(p))*3.+bay*7.,13.);
   c+=vec3(1.,.13,-1.34)*(mod(7.*variant,9.)-4.)*.009;
  }
  float tint=.033*sin(p.x*.53+p.z*.39+floor(floorAt(p))*2.51);
  c+=vec3(tint,.18*tint,-1.24*tint);
  return c;
 }
`;
const windowSpill=`
 if(sWorld.x> -240.&&sWorld.x<175.&&sWorld.z> -164.&&sWorld.z<91.&&(sWorld.y<19.1||floor(floorAt(sWorld))==5.)&&!diningRoof(sWorld)){
  vec3 nWin=inverseTransformDirection(normal,viewMatrix);
  vec3 p=sWorld+nWin*.29;
  float layer=floorAt(p);
  vec2 uv=gridUV(p);
  float level=clamp(floor(layer),0.,5.);
  vec4 field=texture(roomField,vec3(uv,level));
  vec2 light=roomLux(p);
  // Each slab separates the portal fields above and below it.
  float spill=light.y;
  spill*=.35+.65*max(0.,nWin.y);
  float exposed=1.-.83*field.b;
  float incidence=.53+.47*max(nWin.y,0.);
  // A flush facade receives very little flux from its own glazing.
  // The sill, jambs, underside of the balcony and paving see much more.
  float reveal=.32+.68*max(abs(nWin.y),1.-field.a);
  float energy=spill*incidence*reveal*(.026+.097*exposed);
  vec3 bounce=lightColour(p)*vec3(1.,.923,.794);
  outgoingLight+=diffuseColor.rgb*bounce*energy;
  float polish=pow(max(dot(reflect(normalize(sWorld-cameraPosition),nWin),normalize(vec3(.16,1.,.26))),0.),8.);
  outgoingLight+=bounce*(energy*.044*polish);
 }
`;
// This is a two-sided botanical mesh, independent of the merged office
// furniture. Sample the actual loggia fixture, not the far side of the
// grille where a 31 cm normal displacement would place a small planter.
const sillLight=`
 {
  vec3 nSill=inverseTransformDirection(normal,viewMatrix);
  vec3 railLamp=vec3(${((loggiaX+officeHi)/2).toFixed(4)},floor(sWorld.y/3.65)*3.65+3.243,
   floor((sWorld.z+30.)/40.)*40.-30.+${((loggiaZ+officeSouth)/2).toFixed(4)});
  vec3 toLamp=railLamp-sWorld;
  float facing=max(0.,dot(nSill,normalize(toLamp)));
  float around=.5+.5*nSill.y;
  float led=roomLux(railLamp).r*(.203+1.91*facing)/(1.+dot(toLamp,toLamp)*.23);
  float sky=(1.-lampGain)*(.103+.145*around+.08*transit);
  vec3 sampleColor=lightColour(railLamp);
  outgoingLight+=diffuseColor.rgb*(vec3(1.,.977,.933)*sky+sampleColor*led);
 }
`;
const indoorDiffuse=`
 if(sWorld.x> -239.&&sWorld.x<175.&&sWorld.z> -164.&&sWorld.z<91.&&sWorld.y<22.88&&!diningRoof(sWorld)){
  vec3 nCampus=inverseTransformDirection(normal,viewMatrix);
  vec3 pInd=sWorld+nCampus*.31;
  vec3 probe=(pInd.xzy+vec3(240.,164.,0.))/vec3(416.,256.,24.);
  float energy3=texture(localEnergy,clamp(probe,vec3(.0001),vec3(.9999))).r;
  float litFloor=floorAt(pInd);
  float layerNo=floor(litFloor);
  vec2 roomUV=gridUV(pInd);
  vec2 courtOffset=abs(sWorld.xz-vec2(120.,-123.));
  if(courtOffset.x<17.25&&courtOffset.y<25.55&&sWorld.y<12.){
   // Same parabola as the insulated roof in indoorBasketball(). Cut the
   // flux off inside its thickness, keeping reflected light on the soffit.
   float roofY=11.3-1.9*pow(courtOffset.x/16.5,2.);
   float insideRoof=1.-smoothstep(roofY-.235,roofY-.15,sWorld.y);
   float beyond=max(courtOffset.x-15.5,courtOffset.y-24.);
   float fringe=1.-smoothstep(.15,1.42,beyond);
   float down=.27+.73*max(0.,nCampus.y);
   float bounce=(.084+.024*nCampus.y)*(1.-smoothstep(-.6,.89,beyond));
   float ceiling=1.-.42*smoothstep(7.9,10.95,sWorld.y);
   float lux=otherLoad.w*(energy3*down*fringe+bounce*ceiling);
   float sky=(1.-lampGain)*(.061+.11*transit)*fringe;
   outgoingLight+=diffuseColor.rgb*insideRoof*(vec3(1.,.938,.867)*lux+sky);
  }else if(layerNo<5.||(layerNo==5.&&abs(pInd.x-8.)<15.5&&pInd.z> -66.5&&pInd.z< -51.)){
   vec4 area=texture(roomField,vec3(roomUV,layerNo));
   float rise=fract(litFloor)*3.65;
   vec2 flux=roomLux(pInd);
   float spot=.084+.94*energy3+.043*area.g;
   if(pInd.x>146.8&&pInd.x<155.9&&pInd.z<0.&&pInd.z> -132.)spot=.25+.59*area.g;
   float skyReturn=.216+.148*transit+.155*area.a;
   float indirect=skyReturn*(1.-lampGain);
   if(pInd.x>146.84&&pInd.x<155.82&&pInd.z<0.&&pInd.z> -132.)indirect+=.263*(1.-lampGain);
   vec3 bulb=lightColour(pInd);
   float bounce=.60+.26*max(nCampus.y,0.)-.143*max(0.,-nCampus.y);
   float direct=flux.x*spot;
   float nextLayer=floor(floorAt(sWorld+nCampus*.54));
   float behind=roomLux(sWorld+nCampus*.54).r;
   if(nextLayer==layerNo)direct*=smoothstep(.0,.21,behind);
   if(pInd.x>146.5&&pInd.x<158.35&&pInd.z<0.&&pInd.z> -132.){
    float deck=3.16+.388*clamp(floor((158.26-pInd.x)/.866),0.,12.);
    if(pInd.y>deck-.05){direct=0.;indirect=0.;area.b=0.;}
   }
   // On the outdoor face the sample taken along the normal looks away
   // from the lit volume. Avoid painting a full storey onto its outside wall.
   float inside=texture(roomField,vec3(gridUV(pInd+nCampus*.28),layerNo)).b;
   float enclosing=mix(1.,smoothstep(.04,.63,inside),1.-abs(nCampus.y));
   direct*=.027+.973*enclosing;
   float returnLight=flux.y*.033+(.017+.018*area.a)*lampGain;
   outgoingLight+=diffuseColor.rgb*area.b*bounce*(indirect+bulb*(direct+returnLight));
   // Broad reflected ceiling strips, strongest on horizontal, smooth finishes.
   float blur=1.-smoothstep(.25,.93,roughnessFactor);
   float ceiling=max(0.,reflect(normalize(pInd-cameraPosition),nCampus).y);
   outgoingLight+=bulb*area.b*direct*blur*(.009+.044*ceiling*ceiling);
   float touch=area.r*(1.-smoothstep(.078,.62,rise))*smoothstep(.45,.94,nCampus.y);
   outgoingLight*=1.-touch*.707;
  }
 }
`;
let clockParts=null,clockMinute=-1;
function updateDial(m){
 if(!clockParts){
  const mat=new T.MeshStandardMaterial({color:0x303033,metalness:.274,roughness:.43});
  clockParts=new T.InstancedMesh(geo.post,mat,2*campusClocks.length);
  clockParts.name='时针与分针';clockParts.receiveShadow=true;clockParts.castShadow=true;
  clockParts.frustumCulled=false;
  scene.add(clockParts);
 }
 if(Math.floor(m)===clockMinute)return;
 clockMinute=Math.floor(m);
 let i=0;
 for(const [x,y,z,s,l] of campusClocks)for(let j=0;j<2;j++){
  const a=(s||1)*TAU*clockMinute/(j?60:720),len=l*(j?1:.706),r=l*(j?.043:.061);
  if(s){
   dummy.position.set(x-s*j*l*.073,y+len*.421*cos(a),z+len*.421*sin(a));
   dummy.rotation.set(a,0,0);
  }else{
   dummy.position.set(x+len*.421*sin(a),y+len*.421*cos(a),z+j*l*.073);
   dummy.rotation.set(0,0,-a);
  }
  dummy.scale.set(r,len*1.17,r);dummy.updateMatrix();
  clockParts.setMatrixAt(i++,dummy.matrix);
 }
 clockParts.instanceMatrix.needsUpdate=true;
}
