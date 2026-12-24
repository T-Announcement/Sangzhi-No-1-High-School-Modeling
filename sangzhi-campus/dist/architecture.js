'use strict';
// Metres, Y up. The third entry in each batch is a Blender part, ignored by WebGL.
const ivory=0xf5f3e9, peach=0xe9b68e, sand=0xe39776, stone=0xc8c8c0,
 slate=0x566371, glass=0x466279, bright=0x809bab, shadow=0x334252, red=0xae4136;
// Identical prints share GPU storage. Each mesh still has its own position
// and night tint. Keep the same canvas for Blender's high-resolution export.
const printedMaps=new Map();
function printedMap(key,draw){
 if(!printedMaps.has(key))printedMaps.set(key,texture(draw()));
 return printedMaps.get(key);
}
function surface(ctx,x,y,z,w,h,rot=0){
 const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({
  map:ctx.isTexture?ctx:texture(ctx),transparent:true,side:T.DoubleSide,alphaTest:.05}));
 if(ctx===sealCanvas)finishesReady.then(()=>{m.material.map.needsUpdate=true});
 m.userData.ink='print';
 m.position.set(x,y,z);m.rotation.y=rot;place(m);return m;
}
function sign(text,x,y,z,w,h,rot=0,bg='#963c35',ink='#ffedb0',vertical=false){
 const key=JSON.stringify([text,w,h,bg,ink,vertical]);
 const map=printedMap(key,()=>{
  const c=canvas(vertical?144:Math.min(3072,Math.round(160*w/h)),vertical?Math.round(144*h/w):160);
  c.fillStyle=bg;c.fillRect(0,0,c.canvas.width,c.canvas.height);
  c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle';
  c.font=vertical?'bold '+Math.min(128,Math.floor(c.canvas.height*.95/[...text].length))+'px KaiTi, STKaiti, serif':'bold 119px STZhongsong,"Microsoft YaHei",serif';
  if(vertical)[...text].forEach((t,i)=>c.fillText(t,72,c.canvas.height*(i+.5)/text.length));
  else c.fillText(text,c.canvas.width/2,84,c.canvas.width*.98);
  return c;
 });
 surface(map,x,y,z,w,h,rot);
}
function beam(a,b,r,c,k='post'){
 const p=V(...a),q=V(...b),v=q.clone().sub(p);
 const rot=new T.Quaternion().setFromUnitVectors(V(0,1,0),v.clone().normalize());
 (groups[k]??=[]).push([new T.Matrix4().compose(p.lerp(q,.5),rot,V(r,v.length(),r)),new T.Color(c),part]);
}
// Short tangential segments, leaving a real opening behind a curved fascia.
function arc(x,y,z,r,h,d,c,start=-PI,end=PI,n=64,kind='box'){
 const da=(end-start)/n;
 for(let i=0;i<n;i++){
  const a=start+(i+.5)*da;
  unit(kind,x+r*sin(a),y,z+r*cos(a),2*(r+d*.5)*Math.tan(da/2),h,d,c,a);
 }
}
// A closed triangular end under a pitched roof, shared by the long blocks
// and the narrower projecting offices. The local ridge runs along X.
function gablePair(x,y,z,w,h,d,c){
 if(!geo.gable){
  const points=[[-.5,0,-.5],[-.5,0,.5],[-.5,1,0],[.5,0,-.5],[.5,0,.5],[.5,1,0]];
  const faces=[0,1,2,5,4,3,0,3,4,0,4,1,1,4,5,1,5,2,2,5,3,2,3,0];
  const g=geo.gable=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(faces.flatMap(i=>points[i]),3));
  g.computeVertexNormals();
 }
 for(const s of [-1,1])unit('gable',x+s*(w*.5-.079),y,z,.156,h,d,c);
}
function roof(x,y,z,w,d,pitched=false){
 box(x,y,z,w+1,.37,d+1,ivory);
 if(pitched){
  gablePair(x,y+.155,z,w,.57+d*.25*Math.tan(.16),d,0xc8c2b6);
  for(let s of [-1,1]){
   box(x,y+.78,z+s*d*.25,w+1.24,.22,d*.54+.48,slate,0,s*.16);
   for(let k=-w/2;k<w/2;k+=2)box(x+k,y+.91,z+s*d*.25,.055,.06,d*.54+.45,0x73808b,0,s*.16);
  }
  box(x,y+1.45,z,w+1.3,.19,.41,stone);
 }else{
  box(x,y+.21,z,w-.4,.14,d-.4,0x858989);
  for(let s of [-1,1]){
   box(x,y+.54,z+s*(d/2-.12),w,.79,.26,stone);
   box(x+s*(w/2-.12),y+.54,z,.28,.79,d,stone);
  }
  for(let j=-w/2+4;j<w/2;j+=5)box(x+j,y+.31,z,.07,.07,d-.8,0x697578);
 }
}
const floorH=3.65;
// Recessed aluminium frames. Doors and their transoms never share a sill with a window.
function windowBay(x,y,z,s,w,h,cols,c,curtain=false,clear=false){
 const trim=0xb9b9ad, dark=0x514d48;
 const bar=(dx,dy,dz,b,l,d,col)=>box(x+dx,y+dy,z+s*dz,b,l,d,col);
 if(!clear)bar(0,0,-.16,w+.08,h+.07,.06,dark);
 unit(clear==='school'?'roomGlass':clear?'skylight':'pane',x,y,z-.103*s,w-.045,h-.05,clear?.009:.038,c);
 for(const k of [-1,1]){
  bar(k*(w-.05)*.5,0,-.038,.063,h,.115,trim);
  bar(0,k*(h-.05)*.5,-.038,w,.061,.115,trim);
 }
 bar(0,h*.5-.48,-.025,w,.054,.11,trim);
 for(let k=1;k<cols;k++)bar((k/cols-.5)*w,0,-.033,.046,h,.115,trim);
 bar(0,-h*.5-.04,.015,w+.17,.085,.34,0xc5bba8);
 if(curtain){
  for(let k=0;k<5;k++)bar(-.5*w+.085+k*.068,-.237,-.068,.069,h-.58,.022,k%2?0x828178:0xa29d93);
 }
}
// The left and right door of one room both face its south gallery.
const roomPitch=11,roomLeft=61.5,roomCentre=i=>roomLeft+(i+.5)*roomPitch;
const classroomDoorInset=.83,doorOffset=roomPitch/2-classroomDoorInset;
// The three gallery blocks have a higher south sill. Retain the lintel
// aligned with the door transoms, below the beams and corridor services.
const gallerySillLift=.30;
function classBay(a,base,edge,step,index,level,rear=false,school=false,lift=0){
 const start=a-step/2,dh=2.34,dir=rear?-1:1;
 const local=u=>start+(rear?step-u:u);
 const fill=(l,r,y,h,col)=>unit(school&&y<1?'ceramic':'box',local((l+r)/2),base+y,edge-.14,r-l,h,.28,col);
 const pier=(l,r)=>{
  fill(l,r,.54,1.08,0xdad5ca);fill(l,r,2.365,2.57,0xe7a377);
  box(local((l+r)/2),base+.09,edge+.012,r-l,.18,.025,0x84786f);
 };
 const lo=1.64,hi=step-.4;
 pier(0,.31);
 {
  pier(1.35,lo);
  const u=local(classroomDoorInset);
  if(school){
   spaces.door(0,u,edge-.236,base+.05,1.04,1,'wood',-dir,'',2.282);
   for(const k of [-1,1])box(u+k*.506,base+1.53,edge-.038,.072,3.06,.161,0x795840);
   box(u,base+dh,edge-.028,1.04,.078,.13,0x735239);
   windowBay(u,base+2.721,edge,1,.94,.66,2,0x38454b,false,'school');
  }else{
  unit('timber',u,base+1.175,edge-.124,.97,2.33,.073,school?0xc9aa7d:0xa9805a);
  for(let k of [-1,1])box(u+k*.5,base+1.53,edge-.03,.066,3.06,.125,0x76553c);
  box(u,base+dh,edge-.028,1.04,.078,.13,0x735239);
  windowBay(u,base+2.721,edge,1,.94,.66,2,0x38454b,false,school&&'school');
  unit('pane',u,base+1.88,edge-.077,.58,.5,.012,0x3f4c4b);
  for(let t of [.55,1.22])box(u,base+t,edge-.081,.78,.5,.023,0x96704b);
  box(u+dir*.36,base+1,edge-.021,.058,.25,.066,stone);
  box(u+dir*.296,base+1.04,edge+.02,.18,.038,.046,slate);
  if(!school)box(u+dir*.68,base+2.14,edge+.017,.21,.66,.044,0x32495a);
  }
  fill(.31,1.35,3.354,.592,0xe7a377);
 }
 pier(hi,step);
 fill(lo,hi,.543+lift/2,1.086+lift,0xdfd9cf);
 box(local((lo+hi)/2),base+.088,edge+.012,hi-lo,.176,.025,0x837d76);
 fill(lo,hi,3.355,.59,0xe7a377);
 windowBay(local((lo+hi)/2),base+2.074+lift/2,edge,1,hi-lo,1.972-lift,3,
  [0x354649,0x495655,0x39484e,0x35424f][(level+index*3)%4],!school&&(level+index)%3===0,school&&'school');
}
// A folded canopy has alternating ribs and hollows, with a narrow waist
// at the retaining strap. The profile runs from handle to ferrule.
function umbrellaFold(profile,flutes){
 const g=new T.CylinderGeometry(1,1,1,16,profile.length-1);
 const p=g.getAttribute('position');
 for(let i=0;i<p.count;i++){
  const t=.5-p.getY(i),row=Math.round(t*(profile.length-1));
  const x=p.getX(i),z=p.getZ(i);
  const crease=Math.round(Math.atan2(x,z)*8/PI)%2!==0;
  const r=profile[row]*(crease?flutes:1);
  p.setXYZ(i,x*r,p.getY(i),z*r);
 }
 const folded=g.toNonIndexed();folded.computeVertexNormals();return folded;
}
geo.foldedUmbrella=umbrellaFold([1,.887,.655,.663,.497,.303,.139],.772);
geo.travelUmbrella=umbrellaFold([.81,1,.904,.815,.89,.742,.495],.909);
geo.sleevedUmbrella=umbrellaFold([.671,1,.908,.773,.633,.425,.291],.951);
// Both the bent grip and the wrist cord loop over the horizontal hook.
function gripTube(points,r){
 return new T.TubeGeometry(new T.CatmullRomCurve3(points.map(([x,y])=>V(x,y,0))),17,r,7,false);
}
geo.bentGrip=gripTube([[.033,1.417],[.033,1.553],[.029,1.597],[0,1.617],[-.028,1.605],[-.034,1.562]],.014);
geo.umbrellaCord=gripTube([[-.007,1.517],[-.021,1.576],[-.014,1.60],[0,1.608],[.014,1.60],[.021,1.576],[.007,1.517]],.0045);
function umbrellaRack(x,y,front){
 // All lengths and offsets refer to the same vertical shaft, including
 // the part inside the cloth. No unconnected pieces at the tapered end.
 const z=front+.134;
 unit('steel',x,y+1.591,front+.037,.712,.073,.027,0x9a9d9a);
 for(const s of [-1,1]){
  const u=x+s*.312;
  box(u,y+1.591,front+.012,.055,.064,.026,gun);
  beam([u,y+1.591,front+.048],[u,y+1.591,front+.056],.011,zinc,'steelRod');
 }
 for(let k=0;k<4;k++){
  const u=x+(k-1.5)*.15;
  unit('steel',u,y+1.597,front+.111,.019,.017,.13,gun);
  unit('steel',u,y+1.627,front+.169,.016,.074,.015,zinc);
  if(rnd()>.39)continue;
  const v=rnd(),kind=floor(v*4),hook=kind===0,short=kind===2;
  const tone=pick([0x395274,0x434b56,0x526e7f,0x812d45,0x79936e,0xc69b74,0x526358,0x9980a3,0x34313b]);
  const handle=hook&&v<.12?0x93613d:0x373638;
  const L=[.72,.61,.338,.537][kind]+(v*4-kind)*.082;
  const X=u+(hook?.033:0),top=y+1.394,bottom=top-L;
  const r=[.053,.058,.051,.056][kind];
  const trim=kind%2?0xcac4af:0x323944;
  if(hook){
   unit('bentGrip',u,y,z,1,1,1,handle);
   cyl(u-.034,y+1.56,z,.015,.011,trim);
  }else{
   unit('umbrellaCord',u,y,z,1,1,1,handle);
   cyl(X,y+1.47,z,.021,.12,handle);
   cyl(X,y+1.515,z,.022,.012,trim);
  }
  cyl(X,(bottom+y+1.443)*.5,z,.008,y+1.443-bottom,0x8e9395);
  cyl(X,top+.01,z,.023,.03,trim);
  unit(short?'travelUmbrella':kind===3?'sleevedUmbrella':'foldedUmbrella',
       X,top-L/2,z,r,L,r,tone,v*PI);
  const band=short?.903:kind===3?.856:.758;
  unit('post',X,top-L*.5,z,r*band,.033,r*band,trim);
  box(X,top-L*.5,z+r*band,.026,.021,.008,tone);
  cyl(X,bottom-(short?.009:.027),z,short?.026:.014,short?.034:.077,handle);
 }
}
geo.timber=new T.BoxGeometry();
geo.steel=new T.BoxGeometry();
geo.steelRod=new T.CylinderGeometry(1,1,1,10);
geo.canopy=new T.CylinderGeometry(1,.57,1,48);
geo.hip=new T.CylinderGeometry(.015,1,1,4);geo.hip.rotateY(PI/4);

