'use strict';
function materialImage(data,color,sky=false){
 const im=new Image(),texture=new T.Texture(im);
 texture.wrapS=T.RepeatWrapping;
 if(sky)texture.flipY=false;else texture.wrapT=T.RepeatWrapping;
 texture.anisotropy=sky?1:4;
 if(color)texture.colorSpace=T.SRGBColorSpace;
 im.src='data:image/jpeg;base64,'+data;
 const ready=im.decode().then(()=>{texture.needsUpdate=true});
 return {texture,ready};
}
const timberScan=materialImage(woodPack[0],true),timberDepth=materialImage(woodPack[1],false);
const skyDetail=materialImage(skyPack[3],false,true);
const sceneryReady=Promise.all([timberScan.ready,timberDepth.ready,skyDetail.ready]);

// The distant ridge uses a tileable canopy height field. Two independent
// scales of these crowns work beneath actual skyline trees. Alpha is tone,
// blue is local height and RG hold the horizontal components of a normal.
function canopyField(){
 const n=512,mask=n-1,height=new Float32Array(n*n),data=new Uint8Array(n*n*4);
 let state=2718;
 const next=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
 for(let i=0;i<6710;i++){
  const cx=n*next(),cz=n*next(),a=2.86+next()*6.1,b=a*(.74+next()*.47);
  const rise=3.+a*(.33+next()*.54),conifer=next()>.68;
  const hue=floor(next()*252);
  for(let z=floor(cz-b);z<cz+b;z++)for(let x=floor(cx-a);x<cx+a;x++){
   const d=((x-cx)/a)**2+((z-cz)/b)**2;
   if(d>1)continue;
   const edge=.093*cos(4.82*(x-cx)/a+1.754*(z-cz)/b)*sin(7.64*(z-cz)/b);
   const y=rise*(conifer?1.-sqrt(d):sqrt(1.-d))*(1.+edge)+.79*next();
   const j=(z&mask)*n+(x&mask);
   if(y>height[j]){height[j]=y;data[j*4+3]=hue}
  }
 }
 const h=(x,z)=>height[(z&mask)*n+(x&mask)];
 for(let z=0;z<n;z++)for(let x=0;x<n;x++){
  const dx=h(x-1,z)-h(x+1,z),dz=h(x,z-1)-h(x,z+1);
  const o=(z*n+x)*4,k=127/sqrt(3.4+dx*dx+dz*dz);
  data[o]=Math.round(128+dx*k);data[o+1]=Math.round(128+dz*k);
  data[o+2]=min(255,Math.round(h(x,z)*23));
 }
 const tex=new T.DataTexture(data,n,n,T.RGBAFormat);
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.generateMipmaps=true;
 tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;tex.anisotropy=4;
 tex.needsUpdate=true;
 return tex;
}
const canopyMap={value:null};
function dressRidge(shader,source){
 if(!canopyMap.value)canopyMap.value=canopyField();
 shader.uniforms.canopyMap=canopyMap;
 return 'uniform sampler2D canopyMap;\n'+source.replace('#include <normal_fragment_maps>',`
  #include <normal_fragment_maps>
  vec2 ridge=sWorld.xz+vec2(.17,-.29)*sWorld.y;
  float vegetation=cellNoise(ridge*.0214);
  float humidity=cellNoise(ridge*.0075+18.04);
  ridge+=3.45*vec2(vegetation,cellNoise(ridge*.039+4.34));
  mat2 spin=mat2(.6,-.8,.8,.6);
  vec4 a=texture2D(canopyMap,ridge*.00436);
  vec4 b=texture2D(canopyMap,spin*ridge*.00797);
  vec2 limbs=(a.xy-.5)*1.61+((b.xy-.5)*spin)*1.08;
  float tint=clamp(a.w*.36+b.w*.26+vegetation*.38,0.,1.);
  float cushion=clamp((a.z-.49)*.91+(b.z-.48)*.67,-.57,.62);
  diffuseColor.rgb*=mix(vec3(.73,.74,1.07),vec3(1.36,1.19,.85),tint);
  float crest=smoothstep(.29,.88,a.z*.67+b.z*.47);
  diffuseColor.rgb*=(.65+.45*humidity+.88*cushion+.151*crest);
  diffuseColor.rgb*=mix(vec3(.883,.93,1.04),vec3(1.078,1.04,.932),crest);
  vec3 nw=inverseTransformDirection(normal,viewMatrix);
  normal=normalize(mat3(viewMatrix)*(nw+vec3(limbs.x,0.,limbs.y)));
 `);
}

