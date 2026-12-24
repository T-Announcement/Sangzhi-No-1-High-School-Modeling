'use strict';
// Aperture transport. Keep light sources attached to the room on the other
// side of the reveal, never to the pavement receiving the light. Each texel
// retains the two strongest nearby circuits so that a dark room can pick up
// diffuse fill from a lit room, an open doorway or a corridor.
const portalFlux={value:null};
let updateIrradiance=()=>{};
function bakePortals(list){
 const width=832,height=512,step=width*height,size=step*6;
 const circuitNames=['off','study','public','meal','shop','dorm','arena','watch','exterior',...schoolDay.channels];
 const owner=new Uint8Array(size),scale=new Uint8Array(size);
 const first=new Uint8Array(size),second=new Uint8Array(size);
 const a=new Uint8Array(size),b=new Uint8Array(size);
 const idx=(x,z,l)=>l*step+floor((z+164)*2)*width+floor((x+240)*2);
 const layer=(x,y,z)=>y>=18.25&&abs(x-8)<15.65&&z> -66.6&&z< -50.9?5:Math.max(0,Math.min(4,floor((y-(abs(x+82)<11&&abs(z+10)<15?1.88:abs(x+83)<55.5&&abs(z+110)<14?.33:0))/
   (abs(x+82)<11&&abs(z+10)<15?3.46:abs(x+83)<55.5&&abs(z+110)<14?3.90:3.65))));
 function boxAt(x,z,l,hx,hz,key,gain=1){
  const id=circuitNames.indexOf(key);
  if(id<=0||l>=6)return;
  const left=max(0,Math.round((240+x-hx)*2)),right=min(width,Math.round((240+x+hx)*2));
  for(let j=max(0,Math.round(2*(164+z-hz)));j<min(height,Math.round(2*(164+z+hz)));j++){
   const p=l*step+j*width;
   owner.fill(id,p+left,p+right);scale.fill(Math.round(215*gain),p+left,p+right);
  }
 }
 for(let l=0;l<5;l++){
  boxAt(8,-65.92,l,62,1.84,'study',.39);
  boxAt(26,49.56,l,20.3,1.83,'study',.405);
  boxAt(104,-58.8,l,23.3,2.04,'study',.41);
  for(const [x,z,w] of dormSites)if(x!==-172){
   boxAt(x,z+7.59,l,w*.5,1.19,'exterior',.42);
   boxAt(x,z+3.62,l,3.5,5.33,'exterior',.55);
  }
  if(l===1||l===2)boxAt(-83,-108.5,l,5.5,2.16,'exterior',.49);
  if(l===0)for(const c of [-113,-53])boxAt(c,-94.36,l,6.82,1.57,'exterior',.72);
  if(l<4){
   for(const z of teachingAxes){
    boxAt(131,z,l,2.4,6.42,'study',.72);
    boxAt(131,z+7.74,l,2.4,1.19,'study',.41);
    boxAt(95,z+7.91,l,34.1,1.53,'study',.355);
    boxAt(66.08,z+10.94,l,5.32,1.64,'exterior',.385);
    boxAt(130.02,z+11.04,l,3.16,1.67,'exterior',.385);
   }
  }
  if(l<2){
   boxAt(8,-63.34,l,15.45,11.18,'public');
   boxAt(151.36,-66,l,4.37,65.61,'arena');
  }
 }
 for(const r of list){
  const {x,y,z}=r,l=layer(x,y+.5,z);
  const key=r.circuit||'study';
  const office=String(r.number).includes('办公室');
  const corridor=/门厅|过廊|走道|走廊/.test(String(r.number));
  const strength=r.topic?r.gain:office ? .715 : corridor ? .405 : r.group==='meal' ? .71 : r.group==='dorm' ? .59 : .65;
  boxAt(x,z,l,(r.halfX||5.425)-.046,(r.halfZ||(r.topic?6.267:4.036))-.053,key,strength);
 }
 function transfer(q,id,power){
  if(id<=0||power<1)return;
  const amt=min(255,Math.round(power));
  if(first[q]===id){a[q]=max(a[q],amt);return}
  if(second[q]===id){b[q]=max(b[q],amt);return}
  if(amt>min(a[q],b[q])){
   if(a[q]<b[q]){first[q]=id;a[q]=amt}
   else{second[q]=id;b[q]=amt}
  }
 }
 // Integrate a rectangular luminous opening over a diffuse receiving plane.
 // Width controls the side penumbra. The normal distance gives the projected
 // angle, with a bounded near field and a soft cut-off after several metres.
 function clearOpening(x,y,z,alongZ,s,X,Z){
  return visiblePath(x+(alongZ?s:0),y,z+(alongZ?0:s),X,y-.22,Z);
 }
 let count=0;
 function add(x,y,z,alongZ,w,h,door){
  if(x< -233||x>169||z< -158||z>85||y<.1||(y>18.52&&layer(x,y,z)!==5)||w<.39||w>15)return;
  const l=layer(x,y,z),at=idx(x,z,l),across=alongZ?1:width;
  const left=at-across*2,right=at+across*2;
  if(!owner[left]&&!owner[right]&&!owner[at])return;
  const reach=min(6.45,3.55+w*.53),u=(x+240)*2-.5,v=(z+164)*2-.5;
  const U=2*(alongZ?reach:w*.5+2.95),V=2*(alongZ?w*.5+2.95:reach);
  count++;
  for(let j=max(0,Math.ceil(v-V));j<=min(height-1,floor(v+V));j++)
   for(let i=max(0,Math.ceil(u-U));i<=min(width-1,floor(u+U));i++){
    const d=((alongZ?i-u:j-v)*.5),side=abs((alongZ?j-v:i-u)*.5);
    const edge=max(0,side-w*.5),dist=d*d+edge*edge*2.56;
    if(dist>reach*reach)continue;
    // A wall or a tall cabinet beyond the reveal interrupts transmission.
    const normal=d>=0 ? .22 : -.22;
    if(abs(d)>.39&&!clearOpening(x,y,z,alongZ,normal,i*.5-239.75,j*.5-163.75))continue;
    const from=d>0?left:right;
    const p=owner[from]?from:at;
    const factor=(door?1:.895)*min(1.,w*h*.39)*scale[p]*(1-dist/(reach*reach))**2;
    transfer(l*step+j*width+i,owner[p],factor/(1+.22*dist));
   }
 }
 for(const mesh of scene.children){
  if(!mesh.isInstancedMesh||!(mesh.material===roomGlow||mesh.material===roomGlass))continue;
  const m=mesh.instanceMatrix.array;
  for(let i=0;i<m.length;i+=16){
   const x=abs(m[i])+abs(m[i+8]),z=abs(m[i+2])+abs(m[i+10]);
   add(m[i+12],m[i+13],m[i+14],x<z,max(x,z),abs(m[i+5]),false);
  }
 }
 for(const d of spaces.doors)if(!/bath|cubicle/.test(d.style))add(d.x,d.y+1.1,d.z,!!d.a,d.w,2.23,true);
 // Compact the sparse half-metre grid once. Refresh only when the set of
 // dimmer values actually changes. The GPU interpolates radiance, not IDs.
 const ids=[];
 for(let i=0;i<size;i++)if(owner[i]||a[i]||b[i])ids.push(i);
 const active=Uint32Array.from(ids),packed=new Uint8Array(active.length*6);
 for(let j=0;j<active.length;j++){
  const i=active[j],k=j*6;
  packed[k]=owner[i];packed[k+1]=scale[i];packed[k+2]=first[i];packed[k+3]=a[i];packed[k+4]=second[i];packed[k+5]=b[i];
 }
 const data=new Uint8Array(2*size),tex=portalFlux.value=new T.DataArrayTexture(data,width,height,6);
 tex.format=T.RGFormat;tex.minFilter=tex.magFilter=T.LinearFilter;
 tex.userData={apertures:count,cells:active.length};
 const levels=new Float32Array(circuitNames.length).fill(-1);
 updateIrradiance=load=>{
  let dirty=false;
  for(let j=0;j<levels.length;j++){
   const next=Math.fround(load[circuitNames[j]]||0);
   if(levels[j]!==next){levels[j]=next;dirty=true}
  }
  if(!dirty)return;
  for(let j=0,k=0;j<active.length;j++,k+=6){
   const p=active[j]*2;
   data[p]=levels[packed[k]]*packed[k+1]+.5;
   const r=levels[packed[k+2]]*packed[k+3],s=levels[packed[k+4]]*packed[k+5];
   data[p+1]=min(255,max(r,s)+min(r,s)*.46+.5);
  }
  tex.needsUpdate=true;
 };
}