// The gap in the user's third view is between the science wing and the rear
// block. Both landings are hollow. The transverse passage meets the existing
// four-storey north/south walk at (56.75, -58.75) on the lower two levels only.
function scienceLanding(name,west,east,z,d,h,color,farSide){
 const w=east-west,x=(west+east)*.5,north=z-d/2,front=z+d/2,back=-61,top=2*floorH;
 part=name+'/东廊接入门厅';
 box(x,h/2,(north+back)/2,w,h,back-north,color);
 box(x,(h+top)/2,(back+front)/2,w,h-top,front-back,color);
 box(x,.53,north,w,1.06,.15,stone);
 for(let f=0;f<2;f++){
  const y=floorH*f;
  box(x,y-.09,(back+front)/2,w,.28,front-back,0xbdb8ae);
  box(x,y+3.37,(back+front)/2,w,.27,front-back,0xeee9de);
  // Low wall facing the courtyard, with clear bays above the railing.
  box(x,y+.437,front-.12,w,.774,.24,peach);
  box(x,y+.854,front-.12,w,.061,.285,ivory);
  box(x,y+1.134,front-.12,w,.062,.065,slate);
  for(let j=0;j<12;j++)box(west+w*(j+.5)/12,y+1,front-.12,.045,.26,.044,slate);
  for(let j=0;j<=2;j++)box(west+.17+(w-.34)*j/2,y+1.71,front-.17,.34,3.35,.34,ivory);
  box(x,y+.54,back+.026,w,1.06,.052,0xdcd5c6);
  box(x,y+.12,back+.066,w,.14,.057,0x8f7f73);
  for(const j of [-1,1]){
   const u=x+j*w*.24;
   windowBay(u,y+2.03,back+.22,1,2.22,1.79,3,0x53616a);
   box(u,y+3.2,-58.75,1.54,.092,.28,zinc);
   unit('strip',u,y+3.135,-58.75,1.43,.043,.206,ivory);
  }
  if(farSide){
   // The last wall turns back onto a pair of glazed inner doors, well
   // beyond the west opening. Do not cap the gallery itself with a box.
   for(const k of [-1,1]){
    unit('pane',east-.044,y+1.42,-58.75+k*.606,.048,2.65,1.16,shadow);
    box(east-.096,y+1.412,-58.75+k*1.21,.14,2.73,.088,stone);
    box(east-.11,y+1.398,-58.75+k*.042,.13,2.702,.07,stone);
    box(east-.169,y+1.22,-58.75+k*.14,.071,.452,.057,zinc);
   }
   box(east-.1,y+2.78,-58.75,.149,.095,2.53,stone);
   // Offset between the two building fronts, with a closed return
   // outside the full clear width of the transverse link.
   box(west+.12,y+1.7,(front-56.5)/2,.24,3.3,front+56.5,ivory);
  }
 }
}

function scienceCrossing(){
 const lo=70.5,hi=80.5,x=(lo+hi)/2,z=-58.75;
 const metal=0x727777;
 rect(x,z,hi-lo+1.2,5.45,'#c4bbae');
 for(let f=0;f<2;f++){
  part='科技楼东连廊/通行层 '+(f+1);
  const y=f*floorH;
  box(x,y-.09,z,10,.28,4.5,0xbcb5a8);
  for(const s of [-1,1]){
   const edge=z+s*2.135;
   box(x,y-.085,edge,10,.263,.264,ivory);
   box(x,y+.437,edge,10,.78,.199,0xe6aa80);
   box(x,y+.87,edge,10,.086,.232,ivory);
   for(let t=0;t<4;t++){
    const u=70.68+t*(10-.36)/3;
    box(u,y+1.7,edge,.36,3.43,.36,ivory);
    box(u,y+.438,edge,.394,.82,.408,stone);
    if(t===3)continue;
    for(let k=1;k<=12;k++)box(u+k*(10-.36)/39,y+1.014,edge,.029,.276,.029,metal);
   }
   beam([lo,y+1.16,edge],[hi,y+1.16,edge],.038,metal,'steelRod');
   box(x,y+3.265,edge,10,.32,.337,ivory);
   box(x,y+.053,edge-.37*s,9.99,.006,.116,0x908074);
  }
  for(let j=-1;j<=1;j++){
   const u=x+j*3.214;
   box(u,y+3.31,z,.208,.216,4.06,ivory);
   box(u,y+3.165,z,.273,.08,1.43,metal);
   unit('strip',u,y+3.102,z,.208,.047,1.36,ivory);
   lightAt(u,y+2.93,z,38,0xfff4de,1.5,'东连廊顶灯');
  }
  for(const u of [lo+.19,hi-.19])box(u,y+.053,z,.087,.006,3.97,0x746b64);
 }
 part='科技楼东连廊/防水顶板';
 box(x,7.236,z,10,.312,4.97,ivory);
 box(x,7.435,z,9.985,.112,4.84,0x838787);
 for(const s of [-1,1]){
  box(x,7.55,z+2.36*s,10,.256,.173,0xb2a998);
  box(x,7.69,z+2.36*s,10,.041,.218,zinc);
  const u=x+s*4.72;
  cyl(u,3.77,z+2.42*s,.064,7.51,0x998e80);
  for(let y of [.63,3.11,4.22,6.68])cyl(u,y,z+2.42*s,.081,.046,metal);
 }
}

