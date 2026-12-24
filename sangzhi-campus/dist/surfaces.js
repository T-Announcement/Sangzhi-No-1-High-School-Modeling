'use strict';
// Local portalFlux from the actual lamp list. Grid axes are east, south and up.
// Diffuse falloff and a dominant direction let posts, risers, walls and tree crowns
// take light without scheduling hundreds of real-time shadowed point lights.
const lampField={value:null},lampDirection={value:null},lampStrength={value:0};
function bakeLanterns(){
 if(lampField.value)return;
 const w=400,d=300,h=17,n=w*d*h;
 const energy=new Float32Array(n*3),vector=new Float32Array(n*3);
 const cells=emitters.filter(e=>!e[6].startsWith('院门')&&!e[6].startsWith('食堂')&&e[6]!=='球馆'&&!e[6].endsWith('球场灯'));
 for(const [x,y,z,width,gain] of passagePools){
  cells.push([x,y+2.99,z,19+gain*45,0xffebcc,max(5.8,width),'檐下灯']);
 }
 // Exterior circulation stays lit between sleeping rooms. Each strip
 // throws a pool under its own beam, including the first and last bays.
 for(const [x,z,w] of dormSites)if(x!==-172)
  for(let f=0;f<5;f++)for(let q=x-w/2+3;q<x+w/2;q+=6.53)
   cells.push([q,.078+f*floorH+3.013,z+7.393,14,0xffefd7,5.5,'檐下灯']);
 for(const [px,py,pz,power,hex,width,type] of cells){
  const col=new T.Color(hex);
  const r=max(width*.94,4),cx=px*.5+200,cz=pz*.5+150;
  const under=type==='檐下灯'||/门廊|连廊|过廊|食堂|门厅/.test(type);
  const up=type==='雕塑照明';
  const start=max(0,floor((py-(up?1:under?3.62:r*1.16))/1.5));
  const end=min(h-1,Math.ceil((py+(up?17.58:2.2))/1.5));
  for(let j=start;j<=end;j++)for(let z=max(0,floor(cz-r*.5));z<min(d,cz+r*.5+1);z++)
   for(let x=max(0,floor(cx-r*.5));x<min(w,cx+r*.5+1);x++){
    const u=px+400-2*x,v=py-1.5*j,t=pz+300-2*z;
    const len2=u*u+v*v+t*t,dist=sqrt(len2+.001);
    const edge=max(0,1-(u*u+t*t+.36*v*v)/(r*r));
    const down=max(0,min(1,(v+1.32)*.72))*(.24+.76*max(0,v/dist));
    const aim=up?(u*px+v*(py-8)+t*pz)/(dist*Math.hypot(px,8-py,pz)):0;
    const beam=up?Math.pow(Math.max(0,(aim-.52)/.48),2):down;
    const f=.083*power*edge*edge*beam/(len2+3.3);
    if(!f||(!up&&under&&v<.015))continue;
    if(!visiblePath(px,py-.12,pz,px-u,py-v,pz-t))continue;
    const i=((j*d+z)*w+x)*3;
    energy[i]+=f*col.r;energy[i+1]+=f*col.g;energy[i+2]+=f*col.b;
    vector[i]+=f*u/dist;vector[i+1]+=f*v/dist;vector[i+2]+=f*t/dist;
   }
 }
 // Integrate each lens' angular distribution into the 3D field. A
 // receiver can see one tower while the grandstand canopy hides another.
 const banks=emitters.filter(e=>e[6].endsWith('球场灯'));
 const optics=banks.map(([x,y,z,power,tone,angle],i)=>{
  const dir=V(...floodAim[i]).sub(V(x,y,z)).normalize();
  return {x,y,z,dir,power,court:banks[i][6]==='篮球场灯',col:new T.Color(tone),spread:1/(1-cos(angle*PI/180))};
 });
 const stadiumOptics=optics.filter(l=>!l.court);
 for(let k=0;k<=10;k++)for(let j=72;j<=162;j++)for(let i=272;i<=337;i++){
  const x=2*i-400,z=2*j-300,y=k*1.5;
  if(x<146||x<158&&z>=-132&&z<=0&&y<2.9)continue;
  const id=3*((k*d+j)*w+i);
  for(const lamp of stadiumOptics){
   const u=lamp.x-x,v=lamp.y-y,t=lamp.z-z,L2=u*u+v*v+t*t,L=sqrt(L2);
   const axis=-(u*lamp.dir.x+v*lamp.dir.y+t*lamp.dir.z)/L;
   if(axis<.68)continue;
   const fall=Math.exp(-1.11*(1-axis)*lamp.spread);
   if(fall<.012)continue;
   if(x<163&&z<2&&z> -134){
    // Test the last segment against the tier geometry, V-supports and roof.
    const f=min(1,35/L);
    if(!visiblePath(x,y+.24,z,x+u*f,y+v*f,z+t*f))continue;
   }
   const gain=.122*lamp.power*fall/(L2+130);
   energy[id]+=gain*lamp.col.r;energy[id+1]+=gain*lamp.col.g;energy[id+2]+=gain*lamp.col.b;
   vector[id]+=gain*u/L;vector[id+1]+=gain*v/L;vector[id+2]+=gain*t/L;
  }
 }
 const data=new Uint8Array(n*4),dir=new Uint8Array(n*4);
 for(let i=0;i<n;i++){
  const p=i*3,q=i*4;
  if(energy[p]===0){dir[q]=dir[q+1]=dir[q+2]=128;continue}
  const s=127/max(.0001,Math.hypot(vector[p],vector[p+1],vector[p+2]));
  for(let j=0;j<3;j++){
   data[q+j]=min(255,Math.round(147*sqrt(energy[p+j])));
   dir[q+j]=Math.round(128+vector[p+j]*s);
  }
 }
 // Separate power circuit in the two free alpha channels. Store warm/cool
 // flux independently so the walkway stays lit after sports curfew.
 const courtOptics=optics.filter(l=>l.court);
 for(let k=0;k<7;k++)for(let j=156;j<=194;j++)for(let i=267;i<=311;i++){
  const X=i*2-400,Y=k*1.5,Z=j*2-300,q=4*((k*d+j)*w+i)+3;
  let cool=0,warm=0;
  for(const l of courtOptics){
   const u=X-l.x,v=Y-l.y,t=Z-l.z,r2=u*u+v*v+t*t;
   if(r2>940)continue;
   const L=sqrt(r2),axis=(u*l.dir.x+v*l.dir.y+t*l.dir.z)/L;
   if(axis<.48)continue;
   const gain=.131*l.power*(-v/L)*Math.exp(-1.03*(1-axis)*l.spread)/(r2+19);
   // Stop just outside the projector's own axis-aligned housing.
   const pad=.52/L;
   if(gain<.002||!visiblePath(X,Y+.14,Z,l.x+u*pad,l.y+v*pad,l.z+t*pad))continue;
   if(l.col.r<.9)cool+=gain;else warm+=gain;
  }
  data[q]=min(255,Math.round(147*sqrt(cool)));
  dir[q]=min(255,Math.round(147*sqrt(warm)));
 }
 for(const [target,src] of [[lampField,data],[lampDirection,dir]]){
  const t=target.value=new T.Data3DTexture(src,w,d,h);
  t.format=T.RGBAFormat;t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;
 }
}
const stoneMaps={
 plaster:'painted_plaster_wall',pavement:'concrete_pavement',pebble:'asphalt_02',earth:'aerial_grass_rock'
};
const finishSet=new Set(),dayReflectors=[],signBrightness=new Map();
const finishParams={
 brushedRotor:['plaster',1.92,.011,.224,.894],
 masonry:['plaster',3.8,.62,.74,0],ceramic:['plaster',2.9,.11,.31,.025],
 walkTile:['pavement',1.93,.19,.49,.02],seamRoof:['pebble',3.1,.05,.39,.42],
 twig:['bark',1.,.566,.862,0],steel:['pebble',2.1,.045,.35,.54],wood:['plaster',1.93,.34,.52,.01],
 sports:['pebble',1.95,.46,.8,0],drive:['pebble',4.7,.77,.78,0],
 glass:['plaster',3.1,.006,.106,.015],roomPane:['plaster',3.1,.002,.074,0],
 paving:['pavement',3.91,.31,.67,0],trail:['pavement',3.91,.42,.71,0],
 soil:['earth',4.1,.71,.87,0],land:['pavement',4.1,.58,.78,0],
 interior:['plaster',2.8,.27,.65,.02]
};
const materialShared=`
 varying vec3 sWorld;
 uniform highp sampler3D lampField,lampDirection,skyAccess;
 uniform float lampGain;
 float sHash(vec2 p){
  vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
 }
 float cellNoise(vec2 p){
  vec2 q=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(sHash(q),sHash(q+vec2(1.,0.)),f.x),
             mix(sHash(q+vec2(0.,1.)),sHash(q+vec2(1.)),f.x),f.y);
 }
 float sJoint(vec2 t,vec2 size,float gap){
  vec2 e=(.5-abs(fract(t/size)-.5))*size;
  vec2 a=clamp(fwidth(t)*.56,.0006,.32);
  vec2 j=(1.-smoothstep(vec2(gap)-a,vec2(gap)+a,e))*min(vec2(1.),gap*1.66/a);
  return max(j.x,j.y);
 }
`;
const extraLight=`
 if(lampGain>.001){
  vec3 sampleAt=((sWorld+inverseTransformDirection(normal,viewMatrix)*.55).xzy+vec3(401.,301.,.75))/vec3(800.,600.,25.5);
  if(all(lessThan(sampleAt,vec3(1.)))&&all(greaterThan(sampleAt,vec3(0.)))){
   vec4 flux=texture(lampField,sampleAt),bearing=texture(lampDirection,sampleAt);
   vec3 radiance=flux.rgb;
   vec3 toSource=bearing.rgb*2.-1.;
   vec3 lightN=inverseTransformDirection(normal,viewMatrix);
   // The two pillar lights sit only 18 cm off the wall. Resolve both
   // sides of the jamb directly, below the canopy and outside the gate.
   vec3 gateP=sWorld-vec3(8.,0.,-93.6);
   if(abs(gateP.x)<6.&&abs(gateP.z)<5.5&&gateP.y<3.455){
    float downLux=0.,wallLux=0.;
    for(int j=0;j<2;j++){
     float side=j==0?-1.:1.;
     vec3 ray=vec3(side*1.531,3.346,0.)-gateP;
     float len2=dot(ray,ray),invL=inversesqrt(.008+len2);
     float cone=max(0.,ray.y*invL);
     float bounce=.038+.962*max(0.,dot(lightN,ray)*invL);
     float penumbra=smoothstep(.47,2.4,abs(gateP.z));
     float opening=1.-smoothstep(2.63-.28*penumbra,2.73+1.98*penumbra,abs(gateP.x));
     downLux+=opening*cone*bounce*(1.-smoothstep(3.7,5.45,len2*invL))*5.85/(1.15+len2);
     vec3 outRay=vec3(side*2.959,2.49,.618)-gateP;
     float r2=dot(outRay,outRay);
     float front=smoothstep(.399,.435,gateP.z);
     float facing=max(0.,dot(lightN,outRay)*inversesqrt(.03+r2));
     wallLux+=front*(.08+.92*facing)*(1.-smoothstep(3.5,8.23,r2))*1.04/(.69+r2);
    }
    outgoingLight+=diffuseColor.rgb*lampGain*(downLux*vec3(1.,.832,.618)+wallLux*vec3(1.,.732,.44));
   }
   if(flux.a+bearing.a>0.){
    vec3 courtLux=vec3(.823,.896,1.)*flux.a*flux.a+vec3(1.,.956,.88)*bearing.a*bearing.a;
    float receive=smoothstep(-.65,.68,lightN.y)*(.57+.43*max(0.,lightN.y));
    outgoingLight+=diffuseColor.rgb*courtLux*(2.57*otherLoad.x*receive*(1.-enclosed));
   }
   float incidence=.026+.974*max(0.,dot(lightN,toSource));
   if(sWorld.x>145.&&sWorld.z<24.&&sWorld.z> -165.){
    float upper=3.16+.388*clamp(floor((158.26-sWorld.x)/.866),0.,12.);
    bool lower=sWorld.x<158.25&&sWorld.z<0.&&sWorld.z> -132.&&sWorld.y<upper-.13;
    incidence=lower?0.:otherLoad.x*smoothstep(145.,149.,sWorld.x)*(1.-smoothstep(14.,24.,sWorld.z))*(.16+.84*max(0.,dot(lightN,normalize(toSource+vec3(0.,.0001,0.)))));
    // The five downlights recessed under the roof have a short throw.
    if(!lower&&sWorld.x<161.&&sWorld.y<12.72&&abs(sWorld.z+66.)<21.){
     float pool=0.;
     for(int n=-2;n<=2;n++){
      vec3 v=vec3(155.042,12.63,-66.+float(n)*7.248)-sWorld;
      pool+=max(0.,dot(lightN,normalize(v)))*max(0.,v.y/length(v))/(2.4+dot(v,v));
     }
     outgoingLight+=diffuseColor.rgb*vec3(1.,.935,.82)*pool*3.1*otherLoad.x*smoothstep(146.5,149.,sWorld.x)*(1.-smoothstep(158.,161.,sWorld.x))*(1.-smoothstep(17.,21.,abs(sWorld.z+66.)));
    }
   }
   else incidence*=1.-.94*enclosed;
   if(sWorld.y>1.&&abs(lightN.y)<.45)incidence*=.42;
   outgoingLight+=diffuseColor.rgb*radiance*radiance*(lampGain*incidence*2.57);
  }
 }
`;
// Filter the two banks of windows at the intersection of the reflected
// view ray with the actual wall. Spread highlights as the vinyl roughens.
const courtGloss=`
 if(sWorld.x>147.6&&sWorld.x<154.72&&sWorld.z< -8.8&&sWorld.z> -123.2&&abs(sWorld.y-.0965)<.0006){
  vec3 V=normalize(sWorld-cameraPosition);
  vec3 R=reflect(V,inverseTransformDirection(normal,viewMatrix));
  bool east=R.x>0.;
  float travel=abs((east?155.72:147.)-sWorld.x)/max(.018,abs(R.x));
  vec3 hit=sWorld+R*travel;
  float blur=clamp(roughnessFactor*roughnessFactor*travel*.36,.085,1.55);
  float edge=abs(mod(hit.z,6.)-3.);
  float mask=1.-smoothstep((east?.968:1.138)-blur,(east?.968:1.138)+blur,edge);
  float yc=east?2.42:1.74;
  float dy=abs(hit.y-yc);
  if(!east)dy=min(dy,abs(hit.y-5.18)+.22);
  mask*=1.-smoothstep(.86-blur,.86+blur,dy);
  mask*=1.-smoothstep(54.,56.,abs(hit.z+66.));
  float sheen=.028+.29*pow(1.-abs(V.y),4.);
  outgoingLight+=vec3(.94,.827,.716)*mask*sheen*(1.-lampGain)*(1.-roughnessFactor)*1.63;
 }
`;
const coating={
 brushedRotor:`
  float scuff=texture2D(sGrain,sUv*vec2(.151,2.305)).r;
  roughnessFactor+=.25*(scuff-.35);
  diffuseColor.rgb*=.981+.068*scuff;
 `,
 masonry:`
  float lightEdge=1.-smoothstep(.0,.21,abs(fract((sWorld.y+.107)/3.65+.5)-.5));
  float foot=1.-smoothstep(.04,1.4,sWorld.y+.096);
  diffuseColor.rgb*=mix(vec3(1.),vec3(.834,.856,.802),foot*(1.-sUp));
  diffuseColor.rgb*=1.-.036*lightEdge*(1.-sUp);
  // Slight runoff only below exposed concrete edges. Use a world-aligned
  // grain so touching sections of one curved parapet share the same patina.
  float outer=(1.-sUp)*smoothstep(.13,.51,max(diffuseColor.r,diffuseColor.g));
  vec2 drainage=vec2(sUv.x+sWorld.z*.193,sWorld.y);
  float streak=texture2D(sGrain,drainage*vec2(.813,.036)).r;
  float veil=texture2D(sGrain,drainage*vec2(.157,.045)).r;
  float minerals=clamp((.71-streak-veil)*1.94,0.,.66);
  float sill=1.-smoothstep(0.,.88,mod(-sWorld.y+.89,3.65));
  diffuseColor.rgb*=1.-outer*minerals*(.214+.54*sill);
  roughnessFactor+=outer*minerals*.16;
 `,
 ceramic:`
  vec2 sz=vec2(.248,.078);
  float cut=sJoint(sUv,sz,.00185);
  float v=sHash(floor(sUv/sz))-.5;
  diffuseColor.rgb*=vec3(.994,1.0,1.009)*(.995+.047*v-.245*cut);
  roughnessFactor+=.19*cut+.07*v;
 `,
 walkTile:`
  vec2 sz=vec2(.742,.742);
  float cut=sJoint(sUv,sz,.0028);
  float salt=texture2D(sGrain,sUv*2.95).r;
  float v=sHash(floor(sUv/sz))-.5;
  diffuseColor.rgb*=.978+.045*v+(salt-.35)*.51-.178*cut;
  roughnessFactor+=.18*cut+.19*(salt-.35);
 `,
 seamRoof:`
  float m=sWorld.x*6.51;
  float detail=1.-smoothstep(.17,.86,fwidth(m));
  sD.x+=detail*.23*sin(6.2831853*m);
  float runoff=texture2D(sGrain,sUv*vec2(.55,.039)).r;
  diffuseColor.rgb*=.988+.039*detail*cos(6.2831853*m)+.293*(runoff-.35);
  roughnessFactor+=.4*(runoff-.35);
 `,
 steel:`
  float rub=texture2D(sGrain,sUv*vec2(.43,2.4)).r;
  roughnessFactor+=.35*(rub-.35);
  diffuseColor.rgb*=.96+.118*rub;
 `,
 wood:`
  vec2 p=vec2(sUv.x+.007*sin(sUv.y*3.3+sUv.x*9.3),sUv.y);
  float knot=texture2D(sGrain,p*vec2(3.08,.098)).r-.35;
  diffuseColor.rgb*=1.+.61*knot;
  float longGrain=texture2D(sGrain,p*vec2(5.74,.139)).r-.35;
  diffuseColor.rgb*=1.+.47*longGrain+.036*sin(256.*p.x+37.*knot);
  roughnessFactor+=.21*knot;
 `,
 twig:`
  vec3 bark=texture2D(sGrass,sUv).rgb;
  float damp=1.-smoothstep(.02,.77,sWorld.y);
  vec3 barkTone=clamp(bark*vec3(3.76,4.09,6.17),vec3(.169),vec3(2.1));
  diffuseColor.rgb*=mix(vec3(1.),barkTone,.88);
  diffuseColor.rgb*=mix(vec3(1.),vec3(.46,.59,.437),damp);
  roughnessFactor-=.058*damp;
 `,
 drive:`
  float patches=texture2D(sGrain,sUv*.013).r;
  vec2 st2=mat2(.8,.6,-.6,.8)*sUv;
  float stoneDust=texture2D(sGrain,st2*.613).r;
  float macadam=texture2D(sGrain,sUv*1.26).r;
  float glaze=texture2D(sGrain,st2*vec2(.137,.028)).r;
  diffuseColor.rgb*=clamp(1.018+.96*(glaze-.35)+.73*(stoneDust-.35)+1.1*(macadam-.35),.59,1.28);
  roughnessFactor+=1.35*(glaze-.35);
  diffuseColor.rgb*=vec3(.754,.771,.775)*(.887+.352*patches);
  roughnessFactor+=.25*(patches-.35);
 `,
 paving:`
  float cut=sJoint(sUv,vec2(.56,.39),.003);
  diffuseColor.rgb*=(.998-.28*cut+.035*(sHash(floor(sUv/vec2(.56,.39)))-.5));
 `,
 trail:`
  diffuseColor.rgb*=.998-.213*sJoint(sUv,vec2(.45,.31),.0038);
 `,
 sports:`
  vec2 p=sWorld.xz-vec2(207.75,-71.15);
  float radius=length(vec2(p.x,max(0.,abs(p.y)-42.195)));
  float pixel=max(.0001,length(fwidth(p))*.52);
  float paint=smoothstep(.28,.68,diffuseColor.b);
  float haze=cellNoise(p*.54)-.5;
  float grain=texture2D(sGrain,sUv*.254).r-.35;
  if(radius<36.5&&sWorld.z<20.){
   // Finer blades fade before the footprint spans a tuft. Opposing
   // nap changes with the viewing direction along the cut strips.
   float fleck=cellNoise(p*5.3)-.5;
   vec2 bend=vec2(p.x+.22*p.y,p.y-.19*p.x);
   float fibre=(cellNoise(bend*vec2(176.,39.))-.5)*(1.-smoothstep(.004,.023,pixel));
   float tuft=(cellNoise(vec2(p.x-.31*p.y,p.y)*vec2(54.,18.))-.5)*(1.-smoothstep(.018,.085,pixel));
   float nap=smoothstep(-.075,.075,sin(.314159*p.y+.035*fleck))*2.-1.;
   vec3 eye=normalize(cameraPosition-sWorld);
   float glint=nap*(.039+.078*eye.z);
   vec3 hue=mix(vec3(.42,.74,.5),vec3(.72,.99,.72),.51+haze*.62+fleck*.43);
   diffuseColor.rgb*=mix(hue,vec3(1.),paint)*max(.27,1.+glint+(.17*haze+.23*fleck+.66*tuft+1.17*fibre+.55*grain)*(1.-.44*paint));
   sD=sD*.54+vec2(fibre,tuft)*.68+vec2(0.,.09*nap);
   roughnessFactor=.875-.12*fibre;
  }else if(sWorld.z<20.&&(radius<46.27|| (p.x>=-46.26&&p.x< -36.5&&p.y> -70.805&&p.y<59.195))){
   // Staggered jagged chips embedded in darker binder, in metres.
   vec2 uv=mat2(.8,.6,-.6,.8)*p*251.;
   vec2 base=floor(uv),frac=fract(uv);
   float nearest=4.,chip=0.;vec2 slope=vec2(0.);
   for(int a=-1;a<=1;a++)for(int b=-1;b<=1;b++){
    vec2 off=vec2(float(a),float(b)),id=base+off;
    vec2 delta=frac-off-.17-.66*vec2(sHash(id),sHash(id+19.32));
    float r=dot(delta,delta);
    if(r<nearest){nearest=r;chip=sHash(id+47.73);slope=delta;}
   }
   float nearFade=1.-smoothstep(.0014,.007,pixel);
   float pores=(.25-smoothstep(.14,.39,nearest))*nearFade;
   float chips=(chip-.5)*nearFade;
   float grit=(cellNoise(p*92.)-.5)*(1.-smoothstep(.007,.042,pixel));
   float clump=(cellNoise(p*27.)-.5)*(1.-smoothstep(.028,.13,pixel));
   diffuseColor.rgb*=vec3(1.+.23*chips,1.-.16*chips,1.-.19*chips)*
    max(.24,1.+(.97*chips+.42*pores+.73*grit+.31*clump+.65*grain+.118*haze)*(1.-.59*paint));
   sD=sD*.69+nearFade*vec2(.8*slope.x+.6*slope.y,.6*slope.x-.8*slope.y)*.46+vec2(grit,clump)*.23;
   roughnessFactor=.79-.13*chips-.12*pores+.095*grit;
  }else diffuseColor.rgb*=1.+.93*(texture2D(sGrain,sUv*1.59).r-.35)+.34*(texture2D(sGrain,sUv*.123).r-.35);
 `,
 glass:`
  float sStreak=texture2D(sGrain,sUv*vec2(.83,.048)).r;
  roughnessFactor+=.196*(sStreak-.35);
  sD.x+=.008*sin(sUv.x*3.47);sD.y+=.009*cos(sUv.y*3.6);
 `,
 roomPane:`
  vec2 roomIndex=floor(vec2((sWorld.x-61.5)/11.,sWorld.y/3.65));
  float filterTone=sHash(roomIndex+floor((sWorld.z+38.)/40.)*127.);
  float glassFoot=smoothstep(.66,2.9,mod(sWorld.y,3.65));
  float dust=texture2D(sGrain,sUv*vec2(.583,.062)).r-.35;
  float windowMask=smoothstep(16.,45.,length(sWorld-cameraPosition));
  diffuseColor.rgb*=mix(1.,mix(.68,1.27,filterTone)*(.83+.32*glassFoot),windowMask);
  diffuseColor.rgb+=vec3(.047,.044,.032)*filterTone*windowMask*(1.-lampGain);
  roughnessFactor+=.14*dust+.029*(1.-glassFoot);
  sD.x+=.0024*sin(sUv.x*3.42);sD.y+=.0019*cos(sUv.y*3.6);
 `,
 interior:`
  float wash=texture2D(sGrain,sUv*1.2).r;
  roughnessFactor+=.16*(wash-.35);
  float finishGrain=texture2D(sGrain,sUv*vec2(1.89,.138)).r-.35;
  float furnitureWood=smoothstep(.025,.189,diffuseColor.r-diffuseColor.b);
  diffuseColor.rgb*=1.+.27*(wash-.35)+.57*finishGrain*furnitureWood;
  roughnessFactor-=.16*furnitureWood;
  if(sWorld.x>147.&&sWorld.x<155.72&&sWorld.z> -132.&&sWorld.z<0.){
   // The vinyl rolls wear smooth in the service courts. Keep the narrow
   // welded joins a little duller, and the blue polymer seats smoother.
   if(sUp>.5&&sWorld.y<.099){
    vec2 court=vec2(sWorld.x-151.173,mod(sWorld.z+74.2085,16.417)-8.2085);
    float repeatSteps=length((abs(court)-vec2(1.024,3.654))/vec2(1.067,2.047));
    float footTraffic=1.-smoothstep(.18,1.42,repeatSteps);
    float welded=sJoint(vec2(court.x,court.y+7.792),vec2(1.755,15.584),.003);
    float fine=texture2D(sGrain,sUv*vec2(3.34,2.43)).r-.35;
    float wipe=texture2D(sGrain,sUv*vec2(.273,.134)).r-.35;
    diffuseColor.rgb*=1.+.56*fine+.58*wipe+.045*footTraffic-.087*welded;
    roughnessFactor=.49-.125*footTraffic+.163*welded+.39*fine+.16*wipe;
    sD*=.65;
   }else{
    roughnessFactor=.389+.146*(wash-.35);
    sD*=.36;
   }
  }
 `,
 land:`
  vec2 q=sWorld.xz;
  vec3 turf=texture2D(sGrass,q/8.).rgb;
  sD=mix(sD,(turf.rg-.5)*1.33,grass);
  roughnessFactor=mix(roughnessFactor,turf.b,grass);
  if(grass>.0){
   // Ease the garden turf into the woodland at the foothills, retaining paths.
   float edge=max(smoothstep(172.,337.,-q.y),smoothstep(292.,523.,abs(q.x)));
   edge=max(edge,smoothstep(258.,408.,q.y));
   float zones=cellNoise(q*.087+vec2(4.8,1.3));
   vec3 cool=mix(vec3(.67,.68,.72),vec3(.253,.332,.435),edge);
   diffuseColor.rgb*=mix(vec3(1.),cool*(.754+zones*.472),grass);
  }
  // Re-lay the stone joints analytically in metres. The 1200 m land atlas
  // remains the mask for planted beds, stains, pedestrian breaks and roads.
  if(grass<.16&&q.x>-37.9&&q.x<53.85&&q.y>-54.5&&q.y<50.5){
   float r=length(q),angle=atan(q.y,q.x);
   float spoke=abs(fract(angle*3.8197186+.5)-.5)*max(.3,r)*.2618;
   float aa=clamp(fwidth(r)*.53,.002,.27);
   float vein=1.-smoothstep(.072-aa,.072+aa,spoke);
   vec2 seg=abs(fract((q-vec2(8.,-2.))*.2+.5)-.5)*5.;
   float band=1.-smoothstep(.087-aa,.087+aa,min(seg.x,seg.y));
   float line=r<27.3?max(vein,1.-smoothstep(.20-aa,.20+aa,abs(r-26.))):band;
   float within=1.-smoothstep(25.25,26.,r);
   vec3 grainA=texture2D(sGrain,q*.399+vec2(.5,.289)).rgb;
   float mottle=.35+.133*(cellNoise(mat2(.6,.8,-.8,.6)*q*.174)-.5);
    mottle+=.061*(cellNoise(q*.564+19.4)-.5);
   float tint=sHash(floor(q/.625))-.5;
   float patina=cellNoise(q*.24+vec2(2.,4.6))*.54+cellNoise(q*.82)*.32+cellNoise(q*.053)*.14;
   vec3 tile=mix(vec3(.556,.473,.412),vec3(.403,.378,.318),within)*(.974+.121*tint);
   float weather=smoothstep(.44,.78,patina)*mix(.138,.34,within);
   tile*=mix(vec3(1.),vec3(.22,.214,.206),weather);
   tile*=clamp(1.+.53*(grainA.r-.35)+.849*(mottle-.35),.51,1.242);
   tile=mix(tile,vec3(.288,.138,.101),mix(.79,.265,within)*line);
   float cut=sJoint(q,vec2(.625),.0058);
   vec3 plaza=tile*(1.+(stone-.5)*1.51+(patches-.35)*.564-.416*cut);
   diffuseColor.rgb=mix(diffuseColor.rgb,plaza,r<26.97?.94:.78);
   sD*=.67;roughnessFactor=.544+.25*cut+.22*(patches-.35)+.12*weather;
  }
 `
};