// Static visibility is shared by the room, aperture and street passes.
// One-metre bins only find candidates. A segment/box test uses actual
// thickness so a ray cannot hop over a thin shelf, soffit or wall.
const localEnergy={value:null};
let visiblePath=()=>true;
function bakeVisibility(){
 const W=832,D=512,N=48,S=W*D;
 const power=new Uint8Array(W*D*N),lamps=[];
 const heads=new Int32Array(512*256*24);
 let bounds=new Float32Array(6*160000),links=new Uint32Array(2*1200000);
 let blockers=0,used=0;
 function solid(x,y,z,a,h,b){
  if(a*b+h*(a+b)<.23||y-h*.5>23.99||y+h*.5<0)return;
  const X=x+240,Z=z+164;
  const l=X-a*.5,r=X+a*.5,t=Z-b*.5,v=Z+b*.5,k=y-h*.5,u=y+h*.5;
  if(l>=512||r<0||t>=256||v<0||k>=24||u<0)return;
  const n=6*blockers++;
  if(n>=bounds.length){const more=new Float32Array(n*2);more.set(bounds);bounds=more}
  bounds[n]=l;bounds[n+1]=r;bounds[n+2]=k;bounds[n+3]=u;bounds[n+4]=t;bounds[n+5]=v;
  for(let Y=max(0,floor(k));Y<=min(23,floor(u));Y++)
   for(let j=max(0,floor(t));j<=min(255,floor(v));j++)
    for(let i=max(0,floor(l));i<=min(511,floor(r));i++){
     const q=(Y*256+j)*512+i;
     used+=2;
     if(used>=links.length){const more=new Uint32Array(used*2);more.set(links);links=more}
     links[used]=n;links[used+1]=heads[q];heads[q]=used;
    }
 }
 function instance(m,i,x,y,z,c,s){
  const h=abs(m[i+1])+abs(m[i+5])+abs(m[i+9]);
  const a=abs(m[i])+abs(m[i+4])+abs(m[i+8]),b=abs(m[i+2])+abs(m[i+6])+abs(m[i+10]);
  // Do not fill the empty bounding box below a tilted beam.
  if(h>.6&&(abs(m[i+4])+abs(m[i+6])>.48||abs(m[i+1])+abs(m[i+9])>.45))return;
  solid(x,y,z,a*abs(c)+b*abs(s),h,b*abs(c)+a*abs(s));
 }
 for(const o of scene.children){
  if(!o.isInstancedMesh||!['box','walkTile','ceramic','seamRoof','strip'].includes(o.name))continue;
  const arr=o.instanceMatrix.array;
  for(let i=0;i<o.count*16;i+=16){
   const x=arr[i+12],y=arr[i+13],z=arr[i+14];
   if(o.name==='strip'){
    if(y>2.42&&x<146&&!(abs(x-120)<15.5&&abs(z+123)<24&&y>7.8))lamps.push([x,y-.117,z,abs(z+108.5)<14&&abs(x+83)<55 ? .92 : .6]);
   }else instance(arr,i,x,y,z,1,0);
  }
 }
 for(const p of [...roomPlan,...officePlan,...spaces.plans]){
  let lights=0;
  for(const [key,u,v,angle=0,lift=0] of p.items){
   const c=cos(angle),s=sin(angle);
   for(const [kind,shapes] of Object.entries(teachingKits[key].shapes)){
    if(!['box','terrazzo','deskEdge','ceramic','deskLamp','steel','timber'].includes(kind))continue;
    for(const [matrix] of shapes){
     const m=matrix.elements,x=p.x+u+c*m[12]+s*m[14],y=p.y+lift+m[13],z=p.z+v-s*m[12]+c*m[14];
     if(kind==='deskLamp'){
      if(y>p.y+2.21){lamps.push([x,y-.105,z,p.topic?1.23:p.number==='天文观测厅'?.81:(p.group ? .54 : .94)]);lights++}
     }else instance(m,0,x,y,z,c,s);
    }
   }
  }
  if(!lights&&p.group&&p.group!=='meal'){
   // Broad fill in suites without explicit luminaire geometry.
   const nx=Math.ceil(p.halfX/3.6),nz=Math.ceil(p.halfZ/3.6);
   for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)
    lamps.push([p.x+p.halfX*((2*i+1)/nx-1),p.y+min(3,p.height-.45),p.z+p.halfZ*((2*j+1)/nz-1),.67]);
  }
 }
 function clear(x,y,z,X,Y,Z){
  const dx=X-x,dy=Y-y,dz=Z-z;
  x+=240;z+=164;
  const a=1/(dx||1e-12),b=1/(dy||1e-12),c=1/(dz||1e-12);
  const sx=a>0?1:-1,sy=b>0?1:-1,sz=c>0?1:-1;
  let i=floor(x),j=floor(y),k=floor(z);
  let tx=(i+(sx>0?1:0)-x)*a,ty=(j+(sy>0?1:0)-y)*b,tz=(k+(sz>0?1:0)-z)*c;
  const ax=abs(a),ay=abs(b),az=abs(c);
  if(!Number.isFinite(tx+ty+tz))return false;
  for(;;){
   if(i>=0&&i<512&&j>=0&&j<24&&k>=0&&k<256){
    for(let q=heads[(j*256+k)*512+i];q;q=links[q+1]){
     const n=links[q];
     const x0=(bounds[n]-x)*a,x1=(bounds[n+1]-x)*a;
     let lo=max(.0002,min(x0,x1)),hi=min(.9998,max(x0,x1));
     if(lo>=hi)continue;
     const y0=(bounds[n+2]-y)*b,y1=(bounds[n+3]-y)*b;
     lo=max(lo,min(y0,y1));hi=min(hi,max(y0,y1));
     if(lo>=hi)continue;
     const z0=(bounds[n+4]-z)*c,z1=(bounds[n+5]-z)*c;
     if(max(lo,min(z0,z1))<min(hi,max(z0,z1)))return false;
    }
   }
   if(min(tx,ty,tz)>=1)return true;
   if(tx<=ty&&tx<=tz){i+=sx;tx+=ax}
   else if(ty<=tz){j+=sy;ty+=ay}
   else{k+=sz;tz+=az}
  }
 }
 visiblePath=clear;
 let accepted=0,rejected=0;
 for(const [X,Y,Z,g] of lamps){
  const a=floor((X+240)*2),b=floor((Z+164)*2),c=floor(Y*2);
  for(let k=max(0,c-8);k<=min(N-1,c+1);k++){
   const y=k*.5+.25,v=Y-y;
   for(let j=max(0,b-9);j<=min(D-1,b+9);j++){
    const z=j*.5-163.75,dz=Z-z;
    for(let i=max(0,a-9);i<=min(W-1,a+9);i++){
     const x=i*.5-239.75,dx=X-x,r=dx*dx+dz*dz;
     if(r>21)continue;
     const d=r+v*v;
     const f=g*193*(1-r/21)**2*(.32+.68*max(0,v)/sqrt(d+.16))/(1+.13*d);
     if(f<1)continue;
     if(!clear(X,Y,Z,x,y,z)){rejected++;continue}
     accepted++;
     const q=k*S+j*W+i;power[q]=min(255,power[q]+Math.round(f));
    }
   }
  }
 }
 // The 18 hall housings carry three tubes each. Trace once per housing
 // against real occluders and keep a single continuous high-bay volume.
 const arena=emitters.filter(e=>e[6]==='球馆'&&abs(e[0]-120)<15.5);
 // Allow spill through the open chain-link bays. Limit its reach to the
 // perimeter apron rather than filling the adjacent buildings' voxels.
 const west=2*(240+120-17),east=2*(240+120+17);
 const north=2*(164-123-26),south=2*(164-123+26);
 for(const [X,Y,Z,watts] of arena){
  const i0=floor(2*(X+240)),j0=floor(2*(Z+164));
  for(let k=0;k<Y*2;k++){
   const y=k*.5+.25,v=Y-y;
   if(v<=0)continue;
   for(let j=max(north,j0-32);j<=min(south-1,j0+32);j++){
    const z=j*.5-163.75,t=Z-z;
    for(let i=max(west,i0-32);i<=min(east-1,i0+32);i++){
     const x=i*.5-239.75,u=X-x,r=u*u+t*t,d2=r+v*v;
     if(r>=256)continue;
     const transfer=watts*.022*(v*v/d2)*(1-(r/256)**2)/(18+d2);
     if(transfer<.002)continue;
     if(!clear(X,Y,Z,x,y,z)){rejected++;continue}
     accepted++;
     const q=k*S+j*W+i;
     power[q]=min(255,power[q]+Math.round(255*transfer));
    }
   }
  }
 }
 const map=localEnergy.value=new T.Data3DTexture(power,W,D,N);
 map.format=T.RedFormat;map.minFilter=map.magFilter=T.LinearFilter;
 map.userData={lamps:lamps.length+arena.length,arena:arena.length,blockers,accepted,rejected};map.needsUpdate=true;
}
