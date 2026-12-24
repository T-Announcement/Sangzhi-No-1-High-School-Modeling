'use strict';
// J01–J04 and 01-10. Model once in a west-facing system and turn the whole
// teaching layout, never the lettering or the north/south architectural shell.
const teachingKits={},roomPlan=[],officePlan=[],furnished=[],classNight={value:0};
const roomGlass=new T.MeshStandardMaterial({roughness:.08,metalness:0,transparent:true,opacity:.10,depthWrite:false,side:T.FrontSide});
// Near the window the observer sees a lightly tinted pane. At a distance
// the sky reflection and the room's own occupancy replace culled furniture.
const roomGlow=roomGlass.clone();
for(const [i,mat] of [roomGlass,roomGlow].entries()){
 mat.onBeforeCompile=shader=>{
  shader.uniforms.night=classNight;
  shader.vertexShader='varying vec3 aperture;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\naperture=(instanceMatrix*vec4(position,1.)).xyz;');
  shader.fragmentShader='uniform float night;varying vec3 aperture;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec3 ray=normalize(cameraPosition-aperture);
    vec3 delta=abs(aperture-cameraPosition);
    bool corridor=abs(aperture.x-5.551)<.04&&abs(aperture.z-48.8)<.78;
    bool skyLab=abs(aperture.x-8.)<15.75&&aperture.z< -50.8&&aperture.z> -66.9&&aperture.y>18.26;
    float farGlass=corridor?0.:skyLab?smoothstep(41.,64.,length(delta)):smoothstep(23.,49.,length(delta));
    // Fresnel of air -> soda-lime glass, including multiple internal reflections
    // of a parallel sheet. Only the front-facing side of the closed mesh is drawn.
    vec3 facing=normalize(cross(dFdx(aperture),dFdy(aperture)));
    float mu=clamp(abs(dot(ray,facing)),.001,1.);
    float ct=sqrt(1.-(1.-mu*mu)/(1.52*1.52));
    float rs=(mu-1.52*ct)/(mu+1.52*ct);
    float rp=(1.52*mu-ct)/(1.52*mu+ct);
    float F=.5*(rs*rs+rp*rp);
    float sheetR=2.*F/(1.+F);
    float corona=smoothstep(-.12,.21,-ray.y+.056*sin(aperture.x*.52));
    float loss=.024/ct;
    diffuseColor.a=sheetR+(1.-sheetR)*mix(loss,.86,farGlass);
    diffuseColor.rgb=mix(vec3(.018,.037,.041),vec3(.053,.102,.119),corona);
   `).replace('#include <emissivemap_fragment>',`
    #include <emissivemap_fragment>
    totalEmissiveRadiance+=vec3(.034,.047,.056)*(.13+.82*corona)*farGlass*(1.-night);
    // A single local circuit drives near furniture and the distant proxy.
    vec2 lightAtPane=roomLux(aperture);
    float inset=fract(floorAt(aperture));
    float lintel=.65+.42*smoothstep(.13,.89,inset);
    float returned=.053*lightAtPane.y;
    totalEmissiveRadiance+=lightColour(aperture)*(returned*.55+farGlass*lightAtPane.x*lintel*.30);
   `);
 };
 mat.customProgramCacheKey=()=>i?'glass-lit':'glass-shade';
}
geo.roomGlow=geo.roomGlass=new T.BoxGeometry();
geo.deskLamp=new T.BoxGeometry();
geo.terrazzo=new T.BoxGeometry();
function kit(name,fn,depthScale=1){
 const old=part,s=scene.children.length,save=seed;
 part='室内模块/'+name;
 const offsets=Object.fromEntries(Object.entries(groups).map(([key,rows])=>[key,rows.length]));
 fn();
 const shapes={};
 for(const [key,rows] of Object.entries(groups)){
  const added=rows.splice(offsets[key]||0);
  if(depthScale!==1){
   const fit=new T.Matrix4().makeScale(1,1,depthScale);
   for(const [matrix] of added)matrix.premultiply(fit);
  }
  if(added.length)shapes[key]=added;
  if(!rows.length)delete groups[key];
 }
 const labels=scene.children.slice(s);
 for(const m of labels)scene.remove(m);
 teachingKits[name]={shapes,labels,geometry:mergeKit(shapes)};
 seed=save;part=old;
}
function mergeKit(shapes){
 const xyz=[],rgb=[],normal=[],ids=[],p=V(),n=V(),normalMat=new T.Matrix3();
 for(const [key,instances] of Object.entries(shapes)){
  const g=geo[key],a=g.attributes.position;
  if(!g.attributes.normal)g.computeVertexNormals();
  for(const [m,c] of instances){
   const base=xyz.length/3;normalMat.getNormalMatrix(m);
   for(let i=0;i<a.count;i++){
    p.fromBufferAttribute(a,i).applyMatrix4(m);
    n.fromBufferAttribute(g.attributes.normal,i).applyNormalMatrix(normalMat);
    xyz.push(p.x,p.y,p.z);normal.push(n.x,n.y,n.z);
    const k=key==='deskLamp'?2.45:1;
    rgb.push(c.r*k,c.g*k,c.b*k);
   }
   if(g.index)for(const j of g.index.array)ids.push(base+j);
   else for(let i=0;i<a.count;i++)ids.push(base+i);
  }
 }
 const g=new T.BufferGeometry();
 for(const [key,v] of Object.entries({position:xyz,normal,color:rgb}))g.setAttribute(key,new T.Float32BufferAttribute(v,3));
 g.setIndex(ids);return g;
}
function roomFinish(on,office=false){
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.62,metalness:.036});
 mat.onBeforeCompile=shader=>{
  shader.uniforms.night=classNight;
  shader.uniforms.terrazzoGrain=finishes.concrete_pavement;
  shader.vertexShader='varying vec3 roomPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nroomPoint=(instanceMatrix*vec4(position,1.)).xyz;');
  shader.fragmentShader='uniform float night;uniform sampler2D terrazzoGrain;varying vec3 roomPoint;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec3 at=roomPoint;
    float scatter=texture2D(terrazzoGrain,(at.xz+vec2(at.y*.84,at.y))*1.3).r;
    float along=${office?'5.385':'5.39'}-abs(at.x),across=${office?'4.035':'6.21'}-abs(at.z);
    float occlusion=.74+.26*smoothstep(.16,1.05,at.y);
    float meeting=min(min(along,across),3.32-at.y);
    float corner=1.-smoothstep(0.,.27,max(min(along,across),min(max(along,across),3.32-at.y)));
    occlusion*=1.-.21*corner;
    float penumbra=.5+.5*cos(at.z*2.14)*cos(at.x*1.83);
    float daylight=1.09-.156*smoothstep(-5.9,1.,at.z);
    float interiorLight=.93+.131*penumbra;
    occlusion*=mix(daylight,interiorLight,night);
    if(at.y<.025){
     vec2 tile=abs(fract(at.xz/.8)-.5);
     float gap=smoothstep(.492,.5,max(tile.x,tile.y));
     occlusion*=clamp(.35+scatter,.58,1.23)*(1.-.19*gap);
     float aisle=${office?'min(abs(abs(at.z)-.64),abs(abs(at.z)-2.98))':'abs(mod(at.z+1.063,2.126)-1.063)'};
     float span=1.-smoothstep(.62,1.,aisle);
     float shadow=1.-smoothstep(3.12,3.77,abs(${office?'at.x':'at.x'}));
     occlusion*=1.-.46*span*shadow;
     occlusion*=.72+.28*smoothstep(.03,.67,min(across,along));
    }else{
     occlusion*=.927+.14*scatter;
     float legs=1.-smoothstep(.24,.777,at.y);
     occlusion*=1.-.23*legs;
     if(at.y>3.1)occlusion*=.76+.12*penumbra;
    }
    diffuseColor.rgb*=occlusion;
   `).replace('#include <emissivemap_fragment>',`
    #include <emissivemap_fragment>
    float activeRoom=schoolPower(sWorld);
    float luminous=smoothstep(1.15,1.9,max(max(vColor.r,vColor.g),vColor.b));
    totalEmissiveRadiance+=lightColour(sWorld)*activeRoom*luminous*2.74;
   `);
 };
 mat.customProgramCacheKey=()=>(office?'office':'room')+(on?'-on':'-off');return mat;
}
const roomMaterials=[roomFinish(false),roomFinish(true)];
const officeMaterials=[roomFinish(false,true),roomFinish(true,true)];
function installOffice(wing,level,x=westOfficeX,z=teachingAxes[wing]+westOfficeZ){
 const y=level*floorH+.05;
 const on=staffOn(wing,level),name='教学楼 '+'ABCD'[wing];
 const office={name,number:'办公室 '+(level+1),wing,level,x,y,z,on,items:[]};
 officePlan.push(office);
 if(wing!==3)campusClocks.push([x,y+2.579,z-3.909,0,.163,name+' 办公室 '+(level+1)]);
 office.items.push([wing===3?'后栋办公室':on?'办公装修明':'办公装修暗',0,0,0]);
 staffPlaces.forEach(([u,v,a],i)=>office.items.push(['工位'+((floor(i/4)*3+i+wing+level)%4),u+(wing===3?.593:0),v,a]));
 furnish(office,officeMaterials);
}
function installRoom(wing,level,index,x=roomCentre(index),z=teachingAxes[wing]){
 const name='教学楼 '+'ABCD'[wing],number=100*(level+1)+index+1;
 const y=level*floorH+.05;
 const angle=index%2?PI:0,dir=index%2?-1:1;
 const on=paneGroup(name+'/教室 '+number,x,y+1.8,z)!=='pane';
 // Groups of ballasts differ slightly in output and colour, fixed per room.
 const variant=(wing*5+level*3+index*7)%13;
 const room={name,number,wing,level,index,x,y,z,dir,on,
  gain:.916+variant*.014,tint:((7*variant)%9-4)*.009,items:[]};roomPlan.push(room);
 campusClocks.push([x-5.227*dir,y+2.86,z,-dir,.181,name+' '+number]);
 function set(key,u=0,v=0,a=angle){room.items.push([key,u,v,a])}
 set(wing===3?'后栋室内装修':'室内装修',0,0,0);
 set(on?'顶灯明':'顶灯暗',0,0,0);
 const science=(index+wing+level)%2===0;
 room.track=science?'物化生':'史地政';
 const topics=science?['物理','化学','生物','数学']:['历史','地理','政治','语文'];
 room.topic=topics[(floor(index/2)+level+wing*3)%4];
 set('讲台'+room.topic);
 set('后墙');
 for(let row=0;row<6;row++){
  const advance=.044*sin(wing+index+row*3.5+level*1.9);
  for(let pair=-2;pair<=2;pair++){
   const drift=rand(-.063,.063);
   for(const side of [-1,1]){
    const variant=floor(rnd()*24);
    const u=-2.68+row*1.206+advance+rand(-.048,.048),v=pair*2.126+drift+side*.371+rand(-.012,.012);
    set('座位'+variant,dir*u,dir*v,angle+rand(-.037,.037));
   }
  }
 }
 furnish(room,roomMaterials);
}
function furnish({x,y,z,name,number,on,items:layout},materials){
 const node=new T.Group();node.position.set(x,y,z);node.name=name+' '+number;
 scene.add(node);
 const byKit={};
 for(const [key,u,v,a] of layout){
  const m=new T.Matrix4().makeRotationY(a);m.setPosition(u,0,v);
  (byKit[key]??=[]).push(m);
 }
 for(const [key,items] of Object.entries(byKit)){
  const {geometry,labels}=teachingKits[key];
  const inst=new T.InstancedMesh(geometry,materials[+on],items.length);
  items.forEach((m,i)=>inst.setMatrixAt(i,m));
  inst.userData.furniture=key.startsWith('座位')||key.startsWith('工位');
  inst.receiveShadow=true;node.add(inst);
  for(const label of labels)for(const matrix of items){
   const m=label.clone();m.applyMatrix4(matrix);
   if(!label.altPrint){
    label.altPrint=label.material.clone();
    roomPrints.push([label.material,label.altPrint,!!label.userData.projector]);
   }
   if(!on)m.material=label.altPrint;
   node.add(m);
  }
 }
 furnished.push(node);
}
const roomPrints=[];
function buildInteriors(){
 const saved=seed;seed=566701;
 for(let v=0;v<24;v++)kit('座位'+v,()=>deskSet(v));
 kit('室内装修',()=>lining(gallerySillLift));
 kit('后栋室内装修',lining);
 kit('顶灯明',()=>suspendedLights(true));
 kit('顶灯暗',()=>suspendedLights(false));
 for(const topic of ['数学','语文',...Object.keys(lessons)])kit('讲台'+topic,()=>teachingWall(topic));
 kit('后墙',rearWall);
 for(let v=0;v<4;v++)kit('工位'+v,()=>staffDesk(v),.896);
 for(const on of [false,true])kit(on?'办公装修明':'办公装修暗',()=>{
  unit('terrazzo',0,.005,0,10.75,.01,8.058,0xc9c6b9);
  box(0,3.346,0,10.75,.046,8.058,0xeeeae1);
  staffInterior(on);
 });
 kit('后栋办公室',rearOffice);
 for(let wing=0;wing<3;wing++)for(let level=0;level<4;level++){
  for(let r=0;r<6;r++)installRoom(wing,level,r);
  installOffice(wing,level);
 }
 for(let level=0;level<5;level++){
  for(let r=0;r<3;r++)installRoom(3,level,r,99+11*r,-67);
  installOffice(3,level,86.1,-70.22);
 }
 seed=saved;
 if(typeof fitIndoorView==='function')return;
 const old=scene.onBeforeRender;
 scene.onBeforeRender=function(renderer,sc,cam,...args){
  if(old)old.call(this,renderer,sc,cam,...args);
  for(const node of furnished){
   const p=node.position,d=p.distanceToSquared(cam.position);
   node.visible=d<52*52&&abs(p.y+1.65-cam.position.y)<13;
  }
 };
}
function lightRooms(t,load){
 classNight.value=t;
 for(const [a,b,screen] of roomPrints){
  if(screen){
   a.color.setScalar(.009+.49*load.projection);
   a.emissive.setRGB(.434,.454,.469).multiplyScalar(load.projection);
  }
 }
 roomGlass.opacity=.195+.096*t;
}

