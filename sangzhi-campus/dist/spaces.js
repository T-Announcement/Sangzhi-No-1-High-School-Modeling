'use strict';
// Orthogonal building fabric. Coordinates are metres. axis 0 runs east along X,
// axis 1 runs south along Z. "side" is the exterior normal on the other axis.
const spaces=(()=>{
 const doors=[],stairs=[],plans=[],nodes=[],routes=[],suites=new Map();
 const wall=0xe7e5dc,metal=0x69787b,skirt=0x918f84,leaf=0xc0986d;
 const clock=Object.fromEntries(['study','public','dorm','watch','sport','meal','shop','lab',...schoolDay.channels].map(k=>[k,{value:0}]));
 const v=(axis,u,y,t)=>axis?[t,y,u]:[u,y,t];
 const B=(a,u,y,t,w,h,d,c,k='box')=>unit(k,...v(a,u,y,t),a?d:w,h,a?w:d,c);
 function walk(label,y,points,r=.29){
  routes.push({label,y,points,r});
 }
 // The camera is free to fly through solids. Verify physical routes independently
 // using world-space sections through the re-opened Blender meshes.
 function record(a,u,t,y,w,label=part,reach=.72,style='平开'){
  const [x,,z]=v(a,u,y,t);
  doors.push({label,x,y,z,a,w,reach,style});
 }
 function board(a,u,y,t,w,h,text,side=1,paper='#245258',ink='#fff6db'){
  B(a,u,y,t,w+.042,h+.042,.034,0x484e50);
  sign(text,...v(a,u,y,t+side*.019),w,h,a?side*PI/2:side>0?0:PI,paper,ink);
 }
 function door(a,u,t,y,w,side=1,style='wood',hinge=-1,title='',H=2.29){
  const twin=style==='pair',frame=style==='wood'?0x8b674c:metal,slim=style==='open';
  const b=(q,h,s,W,Y,D,c,k)=>B(a,u+q,y+h,t+s,W,Y,D,c,k);
  record(a,u,t,y,w-.164,title?part+' · '+title:part,style==='bath'?.44:.73,style);
  for(const k of [-1,1])b(k*(w/2-.034),H/2,0,.068,H,.256,frame);
  b(0,H-.036,0,w-.12,.072,.255,frame);
  if(slim)return;
  // Stop the open leaf against the inner reveal. Rails and stiles frame
  // transparent vision lights, with a handle on each side of the free stile.
  for(const k of twin?[-1,1]:[hinge]){
   const q=k*(w/2-.1),d=(w-.147)/(twin?2:1),base=.068,l=H-.107;
   const p=(h,z,D,Y,depth,c,K,x=0)=>b(q+x,h,-side*(z+base),depth,Y,D,c,K);
   if(style==='wood'){
    p(.718,d*.5,d,1.39,.058,leaf,'timber');
    for(const j of [-1,1]){
     p(.751,d*.5,d-.149,1.088,.017,0xb0845c,'box',j*.032);
     p(1.72,(d/2)+j*(d/2-.058),.116,.625,.058,leaf);
    }
    p(1.724,d*.5,d-.226,.624,.012,0xa6b4b3,'skylight');
    p((l+2.067)*.5,d*.5,d,l-2.023,.063,leaf);
   }else{
    p(1.11,d*.5,d-.074,2.099,.018,style==='bath'?0x9cbbb7:0xb1ced4,style==='bath'?'box':'skylight');
    for(const j of [.045,d-.045])p(l*.5+.02,j,.09,l,.073,metal);
    for(const h of [.088,1.04,l-.02])p(h,d*.5,d-.09,.087,.074,metal);
   }
   for(const j of [-1,1]){
    p(1.028,d-.125,.065,.177,.02,0x727476,'steel',j*.043);
    p(1.054,d-.181,.18,.033,.056,0xb7b6b2,'steel',j*.071);
   }
   for(const h of [.23,1.18,H-.246])p(h,.018,.07,.114,.098,0x757572,'steel');
  }
 }
 const D=(u,w,title='',style='wood',hinge=-1)=>({u,w,title,style,hinge});
 const W=(u,w,sill=.91,top=2.89,n=3)=>({u,w,sill,top,n,style:'window'});
 function partition(a,l,r,t,y,H,holes=[],side=1,col=wall,depth=.18,kind='roomGlow'){
  const b=(u,h,w,height,c=col,d=depth,offset=0,k)=>B(a,u,y+h,t+offset,w,height,d,c,k);
  function pier(lo,hi){
   if(hi-lo<.0001)return;
   b((lo+hi)/2,H*.5,hi-lo,H);
   b((lo+hi)/2,.083,hi-lo,.166,skirt,depth+.024);
  }
  let from=l;
  for(const cut of holes.slice().sort((a,b)=>a.u-b.u)){
   const {u,w,style,title,hinge}=cut,left=u-w/2,right=u+w/2;
   if(left<from-.001||right>r+.001||w<.2)throw Error('洞口越界 '+JSON.stringify([part,l,r,t,y,from,cut]));
   pier(from,left);from=right;
   if(style==='window'){
    const {sill,top,n}=cut,h=top-sill;
    b(u,sill/2,w,sill);
    b(u,.079,w,.157,skirt,depth+.024);
    b(u,(H+top)/2,w,H-top);
    b(u,sill-.037,w+.108,.074,0xc9c7bd,depth+.204,.034*side);
    b(u,sill+h/2,w-.038,h-.042,0xb3cbd1,.012,.029*side,kind);
    for(let j=0;j<=n;j++)b(left+.022+(w-.044)*j/n,sill+h*.5,.049,h,metal,.094,.035*side);
    for(const y2 of [sill+.026,top-.027,top-.421])b(u,y2,w,.054,metal,.094,.036*side);
   }else{
    const high=cut.height||2.29;
    if(style!=='void')door(a,u,t,y,w,side,style,hinge,title,high);
    else if(!cut.externalFrame)record(a,u,t,y,w,title||part,.62,'通口');
    if(H>high)b(u,(H+high)/2,w,H-high);
   }
  }
  pier(from,r);
 }
 // Subtract rectangular stair wells and atria without overlapping coplanar slabs.
 function slab(l,r,b,e,y,holes=[],col=0xc4c1b4,h=.24,type='walkTile'){
  let parts=[[l,r,b,e]];
  for(const [x,X,z,Z] of holes)parts=parts.flatMap(([a,d,p,q])=>{
   if(x>=d||X<=a||z>=q||Z<=p)return [[a,d,p,q]];
   return [[a,d,p,z],[a,d,Z,q],[a,x,max(p,z),min(q,Z)],[X,d,max(p,z),min(q,Z)]].filter(([u,v,m,n])=>v-u>.0001&&n-m>.0001);
  });
  for(const [u,v,m,n] of parts)unit(type,(u+v)/2,y-h/2,(m+n)/2,v-u,h,n-m,col);
 }
 function rail(a,l,r,t,y,c=metal){
  if(r-l<.05)return;
  const n=Math.ceil((r-l)/.36);
  for(const h of [.105,.63,1.077])B(a,(l+r)/2,y+h,t,r-l,.054,.054,c);
  for(let i=0;i<=n;i++)B(a,mix(l+.02,r-.02,i/n),y+.54,t,.037,1.08,.037,c);
 }
 // Enclosed switchback with a cut through every upper slab. All ascents
 // start and finish on the same gallery, with a 1.56 m intermediate landing.
 function stair(x,z,y,n,H=floorH,d=-1,w=3.8,run=.295){
  const span=run*11,extent=span+1.56,back=z+d*extent,a=x-w/2,b=x+w/2;
  const opening=[a,b,min(z,back),max(z,back)];
  stairs.push({name:part,x,z,y,n,H,d,w,run});
  for(let k=0;k<n-1;k++){
   const base=y+k*H,half=base+H/2;
   box(x,half-.115,back-d*.78,w,.23,1.56,0xbbbaad);
   for(const s of [-1,1]){
    const u=x+s*w*.25,grade=-s*d,h0=s<0?base:half,z0=s<0?z:z+d*span;
    for(let i=0;i<11;i++){
     const v=z0+(i+.5)*run*grade,h=h0+(i+1)*H/22;
     box(u,h-.109,v,w*.5-.01,.218,run+.001,0xc6c4b7);
     box(u,h+.003,v-grade*(run/2-.039),w*.5-.092,.006,.035,0x807564);
     box(x+s*.064,h+.48,v,.037,.955,.036,metal);
    }
    box(u,h0+H*.25-.141,z+d*span/2,w*.5-.02,.137,Math.hypot(span,H/2),wall,0,-grade*Math.atan(H*.5/span));
    for(const r of [.45,.994])beam([x+s*.064,h0+r+H/22,z0],[x+s*.064,h0+H*.5+r,z0+grade*span],.027,metal,'steelRod');
   }
   box(x,half+1.49,back-.19*d,1.08,.06,.32,0x98958b);
   unit('strip',x,half+1.455,back-.19*d,1,.025,.261,0xfff6d3);
  }
  box(x+w*.25,y+1.244,z+d*.106,w*.5,2.488,.15,wall);
  box(x,y+.597,z+d*(span*.5+.04),.082,1.195,span-.08,wall);
  rail(0,a,x,z+d*.083,y+(n-1)*H);
  for(const u of [a-.082,b+.082])box(u,y+n*H*.5,(z+back)*.5,.164,n*H,extent,wall);
  box(x,y+n*H*.5,back+d*.086,w+.33,n*H,.172,wall);
  return opening;
 }
 function fit(cam,mirror){
  const eye=cam.position;
  for(const node of nodes){
   const {halfX,halfZ,height,range}=node.userData;
   const dx=max(0,abs(node.position.x-eye.x)-halfX),dz=max(0,abs(node.position.z-eye.z)-halfZ);
   const dy=abs(node.position.y+height*.5-eye.y),d2=dx*dx+dz*dz;
   node.visible=!mirror&&dy<height*.5+min(6,.96+.39*(dx+dz))&&d2<range*range;
   if(!node.visible)continue;
   for(const m of node.children)m.visible=d2<(m.userData.reach2||2000);
  }
 }
 function material(group){
  if(suites.has(group))return suites.get(group);
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.63,metalness:.057});
  mat.name='room-'+group;
  mat.onBeforeCompile=s=>{
   s.uniforms.occupancy=clock[group];s.uniforms.twilight=classNight;s.uniforms.grainIndoor=finishes.concrete_pavement;
   s.vertexShader='varying vec3 localPt;varying vec3 roomN;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    localPt=(instanceMatrix*vec4(position,1.)).xyz;
    roomN=normalize(mat3(instanceMatrix)*normal);
   `);
   s.fragmentShader='varying vec3 localPt;varying vec3 roomN;uniform float occupancy;uniform float twilight;uniform sampler2D grainIndoor;\n'+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec3 a=localPt;
    float grain=texture2D(grainIndoor,(a.xz+a.y*vec2(.73,.57))*1.38).r;
    float down=.5+.5*roomN.y;
    float pools=.5+.5*cos(a.x*1.43)*cos(a.z*1.34);
    float base=.68+.32*smoothstep(.01,.53,a.y);
    float lamp=smoothstep(1.18,1.53,max(max(diffuseColor.r,diffuseColor.g),diffuseColor.b));
    diffuseColor.rgb*=base*(.897+grain*.24)*(.84+.16*down);
   `).replace('#include <emissivemap_fragment>',`
    #include <emissivemap_fragment>
    totalEmissiveRadiance+=lightColour(sWorld)*lamp*(.027*(1.-twilight)+2.49*occupancy);
   `);
  };
  mat.customProgramCacheKey=()=> 'campus-space-scheduled';
  suites.set(group,mat);return mat;
 }
 function room(name,number,x,y,z,halfX,halfZ,group='study',height=3.36,range=31){
  const plan={name,number,x,y,z,items:[],circuit:schoolDay.circuit(group,x,y,z,name,number),group,halfX,halfZ,height,range};
  plans.push(plan);
  return (type,X=0,Z=0,rotation=0,Y=0)=>plan.items.push([type,X,Z,rotation,Y]);
 }
 function build(){
  const desktop=typeof fitIndoorView==='function';
  const prints=new Map();
  for(const {name,number,x,y,z,halfX,halfZ,circuit:group,height,range,items} of plans){
   const batch=new Map();
   for(const [key,u,v,a,h] of items){
    if(!teachingKits[key])throw Error('室内构件缺失 '+key+' '+name);
    if(!batch.has(key))batch.set(key,[]);
    batch.get(key).push(new T.Matrix4().makeRotationY(a).setPosition(u,h,v));
   }
   if(!desktop)continue;
   const node=new T.Group();node.position.set(x,y,z);node.name=name+' '+number;
   // Keep structural furniture visible across the courtyard. Only the
   // heaviest close-up fittings disappear before the glass proxy takes over.
   const shellRange=String(number).startsWith('寝室')?41:range;
   Object.assign(node.userData,{halfX,halfZ,height,range:shellRange});
   for(const [key,instances] of batch){
    const {geometry,labels}=teachingKits[key];
    const inst=new T.InstancedMesh(geometry,material(group),instances.length);
    for(const [i,M] of instances.entries()){
     inst.setMatrixAt(i,M);
     for(const ob of labels){
      const m=ob.clone();m.applyMatrix4(M);m.userData.reach2=22*22;
      // A reused label must follow its own room's lights, even when the
      // same fixture is also installed in a building with a different day.
      const id=group+'|'+ob.material.uuid;
      if(!prints.has(id))prints.set(id,ob.material.clone());
      m.material=prints.get(id);m.userData.roomSchedule=group;
      node.add(m);
     }
    }
    inst.receiveShadow=true;
    inst.userData.reach2=(/双层床|六格衣柜|双管灯|宿舍长桌/.test(key)?shellRange:range)**2;
    node.add(inst);
   }
   scene.add(node);nodes.push(node);
  }
 }
 return {door,board,partition,slab,stair,rail,record,walk,D,W,doors,stairs,routes,plans,room,fit,build,clock,nodes,B};
})();