// Fine layer beneath the actual branch and leaf meshes. Pack leaf shading,
// facing, curl and coverage in a seamless mipmapped texture. The coordinates
// stay fixed in metres, including when the distance LOD switches.
const leafPattern={value:null};
function makeLeafPattern(){
 const n=512,mask=n-1,bytes=new Uint8Array(n*n*4);
 let rng=13579;
 const f=()=>((rng=(Math.imul(rng,1664525)+1013904223)>>>0)/4294967296);
 for(let i=0;i<bytes.length;i+=4){
  bytes[i]=80+36*f();bytes[i+1]=bytes[i+2]=128;
 }
 for(let i=0;i<535;i++){
  const b=n*f(),c=n*f(),a0=TAU*f(),k=cos(a0),l=sin(a0);
  const level=.1+.8*f();
  for(let j=0;j<10;j++){
   const t=j/10,direction=j%2?1:-1;
   const a=a0+direction*(.55+.95*f()),u=cos(a),v=sin(a);
   const radius=(6.5+8*f())*(1.25-.4*t),thick=radius*(.23+.34*f());
   const cx=b+k*t*42+u*radius*.87,cy=c+l*t*42+v*radius*.87;
   const tilt=f()-.5,pitch=f()-.5,light=.4*f()+.6*level;
   const xMax=Math.ceil(cx+radius+1),yMax=Math.ceil(cy+radius+1);
   for(let y=floor(cy-radius-1);y<=yMax;y++)for(let x=floor(cx-radius-1);x<=xMax;x++){
    const dx=x-cx,dy=y-cy;
    const s=(dx*u+dy*v)/radius;
    if(abs(s)>=1)continue;
    const q=(-dx*v+dy*u)/thick-.17*s*s*direction;
    const w=(1.-s*s)*(.91+.15*s);
    if(abs(q)>w)continue;
    const p=4*((y&mask)*n+(x&mask));
    const curve=q*.61+(q<0?-.14:.14);
    bytes[p]=min(254,60+114*light+35*(s*.5+.5)+22*(w-abs(q))+23*(abs(q)<.076?1:0));
    bytes[p+1]=min(255,max(0,128+80*(tilt+u*s*.23-v*curve)));
    bytes[p+2]=min(255,max(0,128+80*(pitch+v*s*.23+u*curve)));
    bytes[p+3]=min(255,185+70*(w-abs(q)));
   }
  }
 }
 const m=new T.DataTexture(bytes,n,n,T.RGBAFormat);
 m.wrapS=m.wrapT=T.RepeatWrapping;m.minFilter=T.LinearMipmapLinearFilter;m.magFilter=T.LinearFilter;
 m.generateMipmaps=true;m.needsUpdate=true;
 return m;
}
function dressFoliage(shader,fs){
 if(!leafPattern.value)leafPattern.value=makeLeafPattern();
 shader.uniforms.leafPattern=leafPattern;
 return 'uniform sampler2D leafPattern;\n'+fs.replace('#include <normal_fragment_maps>',`
  #include <normal_fragment_maps>
  vec3 worldN=inverseTransformDirection(normal,viewMatrix);
  vec3 leafP=sWorld*.589;
  vec2 q=vec2(leafP.x+.59*leafP.z,leafP.y-.483*leafP.z);
  vec2 k=vec2(leafP.z-.86*leafP.x,leafP.y+.564*leafP.z+.477*leafP.x);
  vec4 sprig=texture2D(leafPattern,q);
  vec4 tuft=texture2D(leafPattern,k*.796);
  vec4 clump=texture2D(leafPattern,q*.193-k*.053);
  float cover=dot(vec3(sprig.a,tuft.a,clump.a),vec3(.56,.24,.20));
  float thin=1.-smoothstep(12.,50.,length(cameraPosition-sWorld));
  if(cover<.445+.17*thin)discard;
  vec3 disturbance=vec3(sprig.g-.5,sprig.b+tuft.b-1.,tuft.g-.5);
  vec3 spread=vec3(clump.g-.5,.114,clump.b-.5);
  float shade=clamp(.87*sprig.r+.57*tuft.r+.96*clump.r-.59,.242,1.59);
  float tip=smoothstep(.02,1.,.57+.41*worldN.y+.6*(clump.r-.58));
  diffuseColor.rgb*=mix(vec3(.632,.718,.876),vec3(1.18,1.09,.97),tip)*shade;
  normal=normalize(mat3(viewMatrix)*(worldN*.639+spread*1.329+disturbance*2.093));
 `);
}

