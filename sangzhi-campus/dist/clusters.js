'use strict';
// Only the browser uses distance limits. The source instances, including interiors,
// are exported at full resolution by film/model.mjs before this batching step.
const tiles=[],specialFinishes=new Map();
const fineTypes=new Set(['fan','lance','palmatum','topLeaves','fronds','sedge','needle','spray','grass','bloom']);
function tiledMaterial(k,material){
 const indoor=k==='enamelChair'||k==='enamelMat'||k==='enamelBallast';
 const kind=indoor?'interior':k==='box'?'masonry':k==='walkTile'||k==='ceramic'||k==='seamRoof'||k==='twig'?k:null;
 if(!kind)return material;
 if(!specialFinishes.has(kind)){
  const mat=new T.MeshStandardMaterial();
  if(kind==='masonry'){
   // The box-local bevel uses unit cube coordinates. Cylinders keep round normals.
   mat.onBeforeCompile=clay.onBeforeCompile;
   mat.customProgramCacheKey=clay.customProgramCacheKey;
  }
  mat.name=kind;
  specialFinishes.set(kind,mat);
 }
 return specialFinishes.get(kind);
}
function rememberTile(mesh,key,range,count,thinning){
 mesh.computeBoundingBox();mesh.computeBoundingSphere();
 const a=mesh.boundingBox;
 if(range||thinning||lowShape[key])tiles.push({mesh,range,count,thinning,box:a,key,original:mesh.geometry});
 mesh.name=key;scene.add(mesh);
}
// Sort heavy fields into independent GPU batches. Distant reductions are restricted
// to redundant foliage. Structure, openings and each tree's base form stay visible.
function clusterBake(k,g,material,rows){
 const mat=tiledMaterial(k,material);
 const fine=fineTypes.has(k),leaf=k==='crown'||k==='leaves'||k==='pine';
 const size=k==='grove'?332:k==='pine'?284:k==='grass'?26:k==='ball'?49:fine?46:(leaf||k==='twig')?77:k==='box'?59:rows.length>3600?101:0;
 const parts=new Map();
 for(let i=0;i<rows.length;i++){
  const e=rows[i][0].elements;
  let small=0;
  if(k==='box'||k==='steel'||k==='steelRod'||k==='post'){
   const a=Math.hypot(e[0],e[1],e[2]),b=Math.hypot(e[4],e[5],e[6]),c=Math.hypot(e[8],e[9],e[10]);
   const longest=max(a,b,c),second=a+b+c-longest-min(a,b,c);
   small=longest<.31||second<.064&&longest<4.93?1:0;
  }
  const grid=size||(small?57:0);
  const id=grid?((floor(e[12]/grid)+500)*1000+floor(e[14]/grid))*2+small:0;
  let part=parts.get(id);
  if(!part){part=[];parts.set(id,part)}
  part.push(i);
 }
 for(const [id,indices] of parts){
  const small=id%2===1;
  const n=indices.length,mesh=new T.InstancedMesh(g,mat,n);
  const sparse=fine&&n>30;
  if(sparse){
   let rng=7931;
   for(let i=n-1;i>0;i--){rng=(Math.imul(rng,1664525)+1013904223)>>>0;
    const j=floor((rng/4294967296)*(i+1));[indices[i],indices[j]]=[indices[j],indices[i]]}
  }
  for(let i=0;i<n;i++){
   const [matrix,c]=rows[indices[i]];
   mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,c);
  }
  mesh.receiveShadow=k!=='hill'&&k!=='grove';
  mesh.castShadow=mesh.receiveShadow&&!small&&!['skylight','watchGlass','roomGlass','roomGlow','grass','led','lens','sedge'].includes(k);
  const maxDist=k==='grass'?58:k==='bloom'?78:small?68:k==='sedge'||k==='topLeaves'?110:0;
  rememberTile(mesh,k,maxDist,n,sparse?(k==='grass'?1:2):0);
 }
}
function batchCards(){
 const raw=scene.children.find(m=>m.userData.cardCount);
 if(!raw)return;
 const indexes=new Map(),a=raw.instanceMatrix.array;
 const cards=raw.userData.cardCount,matrix=new T.Matrix4(),color=new T.Color();
 const shapes=Array.from({length:4},(_,i)=>{
  const g=raw.geometry.clone(),uv=g.attributes.uv;
  for(let k=0;k<uv.count;k++)uv.setXY(k,(uv.getX(k)+i%2)*.5,(uv.getY(k)+1-floor(i/2))*.5);
  return g;
 });
 for(let i=0;i<raw.count;i++){
  const offset=i*16,kind=raw.userData.sprayKinds[floor(i/cards)];
  const id=((floor(a[offset+12]/39)+500)*1000+floor(a[offset+14]/39))*4+kind;
  if(!indexes.has(id))indexes.set(id,[]);
  indexes.get(id).push(i);
 }
 // Interleave individual shoots so that thinning never removes an entire tree.
 for(const [id,indices] of indexes){
  indices.sort((a,b)=>a%cards-b%cards);
  const mesh=new T.InstancedMesh(shapes[id%4],raw.material,indices.length);
  for(let i=0;i<indices.length;i++){
   raw.getMatrixAt(indices[i],matrix);raw.getColorAt(indices[i],color);
   mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color);
  }
  mesh.receiveShadow=true;mesh.castShadow=true;
  rememberTile(mesh,'leafCard',147,indices.length,3);
 }
 scene.remove(raw);raw.dispose();
}
function prepareTiles(){
 batchCards();cutDetail();
 const prev=scene.onBeforeRender;
 scene.onBeforeRender=function(gl,sc,cam,...rest){
  if(prev)prev.call(this,gl,sc,cam,...rest);
  const mirroring=cam===riverMirror;
  fitIndoorView(cam,mirroring);
  for(const item of tiles){
   const d=item.box.distanceToPoint(cam.position);
   const m=item.mesh;
   m.visible=(!item.range||d<item.range)&&!(mirroring&&item.thinning===3);
   if(!m.visible)continue;
   if(lowShape[item.key])m.geometry=d>86||mirroring?lowShape[item.key]:item.original;
   if(!item.thinning)continue;
   const e=mirroring?d+95:d;
   const factor=item.thinning===1?min(1,max(0,(57-e)/37)):
     item.thinning===2?max(.048,min(1,47/max(1,e))*(1-.92*easeSlope(e,115,265))):
     min(1,max(0,(146-e)/103))*min(1,42/max(1,e));
   m.count=Math.ceil(item.count*factor);
  }
 };
}

