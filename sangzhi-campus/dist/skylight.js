'use strict';
// Local sky visibility. A thin wall still intercepts light even if it is
// narrower than a voxel. Each vertical slice covers a quarter of a storey.
// The empty exterior is fully open. The two broad kernels approximate sky
// arriving from high and low elevations. No precomputed room names or masks.
const skyAccess={value:null};
function bakeSkyAccess(){
 if(skyAccess.value)return;
 const w=640,d=416,h=26,stride=w*d;
 const blocked=new Uint8Array(stride*h),open=new Uint8Array(blocked.length);
 for(const o of scene.children){
  if(!o.isInstancedMesh)continue;
  const leafy=['leaves','crown','pine'].includes(o.name);
  if(!leafy&&!['box','seamRoof','walkTile','ceramic'].includes(o.name))continue;
  const m=o.instanceMatrix.array;
  for(let t=0;t<16*o.count;t+=16){
   const x=(m[t+12]+256)/.75-.5,z=(m[t+14]+174)/.75-.5,y=m[t+13]/.9125-.5;
   if(y<-.57)continue;
   const factor=leafy?1.09:.5;
   let a=(abs(m[t])+abs(m[t+4])+abs(m[t+8]))*factor/.75;
   let b=(abs(m[t+2])+abs(m[t+6])+abs(m[t+10]))*factor/.75;
   let c=(abs(m[t+1])+abs(m[t+5])+abs(m[t+9]))*factor/.9125;
   if(!leafy&&a*b+a*c+b*c<.61)continue;
   if(x<-a||z<-b||x>w+a||z>d+b||y>h+c)continue;
   if(!leafy){
    // Thin tilted handrails and coping cannot seal off a whole facade.
    if(c<.055&&min(a,b)<.39)continue;
    a=max(.385,a);b=max(.385,b);c=max(.359,c);
   }
   const x0=max(0,Math.ceil(x-a-.5)),x1=min(w-1,floor(x+a+.5));
   const z0=max(0,Math.ceil(z-b-.5)),z1=min(d-1,floor(z+b+.5));
   const y0=max(0,Math.ceil(y-c-.5)),y1=min(h-1,floor(y+c+.5));
   for(let k=y0;k<=y1;k++){
    const sy=min(1,.5+c-abs(k-y));
    for(let j=z0;j<=z1;j++){
     const sz=sy*min(1,.5+b-abs(j-z));
     const base=k*stride+j*w;
     for(let i=x0;i<=x1;i++){
      let opacity=sz*min(1,.5+a-abs(i-x));
      if(leafy){
       const r=((k-y)/c)**2+((j-z)/b)**2+((i-x)/a)**2;
       opacity*=.25*max(0,1.17-r);
      }
      const u=base+i;
      blocked[u]=max(blocked[u],min(250,Math.round(255*opacity)));
     }
    }
   }
  }
 }
 const incoming=new Uint8Array(stride).fill(255);
 for(let k=h-1;k>=0;k--){
  const b=k*stride;
  for(let j=3;j<d-3;j++){
   for(let p=j*w+3,end=(j+1)*w-3;p<end;p++){
    const high=incoming[p-1]+incoming[p+1]+incoming[p-w]+incoming[p+w];
    const low=incoming[p-2-2*w]+incoming[p+2-2*w]+incoming[p+2+2*w]+incoming[p-2+2*w];
    const light=high*.098+low*.086+incoming[p]*.264;
    open[p+b]=Math.round(light);
   }
  }
  for(let j=3;j<d-3;j++)for(let p=j*w+3,end=(j+1)*w-3;p<end;p++){
   const transmission=(255-blocked[p+b])/255;
   incoming[p]=Math.round(open[p+b]*transmission);
   // Keep a small diffuse return even on the inside of a solid.
   open[p+b]=Math.round(open[p+b]*(.66+.34*transmission));
  }
 }
 const tex=skyAccess.value=new T.Data3DTexture(open,w,d,h);
 tex.format=T.RedFormat;tex.minFilter=tex.magFilter=T.LinearFilter;
 tex.needsUpdate=true;
}
const skyOcclusion=`
 vec3 skyN=inverseTransformDirection(normal,viewMatrix);
 vec3 uvSky=((sWorld+.63*skyN).xzy+vec3(256.,174.,0.))/vec3(480.,312.,23.725);
 float edgeSky=max(max(abs(uvSky.x-.5),abs(uvSky.y-.5)),.5*uvSky.z);
 float transit=texture(skyAccess,clamp(uvSky,vec3(.0),vec3(1.))).r;
 float enclosed=(1.-smoothstep(.448,.489,edgeSky))*(1.-transit);
 float missing=enclosed*(1.-.46*lampGain);
 // Broad warm bounce is retained in shade, exposed horizontal faces keep sky tint.
 reflectedLight.indirectDiffuse*=1.-vec3(.389,.409,.434)*missing;
 reflectedLight.indirectSpecular*=1.-.429*missing;
`;