// Project individual needles on bent planes growing along the existing cedar
// branches. The projected silhouette stays legible where single triangles would
// disappear into subpixel gaps. No extra trees or per-tree draws.
function cedarSprays(){
 let state=479341;
 const f=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
 const ctx=canvas(512,256);
 ctx.lineCap='round';
 const line=(x,y,X,Y,w,c)=>{
  ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();
  ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.stroke();
 };
 const axis=x=>118+12*sin(.013*x)+.017*x;
 line(0,axis(0),473,axis(473),4.6,'#97755b');
 for(let j=0;j<47;j++){
  const x=4+j*9.82,start=axis(x),sign=j%2?1:-1;
  const length=(.67+.4*f())*Math.min(118,18+(485-x)*.6);
  const r=.54+.77*f(),u=cos(r),v=sign*sin(r);
  line(x,start,x+u*length,start+v*length,3.6,'#d2d3aa');
  for(let n=0;n<30;n++){
   const t=n/30,xx=x+u*t*length,yy=start+v*t*length;
   const s=(n%2?1:-1)*(.31+f()*.72);
   const a=s+sign*r,d=(22+f()*21)*(1.-.54*t);
   const tone=floor(177+56*f()+21*t);
   line(xx,yy,xx+cos(a)*d,yy+sin(a)*d,2+f()*2.8,'rgb('+tone+','+(tone+5)+','+floor(.84*tone)+')');
  }
 }
 const pts=[],normals=[],uvs=[],index=[],rgb=[];
 // The blade normal is partially biased upward to represent light scattered
 // in a bundle of needles. Both faces receive a green skylight contribution.
 function frond(x,y,z,heading,elevation,length,width,tilt){
  const p0=V(x,y,z),u=V(cos(heading),0,sin(heading)),v=V(-u.z,0,u.x);
  v.y=tilt;v.normalize();
  const bend=.11+f()*.29,light=.78+.77*f();
  for(let j=0;j<=2;j++){
   const q=j*.5,n=pts.length/3;
   const p=p0.clone().addScaledVector(u,length*q);
   p.y+=q*(elevation-bend+q*bend);
   for(const side of [-1,1]){
    const a=p.clone().addScaledVector(v,side*width*.5*(1.09-.42*q));
    pts.push(a.x,a.y,a.z);
    normals.push(...V(a.x+.21*side,.73+q*.46,a.z+.31*tilt).normalize().toArray());
    uvs.push(q,(side+1)*.5);
    const g=light*(.65+q*.62);
    rgb.push(g*1.38,g*1.29,g*1.43);
   }
   if(j)index.push(n-2,n-1,n,n,n-1,n+1);
  }
 }
 for(let s of [-1,1]){
  for(let k=0;k<9;k++){
   const q=k/9,flight=(-.68+q*1.25),a=s*(1.14-.61*q+f()*.52);
   const spread=.65+.51*f()-.31*q;
   frond(flight,-.11+f()*.28,.04*s,a,.35*f()-.39,spread,.49+f()*.22,1.38*f()-.66);
  }
  for(let j=0;j<5;j++)frond(-.54+.29*j,-.08,.073*s,
    s*(.41+.8*f()),.193+f()*.51,.69,.56,.47+f()*.8);
 }
 frond(.21,.06,0,.02,.148,.92,.55,0);
 // Keep every tip inside the spatial envelope tested in Blender.
 geo.needle.computeBoundingBox();
 const bounds=geo.needle.boundingBox;
 for(let i=0;i<pts.length;i+=3){
  const limit=V(pts[i],pts[i+1],pts[i+2]).clamp(bounds.min,bounds.max);
  pts[i]=limit.x;pts[i+1]=limit.y;pts[i+2]=limit.z;
 }
 const g=new T.BufferGeometry();
 for(const [k,arr,n] of [['position',pts,3],['normal',normals,3],['color',rgb,3],['uv',uvs,2]])
  g.setAttribute(k,new T.Float32BufferAttribute(arr,n));
 g.setIndex(index);
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,map:texture(ctx),alphaTest:.35});
 const centers=new Set(),key=(a,i)=>[a[i+12],a[i+13],a[i+14]].join('/');
 for(const tile of tiles)if(tile.key==='needle'){
  const m=tile.mesh,matrix=m.instanceMatrix.array;
  for(let i=0;i<matrix.length;i+=16)centers.add(key(matrix,i));
  m.geometry=tile.original=g;m.material=mat;mat.name='cedar';
  m.computeBoundingBox();m.computeBoundingSphere();tile.box=m.boundingBox;
 }
 // Recess solid branch cores below the leaf tips. Distinct distant volumes
 // continue to cast the canopy shadow even on the simplified meshes.
 for(const tile of tiles)if(tile.key==='crown'){
  const m=tile.mesh,a=m.instanceMatrix.array;
  for(let i=0;i<a.length;i+=16){
   const conifer=centers.has(key(a,i));
   const shrink=conifer?.73:a[i+13]>2?.856:.947;
   for(let j=0;j<12;j++)a[i+j]*=shrink;
  }
  m.instanceMatrix.needsUpdate=true;
 }
}
