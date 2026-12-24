'use strict';
// Linear scene radiance -> horizon contact shading -> filtered glow -> sub-pixel
// accumulation -> display. A still frame can update only the water and the resolve.
const bufferSize=new T.Vector2(),frameInfo={draws:0,triangles:0,scale:1,samples:0,river:false};
const screenCamera=new T.OrthographicCamera(-1,1,1,-1,0,2);
const screenTriangle=new T.BufferGeometry();
screenTriangle.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));
const vertexPass=`varying vec2 st;
 void main(){st=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}`;
function screenPass(fs,uniforms){
 const mat=new T.ShaderMaterial({uniforms,depthWrite:false,depthTest:false,toneMapped:false,
  vertexShader:vertexPass,fragmentShader:'varying vec2 st;\n'+fs});
 const tri=new T.Mesh(screenTriangle,mat);tri.frustumCulled=false;return tri;
}
function layer(depth=false){
 const rt=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthBuffer:depth,stencilBuffer:false});
 if(depth)rt.depthTexture=new T.DepthTexture(1,1,T.UnsignedIntType);
 return rt;
}
const wide=layer(true),contact=layer(),haloA=layer(),haloB=layer(),imageStack=layer();
const post={
 viewToWorld:{value:camera.matrixWorld},localAir:lampField,
 original:{value:wide.texture},zTexture:{value:wide.depthTexture},sunAir:{value:haloA.texture},
 contactField:{value:contact.texture},inverseSize:{value:new T.Vector2()},inverseAO:{value:new T.Vector2()},
 tanFov:{value:new T.Vector2()},clipPlanes:{value:new T.Vector2()},
 offsetSeed:{value:0},sampleWeight:{value:1},displayGain:{value:1},softEdges:{value:true},
 history:{value:imageStack.texture},lightMix:{value:0},scaleFactor:{value:1}
};
const depthFn=`
 uniform sampler2D zTexture;
 uniform vec2 inverseSize,clipPlanes,tanFov;
 float getMetres(vec2 t){
  float z=textureLod(zTexture,t,0.).r;
  return clipPlanes.x/(1.-z*clipPlanes.y);
 }
 vec3 atPoint(vec2 t){
  return vec3((t*2.-1.)*tanFov,-1.)*getMetres(t);
 }
`;
// Estimate the local tangent from the nearer of the two depth differences
// on each axis. This keeps foreground railings from darkening the sky behind them.
const contactPass=screenPass(depthFn+`
 uniform float offsetSeed;
 vec3 nearestDelta(vec2 center,vec2 offset,vec3 p){
   vec3 a=atPoint(center+offset)-p,b=p-atPoint(center-offset);
  return abs(a.z)<abs(b.z)?a:b;
 }
 void main(){
   // The half-resolution pass used to land exactly between depth texels.
   // Pick the same full-resolution centre for all tangent samples.
   vec2 center=(floor(st/inverseSize+.001)+.5)*inverseSize;
   vec3 p=atPoint(center);
  float depth=-p.z;
  if(depth>235.||depth<.045){gl_FragColor=vec4(1.,depth,0.,1.);return;}
  vec3 dx=nearestDelta(center,vec2(inverseSize.x,0.),p),dy=nearestDelta(center,vec2(0.,inverseSize.y),p);
  vec3 n=normalize(cross(dx,dy));
  float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))+offsetSeed);
  float r=mix(.97,2.58,smoothstep(7.,84.,depth));
  float radius=min(r/(depth*tanFov.y*2.*inverseSize.y),102.);
  float angle=noise*6.283185307;
  vec2 ray=vec2(cos(angle),sin(angle));
  float sum=0.;
  for(int i=0;i<12;i++){
   float t=(float(i)+.34+.46*noise)/12.;
   vec2 uv=center+floor(ray*(1.36+radius*t*t)+.5)*inverseSize;
   vec3 v=atPoint(uv)-p;
   float d2=dot(v,v);
   float bias=.022+min(.125,.00092*depth);
   float horizon=max(0.,dot(v,n)*inversesqrt(.00002+d2)-bias);
   sum+=horizon*max(0.,1.-d2/(r*r))*smoothstep(.000004,.00016,d2);
   ray=mat2(-.7373689,.6754903,-.6754903,-.7373689)*ray;
  }
  float visibility=exp(-sum*mix(.427,.322,smoothstep(4.,21.,depth))*(1.-smoothstep(118.,235.,depth)));
  gl_FragColor=vec4(visibility,depth,0.,1.);
 }
`,post);
const extractPass=screenPass(`
 uniform sampler2D original;
 uniform vec2 inverseSize;
 uniform float displayGain;
 void main(){
  vec2 d=inverseSize*1.12;
  vec3 c=.25*(texture2D(original,st-d).rgb+texture2D(original,st+d).rgb
    +texture2D(original,st+vec2(d.x,-d.y)).rgb+texture2D(original,st+vec2(-d.x,d.y)).rgb);
  float v=max(max(c.r,c.g),c.b)*displayGain;
  gl_FragColor=vec4(min(c,vec3(8.))*smoothstep(.74,2.06,v),1.);
 }
`,post);
const blurUniforms={source:{value:null},delta:{value:new T.Vector2()}};
const blurPass=screenPass(`
 uniform sampler2D source;
 uniform vec2 delta;
 void main(){
  vec3 sum=texture2D(source,st).rgb*.227027;
  sum+=(texture2D(source,st+delta*1.384615).rgb+texture2D(source,st-delta*1.384615).rgb)*.316216;
  sum+=(texture2D(source,st+delta*3.230769).rgb+texture2D(source,st-delta*3.230769).rgb)*.070270;
  gl_FragColor=vec4(sum,1.);
 }
`,blurUniforms);
const colorPrint=`
 vec3 paper(vec3 c){
  c=max(vec3(0.),c);
  float lum=dot(c,vec3(.2126,.7152,.0722));
  c=mix(vec3(lum),c,1.006);
  c=max(vec3(0.),c-.0023*(1.-smoothstep(.0,.22,lum)));
  // Soft shoulder in luminance space with a small highlight desaturation.
  float peak=max(max(c.r,c.g),c.b),k=.57;
  float mapped=1.-(1.-k)*(1.-k)/max(.0001,peak+1.-2.*k);
  if(peak>k)c=mix(c*(mapped/peak),vec3(mapped),1.-1./(1.+.22*(peak-mapped)));
  return clamp(c,0.,1.);
 }
`;
const stackPass=screenPass(depthFn+colorPrint+`
 uniform sampler2D contactField,original,sunAir;
 uniform mat4 viewToWorld;
 uniform highp sampler3D localAir;
 uniform float offsetSeed;
 uniform vec2 inverseAO;
 uniform float displayGain,sampleWeight,lightMix;
 void main(){
  vec3 c=texture2D(original,st).rgb;
  float z=getMetres(st);
  if(z<232.){
   float sigma=.019+z*.012;
   vec2 accum=vec2(0.);
   vec2 grid=st/inverseAO-.5,p=floor(grid),f=fract(grid);
   for(int j=0;j<2;j++)for(int i=0;i<2;i++){
    vec2 pt=vec2(float(i),float(j));
    vec2 a=texture2D(contactField,(p+pt+.5)*inverseAO).rg;
    vec2 mixWt=mix(1.-f,f,pt);
    float k=(a.y-z)/sigma;
    float w=(.024+mixWt.x*mixWt.y)/(1.+k*k);
    accum+=w*vec2(a.x,1.);
   }
   float ao=(accum.x+.007)/(accum.y+.007);
   c*=mix(vec3(1.),vec3(ao,ao,ao*.986+.014),.87);
  }
  vec3 bloom=texture2D(sunAir,st).rgb;
  // Integrate weak single scattering through the lamp volume. Depth stops
  // the ray at the first opaque surface, so there is no street haze behind walls.
  if(lightMix>.006&&z>1.5){
   vec3 eyeRay=mat3(viewToWorld)*vec3((st*2.-1.)*tanFov,-1.);
   float span=min(z,79.)/9.;
   vec3 inscatter=vec3(0.);
   float jitter=.37+.24*offsetSeed;
   for(int i=0;i<9;i++){
    float dist=(float(i)+jitter)*span;
    vec3 world=viewToWorld[3].xyz+dist*eyeRay;
    vec3 cell=(world.xzy+vec3(401.,301.,.75))/vec3(800.,600.,25.5);
    if(all(lessThan(abs(cell-.5),vec3(.5)))){
     vec3 e=textureLod(localAir,cell,0.).rgb;
     inscatter+=e*e;
    }
   }
   c+=inscatter*(.00095*span*lightMix);
  }
  c+=bloom*(.049+.069*lightMix);
  gl_FragColor=vec4(paper(c*displayGain),sampleWeight);
 }
`,post);
Object.assign(stackPass.material,{
 transparent:true,blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,
 blendEquation:T.AddEquation,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.ZeroFactor
});
const displayPass=screenPass(`
 uniform sampler2D history;
 uniform vec2 inverseSize;
 uniform bool softEdges;
 uniform float scaleFactor;
 vec3 pixel(vec2 p){return texture2D(history,p).rgb;}
 float intensity(vec3 c){return dot(c,vec3(.299,.587,.114));}
 void main(){
  vec3 c=pixel(st);vec2 ix=inverseSize;
  if(softEdges){
   vec3 nw=pixel(st+vec2(-.62,-.62)*ix),ne=pixel(st+vec2(.62,-.62)*ix);
   vec3 sw=pixel(st+vec2(-.62,.62)*ix),se=pixel(st+vec2(.62,.62)*ix);
   vec4 l=vec4(intensity(nw),intensity(ne),intensity(sw),intensity(se));
   float lo=min(min(l.x,l.y),min(l.z,l.w)),hi=max(max(l.x,l.y),max(l.z,l.w));
   if(hi-lo>max(.028,hi*.112)){
    vec2 direction=vec2(l.w+l.z-l.x-l.y,l.x+l.z-l.y-l.w);
    vec2 delta=clamp(direction/(min(abs(direction.x),abs(direction.y))+.025),-5.,5.)*ix;
    vec3 aa=(pixel(st-delta*.167)+pixel(st+delta*.167))*.5;
    vec3 outer=aa*.5+.25*(pixel(st-delta*.5)+pixel(st+delta*.5));
    float b=intensity(outer);
    c=mix(c,b<lo||b>hi?aa:outer,.83);
   }else c+=clamp(c-(nw+ne+sw+se)*.25,-.038,.038)*(.18+.66*(1.-scaleFactor));
  }
  vec2 vign=(st-.5)*2.;
  c*=1.-.041*dot(vign,vign);
  gl_FragColor=vec4(clamp(c,0.,1.),1.);
  #include <colorspace_fragment>
  gl_FragColor.rgb+=(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.;
 }
`,post);