function block(name,x,z,w,d,n,color,style){
 const h=n*floorH, front=z+d/2, bays=style==='school'?12:Math.round((w-2)/4.6), step=(w-2)/bays;
 const school=style==='school', dorm=style==='dorm', gallery=school||dorm||style==='canteen';
 part=name+'/墙体';
 rect(x,z,w+3,d+4,'#d0ccc0');
 if(school){
  // Each floor is built from a slab and six separate rooms, including the cross walls.
  for(let k of [-1,1]){
   box(x+k*(w/2-.5),h/2,front-.14,1,h,.28,color);
   box(x+k*(w/2-.13),h/2,z,.26,h,d-.56,color);
  }
  for(let j=0;j<n;j++){
   const y=j*floorH;
   part=name+'/第'+(j+1)+'层楼板';
   box(x,y-.09,z,w,.28,d,0xcac2b5);
   unit('walkTile',x,y+.025,front+1.306,w,.05,2.612,0xcac4b4);
   for(let r=0;r<6;r++){
    const cx=roomCentre(r),back=z-d/2;
    part=name+'/教室 '+(100*(j+1)+r+1);
    if(r)box(cx-roomPitch/2,y+1.76,z,.18,3.42,d-.56,0xe4dece);
    for(let s of [-1,1])classBay(cx+s*step/2,y,front,step,2*r+(s+1)/2,j,s>0,true,gallerySillLift);
    // North wall with two real window openings.
    box(cx,y+.547,back+.14,roomPitch,1.094,.28,color);
    box(cx,y+3.33,back+.14,roomPitch,.64,.28,color);
    for(let s of [-1,1]){
     const X=cx+s*2.75;
     for(let k of [-1,1])box(X+k*2.35,y+2.04,back+.14,.8,1.94,.28,color);
     windowBay(X,y+2.04,back,-1,3.9,1.94,4,glass,false,'school');
     if(s===1&&(j+r)%2===0){
      box(X+1.36,y+.57,back-.39,.93,.56,.51,stone);
      box(X+1.36,y+.57,back-.66,.65,.39,.04,0x899196);
     }
    }
    if(r===0||r===5)box(cx+(r?1:-1)*5.82,y+1.736,z,.821,3.43,12.437,0xebe6de);
   }
  }
  part=name+'/外廊线槽';
  for(let f=0;f<4;f++){
   const y=f*floorH;
   box(x,y+2.977,front+.637,w-.15,.111,.241,0xd4cfbe);
   for(let k=0;k<32;k++){
    const u=61.21+k*2.117;
    box(u,y+2.908,front+.636,.036,.032,.312,0x746957);
    for(const s of [-1,1])box(u,y+3.13,front+.64+s*.136,.027,.451,.029,0x7e7669);
   }
  }
  // Corridors in 01-24 and MVI_7671 have a tiled dado, metal hooks,
  // downpipes and individual umbrellas. Preserve the full walking line.
  const keep=seed;seed=1346+z;
  for(let f=0;f<4;f++)for(let r=0;r<6;r++){
   part=name+'/外廊雨具 '+f+'-'+r;
   umbrellaRack(roomCentre(r),.05+f*floorH,front);
  }
  seed=keep;
  part=name+'/背面窗墙';
  for(let side of [-1,1])box(x+side*33.5,h/2,z-6.36,1,h,.28,color);
  for(let i=0;i<7;i++){
   const u=roomLeft+i*roomPitch;
   box(u,h/2,z-6.54,.37,h,.21,ivory);
   if(i%2===0)cyl(u+.23,h/2,z-6.63,.06,h,stone);
  }
  // Continuous slab fascias, flush with the floor build-up at both ends.
  for(let j=0;j<4;j++)box(x,j*floorH-.09,z-6.516,w,.28,.038,ivory);
 }else if(style==='science'){
  // Real opening in the slab block, with a recessed four-level lobby.
  const left=53,right=60.5;
  // Split the ground storey on the axis of the north door. Both east lobbies stay intact.
  splitScienceCore(x-w/2,left,z,d,h,color,true);
  scienceLanding(name,right,x+w/2,z,d,h,color,false);
  scienceCrossing();
  part=name+'/墙体';
  box(56.75,h/2,z-2.25,7.5,h,d-4.5,color);
  box(56.75,4.5*floorH,front-2.25,7.5,floorH,4.5,color);
  for(let j=0;j<4;j++){
   const y=j*floorH;
   part=name+'/连廊门厅';
   box(56.75,y-.09,-58.75,7.5,.28,4.5,stone);
   for(const s of [-1,1]){
    box(56.75+s*2.48,y+1.68,-60.92,2.48,3.36,.15,ivory);
    box(56.75+s*.61,y+1.36,-60.875,1.2,2.62,.085,shadow);
    box(56.75+s*.087,y+1.2,-60.78,.049,.53,.052,stone);
   }
   box(56.75,y+2.98,-60.905,2.48,.64,.12,peach);
  }
  part=name+'/墙体';
 }else if(style==='office'){
  const west=x-w/2;
  scienceLanding(name,west,west+8,z,d,h,color,true);
  part=name+'/墙体';
  box(x+4,h/2,z,w-8,h,d,color);
  box(x+4,.53,z,w-8,1.06,d+.16,stone);
 }else{
  if(dorm&&z===-105)womenPassage(x,w,z,d,h,color,name);
  else{box(x,h/2,z,w,h,d,color);box(x,.53,z,w+.13,1.06,d+.16,stone)}
 }
 for(const s of [-1,1]){
  for(const side of [-1,1])box(x+s*(w/2-.32),h/2,z+side*d/2,.48,h,.26,ivory);
  if(school)continue; // both ends open to circulation, with no windows on the blind walls
  for(let i=0;i<n;i++){
   const y=i*floorH+2;
   for(const dz of [-.23,.23]){
    if(i<2&&dz>0&&((s>0&&style==='science')||(s<0&&style==='office')))continue;
    unit('pane',x+s*w/2,y,z+d*dz,.15,1.92,1.72,glass);
    box(x+s*(w/2+.1),y+.4,z+d*dz,.11,.08,1.75,stone);
    box(x+s*(w/2+.18),y-1,z+d*dz,.49,.11,1.98,ivory);
   }
  }
 }
 if(!school)for(const s of [-1,1]){
  const edge=z+s*d/2;
  part=name+(s>0?'/正面窗墙':'/背面窗墙');
  for(let i=0;i<n;i++){
   const y=2.04+i*floorH;
   const intake=style==='science'&&s>0&&i<4;
   const through=!i&&(style==='science'||dorm&&z===-105);
   if(through&&(!gallery||s<0)){
    const gap=dorm?2.04:2.12;
    for(const [u,v] of [[x-w/2-.06,8-gap],[8+gap,intake?53:x+w/2+.06]])
     box((u+v)/2,y-1.06,edge,v-u,.13,.48,ivory);
   }else if(intake){
    box((x-w/2+53)/2,y-1.06,edge,53-x+w/2,.13,.48,ivory);
    if(i>=2)box((60.5+x+w/2)/2,y-1.06,edge,x+w/2-60.5,.13,.48,ivory);
   }else if(style==='office'&&s>0&&i<2){
    box(x+4,y-1.06,edge,w-8,.13,.48,ivory);
   }else if(!gallery||s<0)box(x,y-1.06,edge,w+.12,.13,.48,ivory);
   for(let j=0;j<bays;j++){
    const a=x+(j-(bays-1)/2)*step, door=dorm&&s>0&&j%3===0;
    if(through&&abs(a-8)<4||dorm&&s>0&&!i&&abs(a-x)<step*.55){
     if(!door)rnd();
     continue;
    }
    if(door){
     classBay(a,i*floorH,edge+.22,step,0,i);
     continue;
    }
    if(intake&&a>50.8&&(a<62.7||i<2)){rnd();continue}
    if(style==='office'&&s>0&&i<2&&a<x-w/2+8){rnd();continue}
    const span=step*(style==='science'?.84:.71);
    windowBay(a,y,edge+s*.2,s,span,1.94,3,pick([glass,glass,0x425666,0x567180,0x5c737c]),j%4===i%3);
    if(!gallery||s<0){
     if((j+i*3)%4===1){
      box(a+span*.4,y-1.39,edge+s*.39,.94,.58,.56,stone);
      box(a+span*.4,y-1.39,edge+s*.68,.64,.38,.045,0x879093);
     }
    }
   }
  }
  if(!gallery||s<0)for(let j=1;j<bays;j+=3){
   let a=x-w/2+1+j*step;
   if(style==='science'&&abs(a-8)<2.7)a-=.68;
   if(style==='science'&&s>0&&a>52.3&&a<60.9)continue;
   box(a,h/2,edge,.47,h,.55,ivory);
   cyl(a+.38,h/2,edge+s*.24,.072,h,stone);
  }
 }
 if(gallery){
  part=name+'/外廊';
  const depth=school?2.62:1.98, rimZ=front+depth;
  for(let j=0;j<=bays;j+=2){
   const a=x+(j-bays/2)*step;
   // The first two piers are carried by the west stair and office walls.
   if(school&&(j<=2||j===12))continue;
   if(dorm&&abs(a-x)<2.5)continue; // the recessed stair portal replaces this pier
   box(a,h/2,rimZ-.24,.41,h,.52,school?0xe4a475:ivory);
   if(school){
    cyl(a+.22,h/2,rimZ-.08,.073,h,0xb0977e);
    for(let f=1;f<=n;f++){
     box(a,f*floorH-.28,front+1.24,.4,.49,2.53,ivory);
     if(j<bays)box(a+1.68,f*floorH-.276,front+.45,1.05,.06,.17,0xa29c8a);
    }
   }
  }
  for(let i=1;i<=n;i++){
   const y=i*floorH;
   box(x,y-.13,front+depth/2,w,.26,depth,ivory);
   box(x,y-.24,front+depth*.55,w,.17,.13,0x95908a);
   if(school){teachingBalustrade(name,i,rimZ);part=name+'/外廊'}
   if(i===n||school)continue; // canopy slab only
   const ends=[-1,1];
   for(let s of ends)guardEnd(x+s*(w/2-.095),y,front,depth);
   for(let s of [-1,1]){
    const u=x+s*(w/2-.5);
    box(u,y+.357,rimZ,1.012,.714,.185,ivory);
    for(let k of [-1,0,1])box(u+k*.425,y+.89,rimZ,.046,.39,.049,gun);
    for(let g of [.79,1.07])box(u,y+g,rimZ,1.027,.069,.074,gun);
   }
   for(let j=0;j<bays;j+=2){
    const width=min(2,bays-j)*step,a=x+(j+(width/step-bays)/2)*step;
    box(a,y+.33,rimZ,width,.77,.2,style==='canteen'?sand:peach);
    box(a,y+1,rimZ,width,.08,.08,slate);
    for(let k=-2;k<=2;k++)box(a+width*k*.24,y+.83,rimZ,.055,.34,.06,slate);
   }
  }
 }
 part=name+'/屋面';
 if(style==='science')scienceRoof();
 else if(school)teachingRoof(name,x,h+.16,z,w,d);
 else roof(x,h+.16,z,w,d,style==='office'||dorm);
 if(dorm||style==='office'){
  part=name+'/楼梯间';
  const edge=front+(dorm?2.5:1.6);
  for(let s of [-1,1])box(x+s*3.2,h/2,front+.5,.63,h+1,4,ivory);
  if(dorm)dormitoryEntrance(name,x,z,edge,h);
  else box(x,h*.5,edge,6.2,h,1,0xe7a47e);
  for(let i=dorm?1:0;i<n;i++){
   unit('pane',x,i*floorH+1.9,edge+.51,3.35,2.73,.12,glass);
   box(x,i*floorH+1.9,edge+.61,.09,2.76,.11,ivory);
   box(x,i*floorH+2.46,edge+.61,3.45,.09,.11,ivory);
  }
  roof(x,h+.6,edge-1.7,7,5);
  if(!dorm){
   box(x,3.3,edge+1.26,8.3,.36,3.7,ivory);
   for(const s of [-1,1])box(x+3.4*s,1.65,edge+2.7,.38,3.3,.38,stone);
  }
 }
}
// 05-01, 04-03 and 19-01 show a low circular bearing below the metal
// triangular panels. End the shell at that ring: no sphere inside the roof.
function scienceDome(){
 const x=8,z=-59.1,y=25.37,r=4.19;
 const bottom=-.422,seat=y+r*sin(bottom),rad=r*cos(bottom);
 part='科技楼/球顶基座';
 cyl(x,23.347,z,rad+.32,.343,0xc9b899);
 cyl(x,23.54,z,rad+.19,.051,0x857969);
 cyl(x,(seat+23.557)/2,z,rad+.054,seat-23.557,0x999d9e);
 cyl(x,seat-.011,z,rad+.092,.055,0x62696d);
 for(let j=0;j<36;j++){
  const a=j*TAU/36;
  box(x+(rad+.302)*sin(a),23.394,z+(rad+.302)*cos(a),.074,.182,.067,0x8c8377,a);
 }
 part='科技楼/三角分格球顶';
 const vertices=[],colors=[],faces=[],joints=new Set();
 function panel(a,b,c){
  faces.push(a,b,c);
  for(const [i,j] of [[a,b],[b,c],[c,a]]){
   const k=min(i,j)*1024+max(i,j);
   if(joints.has(k))continue;
   joints.add(k);
   beam(vertices[i],vertices[j],.014,0x505b63,'steelRod');
  }
 }
 let last=[],lastPhase=0;
 // Straight ribs at the base, staggered triangular courses and reduced
 // subdivisions at the crown. Ring phases minimise long grazing triangles.
 for(const [lat,n,phase] of [[bottom,32,0],[-.218,32,0],[-.024,32,0],[.163,32,.5],[.345,32,0],[.535,32,.5],[.721,32,0],[.905,32,.5],[1.077,16,0],[1.255,16,.5],[1.422,8,0],[PI/2,1,0]]){
  const ring=[];
  for(let i=0;i<n;i++){
   const a=TAU*(i+phase)/n,t=.98+.027*sin(a*5+lat*22);
   ring.push(vertices.length);
   vertices.push([x+r*cos(lat)*sin(a),y+r*sin(lat),z+r*cos(lat)*cos(a)]);
   colors.push(t,t,t);
  }
  const m=last.length;
  for(let i=0;i<m;i++){
   const a=last[i],b=last[(i+1)%m];
   if(n===1)panel(a,b,ring[0]);
   else if(n===m){
    const j=(i+(phase<lastPhase?1:0))%n;
    panel(a,b,ring[j]);
    if(phase<lastPhase)panel(a,ring[j],ring[i]);
    else panel(b,ring[(j+1)%n],ring[j]);
   }else{
    const j=floor(i/2);
    panel(a,b,ring[(j+i%2)%n]);
    if(i%2===0)panel(b,ring[(j+1)%n],ring[j]);
   }
  }
  last=ring;lastPhase=phase;
 }
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(vertices.flat(),3));
 geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 geometry.setIndex(faces);geometry.computeVertexNormals();
 const mat=new T.MeshStandardMaterial({vertexColors:true,color:0xc1c7ca,roughness:.334,metalness:.326,flatShading:true});
 const dome=new T.Mesh(geometry,mat);
 dome.castShadow=dome.receiveShadow=true;place(dome);
}

// Flat wings form a U around the raised central volume. The roof meets
// the high walls rather than continuing as a slab across the building.
function scienceRoof(){
 const eave=5*floorH;
 for(const [x,z,w,d] of [[-31,-66,47,19],[47,-66,47,19],[8,-71,31,9]]){
  box(x,eave+.075,z,w,.264,d,0xd6cbbb);
  box(x,eave+.23,z,w-.04,.056,d-.04,0x858782);
  for(let j=1;j<w;j+=3.18)box(x+j-w/2,eave+.264,z,.046,.016,d-.073,0x71746e);
 }
 function parapet(x,z,w,d){
  box(x,eave+.357,z,w,.714,d,peach);
  box(x,eave+.74,z,w+.044,.052,d+.044,0x807a73);
 }
 parapet(8,-75.385,125,.23);
 for(const s of [-1,1]){
  parapet(8+62.39*s,-66,.22,18.63);
  parapet(8+39*s,-56.61,47,.22);
  // Shallow service access bulkhead, away from the curved front.
  const u=8+37*s;
  box(u,eave+.794,-60.23,7.82,1.07,7.42,0xe4b28e);
  box(u,eave+1.371,-60.23,8.08,.131,7.72,0xb4a38e);
  for(let i=-2;i<=2;i++){
   box(u+i*1.13,eave+.823,-63.982,.874,.456,.103,0x5b6466);
   for(let j=-2;j<=2;j++)box(u+i*1.13,eave+.825+j*.082,-64.057,.884,.024,.076,zinc);
  }
  for(let k of [20,44,57]){
   const p=8+s*k;
   cyl(p,eave+.63,-72.45,.177,.82,0x968f84);
   cyl(p,eave+1.096,-72.45,.226,.141,zinc);
  }
 }
}

function scienceCrown(){
 part='科技楼/中央高区与退台';
 part='科技楼/天文台楼梯';
 const well=spaces.stair(-5.25,-62.3,14.65,2,3.65,1,3.8);
 part='科技楼/天文台楼板';
 spaces.slab(-7.5,23.5,-66.5,-52.59,18.30,[well],0xb2aca0,.236);
 box(8,18.18,-51.995,30.89,.24,1.19,0xafa9a0);
 part='科技楼/中央高区与退台';
 box(8,22.981,-59.54,31.2,.268,14.22,ivory);
 box(8,23.14,-59.54,30.96,.064,13.94,0x8c8e88);
 box(8,23.285,-66.363,30.88,.337,.21,0xdbc3a9);
 box(8,23.479,-66.363,30.98,.064,.259,0x968d81);
 const {W,partition}=spaces;
 const rear=[];
 for(let i=-5;i<=5;i++)if(i%3)rear.push(W(8+i*2.732,2.25,1.225,3.435,3));
 partition(0,-7.5,23.5,-66.39,18.30,4.55,rear,-1,peach,.22,'roomGlass');
 for(let s of [-1,1]){
  const a=8+s*15.411;
  box(a,23.27,-59.43,.192,.31,13.92,0xd9c0a6);
  box(a,23.46,-59.43,.235,.075,13.93,0x998e7e);
  cyl(a-.292*s,20.75,-66.69,.081,4.51,0xad9d88);
  for(let j=0;j<3;j++)box(a-.292*s,19.04+1.47*j,-66.631,.192,.073,.269,zinc);
  partition(1,-66.28,-51.59,8+s*15.39,18.30,4.55,
    [-64.69,-61.72,-58.75].map(v=>W(v,2.29,1.19,3.43,2)),s,peach,.22,'roomGlass');
 }
 observationFloor();
 // The building name sits in the curved parapet itself, below the sphere.
 part='科技楼/弧形窗带';
 const n=13,limit=.216,da=limit*2/n,face=25;
 for(let j=0;j<n;j++){
  const a=-limit+(j+.5)*da;
  const piece=(y,r,w,h,d,c,k='box')=>unit(k,8+r*sin(a),y,-76+r*cos(a),w,h,d,c,a);
  for(let i=1;i<5;i++){
   const y=5.67+i*3.62;
   if(i===4){
    piece(y,face-.077,.831,2.342,.012,0xb5cbd2,'roomGlass');
    piece(y+.495,face+.012,.849,.051,.105,0xc6c8c2);
    piece(18.968,24.61,.85,.088,.811,0xe0d7bf);
    piece(18.651,24.45,.85,.694,1.092,peach);
    piece(22.988,24.01,.849,.263,1.69,ivory);
   }else{
    piece(y,face-.077,.851,2.342,.026,glass,'roomGlass');
    piece(y+.495,face+.012,.849,.051,.105,0xc6c8c2);
   }
   if(i===1)piece(7.48,24.139,.844,1.284,1.724,peach);
   const h=i===4?1.933:1.284;
   piece(y+1.171+h/2,24.139,.844,h,1.724,peach);
  }
  piece(23.279,24.95,.852,.067,.191,0x655b53);
 }
 for(let j=0;j<=n;j++){
  const a=-limit+j*da;
  for(let i=1;i<5;i++)box(8+25.025*sin(a),5.67+i*3.62,-76+25.025*cos(a),.061,2.39,.109,ivory,a);
 }
 for(const s of [-1,1]){
  const u=8+s*8.068;
  scienceGlazing(u,5.48,-51.488,5.22,2.34,6,glass);
  box(8+s*5.139,12.526,-52.126,.406,11.372,1.27,peach);
  box(u,22.962,-52.098,5.52,.257,1.219,ivory);
  box(u,23.189,-52.098,5.52,.081,1.219,0x786f66);
  const side=8+s*13.105;
  box(side,22.975,-52.098,4.72,.256,1.219,ivory);
  scienceGlazing(side,4.72,-51.649,2.105,2.04,2,0x5d6e72);
  for(let i=1;i<5;i++){
   const y=5.67+i*3.62;
   box(side,y-1.78,-51.71,4.66,.265,.245,ivory);
  }
  // Exposed end frames and open concrete sunshades visible in 04-03 / 05-01.
  box(8+s*5.34,11.633,-51.368,.559,23.265,.726,ivory);
  for(const dx of [10.732,15.37]){
   const X=8+s*dx;
   box(X,12.428,-51.596,.438,24.856,1.243,ivory);
   box(X,23.907,-59.68,.421,1.653,.42,ivory);
   box(X,24.321,-55.622,.343,.364,8.462,ivory);
  }
  for(let j=0;j<7;j++){
   const z=-51.582-j*1.346;
   box(8+s*13.048,24.365,z,5.043,.327,j===0?.546:.249,0xd8d2c6);
   box(8+s*13.048,24.556,z,5.056,.066,j===0?.557:.258,0x9d998e);
  }
 }
 part='科技楼/正面楼名';
 for(let i=-1;i<=1;i++){
  const a=i*.078;
  sign('科技楼'[i+1],8+25.076*sin(a),22.308,-76+25.076*cos(a),1.188,1.438,a,'#ffffff00','#473630');
 }
 scienceDome();
}

