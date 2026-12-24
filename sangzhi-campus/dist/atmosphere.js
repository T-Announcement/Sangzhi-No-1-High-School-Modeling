'use strict';
// A static far atlas and a snapped detail atlas share a single solar source.
// Both use the same normal/bias convention. Blend their visibility, not the lights.
const sunLocal=new T.DirectionalLight(0xffffff,1),shadowOrigin=V(1e5,1e5,1e5);
const skyState={skyImage:{value:null},solar:{value:V()},haze:{value:new T.Color()},evening:{value:0},dark:{value:0},orbit:{value:0}};
const sunVector=V(),viewAhead=V(),nearCentre=V();
let sky,lightReady=false,lightMode=-1,exposure=1;
function sunBlend(){
 const c=T.ShaderChunk.lights_fragment_begin;
 const start=c.indexOf('#if ( NUM_DIR_LIGHTS > 0 )'),end=c.indexOf('#if ( NUM_RECT_AREA_LIGHTS > 0 )',start);
 if(start<0||end<0)throw Error('Three.js lighting chunks differ from the bundled r160');
 const sample=i=>`getShadow(directionalShadowMap[${i}],directionalLightShadows[${i}].shadowMapSize,
  directionalLightShadows[${i}].shadowBias,directionalLightShadows[${i}].shadowRadius,vDirectionalShadowCoord[${i}])`;
 T.ShaderChunk.lights_fragment_begin=c.slice(0,start)+`
 #if NUM_DIR_LIGHT_SHADOWS == 2 && defined(USE_SHADOWMAP) && defined(RE_Direct)
  getDirectionalLightInfo(directionalLights[0],directLight);
  if(receiveShadow && directLight.visible){
   vec3 coords=vDirectionalShadowCoord[1].xyz;
   vec3 inside=abs(coords-.5);
   float useFar=smoothstep(.402,.496,max(max(inside.x,inside.y),inside.z));
   float visibility=useFar>.998?1.:${sample(1)};
   if(useFar>.001)visibility=mix(visibility,${sample(0)},useFar);
   directLight.color*=visibility;
  }
  RE_Direct(directLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
 #else
 ${c.slice(start,end)}
 #endif
 `+c.slice(end);
}
// Keep one PMREM filter for the lifetime of this WebGL renderer. Releasing
// its programs after each capture can race pending GPU work on a phase jump.
const reflectionFilter=new T.PMREMGenerator(renderer);
function decodeDome(){
 const [width,height,data]=skyPack,raw=atob(data),bytes=new Uint16Array(raw.length);
 const half=T.DataUtils.toHalfFloat;
 for(let i=0;i<bytes.length;i+=4){
  const scale=2**(raw.charCodeAt(i+3)-136);
  bytes[i]=half(raw.charCodeAt(i)*scale);bytes[i+1]=half(raw.charCodeAt(i+1)*scale);
  bytes[i+2]=half(raw.charCodeAt(i+2)*scale);bytes[i+3]=15360;
 }
 const map=new T.DataTexture(bytes,width,height,T.RGBAFormat,T.HalfFloatType);
 map.mapping=T.EquirectangularReflectionMapping;
 map.minFilter=map.magFilter=T.LinearFilter;map.wrapS=T.RepeatWrapping;
 map.needsUpdate=true;
 const pmrem=reflectionFilter;
 const light=pmrem.fromEquirectangular(map);
 scene.environment=light.texture;
 map.dispose();return skyDetail.texture;
}
function skyDome(){
 skyState.skyImage.value=decodeDome();
 const m=new T.ShaderMaterial({uniforms:skyState,side:T.BackSide,depthWrite:false,fog:false,
  vertexShader:`
   varying vec3 sight;
   void main(){
    sight=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    gl_Position.z=gl_Position.w;
   }`,
  fragmentShader:`
   uniform sampler2D skyImage;
   uniform vec3 solar,haze;
   uniform float evening,dark,orbit;
   varying vec3 sight;
   void main(){
    vec3 dir=normalize(sight);
    float h=max(0.,dir.y);
    vec2 uv=vec2(fract(atan(dir.z,dir.x)*.159154943+.5+orbit),asin(max(.015,dir.y))*.318309886+.5);
    vec3 hdr=texture2D(skyImage,uv).rgb;hdr*=hdr;hdr*=24.*hdr;
    float a=max(0.,dot(dir,solar));
    float disk=smoothstep(.999935,.999984,a);
    vec3 noon=hdr*vec3(1.48,1.55,1.575)+vec3(1.,.9,.69)*(.17*pow(a,19.)+disk*5.);
    vec3 sunset=mix(vec3(1.54,.51,.181),vec3(.092,.163,.334),smoothstep(-.07,.53,h));
    sunset*=.52+min(1.83,hdr.g)*.97;
    sunset+=vec3(1.,.48,.14)*(pow(a,14.)*.62+pow(a,95.)+disk*13.);
    float moonDot=max(0.,dot(dir,-solar));
    float moonDisc=smoothstep(.999919,.999952,moonDot);
    vec2 glitter=vec2(uv.x,dir.y)*vec2(857.,159.);
    vec2 star=fract(glitter)-.5;
    float chance=fract(sin(dot(floor(glitter),vec2(16.22,39.97)))*2327.27);
    float spark=step(.979,chance)*(1.-smoothstep(.015,.161,length(star)))*smoothstep(.12,.43,h);
    vec3 night=vec3(.005,.012,.036)*(.47+.66*min(hdr.b,1.35))+vec3(.64,.78,1.)*(.046*pow(moonDot,85.)+moonDisc*1.69+spark*.29);
    night+=vec3(.016,.023,.032)*pow(1.-h,6.);
    vec3 color=mix(mix(noon,sunset,evening),night,dark);
    color=mix(haze,color,smoothstep(-.024,.15,dir.y));
    gl_FragColor=vec4(color,1.);
   }`});
 sky=new T.Mesh(new T.SphereGeometry(2850,52,29),m);sky.renderOrder=950;sky.frustumCulled=false;scene.add(sky);
}
let campusMinute=-1,airGain=.674,currentDay=null;
const sampledLight=V(0,-1,0);
const skyKeys=[
 [0xfff0d7,0xc8e1ff,0xe5d0b5, .456,.674,1.056, .492,.638,.768,.000879],
 [0xffad62,0xb0ccff,0xe2ad88, .342,.385,1.122, .49,.335,.258,.00102],
 [0x98b8ff,0x9cbbff,0xab927e, .108,.063,1.495, .010,.017,.034,.00138]
];
const gradients=skyKeys.map(row=>row.map((v,i)=>i<3?new T.Color(v):v));
function daylight(mode=0){
 setCampusTime(schoolDay.quick[mode],true);
}
const readLocation=(p,label)=>{
 if(label.startsWith('科技楼'))return /超市|书店/.test(label)?'shop':'lab';
 if(/^教学楼|知行楼/.test(label))return 'study';
 if(label.startsWith('图书馆'))return 'public';
 if(label.startsWith('校门'))return 'watch';
 if(label.includes('宿舍'))return 'dorm';
 if(/球馆|羽毛球/.test(label))return 'arena';
 if(label.startsWith('运动区'))return 'sport';
 if(label.startsWith('食堂'))return 'meal';
 return 'exterior';
};
function setCampusTime(minute,force=false){
 const d=currentDay=schoolDay.sample(minute);
 if(d.m===campusMinute&&!force)return;
 const {sun:source,moon,dusk,dark,schedule:load}=d;
 const phaseChanged=d.phase!==lightMode;
 campusMinute=d.m;lightMode=d.phase;
 const t=load.exterior;
 const scalar=i=>mix(mix(gradients[0][i],gradients[1][i],dusk),gradients[2][i],dark);
 const color=(out,i)=>out.copy(gradients[0][i]).lerp(gradients[1][i],dusk).lerp(gradients[2][i],dark);
 sunVector.set(...(source[1]<0?moon:source)).normalize();
 exposure=scalar(5);airGain=scalar(4);
 sun.position.copy(sunVector).multiplyScalar(562);
 color(sun.color,0);sun.intensity=d.key;
 sunLocal.intensity=d.key;sunLocal.color.copy(sun.color);
 color(hemi.color,1);color(hemi.groundColor,2);hemi.intensity=scalar(3);
 for(const [m,gain] of dayReflectors){
  m.envMapIntensity=m.envMap&&m.userData.probeGain?m.userData.probeGain*airGain:m.envMap?gain:gain*airGain;
 }
 scene.fog.color.setRGB(scalar(6),scalar(7),scalar(8));scene.fog.density=scalar(9);
 skyState.haze.value.copy(scene.fog.color);skyState.solar.value.set(...source);
 skyState.evening.value=dusk;skyState.dark.value=dark;
 skyState.orbit.value=(campusMinute-schoolDay.quick[0])/1440;
 if(t>.001)bakeLanterns();
 lampStrength.value=t;
 schoolLoad.value.set(load.study,load.dorm,load.public,load.meal);
 otherLoad.value.set(load.sport,load.watch,load.shop,load.arena);
 for(const [k,v] of Object.entries(spaces.clock))v.value=load[k];
 schoolDay.channels.forEach((k,i)=>circuitPower.value[i]=load[k]);
 updateIrradiance(load);setLights(t,load);updateDial(campusMinute);
 // Only small optical cores remain on outdoor path lights.
 lamps.visible=t>0;lamps.opacity=t*.221;
 tube.emissive.multiplyScalar(2.07);warmLED.emissive.multiplyScalar(2.38);
 for(const [mat,[initial,p,label,screen,group]] of signBrightness){
  const kind=group||readLocation(p,label);
  if(screen){
   const power=load.projection*((1.-t)+t*(load[kind]??0));
   mat.color.copy(initial).multiplyScalar(.008+.47*power);
   mat.emissive.setRGB(.369,.405,.429).multiplyScalar(power);
  }
 }
 for(const [m,day,night] of securityScreens){
  m.material.map=dark>.52?night:day;
  m.material.color.setScalar(.974+.526*dark);
 }
 if(force||phaseChanged||sampledLight.distanceToSquared(sunVector)>.000083){
  sampledLight.copy(sunVector);sun.shadow.needsUpdate=true;
  shadowOrigin.setScalar(1e5);renderer.shadowMap.needsUpdate=true;
 }
 if(typeof paintTimeline==='function')paintTimeline(d);
}
function updateSun(){
 camera.getWorldDirection(viewAhead);
 nearCentre.copy(camera.position).addScaledVector(viewAhead,12);
 nearCentre.y=max(-4,min(23,nearCentre.y));
 if(nearCentre.distanceToSquared(shadowOrigin)<9.25*9.25)return;
 shadowOrigin.copy(nearCentre).multiplyScalar(.25).round().multiplyScalar(4);
 sunLocal.target.position.copy(shadowOrigin);
 sunLocal.position.copy(shadowOrigin).addScaledVector(sunVector,130);
 sunLocal.shadow.needsUpdate=true;renderer.shadowMap.needsUpdate=true;
}
async function initLight(){
 if(lightReady)return;
 await Promise.all([finishesReady,sceneryReady]);
 if(!renderer.capabilities.isWebGL2||!renderer.getContext().getExtension('EXT_color_buffer_float'))
  throw Error('需要 WebGL 2 与浮点帧缓冲支持');
 renderer.toneMapping=T.NoToneMapping;
 renderer.outputColorSpace=T.SRGBColorSpace;
 renderer.shadowMap.enabled=true;
 renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
 sunBlend();bakeVisibility();bakeLanterns();bakeRoomLight();updateDial(schoolDay.quick[0]);
 sun.shadow.autoUpdate=false;
 Object.assign(sun.shadow.camera,{near:6,far:1180,left:-356,right:356,top:306,bottom:-306});
 sun.shadow.camera.updateProjectionMatrix();
 sun.shadow.bias=-.000061;sun.shadow.normalBias=.061;
 sunLocal.castShadow=true;sunLocal.shadow.autoUpdate=false;
 Object.assign(sunLocal.shadow.camera,{near:3,far:267,left:-40,right:40,top:40,bottom:-40});
 sunLocal.shadow.camera.updateProjectionMatrix();
 sunLocal.shadow.mapSize.setScalar(2560);sunLocal.shadow.bias=-.000035;sunLocal.shadow.normalBias=.014;
 scene.add(sun.target,sunLocal,sunLocal.target);
 prepareTiles();cedarSprays();dressScene();skyDome();daylight(0);
 // Include the off-screen colour space in Three's program keys. A warm-up
 // against the sRGB canvas compiles a second, unused copy of the HDR shaders.
 // The sky grid can be populated while the driver compiles the scene.
 const target=renderer.getRenderTarget();
 try{
  renderer.setRenderTarget(wide);
  const warm=renderer.compileAsync(scene,camera);
  // Prepare the small painted signs while the driver compiles HDR variants.
  // First entering a classroom must not synchronously upload dozens of canvases.
  const prints=new Set();
  scene.traverse(o=>{
   const map=o.material?.map;
   if(map?.isCanvasTexture)prints.add(map);
  });
  for(const map of prints)renderer.initTexture(map);
  for(const [,day,night] of securityScreens){renderer.initTexture(day);renderer.initTexture(night)}
  bakeSkyAccess();
  await warm;
 }finally{
  renderer.setRenderTarget(target);
 }
 lightReady=true;
}
// Capture the built surroundings once per lighting state. The plaza metal
// reflects the teaching blocks, cloud cover and planting, while the corridor
// glass sees its own courtyard. All captures remain local GPU textures.
const probes=new Map();
function localReflections(){
 probeActive.value=false;
 if(!probes.has(lightMode)){
  const targets=[],omitted=[],restore=[];
  const pmrem=reflectionFilter;
  for(const [m] of dayReflectors){
   if(m.envMap){restore.push([m,m.envMap,m.envMapIntensity]);m.envMap=null;m.envMapIntensity=airGain}
  }
  const saved=sky.position.clone();
  for(const o of scene.children){
   if(o===flowingRiver||o.userData.part==='中心广场/腾飞'){
    omitted.push([o,o.visible]);o.visible=false;
   }
  }
  const cube=new T.WebGLCubeRenderTarget(256,{type:T.HalfFloatType,generateMipmaps:false});
  const capture=new T.CubeCamera(.31,3300,cube);
  for(const point of [[0,9.67,0],[94,8.42,31.9]]){
   capture.position.set(...point);
   sky.position.copy(capture.position);
   capture.update(renderer,scene);
   targets.push(pmrem.fromCubemap(cube.texture));
  }
  for(const [o,state] of omitted)o.visible=state;
  for(const [m,map,intensity] of restore){m.envMap=map;m.envMapIntensity=intensity}
  sky.position.copy(saved);
  cube.dispose();
  targets.captureGain=airGain;probes.set(lightMode,targets);
  // Probe capture intentionally excludes the rotor. Rebuild its shadow in
  // the restored world, never reuse a probe pass for the main sun.
  sun.shadow.needsUpdate=true;sunLocal.shadow.needsUpdate=true;
  renderer.shadowMap.needsUpdate=true;
 }
 const [plaza,court]=probes.get(lightMode);
 plazaGlass.value=plaza.texture;
 probeActive.value=true;
 for(const [m] of dayReflectors){
  const type=surfaceStyle(m,{userData:{}});
  const rotor=m.name==='brushedRotor';
  if(type!=='glass'&&type!=='roomPane'&&type!=='steel'&&m!==autoPaint&&!rotor)continue;
  const target=type==='roomPane'?court:plaza;
  m.envMap=target.texture;
  const reference=Math.max(.26,probes.get(lightMode).captureGain);
  m.userData.probeGain=(rotor?1.23:type==='roomPane'?1.11:type==='glass'?1.23:.87)/reference;
  m.envMapIntensity=m.userData.probeGain*airGain;
 }
}
