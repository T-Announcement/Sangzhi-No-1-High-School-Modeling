'use strict';
const T=THREE, $=s=>document.querySelector(s), PI=Math.PI, TAU=2*PI, {sin,cos,abs,sqrt,max,min,floor}=Math;
let part='运动区/球场';
function place(mesh){mesh.userData.part=part;scene.add(mesh)}
let seed=506;function rnd(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
const mix=(a,b,t)=>a+(b-a)*t,rand=(a,b)=>mix(a,b,rnd()),pick=a=>a[floor(rnd()*a.length)];
const scene=new T.Scene(),camera=new T.PerspectiveCamera(40,1,.8,4400),renderer=new T.WebGLRenderer({antialias:false,powerPreference:'high-performance',alpha:false,depth:true});
$('#world').append(renderer.domElement);

renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
const hemi=new T.HemisphereLight(0xfffaff,0xc6e0fb,1.82),sun=new T.DirectionalLight(0xffebbf,2.23);
sun.position.set(-240,330,150);sun.castShadow=true;
Object.assign(sun.shadow.camera,{left:-378,right:378,bottom:-310,top:310,near:5,far:920});
sun.shadow.mapSize.setScalar(4096);sun.shadow.bias=-.00022;sun.shadow.normalBias=.087;
scene.add(sun,hemi);scene.fog=new T.FogExp2(0xb7dfeb,.00085);
const clay=new T.MeshStandardMaterial({roughness:.79}),foliage=new T.MeshLambertMaterial({vertexColors:true}),lit=new T.MeshStandardMaterial({roughness:.2,metalness:.35,emissive:0x10202c}),farMat=new T.MeshLambertMaterial();
const groups={},geo={box:new T.BoxGeometry(),round:new T.CylinderGeometry(1,1,1,32),post:new T.CylinderGeometry(1,1,1,8),ball:new T.SphereGeometry(1,18,12),leaves:new T.DodecahedronGeometry(1,0),pine:new T.ConeGeometry(1,1,8),grove:new T.IcosahedronGeometry(1,0),hill:new T.BoxGeometry(),pane:new T.BoxGeometry(),twig:new T.CylinderGeometry(.55,1,1,6)};
for(const type of ['leaves','pine']){
 let g=geo[type],pos=g.attributes.position,cols=[];
 for(let j=0;j<pos.count;j++){
  let y=pos.getY(j),f=(type==='pine'?y*1.6:y)*.5+.51;
  cols.push(.50+.62*f,.64+.42*f,.76+.15*f);
 }
 g.setAttribute('color',new T.Float32BufferAttribute(cols,3));
}
// Broken highlights across the leaf clusters and subtly varied glazing.
function brush(mat,code){
 mat.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 brushPos; varying vec3 localPos;\n'+shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nbrushPos=(instanceMatrix*vec4(position,1.)).xyz;localPos=position;');
  shader.fragmentShader='varying vec3 brushPos; varying vec3 localPos;\n'+shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+code);
 };
 mat.customProgramCacheKey=()=>code;
}
brush(foliage,`
 vec2 uvb=vec2(brushPos.x+brushPos.z*.75,brushPos.y+brushPos.z*.51);
 float patch1=sin(uvb.x*4.2+sin(uvb.y*5.2))*cos(uvb.y*7.8-uvb.x);
 float patch2=sin(uvb.x*11.2-uvb.y*7.)*cos(uvb.y*17.9+uvb.x*5.);
 if(patch2+.55*patch1<-.32)discard;
 float sunlit=smoothstep(-.42,.64,localPos.y-.36*localPos.x+.31*localPos.z+patch1*.32+patch2*.22);
 diffuseColor.rgb*=mix(vec3(.55,.73,.92),vec3(1.23,1.09,.89),sunlit);
 diffuseColor.rgb+=vec3(.058,.057,.012)*step(.63,patch2+.28*patch1)*sunlit;
`);
// Soft normals keep the distant canopy distinct from the angular buildings.
for(const k of ['leaves','grove']){
 let g=geo[k],p=g.attributes.position,n=g.attributes.normal;
 for(let i=0;i<p.count;i++){
  let v=V3(p,i),f=V3(n,i).lerp(v,k==='grove'?.81:.58).normalize();
  n.setXYZ(i,f.x,f.y,f.z);
 }
}
function V3(attr,i){return new T.Vector3().fromBufferAttribute(attr,i)}
const dummy=new T.Object3D(),V=(...a)=>new T.Vector3(...a);
function unit(type,x,y,z,w,h,d,col,rot=0,rx=0,rz=0){
 if(type==='pane')type=paneGroup(part,x,y,z);
 if(type==='roomGlass'&&paneGroup(part,x,y,z)!=='pane')type='roomGlow';
 dummy.position.set(x,y,z);dummy.rotation.set(rx,rot,rz,'YXZ');dummy.scale.set(w,h,d);dummy.updateMatrix();
 (groups[type]??=[]).push([dummy.matrix.clone(),new T.Color(col),part])
}
function box(x,y,z,w,h,d,col,rot=0,rx=0,rz=0){unit('box',x,y,z,w,h,d,col,rot,rx,rz)}
function cyl(x,y,z,r,h,c){unit(r<.6?'post':'round',x,y,z,r,h,r,c)}
function orb(x,y,z,r,h,c){unit('ball',x,y,z,r,h,r,c)}
function bake(){
 const roofGlass=new T.MeshStandardMaterial({roughness:.21,transparent:true,opacity:.44,depthWrite:false,side:T.DoubleSide});
 const tips=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 for(let k in groups){
  const arr=groups[k], material=['spray','fronds','fan','grass','lance','palmatum','needle','sedge','topLeaves','clipped','bloom'].includes(k)?tips:k==='roomGlass'?roomGlass:k==='roomGlow'?roomGlow:k==='skylight'?roofGlass:k==='watchGlass'?watchGlass:k.startsWith('enamel')?enamel:['pine','leaves','crown'].includes(k)?foliage:k==='strip'?tube:k==='led'||k==='lens'?warmLED:k==='mast'?steelMat:k.startsWith('win_')?windowMats[k]:k.startsWith('autoGlass')?autoGlass:k.startsWith('autoShell')?autoPaint:k==='pane'?lit:k==='timber'?woodMat:k.startsWith('steel')?steelMat:k==='grove'?groveMat:k==='hill'?farMat:clay;
  if(typeof clusterBake==='function'){clusterBake(k,geo[k],material,arr);delete groups[k];continue}
  const mesh=new T.InstancedMesh(geo[k],material,arr.length);
  arr.forEach(([mat,c],i)=>{mesh.setMatrixAt(i,mat);mesh.setColorAt(i,c)});
  mesh.receiveShadow=k!=='hill'&&k!=='grove';mesh.castShadow=mesh.receiveShadow&&k!=='skylight'&&k!=='watchGlass'&&k!=='roomGlass'&&k!=='roomGlow';scene.add(mesh);delete groups[k];
 }
}
function canvas(w,h=w){let c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')}
function texture(ctx){let t=new T.CanvasTexture(ctx.canvas);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
const ground=canvas(4096,3072),scale=4096/1200;
ground.translate(2048,1536);ground.scale(scale,scale);
function rect(x,z,w,d,c){ground.fillStyle=c;ground.fillRect(x-w/2,z-d/2,w,d)}
function spot(x,z,r,c,d=r){ground.fillStyle=c;ground.beginPath();ground.ellipse(x,z,r,d,0,0,TAU);ground.fill()}
function path(pts,w,c,fill=false,dash=[]){
 ground.beginPath();for(let [x,z] of pts)ground.lineTo(x,z);
 ground.lineJoin='round';ground.lineCap='round';ground.setLineDash(dash);
 ground.strokeStyle=ground.fillStyle=c;ground.lineWidth=w;fill?ground.fill():ground.stroke();ground.setLineDash([])
}
function rim(x,z,r,w,c,a=0,b=TAU){
 ground.beginPath();ground.strokeStyle=c;ground.lineWidth=w;ground.arc(x,z,r,a,b);ground.stroke()
}
function ao(x,z,r,ratio=1){
 ground.save();ground.translate(x,z);ground.scale(r,r*ratio);
 let gr=ground.createRadialGradient(0,0,.2,0,0,1);gr.addColorStop(0,'#143e5199');gr.addColorStop(.7,'#16425144');gr.addColorStop(1,'#1a415100');spot(0,0,1,gr);ground.restore()
}
rect(0,0,1200,900,'#9ecb6e');
for(let n=0;n<17000;n++)spot(rand(-600,600),rand(-450,450),rand(1,12),pick(['#f8f69818','#156e5312','#2976540c']));
const {shore,crest:bankCrest,quay,gate:gatePlan,bridge:bridgePlan,eastBridge,gymRoad}=streetPlan;
const gateCos=cos(gatePlan.angle),gateSin=sin(gatePlan.angle);
// Gate local coordinates. Positive U is towards the booth, positive V faces water.
function gatePoint(u,y,v){
 return [gatePlan.x+gateCos*u-gateSin*v,y,gatePlan.z+gateSin*u+gateCos*v];
}
function gateCoords(x,z){
 const u=x-gatePlan.x,v=z-gatePlan.z;
 return [u*gateCos+v*gateSin,v*gateCos-u*gateSin];
}
function profileAt(points,x){
 let i=1;while(i<points.length-1&&x>points[i][0])i++;
 const [a,b]=points[i-1],[u,v]=points[i];return mix(b,v,(x-a)/(u-a))
}
function river(x){return profileAt(shore,x)}
function bridgePoint(m,s=0){
 const {origin:[x,z],unit:[u,v]}=eastBridge;
 return [x+m*u+s*v,z+m*v-s*u];
}
function bridgeOffset(x,z){
 const {origin:[a,b],unit:[u,v]}=eastBridge;
 return [(x-a)*u+(z-b)*v,(x-a)*v-(z-b)*u];
}
function road(p,w=7,lined=false){
 path(p,w+3,'#e9debf');path(p,w,'#929dac');if(lined)path(p,.38,'#fff4c7',false,[4,6])
}
// Exposed gravel between the higher riverside walk and the moving water.
path([...bankCrest,...shore.slice().reverse()],0,'#a89f89',true);
for(let [w,c] of [[17.3,'#84905f'],[12.3,'#96957a'],[5.46,'#837d68']])path(bankCrest,w,c);
for(let [w,c] of [[65,'#968d78'],[61,'#a39c82'],[58,'#938975'],[54,'#69685e'],[50,'#4e5753']])path(shore,w,c);
{
 const saved=seed;seed=79521;
 // Broken patches of sand and sediment follow the bend. Texture corners
 // remain under the wall here and beneath the moving river below the toe.
 ground.save();
 ground.beginPath();
 for(const [x,z] of [...bankCrest,...shore.slice().reverse()])ground.lineTo(x,z);
 ground.closePath();ground.clip();
 for(let k=0;k<12600;k++){
  const x=rand(-422,445),z=mix(profileAt(bankCrest,x),river(x),rnd());
  const a=Math.atan2(river(x+1)-river(x-1),2)+rand(-.19,.19);
  const s=rand(.26,2.1),c=pick(['#73675a2d','#78716630','#f0d5a324','#e0d9ba29','#a997762b','#6c703929']);
  ground.beginPath();ground.ellipse(x,z,s*rand(1.28,3.64),s*rand(.25,.91),a,0,TAU);
  ground.fillStyle=c;ground.fill();
 }
 ground.restore();seed=saved;
}
for(let i=0;i<2600;i++){
 const x=rand(-600,600);
 spot(x,river(x)+rand(-28,28),rand(.24,1.12),pick(['#cac5a842','#52493833','#6a695651']),rand(.05,.29));
}
// Only the two extensions into the mountain backdrop are painted. The two
// junctions, the stretch of G353 within the model and the quays are solid.
road([[-620,-212],streetPlan.bypass[0]],17,true);
road([streetPlan.bypass.at(-1),[606,-427.95]],17,true);
function reserveStreet(x,z,r){
 // Include the entire roof and the canopy radius, on either side of a junction.
 const occupied=(nodes,gap)=>nodes.some(([a,b],i)=>{
  if(!i)return false;
  const [u,v]=nodes[i-1],dx=a-u,dz=b-v;
  const t=max(0,min(1,((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz)));
  return (x-u-t*dx)**2+(z-v-t*dz)**2<(gap+r)**2;
 });
 const [m,s]=bridgeOffset(x,z);
 return occupied(quay,6.35)||occupied(streetPlan.bypass,10.1)||occupied(gymRoad,4.85)||
   abs(s)<r+8.7&&m>-73.5-r&&m<eastBridge.end+r||
   abs(x-bridgePlan.x)<r+7.2&&z>=streetPlan.junction-r&&z<bridgePlan.end+r;
}
const avenueAxis=()=>streetPlan.axis;
const avenueEdge=(_,offset)=>streetPlan.axis+offset;
// One connected road mesh, with interior holes for the planted islands.
function layRoads(){
 const savedPart=part;
 const asphalt=new T.MeshStandardMaterial({color:0x7a7e81,roughness:.86});
 etched(asphalt,`
  vec2 st=vMetres.xz;
  vec2 warp=vec2(sin(.57*st.y+.083*st.x),sin(.69*st.x+.18*st.y));
  float pA=texture2D(asphalt_02,(st+.17*warp)/4.7).r;
  float pB=texture2D(asphalt_02,mat2(.6,-.8,.8,.6)*(st+.27*warp)/3.72).r;
  float pebble=mix(pA,pB,smoothstep(.287,.417,texture2D(asphalt_02,st/27.).r));
  float millWear=texture2D(asphalt_02,vMetres.xz/19.+vec2(.31,.76)).r;
  diffuseColor.rgb*=clamp(.98+(pebble-.35)*1.55+(millWear-.35)*.47,.42,1.33);
 `,true);
 for(const [layer,height,tint,label] of [
   ['walk',.033,0xc1b8a8,'路基'],['forecourt',.048,0xb7a693,'门前铺地'],
   ['trail',.045,0xc7b899,'林下步道'],['promenade',.073,0xc9bca8,'沿河步道'],
   ['medianWall',.206,0xa8a090,'北路分隔带'],['medianSoil',.218,0x6c7746,'北路种植土'],
   ['drive',.062,0x7a7e81,'连续路面'],['curb',.158,0xb7b3a6,'外缘石']]){
  part='校园道路/'+label;
  const material=layer==='drive'?asphalt:new T.MeshStandardMaterial({color:tint,roughness:.83});
  material.name=layer;
  if(layer!=='drive')etched(material,`
   vec2 q=vMetres.xz;
   float grit=texture2D(concrete_pavement,q/3.91).r;
   float mottling=texture2D(asphalt_02,q*.157).r;
   float dirt=clamp(.984+.83*(grit-.56)+.31*(mottling-.35),.63,1.18);
   ${layer==='forecourt'?`
   vec2 p=q-vec2(${gatePlan.x.toFixed(5)},${gatePlan.z.toFixed(5)});
   vec2 m=vec2(dot(p,vec2(${gateCos},${gateSin})),dot(p,vec2(${-gateSin},${gateCos})));
   vec2 st=(m+vec2(.166,.27))/vec2(1.08,.7);
   vec2 edge=abs(fract(st+.5)-.5)*vec2(1.08,.7);
   float w=min(edge.x,edge.y),aa=clamp(fwidth(m.x)+fwidth(m.y),.003,.18);
   float joint=1.-smoothstep(.002,.007+aa*.45,w);
   dirt*=1.-.36*joint*clamp(.036/aa,0.,1.);
   dirt*=.974+.046*fract(sin(dot(floor(st),vec2(2.341,6.219)))*439.731);
   `:''}
   diffuseColor.rgb*=dirt;
  `,true);
  for(const loops of streetPlan[layer]){
   const ring=p=>p.map(([x,z])=>new T.Vector2(x,-z));
   const outline=new T.Shape(ring(loops[0]));
   for(const hole of loops.slice(1))outline.holes.push(new T.Path(ring(hole)));
   const geometry=new T.ExtrudeGeometry(outline,{depth:height,bevelEnabled:false,steps:1});
   geometry.rotateX(-PI/2);
   const m=new T.Mesh(geometry,material);
   m.receiveShadow=true;m.castShadow=layer==='curb';place(m);
   ground.beginPath();
   for(const loop of loops){
    loop.forEach(([x,z],i)=>i?ground.lineTo(x,z):ground.moveTo(x,z));
    ground.closePath();
   }
   ground.fillStyle='#'+tint.toString(16).padStart(6,'0');ground.fill('evenodd');
  }
 }
 part=savedPart;
}
spot(-77,-65,9,'#61894e');
for(let i=0;i<4;i++){let a=i*PI/2;spot(-77+4*cos(a),-65+4*sin(a),3.2,'#afcb57')}
rect(8,-2,92,105,'#f0dec3');
for(let i=-9;i<=9;i++){
 let c=i%3===0?'#c89680':'#dfc6af';rect(8+i*5,-2,.28,105,c);
 rect(8,-2+i*5,92,.3,c)
}
for(let r=31;r>28;r-=.7)rim(0,0,r,.64,'#938c84');
spot(0,0,27.5,'#e6d7bf');rim(0,0,26,.65,'#c2967e');
for(let n=0;n<24;n++){let a=n*PI/12;path([[0,0],[cos(a)*25.5,sin(a)*25.5]],.2,'#c7a384')}
// The planting substrate and kerbs live in beds(). Keep stone under the stair mouths.
for(let z of [-125,-96])rect(25,z,132,7,'#dadac2')
// Keep the stand-side track tangent fixed as the east-side bank changes.
// 8 lanes and 4 x 2 basketball courts share these anchors with the fixtures.
const {x:trackCentre,z:trackZ,r:trackRadius,h:trackHalf}=streetPlan.track,hoopColumn=i=>153+i*16.35;
function field(groundTarget=ground,detail=false){
 const ground=groundTarget;
 const rect=(x,z,w,d,c)=>{ground.fillStyle=c;ground.fillRect(x-w/2,z-d/2,w,d)};
 const spot=(x,z,r,c)=>{ground.fillStyle=c;ground.beginPath();ground.arc(x,z,r,0,TAU);ground.fill()};
 const rim=(x,z,r,w,c,a=0,b=TAU)=>{ground.strokeStyle=c;ground.lineWidth=w;ground.beginPath();ground.arc(x,z,r,a,b);ground.stroke()};

 const x=trackCentre,z=trackZ,r=trackRadius,h=trackHalf;
 function oval(radius,c,line=0){
  ground.beginPath();ground.arc(x,z-h,radius,PI,TAU);ground.arc(x,z+h,radius,0,PI);ground.closePath();
  if(line){ground.strokeStyle=c;ground.lineWidth=line;ground.stroke()}else{ground.fillStyle=c;ground.fill()}
 }
 // Race line runs south past the grandstand. The straight continues
 // through both tangencies, independently of the bends. All coordinates
 // are physical metres, even when drawing the far field on the ground map.
 const {inner,lane,lanes,mark,sprint,gateSouth}=streetPlan.track;
 const {west,east,north,south,start,finish}=sprint;
 const width=east-west,mid=(east+west)/2,depth=south-north;
 const surround='#668f85',rubber='#a85648',paint='#f7efde',lineWidth=detail?mark:.15;
 oval(r+4,surround);
 rect(mid-.45,(north+south)*.5,width+3.2,depth+3.4,surround);
 // The south return lands on the track apron, not a dead end in turf.
 rect((gateSouth+174)/2,3.1325,174-gateSouth+.18,4.39,surround);
 oval(r,rubber);oval(inner,'#788f57');
 rect(mid,(north+south)*.5,width,depth,rubber);
 // Running wear follows each lane, including the sections which merge
 // into the turns. Keep all pigment below the white paint.
 for(let i=0;i<lanes;i++){
  const x0=west+(i+.5)*lane;
  const tint=i>5?'#702e231c':'#813a3112';
  oval(r-(i+.5)*lane,tint,.67);
  rect(x0,(north+z-h)/2,.65,z-h-north,tint);
  rect(x0,(finish+south)/2,.65,south-finish,tint);
  if(detail){
   for(const u of [start,start-10,finish]){
    const fade=ground.createRadialGradient(x0,u,0,x0,u,.62);
    fade.addColorStop(0,'#692e2336');fade.addColorStop(1,'#692e2300');
    rect(x0,u,1.25,1.25,fade);
   }
  }
 }
 // Mark the 8 oval lanes first, then add only the straight extensions.
 for(let i=0;i<=lanes;i++){
  const dr=i*lane-mark*.5;
  oval(inner+dr,paint,lineWidth);
  const X=x-inner-dr;
  rect(X,(north+z-h)/2,lineWidth,z-h-north,paint);
  rect(X,(finish+south)/2,lineWidth,south-finish,paint);
 }
 // White start and finish strips share the same reference edge.
 for(const t of [start-10,start,finish])rect(mid,t+mark*.5,width+.03,lineWidth,paint);
 if(detail){
  const digit=(u,v,j,angle)=>{
   ground.save();ground.translate(u,v);ground.rotate(angle);
   ground.scale(.031,.046);ground.fillStyle='#f6ebda';
   ground.font='900 30px Arial, sans-serif';ground.textAlign='center';ground.textBaseline='middle';
   ground.lineJoin='round';ground.strokeStyle='#a45143';ground.lineWidth=4.1;
   ground.strokeText(String(j),0,0);ground.fillText(String(j),0,0);ground.restore();
  };
  for(let j=1;j<=lanes;j++){
   const centre=east-(j-.5)*lane;
   for(const t of [start-1.05,finish-1.38])digit(centre,t,j,PI);
   // Alignment ticks for the short and high hurdles are small painted
   // marks, not raised objects or long stripes across the sprint lanes.
   for(let n=0;n<10;n++)for(const side of [-1,1]){
    const u=centre+side*(lane*.5-.084);
    rect(u,start+13+8.5*n,.1,mark,'#e6b744');
    rect(u,start-10+13.72+9.14*n,.1,mark,'#699bb9');
   }
   // One-bend and two-bend staggers, measured on the running line.
   const radius=inner+(j-1)*lane+(j===1?.3:.2);
   for(const s of [-1,1]){
    const arc=(s<0?PI:TAU)*(radius-inner-.3)/radius;
    const R=inner+(j-.5)*lane;
    ground.save();ground.translate(x,z+s*h);ground.rotate(-arc);
    rect(-s*R,0,lane-mark,mark,paint);
    if(j>1)rect(-s*R,-s*2.53,.47,mark,'#709ab0');
    ground.restore();
   }
  }
  // The timing grid breaks the finish line at each lane junction.
  for(let i=0;i<=lanes;i++)rect(west+i*lane+mark/2,finish+mark/2,mark,mark,'#36373a');
 }
 if(!detail){
  // Low, segmented kerb at the field side of lane one. Keep the joints
  // and the rainwater channel on the turf side of the measurement line.
  const old=part;
  part='运动区/跑道内沿排水沟';
  const edge=inner-.036;
  function lip(X,Z,length,yaw,k){
   box(X,.035,Z,length-.008,.052,.069,k%5?0xe6e3d7:0xd6d7d0,yaw);
  }
  oval(inner-.158,'#48594e',.17);
  for(const s of [-1,1]){
   for(let k=0;k<42;k++)lip(x+edge*s,z-h+h*(2*k+1)/42,h/21,PI*.5,k);
   for(let k=0;k<96;k++){
    const a=PI*(k+.5)/96;
    lip(x+edge*cos(a),z+s*(h+edge*sin(a)),2*edge*Math.tan(PI/192),s*(PI*.5-a),k);
   }
  }
  part=old;
 }else{
  oval(inner-.158,'#607368',.17);
  oval(inner-.154,'#42544d',.073);
 }
 for(let j=0;j<10;j++)rect(x,z-45+j*10,64,10,j%2?'#86985f':'#899d65');
 const chalk='#fff9de';function lines(x,z,w,h){ground.strokeStyle=chalk;ground.lineWidth=detail?.09:.34;ground.strokeRect(x-w/2,z-h/2,w,h)}
 lines(x,z,64,100);rim(x,z,9,.12,chalk);rect(x,z,64,.119,chalk);spot(x,z,.6,chalk);
 for(let s of [-1,1]){
  lines(x,z+s*42,40,16);lines(x,z+s*47,18,6);spot(x,z+s*39,.5,chalk);
  rim(x,z+s*39,9,.109,chalk,s>0?PI+.6:.6,s>0?TAU-.6:PI-.6);
  if(!detail)for(let a of [-3.7,3.7])cyl(x+a,1.25,z+s*50,.14,2.5,0xfffff6);
  if(!detail)box(x,2.5,z+s*50,7.7,.24,.23,0xffffff)
 }
 rect(177.06,50,69.12,57,'#be775c');
 for(let i=0;i<4;i++)for(let j=0;j<2;j++){
  let a=hoopColumn(i),b=36+j*28;
  rect(a,b,15.4,26,'#538f89');lines(a,b,15.4,26);rim(a,b,2,.08,chalk);rect(a,b,15.4,.08,chalk);
  for(let s of [-1,1]){
   rect(a,b+s*10,5,6,'#c98263');rim(a,b+s*7,2.45,.079,chalk);rim(a,b+s*11,6,.086,chalk,s>0?PI:0,s>0?TAU:PI);

  }
 }
}
field();
// Independent orthographic textures avoid an 8K/16K ground atlas. Replay
// only the vector linework. The goal frames already exist in the model.
function detailedField(){
 const old=part;
 // Allocate extra texels to the overlapping curve and sprint markings.
 // Butt the two high-detail strips against the wider field, without
 // stacking coplanar decals or giving the entire pitch a 16k atlas.
 for(const [x,z,w,h,density,id] of [
  [155,-165,19,93,42,'百米直道北段'],[155,-72,19,93.5,42,'百米直道南段'],
  [174,-165,87,186.5,20,'跑道与球场'],[142,21.5,70,57,36,'篮球场']
 ]){
  const c=canvas(w*density,Math.round(h*density));
  c.scale(density,c.canvas.height/h);c.translate(-x,-z);
  field(c,true);
  const mat=new T.MeshStandardMaterial({map:texture(c),alphaTest:.61,roughness:.79});
  mat.map.anisotropy=8;mat.name='sports';
  const m=new T.Mesh(new T.PlaneGeometry(w,h),mat);
  m.rotation.x=-PI*.5;m.position.set(x+w*.5,.009,z+h*.5);m.receiveShadow=true;
  part='运动区/面层'+id;place(m);
 }
 part=old;
}
detailedField();