function surfaceStyle(m,o){
 if(m.name==='sillPlanter')return 'sillPlanter';
 if(m===clay)return 'masonry';
 if(m===lit||Object.values(windowMats).includes(m)||m===autoGlass)return 'glass';
 if(m===roomGlass||m===roomGlow)return 'roomPane';
 if(m===steelMat)return 'steel';
 if(m===woodMat)return 'wood';
 if(m===land.material)return 'land';
 if(m.userData.ink)return 'interior';
 if(roomMaterials.includes(m)||officeMaterials.includes(m)||m.name.startsWith('room-'))return 'interior';
 if(finishParams[m.name])return m.name;
 if(['walk','curb','promenade'].includes(m.name))return 'paving';
 if(['medianWall','forecourt'].includes(m.name))return 'trail';
 if(m.name==='medianSoil'||o.userData.part?.includes('草坡'))return 'soil';
 return '';
}
function bindSurface(m,o){
 if(!m||finishSet.has(m)||(!m.isMeshStandardMaterial&&!m.isMeshLambertMaterial))return;
 finishSet.add(m);
 const type=surfaceStyle(m,o);
 const spec=m.isMeshStandardMaterial?finishParams[type]:null;
 const plant=m===foliage||m===groveMat||m.isMeshLambertMaterial&&(m.alphaTest>0||m.vertexColors&&m.side===T.DoubleSide);
 const ridge=m.name==='ridge',treeline=m===groveMat;
 const rounded=m===specialFinishes.get('masonry');
 if(m.isMeshStandardMaterial){
  dayReflectors.push([m,type==='glass'?.95:type==='roomPane'?1.18:type==='interior'?.46:1]);
  if(spec){m.roughness=spec[3];m.metalness=spec[4]}
  if(m.userData.ink){
   m.roughness=({paper:.89,slate:.71,screen:.36,print:.82})[m.userData.ink];m.metalness=0;
  }
 }
 // Replace the legacy repeating sine cutout on the dense crown core.
 const previous=m===foliage?null:m.onBeforeCompile;
 const cache=m===foliage?'treeCore':m.customProgramCacheKey();
 m.customProgramCacheKey=()=>cache+(m===warmLED?'|floodLED':m===tube?'|stripLED':'')+'|pbr11:'+type+':'+(plant?'leaf':'solid')+(rounded?':corner':'')+(ridge?':ridge':treeline?':grove':'');
 m.onBeforeCompile=function(shader,...args){
  previous?.call(this,shader,...args);
  Object.assign(shader.uniforms,{lampField,lampDirection,skyAccess,localEnergy,roomField,portalFlux,schoolLoad,otherLoad,circuitPower,lampGain:lampStrength});
  const vary='varying vec3 sWorld;\n',corner=rounded?'varying vec3 localBox,boxSize;varying mat3 boxAxes;\n':'';
  const wood=type==='twig';
  const barkVar=wood?'varying vec2 barkUV;varying vec3 stemAxis;\n':'';
  shader.vertexShader=corner+barkVar+vary+shader.vertexShader.replace('#include <project_vertex>',`
   vec4 physicalPoint=vec4(transformed,1.);
   #ifdef USE_INSTANCING
    physicalPoint=instanceMatrix*physicalPoint;
   #endif
   sWorld=(modelMatrix*physicalPoint).xyz;
   ${wood?`
    #ifdef USE_INSTANCING
     vec3 stem=instanceMatrix[1].xyz;
     stemAxis=normalize(stem);
     float turns=max(1.,floor(.5+6.283*length(instanceMatrix[0].xyz)));
     barkUV=uv*vec2(turns,length(stem)*.837)+fract(instanceMatrix[3].xz);
    #else
     stemAxis=vec3(0.,1.,0.);
     barkUV=uv;
    #endif
   `:''}
   ${rounded?`

    #ifdef USE_INSTANCING
     vec3 sides=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
     localBox=position;boxSize=sides;
     boxAxes=mat3(instanceMatrix[0].xyz/sides.x,instanceMatrix[1].xyz/sides.y,instanceMatrix[2].xyz/sides.z);
    #endif
   `:''}
   #include <project_vertex>
  `);
  // Carry local box coordinates and dimensions separately. Interpolating |position|
  // would make the edge distance zero over a whole face.
  let fs=corner+barkVar+materialShared+roomCode+shader.fragmentShader;
  if(spec){
   const [scan,tile,strength]=spec;
   Object.assign(shader.uniforms,{sDetail:wood?{value:timberDepth.texture}:relief[stoneMaps[scan]],sGrain:finishes.asphalt_02,sGrass:wood?{value:timberScan.texture}:relief.aerial_grass_rock});
   fs='uniform sampler2D sDetail,sGrain,sGrass;\n'+fs.replace('#include <normal_fragment_maps>',`
    #include <normal_fragment_maps>
    vec3 sN=inverseTransformDirection(normal,viewMatrix),major=abs(sN);
    float sUp=step(.72,major.y);
    vec3 sA=(sUp<.5&&major.x>major.z)?vec3(0.,0.,1.):vec3(1.,0.,0.);
    vec3 sB=sUp>.5?vec3(0.,0.,-1.):vec3(0.,1.,0.);
    vec2 sUv=vec2(dot(sWorld,sA),dot(sWorld,sB));
    ${wood?`
     sUv=barkUV;
     if(abs(dot(sN,stemAxis))<.96){sB=stemAxis;sA=normalize(cross(stemAxis,sN));}
    `:''}
    vec3 sMaps=texture2D(sDetail,sUv/${tile.toFixed(3)}).rgb;
    vec2 sD=(sMaps.rg*2.-1.)*${strength.toFixed(4)};
    roughnessFactor+=.71*(sMaps.b-${({plaster:.916,pebble:.77,pavement:.86,earth:.81,bark:.972})[scan]});
    ${coating[type]||''}
    roughnessFactor=clamp(roughnessFactor,.067,.989);
    vec3 sSlope=sA*sD.x+sB*sD.y;
    ${rounded?`
    #ifdef USE_INSTANCING
     vec3 toEdge=(.5-abs(localBox))*boxSize;
     vec3 raised=sign(localBox)*(1.-smoothstep(vec3(0.),vec3(.009),toEdge));
     vec3 bevel=boxAxes*raised;
     sSlope+=bevel*.64;
    #endif
    `:''}
    normal=normalize(mat3(viewMatrix)*(sN+sSlope-sN*dot(sN,sSlope)));
   `);
  }
  if(m.userData.ink){
   fs=fs.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 at=vMapUv;
    vec2 edge=min(at,1.-at);
    float contact=smoothstep(.0,.034,min(edge.x,edge.y));
    float wear=cellNoise(at*vec2(411.,274.))-.5;
    float fibre=cellNoise(at*vec2(9.2,86.))-.5;
    diffuseColor.rgb*=(.865+.135*contact)*(1.+.105*wear+.052*fibre);
   `);
  }
  if(m===foliage)fs=dressFoliage(shader,fs);
  if(m===tube||m===warmLED){
   const raw=m===tube?'(schoolPower(sWorld)*(1.+.042*sin(sWorld.x*2.23+sWorld.z)))':'otherLoad.x';
   const mask=m===tube?'(abs(sWorld.z-49.32)<.13&&abs(sWorld.x-26.)<19.2||abs(sWorld.x-120.)<15.65&&abs(sWorld.z+123.)<24.15||sWorld.x>146.&&sWorld.z<20.||sWorld.z< -93.&&sWorld.z> -123.&&sWorld.x< -28.&&sWorld.x> -138.||sWorld.x>128.5&&sWorld.x<133.5&&abs(mod(sWorld.z+40.,40.)-10.)<8.||sWorld.x>60.&&sWorld.x<134.&&mod(sWorld.z+30.,40.)>6.5&&mod(sWorld.z+30.,40.)<12.66||sWorld.x> -36.&&sWorld.x< -26.&&sWorld.z>61.&&sWorld.z<72.)':'(sWorld.x>146.&&sWorld.z<20.)';
   fs=fs.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\nif('+mask+')totalEmissiveRadiance=vec3(.923,.926,.893)*2.19*'+raw+';');
  }
  if(m===warmLED)fs=fs.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
   if(sWorld.x>143.&&sWorld.x<212.&&sWorld.z>27.&&sWorld.z<73.&&abs(sWorld.y-10.)<.45)
    totalEmissiveRadiance=vec3(.89,.943,1.)*2.28*otherLoad.x;`);
  if(type==='roomPane'||m===lit||Object.values(windowMats).includes(m))
   fs=windowDepth(shader,paneReflections(shader,fs,type==='roomPane'),type==='roomPane');
  if(ridge)fs=dressRidge(shader,fs);
  if(plant){shader.uniforms.treeSun=skyState.solar;fs='uniform vec3 treeSun;\n'+fs}
  if(treeline)fs=fs.replace('#include <normal_fragment_maps>',`
   #include <normal_fragment_maps>
   vec2 rough=sWorld.xy+sWorld.zy*vec2(.572,.317);
   float crown=cellNoise(rough*.692);
   float growth=cellNoise(rough*2.28);
   vec3 nWorld=inverseTransformDirection(normal,viewMatrix);
   diffuseColor.rgb*=.47+.84*crown+.63*growth;
   vec3 small=vec3(crown-.49,.25,growth-.51);
   normal=normalize(mat3(viewMatrix)*(nWorld*.7+small*1.73));
  `);
  const leaf=plant?`
   vec3 Nw=inverseTransformDirection(normal,viewMatrix);
   float rim=1.-abs(dot(Nw,normalize(cameraPosition-sWorld)));
   float through=max(0.,dot(normalize(sWorld-cameraPosition),treeSun));
   float back=max(0.,dot(-Nw,treeSun));
   float dayLeaf=smoothstep(-.054,.195,treeSun.y)*(1.-lampGain*.983);
   float tipTone=.82+.39*cellNoise(sWorld.xz*4.74+sWorld.y*.93);
   float green=max(0.,outgoingLight.g-dot(outgoingLight.rb,vec2(.61,.39)));
   outgoingLight*=vec3(.964,.932,.952);
   outgoingLight+=vec3(.051,.012,.112)*green;
   // Thin tissue scatters warm light back to the observer. Local lamp
   // contributions are evaluated separately, including after sunset.
   outgoingLight+=diffuseColor.rgb*lampGain*vec3(.013,.019,.029)*(.7+.4*rim);
   vec3 scattered=diffuseColor.rgb*vec3(.673,.706,.347)*tipTone;
   outgoingLight+=scattered*dayLeaf*(.163+.152*rim+.29*back+pow(through,4.)*.644);
  `:'';
  fs=fs.replace('#include <aomap_fragment>','#include <aomap_fragment>\n'+skyOcclusion+cloudShade);
  const shade=!plant&&!ridge&&['masonry','ceramic','walkTile','interior','wood','steel'].includes(type);
  const spill=plant||['land','trail','paving','masonry','ceramic','walkTile','steel','soil','drive','wood','interior','sports'].includes(type);
  fs=fs.replace('#include <opaque_fragment>',leaf+extraLight+(type==='interior'?courtGloss:'')+(shade?indoorDiffuse:'')+(type==='sillPlanter'?sillLight:'')+(spill||type==='sillPlanter'?windowSpill:'')+'\n#include <opaque_fragment>');
  if(type==='roomPane'){
   Object.assign(shader.uniforms,{facadeMap,facadeView,facadePlane,facadeMix});
   fs='uniform sampler2D facadeMap;uniform mat4 facadeView;uniform vec4 facadePlane;uniform float facadeMix;\n'+fs;
  }
  if(type==='roomPane')fs=fs.replace('#include <opaque_fragment>',`
   // Normal alpha blending would multiply the already Fresnel-weighted
   // specular lobe by opacity a second time. Preserve reflected radiance.
   vec3 specPane=reflectedLight.indirectSpecular+reflectedLight.directSpecular;
   float paneDelta=dot(vec4(aperture,1.),facadePlane);
   if(facadeMix>0.&&abs(paneDelta)<.85&&abs(dot(facing,facadePlane.xyz))>.95){
    vec4 pp=facadeView*vec4(aperture,1.);
    vec2 st=.5+.5*pp.xy/max(.01,pp.w);
    vec2 rimP=min(st,1.-st);
    float fadeP=smoothstep(.0,.071,min(rimP.x,rimP.y))*(1.-smoothstep(.23,.85,abs(paneDelta)));
    float share=fadeP*facadeMix*(1.-farGlass);
    vec3 imageP=texture2D(facadeMap,clamp(st,.002,.998)).rgb;
    vec3 localSpec=mix(reflectedLight.indirectSpecular,imageP*F,share);
    outgoingLight+=localSpec-reflectedLight.indirectSpecular;
    specPane=localSpec+reflectedLight.directSpecular;
   }
   outgoingLight+=specPane*(mix(1.34/(1.+F),1.,farGlass)/max(.08,diffuseColor.a)-1.);
   #include <opaque_fragment>
  `);
  shader.fragmentShader=fs;
 };
 m.needsUpdate=true;
}
function dressScene(){
 const sheets=new Map();
 scene.traverse(o=>{
  if(o.material?.isMeshBasicMaterial&&o.material.map&&!o.userData.monitor&&o.userData.part&&o.material.blending!==T.AdditiveBlending){
   const start=o.material,projected=!!o.userData.projector;
   if(!sheets.has(start)){
    const mat=new T.MeshStandardMaterial({
     map:start.map,alphaTest:.19,side:T.DoubleSide,metalness:0,roughness:.83,
     emissiveMap:projected?start.map:null
    });
    if(start.map===printedMaps.get('court-net')||start.map===printedMaps.get('field-link')){
     mat.transparent=true;mat.alphaTest=.008;mat.depthWrite=false;
     mat.opacity=start.map===printedMaps.get('court-net')?.75:.96;mat.forceSinglePass=true;
    }
    mat.userData.ink=projected?'screen':o.userData.ink||'print';
    sheets.set(start,mat);
   }
   o.material=sheets.get(start);o.receiveShadow=true;
   if(!o.parent.name.startsWith('教学楼')){
    const p=o.position;
    let schedule=o.userData.roomSchedule;
    if(projected){
     const room=spaces.plans.find(r=>r.name==='知行楼'&&String(r.number).startsWith('会议室')&&
       Math.abs(r.x-p.x)<r.halfX&&Math.abs(r.z-p.z)<r.halfZ&&p.y>r.y&&p.y<r.y+3.6);
     schedule=room?.circuit;
    }
    signBrightness.set(o.material,[o.material.color.clone(),p.clone(),o.userData.part,projected,schedule]);
   }
  }
  if(o.material)for(const m of Array.isArray(o.material)?o.material:[o.material])bindSurface(m,o);
 });
 for(const pair of roomPrints)for(let i=0;i<2;i++)pair[i]=sheets.get(pair[i])||pair[i];
}