const overlay=new T.Scene(),waterSurface=new T.ShaderMaterial({vertexShader:flowingRiver.material.vertexShader,side:flowingRiver.material.side});
waterSurface.uniforms=riverUniforms;riverUniforms.ev=post.displayGain;
waterSurface.fragmentShader='uniform float ev;\n'+colorPrint+flowingRiver.material.fragmentShader.replace(
 'gl_FragColor=vec4(river,1.);','gl_FragColor=vec4(paper(river*ev),1.);');
waterSurface.depthTest=waterSurface.depthWrite=false;
const stream=new T.Mesh(flowingRiver.geometry,waterSurface);
overlay.add(stream);
const jitter=[[0,0],[-.25,.1667],[.25,-.389],[-.375,-.0556],[.125,.2778],[-.125,-.278],[.375,.0556],[-.4375,.389],[.4375,-.1667]];
// Draw the full river. Only keep the idle animation alive if a visible
// patch is broad enough to resolve ripples. A few far pixels between tree
// branches must not keep a stationary indoor or plaza view busy.
const visibilityTest=new T.ShaderMaterial({
 uniforms:riverUniforms,vertexShader:flowingRiver.material.vertexShader,depthTest:false,
 depthWrite:false,colorWrite:false,side:T.DoubleSide,
 fragmentShader:`
  uniform sampler2D cachedDepth;
  uniform vec2 screenStep;
  varying vec3 here;
  void main(){
   vec2 p=gl_FragCoord.xy*screenStep;
   float depth=gl_FragCoord.z-.000001;
   float r=.0019+.0032*smoothstep(80.,295.,distance(cameraPosition,here));
   if(gl_FragCoord.z>=texture2D(cachedDepth,p).r)discard;
   if(depth>=texture2D(cachedDepth,p+vec2(r,0.)).r||depth>=texture2D(cachedDepth,p-vec2(r,0.)).r||
      depth>=texture2D(cachedDepth,p+vec2(0.,r)).r||depth>=texture2D(cachedDepth,p-vec2(0.,r)).r)discard;
   gl_FragColor=vec4(0.);
  }`
});
let lastMirror=-1e6,previousMode=-1,waterCheck=null,watery=false,waterVisible=true,lastCheck=-1e6;
function sizePasses(scale){
 renderer.getDrawingBufferSize(bufferSize);
 const w=max(2,Math.round(bufferSize.x*scale)),h=max(2,Math.round(bufferSize.y*scale));
 if(wide.width===w&&wide.height===h)return;
 wide.setSize(w,h);imageStack.setSize(w,h);
 contact.setSize(Math.ceil(w/2),Math.ceil(h/2));contact.texture.minFilter=contact.texture.magFilter=T.NearestFilter;
 for(const rt of [haloA,haloB])rt.setSize(Math.ceil(w/4),Math.ceil(h/4));
 post.inverseSize.value.set(1/w,1/h);post.inverseAO.value.set(1/contact.width,1/contact.height);
}
function fullScreen(pass,target){
 renderer.setRenderTarget(target);renderer.render(pass,screenCamera);
}
function showImage(now){
 const gl=renderer.getContext();
 if(!watery&&waterCheck){
  gl.deleteQuery(waterCheck);waterCheck=null;waterVisible=false;lastCheck=-1e6;
 }
 if(waterCheck&&gl.getQueryParameter(waterCheck,gl.QUERY_RESULT_AVAILABLE)){
  waterVisible=!!gl.getQueryParameter(waterCheck,gl.QUERY_RESULT);
  gl.deleteQuery(waterCheck);waterCheck=null;
 }
 renderer.autoClear=false;fullScreen(displayPass,null);
 if(watery){
  setFlowTime(now*.001,skyState.evening.value*(1.-skyState.dark.value),skyState.dark.value);
  riverUniforms.useDepth.value=true;
  riverUniforms.cachedDepth.value=wide.depthTexture;
  riverUniforms.screenStep.value.set(1/bufferSize.x,1/bufferSize.y);
  const test=!waterCheck&&now>lastCheck+128;
  renderer.render(overlay,camera);
  if(test){
   lastCheck=now;waterCheck=gl.createQuery();overlay.overrideMaterial=visibilityTest;
   gl.beginQuery(gl.ANY_SAMPLES_PASSED,waterCheck);renderer.render(overlay,camera);
   gl.endQuery(gl.ANY_SAMPLES_PASSED);overlay.overrideMaterial=null;
  }
 }
 renderer.autoClear=true;
 frameInfo.river=watery&&(waterVisible||!!waterCheck);
}
const poolTarget=new T.WebGLRenderTarget(768,480,{type:T.HalfFloatType});
pondImage.value=poolTarget.texture;
const poolBounds=new T.Box3(V(-128,.132,-32),V(-111,.197,-20));
let lastPool=-1e6,lastFacade=-1e6;
const facadeTarget=new T.WebGLRenderTarget(768,432,{type:T.HalfFloatType});
// Only the closest relevant elevation needs a planar pass. Other windows
// continue to use the filtered campus and courtyard probes.
function reflectFacade(now,quality){
 const eye=camera.position,dir=camera.getWorldDirection(V());
 let best=43,choice=null;
 function test(n,d,l,r,h){
  const a=eye.dot(n)-d,t=-dir.dot(n);
  if(a<.29||a>best||t<.15||eye.y>h+10||eye.y<.04)return;
  const hit=eye.clone().addScaledVector(dir,a/t),u=n.x?hit.z:hit.x;
  if(u<l-2||u>r+2||hit.y<-.6||hit.y>h+.6)return;
  best=a;choice=[n,d];
 }
 test(V(0,0,1),-51.39,-7.5,23.5,22);
 for(const z of teachingAxes){
  test(V(0,0,-1),6.5-z,60,133.6,14.6);
  test(V(0,0,1),6.5+z,60,133.6,14.6);
  test(V(1,0,0),133.42,z+6.5,z+9.13,14.6);
 }
 facadeMix.value=0;
 if(!choice)return;
 const [n,d]=choice;
 if(quality||now-lastFacade>75||facadePlane.value.w!==-d){
  const needs=renderer.shadowMap.needsUpdate;
  renderer.shadowMap.needsUpdate=false;
  facadeMap.value=null;
  reflectBanks(d,facadeTarget,facadeView,n);
  facadeMap.value=facadeTarget.texture;
  flowingRiver.visible=false;renderer.shadowMap.needsUpdate=needs;
  facadePlane.value.set(n.x,n.y,n.z,-d);lastFacade=now;
 }
 facadeMix.value=.91*min(1,(43-best)*.1);
}
function renderWorld(now,quality=true,index=0,scale=1){
 sizePasses(scale);
 const w=wide.width,h=wide.height;
 const [jx,jy]=jitter[index%jitter.length];
 camera.near=min(1.54,.059+max(0,camera.position.y-18)*.0049);
 camera.updateProjectionMatrix();camera.updateMatrixWorld();
 updateSun();sky.position.copy(camera.position);
 if(previousMode!==lightMode)localReflections();
 watery=seesRiver()&&camera.position.y>waterY-.18;
 const needMirror=watery&&(now-lastMirror>85||lightMode!==previousMode||quality&&index===0)
    &&(quality||waterVisible||lastMirror<0||now-lastMirror>418);
 previousMode=lightMode;
 flowingRiver.visible=false;
 const poolDist=camera.position.distanceTo(V(-119.8,.16,-26));
 pondWeight.value=camera.position.y>.18&&riverFrustum.intersectsBox(poolBounds)?min(1,max(0,(74-poolDist)/24)):0;
 if(pondWeight.value&&index===0&&(quality||now-lastPool>69)){
  const needs=renderer.shadowMap.needsUpdate;
  renderer.shadowMap.needsUpdate=false;poolMesh.visible=false;
  reflectBanks(pondHeight,poolTarget,pondView);
  poolMesh.visible=true;flowingRiver.visible=false;renderer.shadowMap.needsUpdate=needs;
  lastPool=now;
 }
 if(index===0){pondClock.value=now*.001;reflectFacade(now,quality)}
 if(index)camera.setViewOffset(w,h,jx,jy,w,h);
 post.tanFov.value.set(1/camera.projectionMatrix.elements[0],1/camera.projectionMatrix.elements[5]);
 post.clipPlanes.value.set(camera.near,1-camera.near/camera.far);
 post.offsetSeed.value=(index*.61803)%1;post.sampleWeight.value=1/(1+index);
 post.displayGain.value=exposure;post.softEdges.value=index<3;post.lightMix.value=lampStrength.value;
 post.scaleFactor.value=scale;
 renderer.setRenderTarget(wide);renderer.render(scene,camera);
 frameInfo.draws=renderer.info.render.calls;frameInfo.triangles=renderer.info.render.triangles;
 frameInfo.samples=index+1;frameInfo.scale=scale;
 if(index){camera.clearViewOffset();camera.aspect=bufferSize.x/bufferSize.y;camera.updateProjectionMatrix()}
 // Capture the mirror after the full scene so the cheaper mirrored LOD
 // never supplies the cached sun shadows.
 if(needMirror){reflectBanks();lastMirror=now;flowingRiver.visible=false}
 fullScreen(contactPass,contact);fullScreen(extractPass,haloA);
 blurUniforms.source.value=haloA.texture;blurUniforms.delta.value.set(1.45/haloA.width,0);
 fullScreen(blurPass,haloB);
 blurUniforms.source.value=haloB.texture;blurUniforms.delta.value.set(0,1.45/haloA.height);
 fullScreen(blurPass,haloA);
 renderer.autoClear=index===0;
 fullScreen(stackPass,imageStack);
 showImage(now);
}