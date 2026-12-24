'use strict';
// CC0 surface scans, embedded so file:// also works in a browser without a server.
const finishes={},mapLoads=[];
for(const [name,bytes] of Object.entries(surfaceMaps)){
 const img=new Image(),tex=new T.Texture(img);
 img.src='data:image/jpeg;base64,'+bytes;
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;
 finishes[name]={value:tex};
 mapLoads.push(img.decode().then(()=>{tex.needsUpdate=true}));
}
const relief={};
if(typeof reliefPack!=='undefined')for(const [name,bytes] of Object.entries(reliefPack)){
 const img=new Image(),tex=new T.Texture(img);
 img.src='data:image/jpeg;base64,'+bytes;
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;
 relief[name]={value:tex};
 mapLoads.push(img.decode().then(()=>{tex.needsUpdate=true}));
}
const sealCanvas=canvas(312),sealImage=new Image();
sealImage.src=schoolSeal;
mapLoads.push(sealImage.decode().then(()=>{
 sealCanvas.save();
 sealCanvas.beginPath();sealCanvas.arc(156,156,155.2,0,TAU);sealCanvas.clip();
 sealCanvas.drawImage(sealImage,63,69,312,312,0,0,312,312);
 sealCanvas.restore();
}));
const watchImages={};
for(const [id,data] of Object.entries(watchFrames)){
 const img=new Image();img.src='data:image/jpeg;base64,'+data;
 watchImages[id]=img;mapLoads.push(img.decode());
}
const finishesReady=Promise.all(mapLoads);
const steelMat=new T.MeshStandardMaterial({metalness:.54,roughness:.31});
const groveMat=new T.MeshLambertMaterial();
const woodMat=new T.MeshStandardMaterial({roughness:.57});
function etched(mat,code,groundPlane=false){
 mat.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,finishes);
  const v='varying vec3 vMetres;\n';
  shader.vertexShader=v+shader.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\nvMetres='+(groundPlane?'(modelMatrix*vec4(position,1.)).xyz;':'(instanceMatrix*vec4(position,1.)).xyz;'));
  shader.fragmentShader=v+'uniform sampler2D painted_plaster_wall,concrete_pavement,aerial_grass_rock,asphalt_02;\n'+shader.fragmentShader
    .replace('#include <color_fragment>','#include <color_fragment>\n'+code);
 };
 mat.customProgramCacheKey=()=>code;
}
etched(groveMat,`
 float c=texture2D(aerial_grass_rock,(vMetres.xy+vMetres.zy*.72)/6.).r;
 float a=texture2D(asphalt_02,vMetres.xz/3.).r;
 if(c+.37*a<.486)discard;
 diffuseColor.rgb*=clamp((c-.42)*3.6+(a-.36)*1.45+.89,.38,1.35);
`);
etched(clay,`
 vec3 wp=vMetres;
 vec3 fn=abs(normalize(cross(dFdx(wp),dFdy(wp))));
 vec2 uv=fn.y>.72?wp.xz:vec2(fn.x>fn.z?wp.z:wp.x,wp.y);
 float p=texture2D(painted_plaster_wall,uv/3.8).r;
 float wear=texture2D(asphalt_02,uv*vec2(.57,.097)).r;
 float stain=texture2D(asphalt_02,uv*.077).r;
 float dirt=1.-smoothstep(0.,.68,wp.y+wear*.22);
 float edge=pow(clamp(1.-fract((wp.y+.035)/3.65),0.,1.),13.);
 float grain=clamp(1.+(p-.67)*2.+(wear-.35)*.6+(stain-.35)*.52,.53,1.16);
 diffuseColor.rgb*=grain*(.97-.24*dirt-.065*edge);
`);
// Stair lights use the same visibility field as the rest of the building.
etched(woodMat,`
 float g=texture2D(asphalt_02,vec2(vMetres.x*3.,vMetres.y*.09)).r;
 diffuseColor.rgb*=.71+g*.68;
`);
etched(lit,`
 vec3 wp=vMetres;
 vec3 n=normalize(cross(dFdx(wp),dFdy(wp)));
 vec2 onPane=abs(n.x)>.65?wp.zy:wp.xy;
 float streak=texture2D(painted_plaster_wall,onPane*vec2(.9,.085)).r;
 float variation=fract(sin(dot(floor(onPane/vec2(2.7,3.65)),vec2(11.33,5.13)))*873.62);
 diffuseColor.rgb*=vec3(.51,.558,.569)*(.51+.54*streak+.29*variation);
 `);
function pavingMaterial(map){
 const mat=new T.MeshStandardMaterial({map,roughness:.83});
 etched(mat,`
  vec2 m=vMetres.xz;
  vec3 c=diffuseColor.rgb;
  float grass=smoothstep(.028,.14,c.g-c.r)*smoothstep(.035,.22,c.g-c.b);
  float road=smoothstep(-.02,.05,c.b-c.r)*(1.-grass);
  float stone=texture2D(concrete_pavement,m/4.1).r;
  float gravel=texture2D(asphalt_02,m/3.6).r;
  float leaf=texture2D(aerial_grass_rock,m/8.).r;
  float patches=texture2D(asphalt_02,m/21.).r;
  float f=mix(mix(.88+(stone-.5)*2.8,.81+(gravel-.35)*1.35,road),.64+(leaf-.44)*2.4,grass);
  diffuseColor.rgb=mix(c,vec3(dot(c,vec3(.25,.6,.15))),.21)*clamp(f+.65*(patches-.35),.28,1.35);
 `,true);
 return mat;
}