// Approximate the reflected hit on the opposite wall or paving from the
// pane's own position. Sky rays keep their directions. The three teaching
// courts share the same 40 m spacing and a single prefiltered local capture.
const facadeMap={value:null},facadeView={value:new T.Matrix4()},facadePlane={value:new T.Vector4()},facadeMix={value:0};
const probeActive={value:false},plazaGlass={value:null};
function paneReflections(shader,fs,court){
 shader.uniforms.probeActive=probeActive;
 if(court)shader.uniforms.plazaGlass=plazaGlass;
 const lookup='vec4 envMapColor = textureCubeUV( envMap, reflectVec, roughness );';
 const chunk=T.ShaderChunk.envmap_physical_pars_fragment;
 if(!chunk.includes(lookup))throw Error('Missing reflection lookup in bundled Three.js');
 const fragment=chunk.replace(lookup,`
  if(probeActive){
   ${court?`
   bool campusCourt=sWorld.x>52.&&sWorld.x<141.&&sWorld.z> -78.&&sWorld.z<76.;
   vec3 offs=sWorld-vec3(94.,8.42,31.9);
   offs.z=mod(offs.z+20.,40.)-20.;
   const vec3 extent=vec3(36.,8.42,16.3);
   float amount=campusCourt?.855:0.;
   `:`
   vec3 offs=sWorld-vec3(0.,9.67,0.);
   const vec3 extent=vec3(56.,9.67,53.);
   float amount=.814*(1.-smoothstep(52.,98.,length(offs.xz)));
   `}
   offs=clamp(offs,-extent+.34,extent-.34);
   vec3 side=step(vec3(0.),reflectVec)*2.-1.;
   vec3 hit=(extent-side*offs)/max(abs(reflectVec),vec3(.0001));
   float rayT=min(hit.x,hit.z);
   if(reflectVec.y<0.)rayT=min(rayT,hit.y);
   vec3 impact=offs+reflectVec*rayT;
   float mask=1.-smoothstep(${court?'4.8,10.3':'8.1,17.5'},impact.y);
   reflectVec=normalize(mix(reflectVec,normalize(impact),mask*amount));
  }
  ${lookup}
  ${court?`if(probeActive&&sWorld.x<52.)envMapColor=textureCubeUV(plazaGlass,reflectVec,roughness);`:''}
 `);
 return (court?'uniform sampler2D plazaGlass;':'')+'uniform bool probeActive;\n'+fs.replace('#include <envmap_physical_pars_fragment>',fragment);
}