// 01-02 and 03-11. Rose granite cladding, weather trim, a vented LED
// fascia, fluted canopy soffit and the pair of cycads outside the portals.
function sciencePorch(){
 const saved=seed;seed=2478;
 part='科技楼/门廊石材与檐口';
 const inox=0xa5a6a4;
 for(let s of [-1,1]){
  for(let j=0;j<3;j++){
   const x=8+s*(7.6+j*3.05);
   box(x,3.86,-46.356,.184,4.796,.039,inox);
   for(let i=0;i<7;i++){
    const y=1.47+i*.748;
    box(x,y,-46.37,.978,.013,.018,0x554639);
    for(const e of [-1,1])box(x+e*.496,y,-46.9,.015,.013,1.052,0x594a41);
   }
   for(const e of [-1,1])unit('steel',x+e*.466,3.8,-46.366,.019,4.72,.031,0xbfad9d);
   box(x,1.476,-46.9,1.14,.095,1.214,0x685951);
  }
  for(let j=0;j<5;j++)for(let i=0;i<2;i++)box(8+s*7.5,.1643+j*.15,-42.344-j*.55-.045*i,14.986,.007,.014,0x74695b);
  // Planted urns clear of the central ingress and of the accessible paths.
  part='科技楼/门前苏铁';
  const x=8+s*5.317,z=-45.682;
  for(const [y,r,h,c] of [[.839,.818,.132,0x6b5144],[1.207,.904,.623,0x634a3e],[1.472,.956,.118,0x7a5e4b],[1.548,.863,.076,0x403427],[1.791,.221,.61,0x554735]])cyl(x,y,z,r,h,c);
  for(let i=0;i<26;i++){
   const a=i*2.4,r=rand(.844,1.312),height=rand(.238,.871);
   const at=t=>[x+r*t*cos(a),1.91+height*t+.364*sin(t*3.43),z+r*t*sin(a)];
   const c=pick([0x34562d,0x46602f,0x385b39,0x56733d]);
   for(let j=0;j<4;j++)beam(at(j/4),at((j+1)/4),.014,c,'twig');
   for(let j=0;j<11;j++)for(const d of [-1,1]){
    const t=(j+1.6)/13,p=at(t),w=.147*(1.23-t*.7);
    const u=at(t+.074);
    beam(p,[u[0]+d*w*sin(a),u[1]+.047,u[2]-d*w*cos(a)],.012,c,'twig');
   }
  }
  part='科技楼/门廊石材与檐口';
 }
 for(let j=0;j<=15;j++)unit('steel',-6.772+j*1.969,6.149,-48.71,.064,.047,7.08,0x62594f);
 for(let j=0;j<6;j++)unit('steel',8,6.148,-45.33-j*1.041,29.54,.048,.051,0x62594f);
 for(let i=-4;i<=4;i++){
  const x=8+i*3.256;
  cyl(x,6.135,-47.57,.236,.051,0x4b423a);
  unit('led',x,6.094,-47.57,.324,.052,.324,0xffeac6);
  if(i%2===0)lightAt(x,6.038,-47.57,86,0xffe9cc,7.8,'科技楼门厅');
 }
 for(let i=0;i<=22;i++)box(-6.74+i*1.34,6.515,-44.778,.016,.576,.06,0x493c35);
 for(const y of [5.079,6.164,6.87,8.071])unit('steel',8,y,-44.712,30.044,.058,.13,0x9b8474);
 for(let j=0;j<23;j++)box(-6.314+j*1.302,5.62,-44.786,1.288,.996,.036,0x202224);
 for(let i=0;i<5;i++)unit('steel',-5.88+i*2.077,8.371,-44.923,.066,.631,.074,0x756758);
 sign('社会主义核心价值观',-1.667,8.578,-44.851,10.242,.93,0,'#ffffff00','#757575');
 seed=saved;
}

function mainHall(){
 const name='科技楼';
 scienceInteriors();
 scienceCrown();
 part=name+'/门厅';
 for(let s of [-1,1]){
  for(let j=0;j<3;j++){
   const x=8+s*(7.6+j*3.05);
   box(x,3.13,-46.9,.98,6.26,1.05,0x957c70);
   box(x,.72,-46.9,1.22,1.44,1.28,0x71635a);
  }
  cyl(8+s*4.8,3.13,-49.5,.53,6.26,stone);
  // The outer corners carry a second, smaller pair of open sunshades (09-03).
  const x=8+s*59;
  for(let k of [-1,1]){
   box(x+k*3.34,10.29,-54.731,.344,20.58,.385,ivory);
   box(x+k*3.34,19.38,-58.23,.343,2.21,.381,ivory);
   box(x+k*3.34,20.13,-56.48,.343,.374,3.79,ivory);
  }
  for(let k=0;k<=5;k++)box(x,k*floorH-.063,-55.554,7.08,.263,2.12,ivory);
  for(let k=0;k<8;k++)box(x-3.11+k*.89,20.18,-56.381,.152,.223,4.39,0xdad5c9);
  for(let r of [-58.23,-54.731])box(x,20.072,r,7.022,.35,.312,ivory);
 }
 scienceCurtain(-50.95,1);
 scienceCurtain(-75.5,-1);
 scienceNorthDoor();
 part=name+'/门厅';
 // At the outer bays the soffit meets both jambs all the way to the piers.
 box(8,6.49,-49,30.38,.64,8.4,0x756054);
 box(8,7.47,-49,30.38,1.34,8.6,peach);
 sign('富强 民主 文明 和谐 自由 平等 公正 法治 爱国 敬业 诚信 友善',8,7.47,-44.66,29.2,1.12,0,'#ffffff00','#992e2e');
 box(8,5.62,-45,29.88,1.12,.41,0x30363c);
 for(let j=0;j<5;j++)box(8,.08+j*.15,-42.55-j*.55,30,.16,.59,0xb3aaa1);
 box(8,.39,-47.95,30,.77,6,stone);
 sciencePorch();
}