// Preserve the exact bank surface, including the retaining wall profile. Collapse
// flat sub-grids only when the vertices and their normals are all identical.
function partitionTerrain(obj,n){
 const a=obj.geometry,{widthSegments:w,heightSegments:h}=a.parameters;
 const pts=a.attributes.position,normal=a.attributes.normal;
 const group=new T.Group();group.copy(obj,false);group.material=undefined;
 for(let y0=0;y0<h;y0+=n)for(let x0=0;x0<w;x0+=n){
  const x1=min(x0+n,w),y1=min(y0+n,h),indices=[],bounds=new T.Box3();
  const p=V();
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)bounds.expandByPoint(p.fromBufferAttribute(pts,y*(w+1)+x));
  const g=new T.BufferGeometry();
  for(const [key,attr] of Object.entries(a.attributes))g.setAttribute(key,attr);
  function block(l,r,t,b){
   const stride=w+1,i=t*stride+l,j=b*stride+l;
   let flat=true;
   if(obj===land){
    test:for(let y=t;y<=b;y++)for(let x=l;x<=r;x++){
     const a=y*stride+x;
     if(pts.getZ(a)!==0||normal.getZ(a)!==1){flat=false;break test}
    }
   }else flat=false;
   if(flat){indices.push(i,j,i+r-l,j,j+r-l,i+r-l);return}
   for(let y=t;y<b;y++)for(let x=l;x<r;x++){
    const k=(y*w+x)*6;
    for(let s=0;s<6;s++)indices.push(a.index.array[k+s]);
   }
  }
  for(let y=y0;y<y1;y+=8)for(let x=x0;x<x1;x+=8)block(x,min(x+8,x1),y,min(y+8,y1));
  g.setIndex(indices);g.boundingBox=bounds;g.boundingSphere=bounds.getBoundingSphere(new T.Sphere());
  const m=new T.Mesh(g,obj.material);m.receiveShadow=obj.receiveShadow;m.userData=obj.userData;
  m.name=obj===land?'terrace':'ridge';group.add(m);
 }
 scene.remove(obj);scene.add(group);
}
const signTiles=[];
function fitIndoorView(cam,mirror){
 // Rooms are contiguous along X. Their party walls and concrete floors occlude
 // fittings in adjacent spaces. Keep a full neighbour zone around the cut planes
 // so that a camera flying through a wall never encounters an empty classroom.
 spaces.fit(cam,mirror);
 const eye=cam.position;
 for(const node of furnished){
  const dx=abs(eye.x-node.position.x),dy=abs(eye.y-node.position.y-1.7),dz=abs(eye.z-node.position.z);
  const office=node.userData.office;
  const inner=office?4:6.24;
  const approach=max(0,dz-inner);
  const horizontal=office?max(approach,dx-5.32,0):approach;
  const limitY=2.02+min(7.,horizontal*.75);
  const limitX=office?37:6.12+min(31,approach*1.83);
  node.visible=!mirror&&dy<limitY&&dx<limitX&&(dx*dx+dz*dz)<39*39;
  if(!node.visible)continue;
  const showObjects=dy<1.96+min(4.52,horizontal*.39)&&dx*dx+dz*dz<26*26;
  const seeLabels=dy<2.89+horizontal*.22&&dx*dx+dz*dz<23*23;
  for(const obj of node.children){
   obj.visible=obj.isInstancedMesh?(!obj.userData.furniture||showObjects):seeLabels;
  }
 }
 for(const [o,dist2] of signTiles)o.visible=eye.distanceToSquared(o.position)<dist2;
}
const lowShape={ball:new T.SphereGeometry(1,8,5),crown:new T.IcosahedronGeometry(1.036,0),
 twig:new T.CylinderGeometry(.55,1,1,3),rock:new T.IcosahedronGeometry(1,0)};
{
 const g=lowShape.crown,p=g.attributes.position,c=[];
 for(let j=0;j<p.count;j++){const v=.83+p.getY(j)*.17;c.push(v,v,v)}
 g.setAttribute('color',new T.Float32BufferAttribute(c,3));
}
function cutDetail(){
 // Identical small door plates and the chain-link panels share a draw call
 // per building. Unique inscriptions and animated displays stay independent.
 const candidates=new Map();
 for(const o of scene.children){
  if(!o.material?.isMeshBasicMaterial||!o.material.map||o.userData.monitor||
     o.geometry.type!=='PlaneGeometry'||!o.userData.part||o.userData.part.includes('/门牌 '))continue;
  const id=o.userData.part.split('/')[0]+'#'+o.material.map.id;
  if(!candidates.has(id))candidates.set(id,[]);
  candidates.get(id).push(o);
 }
 for(const planes of candidates.values()){
  if(planes.length<3)continue;
  const base=planes[0],set=new T.InstancedMesh(base.geometry,base.material,planes.length);
  set.userData.part=base.userData.part;
  set.name='共享牌面';
  let i=0;
  for(const o of planes){
   o.updateMatrix();
   const a=o.geometry.parameters,b=base.geometry.parameters;
   set.setMatrixAt(i++,o.matrix.clone().scale(V(a.width/b.width,a.height/b.height,1)));
   scene.remove(o);
  }
  set.computeBoundingSphere();scene.add(set);
 }
 for(const o of scene.children.slice()){
  if(o===land)partitionTerrain(o,104);
  if(o.userData.part==='城镇/远山')partitionTerrain(o,96);
  if(o.isMesh&&!o.isInstancedMesh&&o.material.isMeshBasicMaterial&&o.geometry.type==='PlaneGeometry'){
   const p=o.geometry.parameters;
   const r=max(p.width,p.height);
   if(r<1.91)signTiles.push([o,(24+r*32)**2]);
   else if(p.height<.6&&r<4.5)signTiles.push([o,(63+r*17)**2]);
  }
 }
 for(const o of furnished)o.userData.office=o.name.includes('办公室');
}
