'use strict';
// UV coordinates are metres downstream and across the channel, shared with Cycles.
const reaches=[];
const reflected=new T.WebGLRenderTarget(896,504,{type:T.HalfFloatType});
const riverUniforms={
 planView:{value:false},clockSeconds:{value:0},lightDirection:{value:V(-1,1,.3)},dayMix:{value:0},nightMix:{value:0},
 reflection:{value:reflected.texture},projectionFromWater:{value:new T.Matrix4()},
 foamMap:finishes.asphalt_02,roughMap:finishes.aerial_grass_rock,
 cachedDepth:{value:null},screenStep:{value:new T.Vector2()},useDepth:{value:false}
};
function makeRiver(){
 const xyz=[],uv=[],faces=[],tangents=[];
 for(let k=0;k<riverSections.length;k++){
  const s=riverSections[k],cnt=Math.ceil(s.len/4.8),box=new T.Box3();
  for(let i=0;i<=cnt;i++){
   const t=i/cnt;
   // Cover the secondary channel below the low gravel bar. Its bed
   // determines the visible width and clips reflections to the same water.
   const px=s.x+s.dx*t*s.len;
   const extra=34*easeSlope(px,156,249)*(1-easeSlope(px,428,497));
   for(const d of [-31-extra,31]){
    const [x,z]=transverse(k,t,d);
    box.expandByPoint(V(x,waterY,z));
    if(k&&i===0)continue;
    const a=xyz.length/3;
    xyz.push(x,waterY,z);uv.push(s.start+s.len*t,d);tangents.push(s.dx,s.dz);
    if(a>=2&&d===31)faces.push(a-3,a-2,a-1,a-1,a-2,a);
   }
  }
  reaches.push(box);
 }
 const shape=new T.BufferGeometry();
 shape.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
 shape.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 shape.setAttribute('alongBank',new T.Float32BufferAttribute(tangents,2));
 shape.setIndex(faces);shape.computeVertexNormals();
 const surface=new T.ShaderMaterial({
  uniforms:riverUniforms,
  vertexShader:`
   attribute vec2 alongBank;
   varying vec2 reach,course;
   varying vec3 here;
   void main(){
    here=position;reach=uv;course=alongBank;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(here,1.);
   }
  `,
  fragmentShader:`
   varying vec2 reach,course;
   varying vec3 here;
   uniform float clockSeconds,dayMix,nightMix;
   uniform mat4 projectionFromWater;
   uniform vec3 lightDirection;
   uniform sampler2D reflection,foamMap,roughMap,cachedDepth;
   uniform bool useDepth,planView;
   uniform vec2 screenStep;
   void main(){
    if(useDepth&&gl_FragCoord.z>=texture2D(cachedDepth,gl_FragCoord.xy*screenStep).x)discard;
    float t=clockSeconds;
    float shore=smoothstep(18.,26.7,abs(reach.y));
    vec2 p=reach;
    float bend=sin(p.x*.064+.53*p.y-t*.053)+sin(p.x*.098+p.y*.19);
    p.y+=.21*bend;
    // Two sizes of travelling capillary ripples, and slower broken surface trails.
    vec2 q=vec2(p.x-t*.86,p.y);
    vec2 q2=vec2(p.x-t*.55,p.y+.09*sin(p.x*.37-t));
    float f=texture2D(foamMap,q*vec2(.027,.095)).r-.35;
    float g=texture2D(roughMap,q2*vec2(.055,.175)).r-.436;
    float patches=texture2D(roughMap,q*vec2(.009,.048)).r-.426;
    float rip=.43*sin(q.x*2.58+q.y*4.78+3.1*bend+f*2.)+.24*sin(q2.x*3.6-q2.y*7.63+bend);
    vec2 flow=normalize(course),across=vec2(-flow.y,flow.x);
    vec2 dn=flow*(f*.39+g*.21+.021*rip)+across*(g*.46+patches*.16+.038*rip);
    vec3 N=normalize(vec3(dn.x,1.,dn.y));
    vec3 incoming=normalize(here-cameraPosition);
    if(planView)incoming=vec3(0.,-1.,0.);
    vec3 waveRay=reflect(incoming,N);
    float glancing=pow(clamp(1.-dot(-incoming,N),0.,1.),3.1);
    vec4 clip=projectionFromWater*vec4(here,1.);
    vec2 coord=clip.xy/clip.w*.5+.5;
    coord+=vec2(dn.x*.22+dn.y*.12,dn.y*.35+dn.x*.16);
    vec3 mirror=texture2D(reflection,clamp(coord,.001,.999)).rgb;
    vec3 deep=mix(vec3(.048,.133,.107),vec3(.052,.088,.095),dayMix);
    deep=mix(deep,vec3(.005,.014,.028),nightMix);
    vec3 river=deep*(.97+.88*patches+.35*f+.078*rip);
    river=mix(river,deep*vec3(1.28,1.01,.78),shore*.45);
    river=mix(river,planView?vec3(.27,.37,.42):mirror,.113+.652*glancing+.056*shore);
    float sunLine=pow(max(dot(normalize(lightDirection),waveRay),0.),420.);
    river+=mix(vec3(2.17,1.82,1.14),vec3(.43,.51,.76),nightMix)*sunLine;
    float trails=smoothstep(.072,.19,patches+f*.16+g*.12);
    float foam=trails*(.24+shore*.34)*smoothstep(-.08,.14,f+g+.087*rip);
    river+=vec3(.72,.85,.84)*foam*(1.-nightMix*.86);
    gl_FragColor=vec4(river,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }
  `
 });
 surface.color=new T.Color(0x477e76);
 const mesh=new T.Mesh(shape,surface);
 part='沿河/流动水面';place(mesh);return mesh;
}
const riverMirror=new T.PerspectiveCamera(),riverFrustum=new T.Frustum(),viewProjection=new T.Matrix4();
function seesRiver(){
 camera.updateMatrixWorld();
 riverFrustum.setFromProjectionMatrix(viewProjection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
 return reaches.some(b=>riverFrustum.intersectsBox(b));
}
function setFlowTime(seconds,dusk,night){
 riverUniforms.clockSeconds.value=seconds;
 riverUniforms.dayMix.value=dusk;
 riverUniforms.nightMix.value=night;
 riverUniforms.lightDirection.value.copy(sun.position).normalize();
}
// Reflect the actual town, bridge and canopy. Clipping rejects everything below river level.
function reflectBanks(level=waterY,image=reflected,projection=riverUniforms.projectionFromWater,N=V(0,1,0)){
 const view=riverMirror,dir=camera.getWorldDirection(V());
 view.copy(camera);
 view.position.addScaledVector(N,2*(level-camera.position.dot(N)));
 view.up.copy(camera.up).reflect(N);
 view.lookAt(view.position.clone().add(dir.reflect(N)));
 view.updateMatrixWorld();
 const clip=new T.Plane(N.clone(),-level+(N.y>.5? .012 : -.05)).applyMatrix4(view.matrixWorldInverse);
 const p=new T.Vector4(...clip.normal.toArray(),clip.constant);
 const q=new T.Vector4(Math.sign(p.x),Math.sign(p.y),1,1).applyMatrix4(view.projectionMatrixInverse);
 p.multiplyScalar(2/p.dot(q));
 const m=view.projectionMatrix.elements;
 m[2]=p.x;m[6]=p.y;m[10]=p.z+1;m[14]=p.w;
 view.projectionMatrixInverse.copy(view.projectionMatrix).invert();
 projection.value.multiplyMatrices(view.projectionMatrix,view.matrixWorldInverse);
 const target=renderer.getRenderTarget(),prevSky=sky.position.clone();
 flowingRiver.visible=false;sky.position.copy(view.position);
 renderer.setRenderTarget(image);renderer.render(scene,view);
 renderer.setRenderTarget(target);flowingRiver.visible=true;sky.position.copy(prevSky);
}