geo.skylight=new T.BoxGeometry();
// Gallery proportions from 01-40 and the 23 Dec south oblique. One room is
// behind the stair and staff wing. Five shallow arcs, including the last
// before the east stair, line up with the five exposed classroom centres.
const bayRadius=4.07,baySweep=.646,bayHalf=bayRadius*sin(baySweep),bayBack=bayRadius*cos(baySweep);
{
 const shape=new T.Shape();
 shape.moveTo(-bayHalf,0);
 for(let i=1;i<=20;i++){
  const a=(i/10-1)*baySweep;
  shape.lineTo(sin(a)*bayRadius,bayBack-cos(a)*bayRadius);
 }
 shape.closePath();
 geo.balcony=new T.ExtrudeGeometry(shape,{depth:1,bevelEnabled:false});
 geo.balcony.rotateX(-PI/2);
}
function teachingBalustrade(name,i,edge){
 const y=i*floorH+.05,cap=i===4,rail=0x959897,H=cap?.627:.868;
 const low=cap?-.346:-.217,top=cap?.559:1.08;
 const wall=(a,b,h,l,t,c)=>{if(b>a)unit('ceramic',(a+b)/2,y+h,edge,b-a,l,t,c)};
 const straight=(a,b)=>{
  wall(a,b,(low+H)/2,H-low,.163,ivory);
  wall(a,b,H+.016,.034,.204,0xc9c6b7);
  if(cap)return;
  beam([a,y+top,edge],[b,y+top,edge],.041,rail,'steelRod');
  for(let j=0,n=Math.ceil((b-a)/1.345);j<=n;j++){
   const u=mix(a+.074,b-.074,j/n);
   cyl(u,y+.983,edge,.022,.218,rail);
  }
 };
 const slit=(a,b)=>{
  wall(a,b,.103,.64,.159,ivory);
  for(let j=0;j<5;j++)beam([a,y+.516+.139*j,edge],[b,y+.516+.139*j,edge],.021,rail,'steelRod');
  for(const x of [a,b])box(x,y+.755,edge,.034,.67,.055,rail);
 };
 const filler=(a,b)=>{
  if(cap||b-a<2.1){straight(a,b);return}
  straight(a,a+.32);slit(a+.32,a+.97);straight(a+.97,b);
 };
 for(let r=1;r<6;r++){
  const u=roomCentre(r),a=r===1?officeHi:u-5.5,b=r===5?eastStairLo:u+5.5;
  part=name+(cap?'/外廊檐口 ':'/外廊挑台 ')+i+'-'+(r+1);
  filler(a,u-bayHalf);
  straight(u+bayHalf,b);
  unit('balcony',u,y-.31,edge,1,.301,1,ivory);
  if(!cap)unit('balcony',u,y-.011,edge,1,.011,1,0xc5b9a5);
  const arcZ=edge-bayBack;
  arc(u,y+(low+H)/2,arcZ,bayRadius,H-low,.157,ivory,-baySweep,baySweep,20,'ceramic');
  arc(u,y+H+.02,arcZ,bayRadius,.041,.19,cap?0x666e76:0xc7c4b9,-baySweep,baySweep,20);
  if(cap)continue;
  const point=(t,h)=>[u+bayRadius*sin(t),y+h,arcZ+bayRadius*cos(t)];
  for(let k=0;k<20;k++){
   const t=(k/10-1)*baySweep;
   beam(point(t,top),point(t+baySweep/10,top),.041,rail,'steelRod');
   if(k%5===0)beam(point(t,H),point(t,top),.022,rail,'steelRod');
  }
  box(u,y-.316,edge+.117,.27,.027,.27,stone);
  unit('strip',u,y-.336,edge+.117,.203,.021,.203,ivory);
 }
}
geo.seamRoof=new T.BoxGeometry();geo.ceramic=new T.BoxGeometry();geo.walkTile=new T.BoxGeometry();
function teachingRoof(name,x,y,z,w,d){
 // Keep the north eave in place. The south sheets drain into a channel
 // behind the parapet, clear of the projecting office's hipped roof.
 const north=z-d/2-.226,south=z+d/2+2.285;
 const Z=(north+south)/2,run=(south-north)/2,D=2*(run-.21);
 const rise=1.067,tilt=Math.atan2(rise,run),len=Math.hypot(run,rise);
 box(x,y,Z,w+.416,.281,D+.24,ivory);
 gablePair(x,y+.098,Z,w,rise+.052,D,0xe2cdb8);
 for(const s of [-1,1]){
  const c=Z+s*run*.5;
  unit('seamRoof',x,y+.18+rise*.5,c,w+.54,.135,len+.052,0x345d7c,0,s*tilt);
  for(let k=0;k<=82;k++){
   const u=x+(k/82-.5)*(w+.42);
   box(u,y+.256+rise*.5,c,.027,.036,len,0x47718d,0,s*tilt);
  }
  for(let r=0;r<6;r++){
   const u=roomCentre(r);
   box(u,y+.259+rise*.5,c,1.046,.019,len*.843,0x557a88,0,s*tilt);
   for(const j of [-1,0,1])box(u+j*.478,y+.281+rise*.5,c,.022,.029,len*.846,0x41657d,0,s*tilt);
  }
  box(x,y+.206,Z+s*run,w+.56,.143,.089,0x354f64);
 }
 const left=officeHi+.283,right=eastStairLo-.005;
 box((left+right)/2,y+.041,south+.106,right-left,.049,.246,0x566873);
 box((left+right)/2,y+.117,south+.218,right-left,.148,.028,0x6e8290);
 box(x,y+.219+rise,Z,w+.59,.157,.232,0x4b667c);
}
// 03-01 shows a return flight and daylight at the landing, 16-01 the projecting end.
const teachingAxes=[-30,10,50];
function academy(){
 const spine='教学区连廊';
 for(let i=0;i<3;i++){
  const z=teachingAxes[i], name='教学楼 '+'ABC'[i];
  block(name,94.5,z,68,13,4,0xe9a176,'school');
  eastServices(name,z,i);
  westWing(name,z,i);
  part=spine+'/'+(i===1?'钟楼':'楼梯塔 '+(i+1));
  for(let s of [-1,1]){
   box(51.48,8,z+s*5,2.96,16,1.78,ivory);
   box(56.47,15.21,z+s*5,7.02,1.58,1.78,ivory);
   box(55,16.94,z+s*5,.39,2.32,.38,stone);
   box(50.3,17.1,z+s*5,.39,2.6,.38,stone);
   box(55,18.4,z+s*5,10.13,.32,.42,ivory);
   if(i!==2)box(47.83,1.74,z+4.2*s,.46,3.48,.52,ivory);
  }
  // Inset the lintel between the two exposed piers. Coincident faces
  // produce a black AO patch at the top of both inscriptions in Cycles.
  box(55.035,15.17,z,9.88,1.77,8.32,ivory);
  if(i!==2)box(49,3.6,z,5.66,.45,11.44,ivory);
  // The two rows of display cases are aligned with their planters in courtyardTrees().
  for(let j=0;j<4;j++){
   const y=j*floorH;
   const start=i===2?46.5:50;
   box((start+53)/2,y-.09,z,53-start,.28,8.22,i===2&&!j?0xbebcb5:stone);
   if(i===2){
    // The walkway from C to Zhixing opens to the plaza and the south
    // forecourt at grade. The three bridges above retain their parapets.
    if(!j)continue;
    for(let s of [-1,1]){
     box(48.25,y+.49,z+s*4.03,3.5,.89,.16,peach);
     box(48.25,y+1.13,z+s*4.03,3.5,.069,.066,slate);
     for(const u of [46.593,47.696,48.804,49.907])box(u,y+1.018,z+s*4.03,.043,.17,.045,slate);
     // Stop the edge beam at the pier and the east face of Zhixing.
     // The recessed drip detail conceals the two slab ends from below.
     box(48.25,y-.264,z+s*4.014,3.50,.072,.192,ivory);
     box(48.25,y-.271,z+s*3.883,3.50,.082,.071,0xafa99e);
    }
    box(46.564,y-.279,z,.128,.098,8.218,ivory);
    if(j===3){
     // Close the former 95 mm slot between the connecting roof and lintel.
     box(48.2975,14.47,z,3.595,.26,8.22,ivory);
     box(48.2975,14.652,z,3.595,.104,8.22,0x81858a);
     for(const u of [46.54,50.055])box(u,14.78,z,.08,.166,8.22,0x9a9a92);
    }
    continue;
   }
   if(!j)continue;
   box(50.4,y+.42,z,.32,.63,8.27,peach);
   for(let k=-14;k<=14;k++)box(50.4,y+.94,z+k*.28,.05,.46,.046,slate);
   box(50.4,y+1.18,z,.1,.079,8.47,slate);
  }
  if(i!==2)box(48,.026,z,4,.052,8.1,stone);
  for(let k=0;k<6;k++)box(50.7+k*1.79,18.36,z,.27,.37,10.7,stone);
  if(i===1){
   box(50.619,18.42,z,1.28,5.5,7.5,peach);
   for(let j=0;j<12;j++){
    const a=j*PI/6;
    box(49.91,18.42+2.09*cos(a),z+2.09*sin(a),.12,.62,j%3?.14:.26,0x483b36,0,a);
   }
   campusClocks.push([49.77,18.42,z,1,1.78,'钟楼']);
   unit('round',49.754,18.42,z,.16,.31,.16,shadow,0,0,PI/2);
   sign('乐学笃行慎思致远',49.96,9.76,z-5,1.18,11.94,-PI/2,'#ffffff00','#896632',true);
   sign('厚德博学敬业爱生',49.96,9.76,z+5,1.18,11.94,-PI/2,'#ffffff00','#896632',true);
  }
 }
 // The long passage has a single deck per floor. End caps and openings
 // are derived from the same offsets as the classroom gallery slabs.
 const north=-56.5,south=teachingAxes[2]+officeNorth,span=south-north;
 // The west landing and gallery form one platform. Start the eastern
 // rail only where the office wall ends, clear of its windows and stair.
 const rest=[[north,teachingAxes[0]-6.5],...teachingAxes.slice(1).map((z,i)=>[teachingAxes[i]+officeSouth,z-6.5])];
 const towers=[[-56.5,-35.89],[-24.11,4.11],[15.89,44.11],[55.89,south]];
 for(let f=0;f<4;f++){
  const y=f*floorH;
  part=spine+'/通行层 '+(f+1);
  box(56.75,y-.09,(south+north)/2,7.5,.28,span,stone);
  for(const [side,segments] of [[53.12,towers],[60.38,rest]]){
   for(const [a,b] of segments){
    if(!f&&a===55.89)continue;
    box(side,y+.47,(a+b)/2,.204,.84,b-a,peach);
    box(side,y+1.13,(a+b)/2,.072,.07,b-a-.30,slate);
    for(let u=a+.36;u<b;u+=1.44)box(side,y+1,u,.049,.27,.047,slate);
   }
  }
  if(f){
   // South return wraps the enlarged C landing. Round metal handrail
   // bears on short stanchions and the same tiled coping as the side.
   box(56.75,y+.47,south-.1,7.5,.84,.2,peach);
   box(56.75,y+.897,south-.1,7.478,.034,.212,0xb8aca0);
   beam([53.12,y+1.13,south-.1],[60.4,y+1.13,south-.1],.037,slate,'steelRod');
   for(let j=0;j<6;j++)box(53.19+1.414*j,y+1,south-.1,.047,.25,.049,slate);
  }else{
   // Keep both ground-level openings between the three west columns.
   const bay=(south-55.89)/2;
   for(const [axis,u,t,width,side] of [[0,48.25,45.89,3.49,'西连廊北口'],[0,48.25,54.11,3.49,'西连廊南口'],
                                       [1,55.89+.5*bay,53.12,bay-.58,'南端西口'],
                                       [1,55.89+1.5*bay,53.12,bay-.58,'南端西口南跨'],
                                       [0,56.75,south,6.97,'南端正口']]){
    spaces.record(axis,u,t,.05,width,spine+'/首层 '+side,.56,'通口');
   }
   spaces.walk(spine+' 首层知行楼路口',.05,[[48.25,45.11],[48.25,54.89]],.83);
   spaces.walk(spine+' 首层前栋南出口',.05,[[56.75,54.11],[56.75,south+1]],.98);
   spaces.walk(spine+' 首层西侧穿行',.05,[[52.02,57.505],[60.55,57.505]],.72);
   spaces.walk(spine+' 首层西梯出口',.05,[[52.02,south-1.68],[64.52,south-1.68]],.67);
  }
  for(const z of teachingAxes){
   // Hairline movement joints where the stair slab meets the long passage.
   box(60.504,y+.0505,z+(6.5+officeNorth)/2,.014,.002,officeNorth-6.5,0x877b70);
  }
 }
 part=spine+'/采光顶与框架';
 for(const [side,segments] of [[53.12,towers],[60.38,rest]]){
  for(const [a,b] of segments){
   const n=Math.ceil((b-a)/4.6);
   for(let j=0;j<=n;j++)box(side,7.4,mix(a+.15,b-.15,j/n),.24,14.8,.27,ivory);
  }
  box(side>60?60.24:side,14.59,(north+south)*.5,side>60?.36:.29,.29,span,stone);
 }
 for(const [a,b] of towers){
  const steps=Math.ceil((b-a)/1.46);
  for(let i=0;i<steps;i++){
   const z=a+(i+.5)*(b-a)/steps;
   unit('skylight',56.62,14.8,z,7.18,.047,(b-a)/steps-.03,0xb3ccc9);
   box(56.62,14.74,z-(b-a)/steps/2,7.34,.17,.088,stone);
  }
 }
 for(const z of teachingAxes){
  box(60.105,14.75,z,.37,.16,11.78,stone);
  // The corner post and roof support are on the office jamb only.
  box(60.38,7.39,z+officeNorth-.107,.238,14.78,.205,ivory);
 }
 box(56.71,14.726,south-.05,7.43,.204,.108,stone);
 // V43 at 01:24 and 01:45 shows a separate five-storey front wing.
 frontWing();
}
function frontWing(){
 const x=26,z=48.8,w=41,d=14,h=5*floorH,west=x-w/2;
 part='知行楼/主体';
 rect(26,48.8,46,22,'#b6b0a4');
 officesAndMeeting();
 part='知行楼/端墙';
 for(const k of [-1,1]){
  const Z=z+k*4.31;
  box(west-.31,h/2,Z,.69,h,5.36,0xf3e6d1);
  box(west-.675,.62,Z,.065,1.24,5.36,0xb78170);
  box(west-.78,h-.13,Z,.96,.28,5.84,ivory);
  box(west-.61,h/2,z+k*1.55,.7,h,.2,stone);
  for(let j=1;j<5;j++)box(west-.669,j*floorH-.07,Z,.04,.24,5.36,0xe7d5bd);
 }
 // The actual corridor partition owns the only sash, sill and glass.
 part='知行楼/外墙题字';
 sign('严谨务实开拓创新',west-.715,10.15,z-4.26,1.71,13.55,-PI/2,'#ffffff00','#865228',true);
 sign('知行楼',west-.715,14.46,z+4.35,1.03,3.66,-PI/2,'#ffffff00','#3a3029',true);
 part='知行楼/坡屋顶';
 for(const [u,ww,y,dd] of [[x-12.57,16.72,h,14.81],[x+12.57,16.72,h,14.81],[x,10.95,19.84,17.92]]){
  box(u,y,z,ww,.27,dd,ivory);
  unit('hip',u,y+1.03,z,ww*.708,1.98,dd*.708,0x455868);
 }
 box(x,19.05,z,10.15,1.65,15.5,0xf2dfca);
 for(let s of [-1,1]){
  box(west+2.6,18.83,z+s*1.53,6.48,.76,.21,ivory,0,0,.167);
  box(west-.936,18.25,z+s*1.53,.19,.48,.24,stone);
 }
 part='知行楼/广场一侧绿篱';
 for(let j=0;j<10;j++){
  const u=6.8+j*1.36;
  box(u,.19,39.57,1.36,.38,2.37,0xa19787);
  bush(u,39.57,1.03,0x426032,1.23,.36);
 }
}
function library(){
 // V43 01:00. The enclosed volume is inset well behind the outer colonnade.
 const x=-78,z=-10;
 part='图书馆/内楼';
 rect(x,z,41,38,'#d1cac0');
 rect(x+24.4,z,9.6,10.4,'#c9c2b2');
 libraryStack();
 // A continuous route from the entrance landing turns onto the first flight.
 // Each storey has a pair of return flights and a half-landing clear of the porch.
 const entry=1.92,storey=3.46,rise=storey/20,run=.328;
 const rail=(u,y,v,b,Y,d)=>beam([x+u,y,z+v],[x+b,Y,z+d],.039,slate,'steelRod');
 const slab=(u,y,v,w,d)=>box(x+u,y-.105,z+v,w,.21,d,0xbdbab1);
 const edgeGuard=(u,a,b,y)=>{
  rail(u,y+1.03,a,u,y+1.03,b);
  const count=Math.ceil((b-a)/.22);
  for(let j=0;j<=count;j++)box(x+u,y+.514,z+mix(a,b,j/count),.034,1.028,.034,slate);
 };
 const guard=(a,b,v,y)=>{
  rail(a,y+1.03,v,b,y+1.03,v);
  for(let u=a;u<=b+.01;u+=.34)box(x+u,y+.512,z+v,.033,1.024,.033,slate);
 };
 for(let n=0;n<=4;n++){
  const y=entry+storey*n;
  part='图书馆/楼层平台 '+(n+1);
  slab(8.4,y,2.82,5.8,2.36);
  guard(5.6,11.2,3.9,y);
  if(n)edgeGuard(11.2,1.64,3.9,y);
  if(n===4)guard(8.4,11.2,1.64,y);
  if(!n)guard(5.6,8.4,1.64,y);
  // The library's east wall has a matching pair of open glazed leaves.
  if(n===4)break;
  part='图书馆/折返梯 '+(n+1);
  slab(8.4,y+storey*.5,-2.77,5.8,2.26);
  guard(5.66,11.14,-3.8,y+storey*.5);
  edgeGuard(11.2,-3.8,-1.64,y+storey*.5);
  for(let k=0;k<2;k++){
   const cx=k?7.05:9.77,dir=k?1:-1,start=y+k*storey/2;
   for(let i=0;i<10;i++){
    const v=dir*((i+.5)*run-1.64),top=start+(i+1)*rise;
    box(x+cx,top-.103,z+v,2.54,.206,run+.002,0xc8c4b9);
    box(x+cx,top+.005,z+v-dir*.131,2.48,.01,.031,0x847b6f);
    for(let s of [-1,1])box(x+cx+s*1.216,top+.474,z+v,.039,.95,.039,slate);
   }
   box(x+cx,start+storey*.25-.152,z,2.52,.18,Math.hypot(3.28,storey*.5),stone,0,-dir*Math.atan(rise/run));
   for(let s of [-1,1]){
    const u=cx+s*1.216;
    rail(u,start+1.04,-dir*1.64,u,start+storey*.5+1.04,dir*1.64);
   }
  }
 }
 part='图书馆/楼梯支承';
 for(const u of [5.73,11.08])for(let s of [-1,1])box(x+u,8.91,z+s*4.06,.32,17.82,.31,ivory);
 box(x-4,18.91,z,19.83,.239,27.6,ivory);
 box(x-4,19.032,z,19.52,.047,27.41,0x898c86);
 part='图书馆/环形柱廊';
 for(let i=0;i<12;i++){
  const a=(i+.5)*PI/6,xx=x+21.28*sin(a),zz=z+21.28*cos(a)+(sin(a)>.94?Math.sign(cos(a))*1.07:0);
  box(xx,9.92,zz,1.86,19.84,1.69,ivory,a);
  for(let j=0;j<20;j++)box(xx,.59+j*.95,zz,1.885,.038,1.71,0xb3b5b1,a);
  box(xx,.38,zz,2.1,.76,2,stone,a);
 }
 for(const [y,h,w,c] of [[19.42,.41,4.5,stone],[20.37,1.5,4.1,ivory],[20.78,.16,4.23,0xb0aba2],[21.24,.27,4.46,stone]]){
  arc(x,y,z,21.22,h,w,c,-PI,PI,96);
 }
 for(let j=0;j<6;j++){
  const a=PI*j/6;
  box(x,19.24,z,42.6,.41,.38,stone,a);
 }
 // The approach stays entirely between the two closest ring columns.
 part='图书馆/入口台阶';
 const head=17.5,tread=.5,count=12;
 for(let i=0;i<count;i++){
  const u=head+(count-i-.5)*tread,top=entry*(i+1)/count;
  box(x+u,top/2,z,tread,top,10.1,0xb8b5aa);
  box(x+u+.184,top+.004,z,.042,.008,10,0x867f75);
 }
 box(x+14.4,entry/2,z,6.2,entry,10.1,stone);
 for(let s of [-1,1]){
  const v=s*4.87;
  rail(head,entry+1.01,v,head+6,1.01,v);
  rail(15.3,entry+1.01,v,head,entry+1.01,v);
  for(let j=0;j<count;j+=2)box(x+head+.25+j*tread,entry-j*.16+.46,z+v,.055,.941,.055,slate);
  for(let u of [15.3,16.6,17.5])box(x+u,entry+.506,z+v,.055,1.012,.055,slate);
  cyl(x+16,3.4625,z+s*4.42,.32,3.085,ivory);
 }
 rail(11.37,entry+1.01,-4.87,11.37,entry+1.01,1.54);
 for(let v=-4.86;v<1.55;v+=.32)box(x+11.37,entry+.5,z+v,.045,1,.045,slate);
 // Canopy starts beyond the stairwell rather than cutting through its flights.
 box(x+14.85,5.24,z,6.5,.47,10.87,ivory);
 sign('图 书 馆',x+18.1,5.36,z,6.8,1.07,PI/2,'#47545a','#ffedc5');
}
// The blue roof on campus and the large gridded roof across the street
// are different buildings in the two clearer satellite views.
function outsideArena(){
 const x=307.4,z=-152.7,w=55.2,d=65.3;
 part='贺龙体育馆（估）/外围';
 rect(x,z,60.2,80.3,'#aaa99d');
 box(x,.28,z,w+1.7,.56,d+1.87,0xa49b8f);
 box(x,5.72,z,w,10.53,d,0xcdc3b2);
 for(const s of [-1,1]){
  const u=x+s*w/2,b=z+s*d/2;
  box(u,2.23,z,.27,2.6,d,0x8a7b6b);
  box(u,6.98,z,.32,4.81,d-.76,0x4b676c);
  box(x,6.98,b,w-.48,4.81,.32,0x4e6566);
  for(let j=-7;j<=7;j++)box(u,5.9,z+j*4.43,.66,11.27,.45,0xbcb9af);
  for(let j=-6;j<=6;j++)box(x+j*4.3,5.9,b,.47,11.27,.71,0xc4bfb5);
  for(const h of [3.47,5.99,8.41,10.77]){
   box(u,h,z,.77,.22,d+.49,0xebe5d6);
   box(x,h,b,w+.66,.22,.77,0xe0d9cc);
  }
  for(let k=-2;k<=2;k++){
   box(x+k*3.74,2.21,b,.1+3.44,3.33,.77,0x43545b);
   box(x+k*3.74,2.21,b+s*.41,.117,3.33,.05,0xabaca4);
  }
  for(let j=0;j<4;j++)box(x,.078+j*.135,b+s*(2.43-j*.417),21.5-j*.17,.156,4.88-j*.834,0xaea99c);
  box(x,4.33,b+1.87*s,22.6,.426,4.56,0xdfdbce);
  for(const k of [-1,1])cyl(x+k*10.22,2.29,b+s*3.51,.208,4.16,0xc5b9aa);
 }
 part='贺龙体育馆（估）/网格屋面';
 const w2=w+2,d2=d+2;
 box(x,11.48,z,w2,1.06,d2,0x928e81);
 for(const s of [-1,1]){
  box(x+s*w2/2,11.98,z,.61,1.68,d2+.38,0xc8c7bc);
  box(x,11.98,z+s*d2/2,w2+.49,1.68,.61,0xc8c7bc);
 }
 for(let i=0;i<3;i++){
  const a=z+(i-1)*21.87;
  box(x,12.02,a,55.17,.241,20.7,i===0?0x7b796f:0x91897a);
  for(let j=-8;j<=8;j++)box(x+j*3.239,12.29,a,.185,.31,20.78,0xb0aaa0);
  for(let j=-3;j<=3;j++)box(x,12.49,a+j*3.11,55.56,.141,.181,0xaba9a0);
  box(x,12.21,a+10.44,w2-.2,.548,.727,0xc1bfb1);
 }
 // Lower connected blue wings north-east of the arena. Rotation is about
 // the footprint; use the same basis for the windows and each ridge.
 part='城镇/体育馆东北楼群（估）';
 for(const [u,v,W,D,h,angle] of [[360,-186,32,13,10.8,1.52],[365,-212,45,13,11.94,.55],[349.3,-229.6,45,13.7,11.94,.55],[335.2,-210.7,16,12,11.54,2.11]]){
  function block(a,y,b,i,j,k,c,r=0){
   box(u+a*cos(angle)+b*sin(angle),y,v-a*sin(angle)+b*cos(angle),i,j,k,c,angle,r);
  }
  block(0,h*.5,0,W,h,D,0xd2c8b2);
  for(let s of [-1,1]){
   for(let y=1.96;y<h-1.3;y+=3.51)block(0,y,s*D*.5,W-.51,1.66,.196,0x526669);
   const n=Math.ceil(W/3.32);
   for(let j=0;j<n;j++)block((j-(n-1)*.5)*W/n,h*.5,s*D*.5,.49,h,.274,0xd8d6ca);
   block(0,h+.44,s*D*.25,W+1.0,.37,D*.54,0x628fbc,s*.166);
  }
  block(0,h+.97,0,W+1.33,.225,.425,0x7e9fb5);
 }
}
function residences(){
 residentialCampus();
 diningHalls();
 fourthWing();
 indoorBasketball(120,-123,31,48);
 outsideArena();
}
function entrance(){
 // u is along the fence, v faces the street. Work in one frame for every component.
 const a=-gatePlan.angle,t=-14.95,P=gatePoint;
 const B=(u,y,v,w,h,d,col,k='box',theta=0)=>unit(k,...P(u,y,v),w,h,d,col,a+theta);
 const R=(p,q,r,col)=>beam(P(...p),P(...q),r,col,'steelRod');
 const silver=0xb0adb1,metal=0x676c70;
 part='校门/双面题名柱';
 // Four stone piers, two inscribed faces visible from the approach.
 B(t,6.22,0,2.52,12.44,2.52,0xc1ad94);
 for(let s of [-1,1])for(let b of [-1,1]){
  B(t+s*1.15,6.61,b*1.15,.4,13.22,.4,0xd8cdbb);
  for(let j=1;j<=12;j++)B(t+s*1.15,j,b*1.15,.412,.016,.412,0x948778);
 }
 for(let k=0;k<4;k++){
  const b=a+k*PI/2;
  const face=(z,y)=>{const p=P(t,y,0);p[0]+=z*sin(b);p[2]+=z*cos(b);return p};
  box(...face(1.236,5.72),1.95,10.61,.16,0xd8c6a7,b);
  box(...face(1.24,11.98),1.98,1.96,.16,0x464139,b);
  if(k===0||k===1){
   sign('湖南省桑植县第一中学',...face(1.339,5.65),1.17,10.05,b,'#ffffff00','#755330',true);
  }
  for(let j of [10.93,11.17,12.73,12.88])box(...face(1.317,j),1.97,.07,.09,stone,b);
  gateSeal(face,b,k);
  part='校门/双面题名柱';
 }
 B(t,.13,0,2.94,.26,2.94,0x95816b);
 B(t,13.37,0,3.52,1.11,3.52,0x928372,'canopy');
 for(let j=0;j<32;j++){
  let b=TAU*j/32;
  R([t+1.98*cos(b),12.82,1.98*sin(b)],[t+3.55*cos(b),13.91,3.55*sin(b)],.022,metal);
 }
 for(let [y,r,h,c] of [[13.95,3.63,.18,0x766f67],[14.07,3.59,.1,stone],[14.17,3.44,.11,0x81786d]])cyl(...P(t,y,0),r,h,c);
 entranceHardware(B,R);
 guardRoom(16.18,B,R,P,a);
 part='校门/弧形雨棚';
 for(let u of [8.81,12.47,19.32]){
  B(u,1.92,1.22,.74,3.84,.77,0xccc3b4);
  B(u,.24,1.22,.81,.48,.81,0x838077);
 }
 // Continuous curved eave on the same axes as the guard room.
 const outline=new T.Shape();
 outline.moveTo(7.4,-1.47);
 outline.quadraticCurveTo(13.9,-6.03,20.14,-2.31);
 outline.lineTo(20.14,3.31);
 outline.quadraticCurveTo(14.05,2.25,7.4,4.69);
 outline.closePath();
 for(const [base,depth,col] of [[3.48,.078,0x726c64],[3.558,.56,0xb9ad9e],[4.118,.095,0x7e776c]]){
  const g=new T.ExtrudeGeometry(outline,{depth,bevelEnabled:false,curveSegments:40});
  g.rotateX(-PI/2);
  const m=new T.Mesh(g,new T.MeshStandardMaterial({color:col,roughness:.58}));
  m.position.set(...P(0,base,0));m.rotation.y=a;
  m.castShadow=m.receiveShadow=true;place(m);
 }
 part='校门/围墙与路缘';
 for(let s of [-1,1])for(let i=0;i<5;i++){
  const u=s*((s===1?21.5:18.34)+4*i);
  B(u,.94,0,4,1.88,.42,0xc8b48e);
  B(u,1.93,0,4,.16,.53,0x8a8273);
  B(u+s*2,1.14,0,.55,2.28,.84,stone);
  for(let k of [-1,1])B(u+k*.83,1.01,.231,1.49,1.19,.05,0xdac8a8);
 }
 // Protective kerbs only in front of the guard room. Both lanes remain open.
 for(const u of [-14.93,16.19]){
  const w=u<0?3.12:6.67;
  B(u,.117,3.43,w,.139,1.85,0xa69e91);
  for(let j=0,n=Math.ceil(w/.46);j<n;j++)B(u-w/2+(j+.5)*w/n,.141,4.34,w/n-.011,.189,.161,j%2?0xe5b754:0x363538);
 }
 part='中心广场/旗台';
 for(let k=0;k<3;k++)box(-22,.088+k*.176,-39,10.62-.55*k,.176,4.63-.48*k,0xa9a298);
 for(let i=-4;i<=4;i++)box(-22+i,.538,-39,.989,.026,3.64,stone);
 for(let j=-1;j<=1;j++){
  const x=-22+j*2.7,h=j===0?14.66:13.79;
  cyl(x,.585,-39,.188,.093,zinc);
  unit('mast',x,(h+.55)/2,-39,.098,h-.55,.098,0xe3e2dc);
  orb(x,h,-39,.111,.111,0xd5bd80);
  beam([x+.097,1.39,-39],[x+.061,h-.08,-39],.008,ivory);
  box(x+.092,1.43,-39,.04,.188,.087,gun);
 }
}
function sculpture(){
 part='中心广场/腾飞';
 const silver=new T.MeshStandardMaterial({color:0xcbd1d1,roughness:.237,metalness:.876,side:T.DoubleSide});
 silver.name='brushedRotor';
 const metal=(g,x=0,y=0,z=0,mat=silver)=>{
  const m=new T.Mesh(g,mat);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;place(m);
 };
 cyl(0,-.071,0,8.43,1.062,0xb3a294);cyl(0,.51,0,8.15,.15,0x574637);
 box(0,1.41,0,3.88,1.92,3.71,0x853f35);
 sign('腾  飞',0,1.49,1.89,3.04,1.13,0,'#ffffff00','#e8c88b');
 for(const [x,z] of [[5,4],[-4,-4]]){
  const theta=Math.atan2(-x,-z),len=Math.hypot(x,z,6.9),t=Math.acos(6.9/len);
  cyl(x,.637,z,.281,.108,0x494740);
  for(const s of [-1,1])box(x+.229*s*cos(theta),.895,z-.229*s*sin(theta),.045,.451,.13,gun,theta);
  for(const [r,d,a,c,k] of [[.226,.319,-.134,0x454c4e,'post'],[.232,.067,.038,0x636565,'post'],[.2,.016,.078,0xffefd5,'lens']])
   unit(k,x-x*a/len,1.1+6.9*a/len,z-z*a/len,r,d,r,c,theta,t);
  lightAt(x,1.1,z,1088,0xffdfb8,16.76,'雕塑照明');
 }
 for(let j=0;j<3;j++){
  const h=[14.77,16.76,11.39][j],x=[-.45,.28,.88][j];
  metal(new T.CylinderGeometry(.31,.39,h-2,20),x,1+h/2,0);
  metal(new T.ConeGeometry(.37,1.43,32),x,h+.715,0);
  for(let i=0;i<4;i++){
   const y=h-2.6*i,r=.317+.208*i/(h-2);
   metal(new T.CylinderGeometry(r,r+.002,.018,28),x,y,0);
  }
 }
 const wing=new T.Shape();
 wing.moveTo(-.05,9.05);
 wing.bezierCurveTo(-1.62,11.96,-3.6,10.61,-4.08,12.19);
 wing.lineTo(-3.87,12.24);wing.lineTo(-4.48,12.71);wing.lineTo(-4.77,13.45);
 wing.lineTo(-4.43,13.47);wing.lineTo(-4.98,14.03);wing.lineTo(-5.29,15.32);
 wing.bezierCurveTo(-3.07,15.28,-1.62,13.32,-.05,13.08);wing.closePath();
 metal(new T.ExtrudeGeometry(wing,{depth:.29,bevelThickness:.044,bevelSize:.05,bevelSegments:2}),0,0,-.15);
 // Rolled seams between the stainless feather plates on both faces.
 for(const side of [-.211,.201]){
  for(const [x,y,l,h] of [[-4.971,14.313,4.704,12.517],[-4.208,12.838,3.218,11.477],[-3.682,11.974,2.395,11.086]]){
   const pts=[V(x,y,side),V(x+l*.336,y-.23,side),V(x+l*.747,h+.28,side),V(x+l,h,side)];
   metal(new T.TubeGeometry(new T.CatmullRomCurve3(pts),18,.026,5,false));
  }
 }
 const star=new T.Shape();
 for(let i=0;i<10;i++){
  let t=i*PI/5,r=i%2?.145:.34;star[i?'lineTo':'moveTo'](r*sin(t),r*cos(t));
 }
 star.closePath();
 for(let i=0;i<5;i++)metal(new T.ExtrudeGeometry(star,{depth:.054,bevelThickness:.015,bevelSize:.012,bevelSegments:2}),-4.16+i*.82,13.79-.395*i,.195,new T.MeshStandardMaterial({color:0xbe9651,metalness:.67,roughness:.24}));
 for(let k=0;k<2;k++){
  const pts=[],indices=[];
  for(let j=0;j<=112;j++){
   const t=j/112,a=t*TAU*1.04+k*PI-.4,r=.58+4.78*sin(PI*t),w=.17+.61*sin(PI*t);
   for(const side of [-1,1])pts.push(r*sin(a)+.31*side*sin(a),2.26+(k?8:9.52)*t+side*w,.64*r*cos(a)+side*.25*cos(a));
   if(j){let u=2*j;indices.push(u-2,u-1,u,u-1,u+1,u)}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(indices);g.computeVertexNormals();metal(g);
 }
 for(let k of [-1,1]){
  const pts=[];
  for(let j=0;j<64;j++){
   const a=j*TAU/64;
   pts.push(V(2.69+1.28*cos(a)+.29*sin(a),13.75+1.73*k*cos(a)-.4*sin(a),.52*sin(a)));
  }
  metal(new T.TubeGeometry(new T.CatmullRomCurve3(pts,true),64,.029,5,true));
 }
 for(let [x,y,r] of [[2.69,13.75,.55],[3.97,15.48,.21],[3.97,12.02,.18]])orb(x,y,0,r,r,0xdfad4d);
 sunkenCourt();
}
// Finish courses share radii, so the stairs and circular retaining walls meet
// exactly. All elevations refer to the outer walk at zero.
function sunkenCourt(){
 const inner=26.15,outer=28.19,base=-.584,step=.146,half=.2228;
 const sector=(mesh,r,R,h,H,a,b,n,c)=>{
  mesh.grid(n,1,(u,v)=>{
   const t=mix(b,a,u),d=mix(r,R,v);
   return [d*sin(t),mix(h,H,v),d*cos(t)];
  },c);
 };
 part='中心广场/下沉铺装';
 const ground=sculpt();
 sector(ground,.001,inner+.01,base-.009,base-.009,0,TAU,512,0x706963);
 for(let k=0;k<24;k++){
  const a=k*TAU/24,b=a+TAU/24;
  for(let j=0;j<24;j++){
   const r=8.34+j*.72,R=r+.715,n=2+floor(r*.19);
   for(let i=0;i<n;i++){
    const c=[0xd1c6b4,0xd7ccbb,0xd2c8ba,0xd6cbbb,0xd5c9b9][(i+3*k+2*j)%5];
    sector(ground,r,R,base,base,mix(a,b,i/n)+.022/r,mix(a,b,(i+1)/n)-.002/r,3,c);
   }
   sector(ground,r,R,base,base,a,a+.020/r,1,0xa3826c);
  }
 }
 for(const [r,R,c] of [[25.62,25.69,0x907062],[25.69,25.92,0xb5826a],[25.92,26,0x907062],[26,26.18,0xc8bba7]])
  sector(ground,r,R,base,base,0,TAU,512,c);
 // The outer apron spans the edge of the excavated terrain grid.
 for(let j=0;j<6;j++){
  const r=outer+j*.747;
  sector(ground,r,r+.747,.002,.002,0,TAU,512,j===0?0xd1b9a4:0xe2d0be);
 }
 ground.show(.82);
 part='中心广场/弧阶';
 const stairs=sculpt();
 for(let k=0;k<4;k++){
  const a=k*PI/2-half,b=a+2*half,end=a+PI/2;
  for(let j=0;j<4;j++){
   const r=inner+.51*j,y=base+j*step,H=base+(j+1)*step;
   sector(stairs,r,r,y,H-.013,a,b,48,0x95897c);
   sector(stairs,r,r+.013,H-.013,H,a,b,48,0xded3be);
   sector(stairs,r+.013,r+.068,H,H,a,b,48,0xbea481);
   sector(stairs,r+.068,r+.083,H,H,a,b,48,0x7c746b);
   sector(stairs,r+.083,r+.51,H,H,a,b,48,0xd2c8b9);
   for(const t of [a,b])stairs.grid(1,1,(u,v)=>[(r+.51*u)*sin(t),mix(H,.002,v),(r+.51*u)*cos(t)],0x9e9488);
  }
  sector(stairs,inner,inner,base,.002,b,end,128,0x988d80);
  sector(stairs,inner,outer,.002,.002,b,end,128,0xd5c6b4);
  sector(stairs,inner,inner+.137,.004,.004,b,end,128,0xb6a692);
 }
 stairs.show(.76);
}
function stadium(){
 // The west grandstand opens east to the track. 06-01 shows the V supports
 // and undercroft, 07-07 the concrete wings, 11-16 and 11-20 the front rail and dais.
 const mid=-66,start=-132,pitch=12,front=158.26,tiers=13,step=.866,rise=.388;
 const baseH=3.16,top=baseH+(tiers-1)*rise,rear=front-tiers*step;
 const warm=0xc69d88,stoneCap=0xddd1bb,bar=0x9caaa9,blue=0x4c8496;
 const rail=(x,y,z1,z2,height,pacing=.235)=>{
  for(const h of [.105,height])box(x,y+h,(z1+z2)*.5,.057,.054,z2-z1,bar);
  const n=Math.ceil((z2-z1)/pacing);
  for(let i=0;i<=n;i++){
   const w=i%7===0?.045:.024;
   box(x,y+height*.5,mix(z1,z2,i/n),w,height,w,bar);
  }
 };
 const seat=(x,y,z,c)=>{
  // Tapered blue plastic buckets, bolted in pairs to each concrete riser.
  box(x,y+.117,z,.265,.234,.272,0x687a7f);
  box(x,y+.262,z+.001,.435,.083,.449,c,0,0,-.023);
  box(x-.201,y+.443,z,.078,.416,.449,c,0,0,.135);
  for(const s of [-1,1])box(x-.082,y+.309,z+s*.208,.296,.088,.039,c,0,0,-.15);
 };
 part='运动区/看台基座及通廊';
 badminton(rear,front,baseH,step,rise,tiers);
 part='运动区/看台基座及通廊';
 box((rear+front)*.5,.035,mid,front-rear,.07,132,0xb9ae9c);
 box(front-.183,2.866,mid,.375,.444,132.06,0xbc907e);
 box(front-.157,2.634,mid,.46,.063,132.1,0xc7b9ac);
 rect(152.37,mid,13.24,134.7,'#beb2a0');
 for(let i=0;i<=22;i++){
  const z=start+6*i;
  const q=z+(i===0?.18:(i===22?-.18:0));
  box(157.64,1.394,q,.43,2.79,.37,0xe0baa1);
  box(157.64,.266,q,.484,.53,.425,0x928779);
 }
 part='运动区/看台阶梯与通道';
 const riserX=j=>front-(j+.5)*step;
 const stageY=baseH+4*rise;
 for(let j=0;j<tiers;j++){
  const x=riserX(j),y=baseH+j*rise;
  box(x,y-.133,mid,step,.194,132,warm);
  if(j)box(x+step*.5-.074,y-.337,mid,.148,.527,132,warm);
  box(x+.026,y-.023,mid,step+.042,.045,132.04,stoneCap);
  for(let k=0;k<11;k++){
   const z=start+(k+.5)*pitch;
   const inRoof=abs(z-mid)<18;
   if(inRoof){
    if(j===0)continue;
    if(j<5&&abs(z-mid)<6.1)continue;
    for(let u=-9;u<=9;u++){
     const p=z+u*.525;
     if(j<5&&abs(p-mid)<9.07||j>=9&&abs(p-mid)>14.47)continue;
     seat(x,y,p,(k+j+u)%5?blue:0x6d9da9);
    }
   }else{
    // Terracotta slab seats separated by dedicated straight stair aisles.
    if(j===0)continue;
    const len=10.03/5;
    for(let u=-2;u<=2;u++){
     const p=z+len*u;
     if(p> -2.18||p< -129.82)continue;
     box(x-.174,y+.056,p,.416,.112,len-.022,(u+j+k)%4?0xac7969:0xb18270);
     box(x-.159,y+.118,p,.433,.022,len-.022,0xc69a82);
    }
   }
  }
  if(j===tiers-1)continue;
  for(let i=0;i<=11;i++){
   const p=start+i*pitch+(i===0?.884:(i===11?-.884:0));
   if(abs(p-mid)<7&&j<4)continue;
   box(x-step*.25,y+rise*.25,p,step*.5,rise*.5,1.525,0xd0c1ab);
   box(x-step*.028,y+rise*.5+.003,p,.027,.01,1.44,0x7e7769);
  }
 }
 part='运动区/看台前后护栏';
 rail(158.178,baseH,start,-73.25,1.063);
 rail(158.178,baseH,-58.75,0,1.063);
 // The outer two stepped aisles meet the top landing through these openings.
 const streetY=.088,run=.33,riser=(top-streetY)/48,flight=12*run,rest=2.4;
 const landingEnd=2.66,approach=landingEnd+4*flight+3*rest;
 const cx=144.79,width=3.94,west=cx-width/2;
 const hand=0x75898a,kerb=0xc0b9ab,deck=0xd5cdbd,shadowLine=0x766e63;
 rail(rear+.107,top,start+landingEnd,-landingEnd,1.113);
 // Standard 2.74 x 1.525 m playing surface, 0.76 m above the pavers.
 function tableTennis(z,index){
  const x=144.78,h=streetY+.76,surface=index===1?0x256577:0x245679;
  const frame=0x384e60,whiteLine=0xefefdd,cord=0x263c42,feet=0x313936;
  const B=(u,y,v,w,d,l,c)=>box(x+u,streetY+y,z+v,w,d,l,c);
  for(const s of [-1,1]){
   // Two leaves and their edge bands. The white tape sits above the mesh.
   B(0,.744,s*.686,1.525,.032,1.368,surface);
   B(0,.7589,s*1.36,1.525,.003,.02,whiteLine);
   B(.7525*s,.7589,0,.02,.003,2.7,whiteLine);
   B(s*.733,.697,0,.037,.062,2.688,frame);
   B(0,.697,s*1.326,1.43,.062,.036,frame);
   B(0,.698,s*.83,1.424,.06,.045,frame);
   B(0,.229,s*.83,1.12,.038,.036,frame);
   B(0,.698,s*.073,1.429,.06,.036,frame);
   for(const d of [-1,1]){
    const u=.567*d,v=.83*s;
    B(u,.353,v,.057,.665,.057,frame);
    B(u,.019,v,.108,.038,.105,feet);
    B(u,.066,v,.064,.05,.064,0x728686);
    beam([x+u,streetY+.238,z+v],[x+u,streetY+.681,z+s*.194],.029,frame,'steel');
    B(u,.235,v+s*.031,.031,.029,.01,bar);
   }
   // Net clamp, post, retaining knots and tension screw.
   B(s*.82,.701,0,.233,.03,.042,cord);
   B(s*.762,.728,0,.027,.061,.038,cord);
   unit('steelRod',x+s*.915,h+.049,z,.011,.207,.011,frame);
   unit('steelRod',x+s*.74,h-.086,z,.007,.064,.007,bar);
   B(s*.74,.641,0,.047,.008,.009,bar);
  }
  B(0,.7589,0,.003,.003,2.70,whiteLine);
  B(0,.9065,0,1.838,.012,.009,whiteLine);
  for(let i=-57;i<=57;i++)B(i*.016,.833,0,.0023,.142,.0023,cord);
  for(let j=0;j<10;j++)B(0,.764+j*.015,0,1.83,.0021,.0024,cord);
 }
 for(let s of [-1,1]){
  const end=mid+s*66,side=s<0?'北端':'南端',Z=q=>end-s*q;
  const edge=d=>cx+d*(width*.5-.098);
  const rod=(a,b,r=.034)=>beam(a,b,r,hand,'steelRod');
  part='运动区/'+side+'看台侧边护栏';
  // Carry the side returns all the way down the stepped aisle, leaving the entry clear.
  for(let j=0;j<tiers;j++){
   const x=riserX(j),y=baseH+j*rise;
   box(x,y+.064,Z(.046),step,.128,.092,kerb);
   for(let k=-1;k<=1;k++){
    const H=1.097-(j===0&&k>0||j===tiers-1&&k<0?0:k*.26*rise/step);
    box(x+k*.26,y+.5*H,Z(.053),.032,H,.034,hand);
   }
  }
  for(let r of [.49,1.097]){
   rod([front-.076,baseH+r,Z(.061)],[riserX(0),baseH+r,Z(.061)]);
   rod([riserX(0),baseH+r,Z(.061)],[riserX(12),top+r,Z(.061)]);
   rod([riserX(12),top+r,Z(.061)],[edge(-1),top+r,Z(.061)]);
  }
  for(let k=0;k<=19;k++)box(mix(edge(-1),rear,k/19),top+.546,Z(.061),.032,1.092,.034,hand);
  box((west+rear)*.5,top+.068,Z(.063),rear-west,.136,.099,kerb);
  // q measures distance from the nearest end towards mid-field. Each stair
  // ascends towards its own end. Only the outside columns reach the pavement.
  for(let j=0;j<4;j++){
   const a=approach-j*(flight+rest),b=a-flight,c=j===3?.018:b-rest;
   const y=streetY+12*riser*j,Y=y+12*riser,angle=-s*Math.atan2(riser,run);
   const midZ=Z((a+b)*.5),landZ=Z((b+c)*.5),slope=Math.hypot(flight,Y-y);
   part='运动区/'+side+'架空登台梯';
   box(cx,(y+Y)/2-.111,midZ,width,.205,slope,0xb4ada2,0,angle);
   for(let k=0;k<12;k++){
    const q=a-(k+.5)*run,h=y+(k+1)*riser;
    box(cx,h-.096,Z(q),width-.154,.175,run,0xb4ad9f);
    box(cx,h-.013,Z(q+.009),width-.152,.026,run+.018,deck);
    for(const off of [.097,.133])box(cx,h+.001,Z(q+off),width-.251,.003,.014,shadowLine);
   }
   const far=j===3?rear+.002:cx+width*.5;
   box((west+far)*.5,Y-.136,landZ,far-west,.212,b-c,0xb8b0a4);
   box((west+far)*.5,Y-.015,landZ,far-west,.03,b-c,deck);
   // Edge beams, supporting piers and a crosshead under each landing.
   part='运动区/'+side+'登台支承';
   box(cx,Y-.345,landZ,width-.064,.257,.319,0xc8bbaa);
   for(const d of [-1,1]){
    const x=cx+d*(width*.5-.185),H=Y-.428-streetY;
    box(x,streetY+.5*H,landZ,.274,H,.319,0xd6c6b3);
    box(x,streetY+.164,landZ,.329,.328,.389,0x90877c);
    box(x,Y-.462,landZ,.326,.177,.54,0xb8ada0);
    const u=edge(d);
    box(u,(y+Y)/2-.079,midZ,.185,.54,slope,kerb,0,angle);
    if(d<0||j<3)box(u,Y-.109,landZ,.183,.414,b-c,kerb);
   }
   part='运动区/'+side+'登台护栏';
   for(const d of [-1,1]){
    const x=edge(d);
    for(const r of [.47,1.111]){
     rod([x,y+r,Z(a)],[x,Y+r,Z(b)]);
     if(d<0||j<3)rod([x,Y+r,Z(b)],[x,Y+r,Z(j===3?.061:c)]);
     else rod([x,Y+r,Z(b)],[rear+.107,Y+r,Z(b)]);
    }
    for(let k=0;k<24;k++){
     const q=a-k*run/2,h=y+k*riser/2,w=k%6?.022:.042;
     box(x,h+.60,Z(q),w,1.052,w,hand);
    }
    const n=Math.ceil((b-c)/.174);
    for(let k=0;k<(d>0&&j===3?1:n);k++){
     const w=k%5?.022:.042;
     box(x,Y+.592,Z(mix(b,c,k/n)),w,1.038,w,hand);
    }
   }
  }
  // A small lower guard stops walkers from entering the lowest portion of the soffit.
  part='运动区/'+side+'梯底挡栏';
  const stop=17.56,railEnd=22.66;
  for(const x of [edge(-1),cx,edge(1)])box(x,streetY+.435,Z(stop),.061,.87,.061,hand);
  for(const h of [.161,.466,.885]){
   box(cx,streetY+h,Z(stop),width-.152,.048,.044,hand);
   box(edge(-1),streetY+h,Z((stop+railEnd)*.5),.044,.048,railEnd-stop,hand);
  }
  for(let n=1;n<=4;n++)box(edge(-1),streetY+.435,Z(mix(stop,railEnd,n/4)),.061,.87,.061,hand);
  for(const [i,q] of [3.22,8.5,13.78].entries()){
   part='运动区/'+side+'乒乓球台 '+(i+1);
   tableTennis(Z(q),i);
  }
 }
 part='运动区/主席台';
 // Follow the steps under the dais. A single rectangular filler here
 // projected through the raked ceiling into the badminton hall.
 for(let j=0;j<4;j++){
  const y=baseH+j*rise;
  box(riserX(j),(stageY+y)/2,mid,step,stageY-y,14.47,warm);
 }
 box(156.099,stageY-.014,mid,4.406,.047,14.536,0xca9e87);
 rail(158.196,stageY,mid-7.23,mid+7.23,1.024);
 for(let s of [-1,1]){
  for(let j=0;j<4;j++){
   const x=riserX(j),y=baseH+j*rise,p=mid+s*8.097;
   box(x-step*.25,y+rise*.25,p,step*.5,rise*.5,1.5,stoneCap);
  }
 }
 for(let j=-3;j<=3;j++){
  const z=mid+j*1.821;
  box(156.315,stageY+.794,z,.812,.076,1.81,ivory);
  box(156.659,stageY+.48,z,.05,.579,1.746,0xabb9b6);
  for(let k of [-1,1]){
   box(156.337,stageY+.399,z+.793*k,.552,.797,.049,bar);
   seat(155.563,stageY,z+k*.438,0x42899c);
  }
 }
 part='运动区/看台主棚';
 const roofY=13.775;
 for(const s of [-1,1]){
  const z=mid+s*18.12;
  // Two pairs of V-shaped concrete struts run within seat-free side aisles.
  box(154.375,4.85,z,1.141,.764,.936,0xd6ad94);
  for(const x of [148.13,159.528]){
   beam([154.375,4.824,z],[x,roofY-.218,z],.733,0xead4ba,'box');
   box(x,roofY-.257,z,.912,.378,.924,stoneCap);
  }
  const corner=mid+16.524*s;
  box(148.737,10.537,corner,3.33,6.173,4.087,0xdcae95);
  box(148.737,7.43,corner,3.344,1.555,4.091,0xc39c86);
  // Structural band, roof drains and two end panels flanking the upper rows.
  box(150.426,12.961,corner,.082,.112,4.08,ivory);
  cyl(146.817,6.916,corner,.098,13.832,0x8d938e);
  if(s<0){
   surface(crest(),150.437,11.801,corner,1.297,1.297,PI/2);
   sign('桑植一中',150.445,10.687,corner,3.37,.728,PI/2,'#ffffff00','#802f35');
  }else{
   sign('阳光体育',150.445,11.716,corner,3.452,.764,PI/2,'#ffffff00','#913e34');
   for(let j=-1;j<=1;j++)box(150.44,10.826,corner+j*.96,.042,.203,.902,[0x468299,0xd39346,0x619375][j+1],0,.26);
  }
 }
 for(let j=-2;j<=2;j++)box(147.328,(top+roofY)*.5,mid+6.4*j,.484,roofY-top,.484,0xd8b7a0);
 box(147.334,roofY-.382,mid,.479,.594,29.38,0xe1caba);
 box(153.88,roofY+.077,mid,14.528,.19,41.45,0xb8b9ad);
 box(153.88,roofY+.205,mid,14.537,.109,41.456,0x5886a5);
 for(let i=-32;i<=32;i++)box(153.88,roofY+.273,mid+i*.636,14.534,.057,.064,0x749cb7);
 for(let s of [-1,1]){
  box(153.88,roofY-.064,mid+s*20.715,14.644,.858,.201,0xddd6c6);
  box(153.88,roofY+.346,mid+s*20.715,14.683,.192,.24,0x7e9fac);
  box(153.88+s*7.244,roofY-.073,mid,.178,.879,41.475,0xded8cb);
  box(153.88+s*7.268,roofY+.354,mid,.214,.178,41.561,0x6c95a9);
 }
 // Welded triangular open webs, longitudinal ties and underside strip fittings.
 part='运动区/看台顶棚桁架';
 const steel=0x758184;
 for(let j=-5;j<=5;j++){
  const z=mid+j*3.624;
  for(let h of [roofY-.114,roofY-.899])box(153.88,h,z,14.314,.104,.124,steel);
  for(let i=0;i<14;i++){
   const x=146.759+1.017*i;
   beam([x,roofY-(i%2?.899:.114),z],[x+1.017,roofY-(i%2?.114:.899),z],.046,steel,'steelRod');
  }
  if(j%2===0){
   box(155.042,roofY-.991,z,1.862,.096,.312,0x526064);
   unit('strip',155.042,roofY-1.064,z,1.795,.048,.279,0xc9cdce);
  }
 }
 for(let i=0;i<8;i++)box(147.776+i*2.034,roofY-.891,mid,.096,.094,36.34,steel);
 for(let s of [-1,1])for(let k of [-1,1]){
  const x=s<0?159:k<0?256:247,z=k<0?-138:s<0?6:12;
  part='运动区/灯塔';floodMast(x,z,s);
 }
 for(let i=0;i<4;i++)for(let j=0;j<2;j++)for(let s of [-1,1]){
  part='运动区/篮架 '+(i+4*j+1);basket(hoopColumn(i),36+j*28,s);
 }
}