// Interior finishes sit against the reveals, clear of both exits.
function lining(southLift=0){
 const white=0xf0eee8,ceramic=0xe4e1d8,grey=0xbcbab1;
 unit('terrazzo',0,.005,0,10.795,.01,12.43,0xb4afa6);
 box(0,3.342,0,10.8,.052,12.46,white);
 for(const s of [-1,1]){
  const x=s*5.377;
  box(x,2.181,0,.058,2.29,12.43,white);
  box(x,.548,0,.061,1.096,12.43,ceramic);
  box(x-s*.036,.082,0,.026,.144,12.43,0x8b8680);
  for(let i=1;i<4;i++)box(x-s*.033,i*.273,0,.008,.007,12.43,grey);
  for(let i=-10;i<=10;i++)box(x-s*.033,.603,i*.575,.008,.91,.007,grey);
  // The north windows have sliding sashes. The south openings face the gallery.
  const z=s*6.202;
  const w=s>0?8.26:10.7,lift=s>0?southLift:0;
  box(0,.547+lift/2,z,w,1.084+lift,.04,ceramic);
  for(let k=1;k<(lift?5:4);k++)box(0,k*.266,z-s*.023,w,.007,.009,grey);
  for(let k=-9;k<=9;k++)if(abs(k*.575)<w/2)box(k*.575,.567+lift/2,z-s*.022,.007,.96+lift,.008,grey);
  box(0,.08,z-s*.036,w,.145,.059,0x898379);
  box(0,3.156,z,10.71,.304,.04,white);
  for(const hand of [-1,1]){
   const cx=hand*(s>0?2.13:2.75),width=s>0?3.46:3.9;
   box(cx,1.012+lift,z,width+.21,.07,.35,0xe6e3d8);
   if(s<0){
    box(hand*5.029,2.002,z,.664,1.92,.04,white);
    box(hand*.4,2.002,z,.802,1.92,.04,white);
   }else{
    box(hand*.4,2.021+lift/2,z,.8,1.97-lift,.04,white);
    box(hand*3.998,2.021+lift/2,z,.26,1.97-lift,.04,white);
    box(hand*5.253,1.502,z,.208,3,.04,white);
    // Natural timber panels, inside door pull and vision panel.
    const X=hand*doorOffset;
    for(const k of [-1,1])box(X+k*.503,1.49,6.227,.071,2.98,.145,0xb59169);
    box(X,2.29,6.229,1.068,.089,.135,0xb28e68);
    // The leaf, vision panel and inner lever are built on the open hinge in classBay.
   }
   // Pulls and latches on the inner face.
   for(const off of [-.5,.5]){
    box(cx+off*width,2.024+lift/2,z+s*.11,.05,1.913-lift,.15,0xc0bfb5);
    box(cx+off*(width-.14),1.515+lift,z+s*.05,.028,.27,.049,0x8c8d86);
   }
  }
 }
 for(const x of [-3.48,.29,3.61])box(x,3.201,0,.253,.256,12.38,0xf0efe8);
 // Gathered linen, with actual flutes tapering into a tie.
 beam([-5.23,3.096,-6.043],[5.23,3.096,-6.043],.022,0x878580,'steelRod');
 for(const x of [-4.72,-.576,.576,4.72]){
  const c=0xc8beaa,s=Math.sign(x),towards=abs(x)>1?s:-s;
  for(let j=0;j<9;j++){
   const dx=(j-4)*.069,q=-5.993+cos(j*2.74)*.038;
   const a=x+dx,b=x+dx*.36+towards*.085;
   const drop=Math.atan2(a-b,1.792);
   box((a+b)*.5,2.184,q,.084,1.805,.072,j%2?c:0xdbd2bd,0,0,-drop);
   box((b+x+dx*.62)*.5,1.129,q,.081,.354,.068,c,0,0,Math.atan2(x+dx*.62-b,.354));
  }
  box(x+towards*.085,1.313,-5.983,.328,.067,.18,0x958569);
 }
 for(const x of [-.17,.17])box(x,1.972,-6.166,.026,1.53,.037,0x876a4d);
 const scroll=canvas(160,736);scroll.fillStyle='#ede6c8';scroll.fillRect(0,0,160,736);
 scroll.font='62px KaiTi,serif';scroll.fillStyle='#3f3a30';scroll.textAlign='center';
 [...'学而不思则罔'].forEach((s,i)=>scroll.fillText(s,80,117+i*102));
 surface(scroll,0,1.981,-6.124,.331,1.516);
 for(let h of [1.22,2.746])box(0,h,-6.137,.41,.041,.051,0x997450);
}
function suspendedLights(on){
 const lamp=on?'deskLamp':'box',metal=0xc9cbc8;
 // 12 louvred pendants on paired suspension wires.
 for(const x of [-2.67,.92,3.97])for(const z of [-4.37,-1.51,1.51,4.37]){
  for(const s of [-1,1]){
   cyl(x,3.112,z+s*.48,.008,.416,0x726b62);
   cyl(x,3.304,z+s*.48,.038,.025,metal);
   box(x+s*.14,2.862,z,.023,.067,1.277,0xa4a9a4);
  }
  box(x,2.895,z,.294,.055,1.285,metal);
  unit(lamp,x,2.853,z,.246,.034,1.221,on?0xfffef5:0xa7a9a6);
  for(let i=-6;i<=6;i++)box(x,2.824,z+i*.095,.281,.024,.012,0xa7acae);
 }
 for(let z of [-1.94,1.94]){
  box(-4.792,2.899,z,.114,.082,2.47,0xe7e7df);
  unit(lamp,-4.799,2.841,z,.077,.045,2.39,ivory);
  for(let s of [-1,1])cyl(-4.792,3.125,z+s*.947,.009,.391,0x827e75);
 }
 for(const x of [-1.633,2.39])for(const z of [-3.02,3.02]){
  cyl(x,3.118,z,.022,.397,0xb3afa8);
  cyl(x,3.258,z,.089,.12,ivory);
  cyl(x,2.882,z,.145,.139,0xd2c9b5);
  cyl(x,2.822,z,.139,.019,0x888274);
  cyl(x,2.791,z,.117,.044,0xe8dfc9);
  for(let j=0;j<3;j++){
   const a=j*TAU/3+x*z;
   box(x+sin(a)*.405,2.874,z+cos(a)*.405,.126,.021,.617,0xb9b299,a,0,.127);
   box(x+sin(a)*.144,2.876,z+cos(a)*.144,.056,.023,.133,0x928f81,a);
  }
 }
 // Four-way cassette with grille, insulated pipe and exposed hangers.
 box(-.559,3.149,0,.917,.285,.887,0xa0a09a);
 box(-.559,2.984,0,1.039,.088,1.027,0xd5cfb9);
 box(-.559,2.924,0,.708,.054,.712,0x7b786e);
 for(let s of [-1,1]){
  box(-.559+s*.418,2.938,0,.069,.018,.715,0x44463f);
  box(-.559,2.938,s*.418,.715,.018,.069,0x44463f);
  for(let t of [-1,1])cyl(-.559+s*.469,3.154,t*.454,.011,.33,0x77756c);
 }
 for(let j=-11;j<=11;j++)box(-.559+j*.029,2.893,0,.013,.011,.684,0xd6d0b9);
 beam([-.608,3.183,-.42],[-.608,3.183,-6.23],.061,0x9c9c95);
 beam([-.38,3.187,-.42],[-.38,3.187,-6.23],.028,0xd3cfc7);
}