// Beyond the fade of the real furnishings, continue each room behind its window.
// Intersect the view ray with a room-sized box in the pane's local coordinates.
// This keeps the sill, ceiling and opposite windows from following the camera.
function windowDepth(shader,fs,court){
 const decl='varying vec3 recessPoint,intoRoom;\nflat varying vec3 paneSize,paneOrigin;\n';
 shader.vertexShader=decl+shader.vertexShader.replace('#include <project_vertex>',`
  #ifdef USE_INSTANCING
   vec3 r=instanceMatrix[0].xyz,u=instanceMatrix[1].xyz,f=instanceMatrix[2].xyz;
   vec3 dim=max(vec3(.00001),vec3(length(r),length(u),length(f)));
   if(dim.x<dim.z){vec3 tmp=r;r=f;f=tmp;dim=dim.zyx;}
   vec3 pos=sWorld-instanceMatrix[3].xyz;
   mat3 axes=mat3(r/dim.x,u/dim.y,f/dim.z);
   recessPoint=pos*axes;intoRoom=(sWorld-cameraPosition)*axes;
   paneOrigin=instanceMatrix[3].xyz;paneSize=dim;
  #else
   recessPoint=position;intoRoom=sWorld-cameraPosition;
   paneSize=vec3(0.);paneOrigin=sWorld;
  #endif
  #include <project_vertex>
 `);
 const fill=`
  if(!(abs(paneOrigin.x-5.551)<.04&&abs(paneOrigin.z-48.8)<.04)&&paneSize.y>.75&&paneSize.x>.6&&paneSize.z<.32&&paneSize.x<12.&&paneSize.y<4.4){
   vec3 dir=normalize(intoRoom);
   float weight=${court?'farGlass':'1.'}*smoothstep(.08,.38,abs(dir.z));
   float storey=floor((sWorld.y+.09)/3.65);
   float w=min(6.1,paneSize.x*.5+.48),h=min(1.83,paneSize.y*.5+.51);
   float aSeed=sHash(floor(paneOrigin.xz*2.2)+storey*4.61);
   float bSeed=sHash(floor(paneOrigin.zx*1.42)+storey*8.1);
   vec3 radius=vec3(w,h,5.9+3.8*bSeed);
   vec3 start=vec3(clamp(recessPoint.x,-w,w),clamp(recessPoint.y+.219,-h,h),.0);
   vec3 planeSide=step(vec3(0.),dir)*2.-1.;
   vec3 reach=(radius-planeSide*start)/max(abs(dir),vec3(.001));
   float d=min(reach.x,min(reach.y,reach.z));
   vec3 p=start+dir*d;
   float back=step(reach.z,reach.x)*step(reach.z,reach.y);
   float ceilHit=step(reach.y,reach.x)*step(reach.y,reach.z)*step(.0,dir.y);
   float skirt=1.-smoothstep(-1.52,-1.36,p.y);
   vec2 v=p.xy/radius.xy;
   float distant=back*step(abs(v.x),.833)*step(abs(v.y-.103),.53);
   distant*=smoothstep(.025,.06,abs(fract(v.x*2.43)-.50))*(1.-step(abs(v.y-.25),.052));
   float beamLine=ceilHit*(1.-smoothstep(.045,.072,abs(fract(p.z*.31)-.5)));
   float falloff=clamp(1.1-.097*d+.19*aSeed,.26,1.);
   float wall=falloff*mix(.52,1.31,ceilHit)-.19*beamLine;
   vec3 reflected=vec3(.043,.047,.049)*wall*(1.-.63*skirt);
   reflected+=vec3(.112,.137,.149)*distant*(.32+.78*aSeed);
   float fabricX=recessPoint.x+.17*dir.x/max(.09,abs(dir.z));
   float foldMask=smoothstep(.65+.35*bSeed,.81+.35*bSeed,abs(fabricX)/(paneSize.x*.5));
   float pleat=.73+.18*cos(49.*fabricX)+.09*cos(87.*fabricX);
   vec3 curtain=vec3(.144,.132,.103)*pleat*(.4+.6*aSeed);
   reflected=mix(reflected,curtain,foldMask*.92);
   float dayWeight=weight*(1.-lampGain);
   outgoingLight*=1.-dayWeight*(.12+.23*bSeed);
   outgoingLight+=reflected*dayWeight;
   // The same reveal occludes light spilling out of occupied rooms at night.
   float blind=1.-.57*foldMask*pleat;
   float roomShade=clamp(.61+.39*ceilHit-.45*distant+.12*v.y+.146*aSeed-.36*skirt,.19,1.21);
   vec3 warmth=mix(vec3(.95,.973,1.03),vec3(1.03,.994,.93),bSeed);
   float emitting=smoothstep(.018,.17,max(totalEmissiveRadiance.r,totalEmissiveRadiance.b));
   // Interior light attenuates behind the reveal, while skylight and
   // courtyard reflections stay on the front glass, even in a dark room.
   vec3 softGlow=totalEmissiveRadiance*(warmth*roomShade*blind-1.);
   outgoingLight+=softGlow*(weight*lampGain);
   if(emitting>.0){
    float stripLight=(1.-smoothstep(.018,.075,abs(fract(p.x*.285+.067)-.5)))*ceilHit;
    float nearRow=1.-smoothstep(.08,.27,abs(fract(p.z*.354)-.5));
    outgoingLight+=totalEmissiveRadiance*weight*stripLight*nearRow*1.17;
   }
  }
 `;
 return decl+fs.replace('#include <opaque_fragment>',fill+'\n#include <opaque_fragment>');
}

// Broad, world-anchored shade softens the forested ridges and gives passing
// light across the campus. A consistent value at the same XZ keeps the
// horizon and the local captures in the same lighting.
const cloudShade=`
 vec2 sunPatch=sWorld.xz-vec2(-.923,.5)*sWorld.y;
 float vapour=cellNoise(sunPatch*.0087+vec2(.06,3.11));
 float cloud=1.-.354*smoothstep(.38,.81,vapour)*(1.-lampGain);
 reflectedLight.directDiffuse*=cloud;
 reflectedLight.directSpecular*=cloud;
`;
