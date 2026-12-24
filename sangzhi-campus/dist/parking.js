'use strict';
// Cross sections are given in metres along local Z. The nose points towards -Z.
const autoPaint=new T.MeshStandardMaterial({metalness:.31,roughness:.26});
const autoGlass=new T.MeshStandardMaterial({metalness:.39,roughness:.14});
autoGlass.onBeforeCompile=shader=>{
 shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
 #include <color_fragment>
 vec3 r=inverseTransformDirection(reflect(normalize(-vViewPosition),normalize(vNormal)),viewMatrix);
 float skyBand=smoothstep(-.06,.22,r.y+.06*sin(r.x*17.));
 diffuseColor.rgb+=mix(vec3(.006,.014,.009),vec3(.094,.15,.19),skyBand);
 `);
};
function loftCar(rings){
 const w=rings[0].length,v=rings.flat(2),tri=[];
 for(let i=0;i<rings.length-1;i++)for(let j=0;j<w;j++){
  const a=i*w+j,b=i*w+(j+1)%w;
  tri.push(a,b,b+w,a,b+w,a+w);
 }
 const last=w*(rings.length-1);
 for(let k=2;k<w;k++)tri.push(0,k,k-1,last,last+k-1,last+k);
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(v,3));
 g.setIndex(tri);g.computeVertexNormals();return g;
}
geo.autoShellTrim=new T.BoxGeometry();
for(const suv of [0,1]){
 const roof=1.456+suv*.215,sill=.91+.104*suv;
 const stations=[[-2.284,.67,.693],[-2.228,.79,.777],[-2.076,.855,.81],[-1.776,.9,.862],
 [-1.632,.911,.895],[-1.465,.914,.929],[-1.32,.917,.943],[-1.17,.92,.96],[-1.02,.918,.986],
 [-.88,.92,1],[-.41,.922,1],[.57,.917,1],[.94,.913,1],[1.103,.919,1.012],[1.235,.92,1.02],
 [1.38,.92,1.027],[1.516,.913,1.028],[1.666,.906,1.029],[1.804,.901,1.026],[2.052,.873,1.02],[2.21,.837,.99],[2.253,.758,.946]];
 geo['autoShell'+suv]=loftCar(stations.map(([z,r,k])=>{
  const gap=Math.min(abs(z+1.335),abs(z-1.365)),bottom=gap<.414?.338+sqrt(.414**2-gap**2):.226;
  const top=k*sill,half=r-.054;
  return [[-.87*r,bottom,z],[.87*r,bottom,z],[r-.009,bottom+.012,z],[r,(bottom+top)*.5,z],
   [r-.016,top-.052,z],[half,top-.01,z],[half*.58,top,z],[-half*.58,top,z],[-half,top-.01,z],
   [-r+.016,top-.052,z],[-r,(bottom+top)*.5,z],[-r+.009,bottom+.012,z]];
 }));
 const back=suv?1.59:.871,rear=suv?2.055:1.789;
 const ring=(z,t,h=sill+t*(roof-sill))=>{
  const w=.828-t*.138;
  return [[-.817,sill-.08,z],[.817,sill-.08,z],[.826,sill-.019,z],[w,h-.02,z],[w-.041,h,z],[-w+.041,h,z],[-w,h-.02,z],[-.826,sill-.019,z]];
 };
 geo['autoGlass'+suv]=loftCar([ring(-1.139,.041),ring(-.332,.931),ring(-.209,1),ring(back,1),ring(rear,.1)]);
 const cap=(z,y,w)=>[[-w,y-.024,z],[w,y-.024,z],[w-.02,y+.023,z],[w*.6,y+.048,z],[-w*.6,y+.048,z],[-w+.02,y+.023,z]];
 geo['autoShellRoof'+suv]=loftCar([cap(-.354,roof-.033,.699),cap(-.177,roof,.696),cap(back-.153,roof,.694),cap(back+.064,roof-.032,.7)]);
}
function car(index,colour,suv,world,yaw,group='停车区'){
 const dark=0x252930,rim=0xb3bac0,roof=1.456+suv*.215,sill=.91+.104*suv;
 const P=(x,y,z)=>world(x,y,z);
 const B=(x,y,z,w,h,d,c,kind='autoShellTrim',rx=0,rz=0)=>unit(kind,...P(x,y,z),w,h,d,c,yaw,rx,rz);
 const R=(p,q,r,c)=>beam(P(...p),P(...q),r,c,'steelRod');
 part=group+'/车辆 '+String(index+1).padStart(2,'0')+(suv?' · 旅行车':' · 轿车');
 for(const key of ['autoShell','autoGlass','autoShellRoof'])B(0,0,0,1,1,1,key==='autoGlass'?0x334554:colour,key+suv);
 B(0,.32,0,1.46,.18,3.9,dark);
 for(let s of [-1,1]){
  for(let z of [-1.335,1.365]){
   for(let [x,r,w,c] of [[.807,.337,.214,0x212127],[.913,.289,.027,0x343538],[.936,.223,.026,rim],[.951,.19,.014,0x444950],[.972,.069,.033,rim]]){
    B(s*x,.337,z,r,w,r,c,'round',0,PI/2);
   }
   for(let k=0;k<7;k++){
    const a=k*TAU/7;
    B(s*.964,.337+.121*cos(a),z+.121*sin(a),.018,.164,.035,rim,'steel',a);
   }
  }
  B(s*.882,.24,.008,.069,.085,1.853,dark);
  B(s*.84,sill-.014,.337,.039,.037,2.61+suv*.75,rim);
  for(let [low,top,r,c] of [[-1.114,-.329,.048,colour],[.255,.214,.062,dark],[1.12,.858,.053,suv?dark:colour],[suv?2.016:1.731,suv?1.58:.903,.067,colour]]){
   R([s*.817,sill,low],[s*.681,roof-.006,top],r,c);
  }
  for(let z of [.21,1.017]){
   B(.919*s,sill-.138,z,.042,.048,.19,rim);
   B(.921*s,(sill+.32)/2,z+.135,.012,sill-.32,.01,0x47454a);
  }
  R([s*.798,sill+.01,-.807],[s*.997,sill+.077,-.772],.037,dark);
  B(s*1.008,sill+.086,-.794,.125,.079,.102,colour,'ball');
  B(s*1.008,sill+.086,-.717,.096,.055,.028,0x697988,'ball');
  B(s*.529,sill*.657,-2.279,.38,.117,.048,0xd4dee1,'steel');
  B(s*.515,sill*.661,-2.306,.354,.035,.014,0xf3f5ee);
  B(s*.647,sill*.626,-2.305,.048,.037,.017,0xe2a34a);
  B(s*.54,sill*.76,2.251,.429,.128,.052,0xb52524);
  B(s*.56,sill*.76,2.28,.227,.036,.011,0xff8a79);
  B(s*.617,.371,-2.289,.217,.055,.015,dark);
  if(suv)R([s*.544,roof+.046,-.102],[s*.544,roof+.046,1.436],.03,rim);
 }
 B(0,.387,-2.287,.852,.193,.055,dark);
 B(0,sill*.647,-2.292,.704,.127,.032,0x21262b);
 for(let i=0;i<3;i++)B(0,sill*.647-.046+i*.046,-2.312,.669,.011,.012,rim,'steel');
 B(0,.288,2.243,1.445,.132,.076,dark);
 B(0,sill*.635,2.255,.914,.021,.029,rim);
 for(let s of [-1,1])B(0,s>0?.47:.424,s>0?2.284:-2.321,.433,.134,.021,index%4?0x285684:0x5d9385);
}
function parkingLot(){
 southForecourt();
 const {origin,angle,first,gap,depth,slots}=streetPlan.parking;
 const a=cos(angle),b=sin(angle);
 const P=(x,y,z)=>[origin[0]+a*x-b*z,y+.062,origin[1]+b*x+a*z];
 const paint=[0xd3d4ce,0x405367,0xeee7dc,0x852e2e,0x4b5154,0xbfc3c1,0x293d49,0xd8d4ce,0xb5bcbd,0x5a605e,0x873b35,0xc1c7c7];
 let n=0;
 for(let i=0;i<slots;i++){
  part='停车区/车位与挡轮器';
  const u=first+i*gap;
  box(...P(u-gap/2,.004,depth),.087,.008,5.43,ivory,-angle);
  if(i===slots-1)box(...P(u+gap/2,.004,depth),.087,.008,5.43,ivory,-angle);
  box(...P(u,.004,depth+2.68),gap,.008,.074,ivory,-angle);
  for(const s of [-1,1]){
   box(...P(u+s*.807,.056,depth+1.832),.62,.112,.169,0x393b3d,-angle);
   for(const f of [-1,1])box(...P(u+s*.807+f*.184,.116,depth+1.832),.123,.014,.171,0xd9a63c,-angle);
  }
  if(i===3||i===10)continue;
  const turn=i===1||i===8?-1:1,shift=.067*sin(3.54*i);
  car(i,paint[n++],Number(i%3===1||i===8),(x,y,z)=>P(u+turn*x+.09*cos(i),y,depth+shift+turn*z),-angle+(turn===1?0:PI));
 }
 // Library forecourt (short row visible on the latest aerial). Coordinates
 // rotate with the campus gate, not with the older western parking terrace.
 const bay=streetPlan.parking.library;
 for(let i=0;i<bay.slots;i++){
  const u=bay.u+i*bay.gap,v=bay.v;
  part='停车区/南排短停位';
  gateBox(u-bay.gap/2,.069,v,.086,.008,5.422,ivory);
  if(i===bay.slots-1)gateBox(u+bay.gap/2,.069,v,.086,.008,5.422,ivory);
  gateBox(u,.069,v+2.69,bay.gap,.008,.082,ivory);
  for(const m of [-1,1])gateBox(u+m*.79,.128,v+1.913,.601,.13,.175,0x474845);
  if(i===4)continue;
  const turn=i===2?-1:1;
  car(14+i,paint[(i+8)%paint.length],Number(i===1||i===5),
      (x,y,z)=>gatePoint(u+turn*x+.038*cos(i),y+.062,v+turn*z+.068*sin(i)),-gatePlan.angle+(turn<0?PI:0));
 }
}

// West to east: short parking row, south door, planted bed, then a full
// width concrete connection from the C wing right up to the avenue.
function southForecourt(){
 const saved=seed;seed=53406;
 const {first,gap,slots,vehicle,foot,apron}=streetPlan.parking.zhixing;
 const roadEdge=streetPlan.axis-3.62;
 const slab=(l,r,n,s,h,shade)=>{
  rect((l+r)/2,(n+s)/2,r-l,s-n,'#878278');
  box((l+r)/2,h*.42,(n+s)/2,r-l,h*.84,s-n,0x888783);
  const nx=Math.ceil((r-l)/3.63),nz=Math.ceil((s-n)/3.4);
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
   const colour=new T.Color(shade).multiplyScalar(rand(.942,1.038));
   box(mix(l,r,(i+.5)/nx),h*.5,mix(n,s,(j+.5)/nz),(r-l)/nx-.009,h,(s-n)/nz-.009,colour);
  }
 };
 part='知行楼南庭/连廊水泥地';
 const landing=teachingAxes[2]+officeNorth;
 slab(46.5,53,41.52,45.89,.045,0xb2afa9);
 slab(46.5,53,54.11,landing,.045,0xb2afa9);
 // A narrow expansion joint bridges the 5 mm step at the side of the
 // gallery slab. Without the cap, separate Blender object origins can
 // leave a hairline through to bare soil precisely along X = 53.
 part='知行楼南庭/水泥地与连廊伸缩缝';
 for(const [a,b] of [[41.52,45.89],[54.11,landing]]){
  box(53,.049,(a+b)*.5,.055,.008,b-a,0x807f75);
 }
 part='知行楼南庭/连廊水泥地';
 slab(...apron,landing,roadEdge,.056,0xafa9a0);
 slab(5.5,46.5,55.81,59.12,.042,0xb7b4ac);
 // Keep the entrance and the meeting room side clear of cars. The drive
 // turns in between the two ginkgos at 14 and 20. The doors at 26.58
 // connect to a separate footway to the east of those parking bays.
 part='知行楼南庭/停车坪';
 slab(7.32,23.44,59.12,72.15,.056,0x96938e);
 slab(...vehicle,72.15,roadEdge,.056,0x9b9992);
 part='知行楼南庭/门廊步道';
 slab(23.44,foot[1],59.12,72.15,.056,0xafa9a0);
 slab(...foot,72.15,roadEdge,.056,0xafa9a0);
 const paint=[0xe3e2dc,0x414955,0x853b36],white=0xd5d3c5;
 let parked=0;
 for(let i=0;i<slots;i++){
  const u=first+i*gap;
  part='知行楼南庭/划线与挡轮器';
  for(const side of i===slots-1?[-1,1]:[-1])box(u+side*gap/2,.06,62.96,.086,.008,5.44,white);
  box(u,.06,60.24,gap,.008,.086,white);
  for(const s of [-1,1]){
   box(u+.774*s,.115,61.13,.563,.118,.164,0x343638);
   for(const d of [-1,1])box(u+.774*s+.162*d,.179,61.13,.097,.012,.166,0xd3a643);
  }
  if(i===1||i===4)continue;
  const turn=i===2?1:-1;
  car(i,paint[parked++],Number(i===0),
   (x,y,z)=>[u+turn*x+.069*sin(i*1.81),y+.056,63.045+turn*z+.077*cos(i)],turn===1?0:PI,'知行楼南庭');
 }
 part='知行楼南庭/人行道与雨水篦';
 for(let j=0;j<10;j++)box(25.79,.059,65.98+.593*j,1.795,.006,.279,white);
 for(const x of [9.28,20.42]){
  box(x,.062,70.88,1.042,.012,.415,0x363b40);
  for(let i=0;i<18;i++)box(x-.497+i*.0584,.071,70.88,.025,.01,.404,0x777978);
  for(const d of [-1,1])box(x,.071,70.88+.196*d,1.062,.018,.031,0x717471);
 }
 // An inset slot drain, rather than a kerb or planted verge, spans the
 // apron where it meets the roadway. Tire and pedestrian routes are flat.
 for(let j=0;j<14;j++){
  const x=apron[0]+j+.5;
  box(x,.058,roadEdge-.298,.992,.006,.156,0x4f524f);
  for(let i=-10;i<=10;i++)box(x+.047*i,.062,roadEdge-.298,.023,.004,.145,0x858480);
  for(const d of [-1,1])box(x,.061,roadEdge-.298+d*.076,.992,.007,.012,0x999790);
 }
 zhixingBed(foot[1],apron[0],59.12,72.15);
 seed=saved;
}

// Mixed clipped shrubs and low flowering groundcover. Everything sits on
// the soil inside the edging. Leave a path across the north side along the
// wall and keep larger plants back from the meeting room windows.
function zhixingBed(l,r,n,s){
 part='知行楼南庭/花坛石沿';
 const W=r-l,D=s-n,top=.36;
 rect((l+r)*.5,(n+s)*.5,W,D,'#65543e');
 box((l+r)/2,top/2,(n+s)/2,W-.27,top,D-.27,0x49522e);
 const edge=(X,Z,L,turn)=>{
  const N=Math.ceil(L/.98),h=L/N;
  for(let i=0;i<N;i++){
   const t=h*(i+.5),x=X+(turn?0:t),z=Z+(turn?t:0);
   const c=pick([0xb5b2a5,0xbdb8af,0xbcb8aa]);
   box(x,.173,z,turn?.15:h-.006,.346,turn?h-.006:.15,c);
   box(x,.373,z,turn?.161:h-.006,.054,turn?h-.006:.161,0xd3c9b5);
  }
 };
 for(const z of [n+.075,s-.075])edge(l,z,W,false);
 for(const x of [l+.075,r-.075])edge(x,n+.15,D-.30,true);
 // A continuous low carpet of spring growth joins the larger clumps.
 // Vary cover, blade height and pigment across broad patches of ground.
 part='草地/知行楼南庭';
 for(let i=0;i<48;i++)for(let j=0;j<39;j++){
  const x=l+.45+(W-.9)*(i+rand(.05,.95))/48,z=n+.46+(D-.92)*(j+rand(.05,.95))/39;
  const patch=.5+.21*cos(z*1.37+x*.43)+.28*sin(x*1.24+sin(2*z));
  const c=new T.Color(0x658236).lerp(new T.Color(0x405522),patch).multiplyScalar(rand(.81,1.23));
  unit('grass',x,top-.006,z,.494,rand(.081,.178)+.071*patch,.517,c,rand(0,TAU));
 }
 for(let i=0;i<4;i++)for(let j=0;j<3;j++){
  const x=l+2.22+i*(W-4.44)/3,z=n+2.27+j*(D-4.54)*.5;
  undergrowth(x,z,1.83,1.96,62,top);
 }
 part='植物 · 绿篱/知行楼南庭';
 const clip=(x,z,r,h,c)=>{
  const turn=rand(-PI,PI),d=r*rand(.91,1.06);
  for(const key of ['clipped','topLeaves'])unit(key,x,top+h*.456,z,r,h*.555,d,c,turn);
 };
 // Curved swath of Loropetalum behind a lower golden privet ribbon.
 for(let i=0;i<24;i++){
  const x=l+.88+(W-1.76)*i/23,z=s-3.37+sin(i*.264+.32)*1.31;
  for(const k of [-1,1]){
   const c=new T.Color(k<0?0x70333c:0x8d9f3f).multiplyScalar(rand(.8,1.12));
   bush(x+rand(-.061,.061),z+k*.459,rand(.527,.633),c,k<0?.76:.511,top);
  }
 }
 for(const [x,z,d] of [[33.05,62.4,1.19],[35.62,63.1,.85],[39.7,61.74,1.12],[43.84,62.26,1.39],
                       [32.45,66.11,.87],[37.96,64.52,1.48],[41.1,64.09,.81],[44.68,65.61,1.04]]){
  clip(x,z,d,d*1.43,pick([0x335530,0x425e2d,0x487339,0x346039]));
 }
 for(let i=0;i<24;i++)for(let k=0;k<2;k++){
  const x=l+.84+i*(W-1.68)/23,z=k?s-.83:n+.94;
  bush(x,z+rand(-.081,.081),rand(.391,.489),pick([0x546d37,0x4c6933,0x617e35]),rand(.509,.552),top);
 }
}