// Original chalk diagrams and print, based on the assembly visible in J02 and J04.
function teachingWall(topic){
 const brass=0xaf945e,ink=0x353c3b,red=0x982321;
 const front=(c,x,y,z,w,h)=>surface(c,x,y,z,w,h,PI/2);
 const font=(c,size,col,f='Microsoft YaHei')=>{c.font=size+'px '+f+', sans-serif';c.fillStyle=col;c.textAlign='center'};
 box(-4.587,.084,0,1.51,.154,7.654,0xb0a591);
 box(-3.824,.156,0,.054,.035,7.661,0xa59c82);
 box(-5.284,1.604,0,.132,1.653,7.235,ink);
 for(let h of [.776,2.435])box(-5.197,h,0,.189,.052,7.35,brass);
 for(let z of [-3.61,-1.413,1.413,3.61])box(-5.184,1.602,z,.123,1.643,.049,brass);
 for(let s of [-1,1]){
  box(-5.182,1.61,2.511*s,.052,1.571,2.136,0x2b5746);
  const c=canvas(776,570);
  c.fillStyle='#26463f';c.fillRect(0,0,776,570);
  chalkLesson(c,topic,s);
  front(c,-5.153,1.61,s*2.512,2.134,1.558).userData.ink='slate';
 }
 const screen=canvas(1280,710),grad=screen.createLinearGradient(0,0,1280,710);
 if(lessons[topic])slideLesson(screen,topic);
 else if(topic==='数学'){
 grad.addColorStop(0,'#204b60');grad.addColorStop(1,'#102b3d');screen.fillStyle=grad;screen.fillRect(0,0,1280,710);
 screen.strokeStyle='#b6ddd713';screen.lineWidth=1;
 for(let i=0;i<1280;i+=40){screen.beginPath();screen.moveTo(i,0);screen.lineTo(i,710);screen.moveTo(0,i);screen.lineTo(1280,i);screen.stroke()}
 font(screen,41,'#f8faf6');screen.fillText('直线与圆的位置关系',640,75);
 [[265,204,'相离    d > r'],[640,142,'相切    d = r'],[1015,73,'相交    d < r']].forEach(([x,d,t])=>{
  screen.lineWidth=4;screen.strokeStyle='#b4efe6';screen.beginPath();screen.arc(x,376,142,0,TAU);screen.stroke();
  screen.strokeStyle='#f7ca64';screen.beginPath();screen.moveTo(x-177,376-d);screen.lineTo(x+177,376-d);screen.stroke();
  screen.setLineDash([10,6]);screen.beginPath();screen.moveTo(x,376);screen.lineTo(x,376-d);screen.stroke();screen.setLineDash([]);
  font(screen,29,'#f9e8b1');screen.fillText('O',x,400);screen.fillText(t,x,613);
 });
 }else if(topic==='语文'){
  grad.addColorStop(0,'#ece8d5');grad.addColorStop(1,'#bdd4cb');screen.fillStyle=grad;screen.fillRect(0,0,1280,710);
  for(let i=0;i<3;i++){
   screen.beginPath();screen.moveTo(0,710);
   for(let x=0;x<=1280;x+=4)screen.lineTo(x,514+60*i+66*sin(x/103+1.8*i)+22*sin(x/37+2*i)+6*sin(x/7));
   screen.lineTo(1280,710);screen.fillStyle='#3e787425';screen.fill();
  }
  font(screen,70,'#222f32','KaiTi');screen.fillText('登 高',640,112);
  font(screen,31,'#90412f');screen.fillText('唐  ·  杜甫',640,173);
  font(screen,49,'#1c3035','KaiTi');
  ['风急天高猿啸哀，渚清沙白鸟飞回。','无边落木萧萧下，不尽长江滚滚来。','万里悲秋常作客，百年多病独登台。','艰难苦恨繁霜鬓，潦倒新停浊酒杯。'].forEach((line,i)=>screen.fillText(line,640,286+90*i));
 }else{
  grad.addColorStop(0,'#273337');grad.addColorStop(.48,'#192224');grad.addColorStop(1,'#0e1619');
  screen.fillStyle=grad;screen.fillRect(0,0,1280,710);
 }
 box(-5.148,1.603,0,.148,1.658,2.919,0x20242a);
 front(screen,-5.066,1.605,0,2.803,1.555).userData.projector=true;
 box(-5.088,.766,0,.285,.047,7.26,brass);
 for(let k=0;k<8;k++)box(-4.998,.802,rand(-3.38,3.38),.015,.015,.082,k%2?ivory:0xd5ba72);
 box(-5.048,.841,-2.87,.112,.091,.207,0x46484f);
 // Wall clock, the national flag printed above the board, and the classroom poster.
 const face=canvas(320),a=160;
 face.fillStyle='#303133';face.beginPath();face.arc(a,a,158,0,TAU);face.fill();
 face.fillStyle='#f2eede';face.beginPath();face.arc(a,a,138,0,TAU);face.fill();
 font(face,31,'#25231e','Arial');
 for(let i=1;i<=12;i++)face.fillText(i,a+108*sin(PI*i/6),a+10-108*cos(PI*i/6));
 face.fillStyle='#312f2c';face.beginPath();face.arc(160,160,11,0,TAU);face.fill();
 unit('round',-5.302,2.86,0,.252,.092,.252,0x373539,0,0,PI/2);
 front(face,-5.247,2.86,0,.504,.504);
 const flag=canvas(600,400);flag.fillStyle='#c22123';flag.fillRect(0,0,600,400);flag.fillStyle='#ffd54d';
 for(const [x,y,r] of [[100,100,60],[200,40,20],[240,80,20],[240,140,20],[200,180,20]]){
  flag.beginPath();
  for(let i=0;i<10;i++){const q=i*PI/5+(r===60?-PI/2:Math.atan2(100-y,100-x)),v=r*(i%2?.382:1);flag.lineTo(x+v*cos(q),y+v*sin(q))}
  flag.closePath();flag.fill();
 }
 front(flag,-5.323,2.854,1.121,1.087,.724);
 const board=canvas(760,425);board.fillStyle='#aa2021';board.fillRect(0,0,760,425);
 font(board,57,'#fbe08e');
 ['富强 民主 文明 和谐','自由 平等 公正 法治','爱国 敬业 诚信 友善'].forEach((v,i)=>board.fillText(v,380,116+112*i));
 front(board,-5.323,2.854,-1.121,1.299,.724);
 for(let s of [-1,1]){
  box(-5.176,2.61,s*3.784,.32,.46,.299,0x252629);
  box(-5.011,2.61,s*3.784,.019,.415,.263,0x17181b);
  box(-4.99,2.49,s*3.784,.017,.016,.032,red);
  box(-5.307,2.989,s*3.769,.028,.642,.034,0xd4d2c9);
 }
 for(let s of [-1,1]){
  const m=wallSchedule(topic,s>0);
  // The timetable is a sheet held by taped corners. The duty list is a small chalk slate.
  const paper=s>0,w=paper?.656:.841,h=w*607/576,z=s*4.474;
  const depth=paper?.013:.037;
  box(-5.346+depth/2,1.72,z,depth,h+.032,w+.032,paper?0xb4aca0:0x765946);
  front(m,-5.344+depth,1.72,z,w,h).userData.ink=paper?'paper':'slate';
  for(const j of [-1,1]){
   if(paper)box(-5.328,1.72+h*.5-.022,z+j*(w*.5-.045),.004,.033,.084,0xd6cbb1,0,.093*j);
   else cyl(-5.287,1.72+h*.5-.029,z+j*(w*.5-.035),.009,.015,0x969181);
  }
 }
 // Teaching console with an inset worktop, rack, keyboard and microphone.
 box(-4.416,.645,.112,.729,.956,1.939,0xbcb8ac);
 box(-4.416,1.137,.112,.815,.081,2.064,0x847364);
 box(-4.416,1.185,.112,.749,.024,1.988,0xc9c7bd);
 box(-4.038,.661,-.416,.04,.757,.711,0x757570);
 for(let k=0;k<11;k++)box(-4.011,.473+k*.027,-.416,.014,.011,.59,0x46484b);
 box(-4.432,1.218,.09,.17,.022,.414,0x313539);
 for(let k=0;k<4;k++)box(-4.492+k*.039,1.232,.09,.02,.009,.383,0x52585b);
 for(let j=0;j<4;j++)box(-4.382,1.208+.024*j,.716,.284,.024,.182,j%2?0xdbc397:ivory,.13*j);
 beam([-4.34,1.203,-.733],[-4.34,1.489,-.733],.012,ink);
 beam([-4.34,1.489,-.733],[-4.524,1.571,-.633],.014,ink);
 orb(-4.547,1.575,-.62,.031,.036,ink);
}
function rearWall(){
 box(5.268,1.73,0,.143,1.558,6.141,0x9c8059);
 box(5.183,1.73,0,.038,1.475,6.045,0x305144);
 const c=canvas(1440,320);
 c.fillStyle='#305144';c.fillRect(0,0,1440,320);c.strokeStyle='#dcd599';c.lineWidth=3;c.strokeRect(16,16,1408,288);
 c.fillStyle='#f4e7ac';c.font='88px KaiTi, serif';c.textAlign='center';c.fillText('乐学笃行       慎思致远',720,186);
 for(let i=0;i<1750;i++){c.fillStyle='#dbe4bd16';c.fillRect(rnd()*1440,rnd()*320,rand(2,11),1)}
 surface(c,5.161,1.73,0,6.02,1.4,-PI/2).userData.ink='slate';
 for(const z of [-2.08,0,2.08]){
  box(5.072,.43,z,.505,.85,2.02,0xb3a089);
  for(const s of [-1,1]){
   box(4.808,.431,z+s*.49,.033,.788,.962,0xd6c9b4);
   box(4.773,.619,z+s*.083,.065,.088,.028,0x696762);
  }
  for(let j=0;j<6;j++)box(5.018,.869+j*.027,z+.45,.31,.026,.222,j%2?ivory:0x67817c,.08*j);
 }
}
