'use strict';
// Reusable classroom furniture, in metres. Local -X points at the teaching wall.
// The four profiles share a closed, low-polygon shell; the two caps have flat normals.
(()=>{
 function shell(rings){
  const n=rings[0].length,cap=n*(rings.length-1),tri=[];
  for(let i=0;i<cap;i+=n)for(let j=0;j<n;j++){
   const a=i+j,b=i+(j+1)%n;
   tri.push(a,a+n,b,b,a+n,b+n);
  }
  for(let j=2;j<n;j++)tri.push(0,j-1,j,cap,cap+j,cap+j-1);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(rings.flat(2),3));
  g.setIndex(tri);
  const result=g.toNonIndexed();
  result.computeVertexNormals();g.dispose();
  return result;
 }
 const bevel=(r,s,y,k=1)=>[
  [-.5+r,-.5],[.5-r,-.5],[.5,-.5+s],[.5,.5-s],
  [.5-r,.5],[-.5+r,.5],[-.5,.5-s],[-.5,-.5+s]
 ].map(([x,z])=>[x*k,y,z*k]);
 geo.deskEdge=shell([bevel(.032,.024,-.5,.978),bevel(.032,.024,-.33),bevel(.032,.024,.5)]);
 geo.deskBag=shell([bevel(.13,.19,-.5,.79),bevel(.13,.19,-.33),bevel(.13,.19,.29),bevel(.13,.19,.5,.76)]);
 // Transform the ring axis from +Y to +Z for the bent plywood back and the gutter of an open book.
 geo.deskSeat=shell([-.5,-.25,0,.25,.5].map(z=>{
  const x=.19-1.56*z*z,h=abs(z)===.5?.413:.5;
  return [[x-.14,h,z],[x+.14,h,z],[x+.14,-h,z],[x-.14,-h,z]];
 }));
 geo.deskLeaf=shell([[-.5,.19],[-.23,.5],[-.012,-.17],[.012,-.17],[.23,.5],[.5,.19]]
  .map(([z,y])=>[[-.5,y,z],[.5,y,z],[.5,-.5,z],[-.5,-.5,z]]));
})();

function deskSet(variant){
 const v=variant&7;
 const enamel=0xafb8b7,deep=0x778685,trim=0xcba564,plastic=0x414948,paper=0xe8e6d6;
 const blue=[0x4c8bb8,0x568eaf,0x5895bf,0x407dae][v%4],wood=[0xbf8b50,0xaa7743,0xc49055][v%3];
 const metal=(x,y,z,w,h,d,c=enamel)=>unit('steel',x,y,z,w,h,d,c);
 const seatX=.432+.034*sin(variant*2.71),top=.764;
 const chairDelta=.034*sin(variant*2.71);
 // Blue laminate over a honey-coloured rounded edge. The drawer opens towards the pupil.
 unit('deskEdge',0,.745,0,.47,.03,.68,trim);
 unit('deskEdge',0,.762,0,.466,.004,.676,blue);
 box(0,.549,0,.393,.014,.573,enamel);
 box(-.189,.643,0,.014,.174,.553,enamel);
 metal(.192,.553,0,.016,.022,.567,deep);
 metal(-.005,.227,0,.039,.027,.547);
 for(const s of [-1,1]){
  const z=.273*s;
  metal(0,.026,z,.404,.027,.034);
  for(const side of [-1,1])box(.202*side,.021,z,.042,.042,.041,plastic);
  metal(-.005,.218,z,.071,.359,.035);
  metal(-.005,.468,z,.053,.158,.028,deep);
  metal(-.005,.463,z,.016,.147,.031,enamel);
  for(const y of [.416,.458,.5])box(-.005,y,.289*s,.009,.009,.003,plastic);
  box(0,.643,.281*s,.393,.174,.015,enamel);
  for(const x of [-.144,.144])box(x,.642,.29*s,.017,.126,.006,0x97a3a2);
  // Formed bag hooks fixed to the side panels.
  box(.066,.646,.294*s,.025,.067,.016,0x315a94);
  box(.066,.62,.307*s,.023,.016,.036,0x487fc4);
  box(.066,.631,.323*s,.023,.031,.011,0x396bac);
 }
 // Splayed tubular chair with rubber ferrules, a pressed seat pan and a curved plywood back.
 for(const s of [-1,1]){
  const z=s*.147;
  for(const k of [-1,1]){
   const x=seatX+k*.166;
   box(x,.016,z,.036,.032,.035,plastic);
   beam([x,.026,z],[seatX+k*.13,.406,z],.012,enamel,'steelRod');
  }
  metal(.452+chairDelta,.405,z,.348,.022,.024,deep);
  beam([.614+chairDelta,.393,z],[.658+chairDelta,.701,z],.012,enamel,'steelRod');
 }
 metal(seatX,.399,0,.022,.021,.295,deep);
 unit('deskEdge',seatX,.427,0,.339,.022,.369,wood);
 unit('deskSeat',.634+chairDelta,.642,0,.061,.131,.37,wood,0,0,-.149);
 for(const s of [-1,1])box(.659+chairDelta,.642,.147*s,.012,.011,.011,deep);

 const covers=[0xe7c052,0x6097a2,0xb86042,0x789459,0x586d94,0x947c82,0xc0d0bd,0x7b9dac];
 // A stack in the storage tray, with contrasting paper blocks and coloured bindings.
 for(let k=0;k<2+v%3;k++){
  const x=.019+.009*((v+k)%3),z=.109*(k%2?1:-1);
  const ink=covers[(v+k+2)%8],y=.57+floor(k/2)*.028;
  box(x,y-.001,z,.28,.026,.195,paper);
  box(x,y+.013,z,.285,.002,.199,ink);
  box(x+.143,y,z,.006,.028,.195,ink);
 }
 const side=v%2?1:-1;
 // Messenger bag or a hanging pocket organiser with folders, suspended from the blue hook.
 if(v===1||v===6||v===4){
  const fabric=v===1?0x385061:v===4?0x646c50:0x9a7974;
  const z=side*.32;
  for(const k of [-1,1])beam([.066,.646,z],[.066+k*.049,.548,z],.007,plastic);
  unit('deskBag',.066,.396,z,.219,.332,.061,fabric);
  box(.066,.472,z+side*.031,.183,.017,.006,0xabab9d);
  box(.066,.45,z+side*.032,.033,.045,.007,plastic);
 }else if(v===3||v===7){
  const z=side*.319;
  for(let s of [-1,1]){
   beam([.066,.645,z],[.066+s*.091,.544,z],.005,plastic);
   box(.066+s*.091,.405,z,.012,.291,.045,plastic);
  }
  for(let i=0;i<3;i++){
   const y=.266+.084*i;
   box(.066,y,z,.187,.013,.055,plastic);
   box(.066,y+.04,z,.161,.067,.039,paper);
   box(.066,y+.069,z+side*.021,.161,.01,.004,covers[(i+v)%8]);
   box(.066,y+.021,z+side*.026,.187,.037,.006,0x404653);
  }
 }
 // Independently squared and skewed textbooks. The next book starts on the previous cover.
 let height=top;
 const stack=[0,1,4,2,3,1,4,2,6,3,5,7,0,1,4,2,5,7,2,0,1,6,4,3][variant];
 for(let k=0;k<stack;k++){
  const a=.13*sin(k*1.714+variant),x=-.076+.021*cos(variant+k),z=side*(.219+.009*sin(variant*2+k));
  const length=.252-.006*k,width=.175-.004*k,t=.017+.006*((v+k)%3),ink=covers[(v+3*k)%8];
  const layer=(u,y,b,l,h,w,c)=>box(x+u*cos(a)+b*sin(a),height+y,z-u*sin(a)+b*cos(a),l,h,w,c,a);
  layer(0,.001,0,length,.002,width,ink);
  layer(0,t*.5,0,length-.005,t-.004,width-.005,paper);
  layer(0,t-.001,0,length,.002,width,ink);
  layer(0,t*.5,side*(width*.5-.001),length,t-.004,.003,ink);
  if(k===stack-1){
   layer(-.062,t+.00055,0,.019,.0011,.126,0xe8dec0);
   layer(-.041,t+.00055,-side*.023,.004,.0011,.083,0xe8dec0);
  }
  height+=t;
 }
 // Variable combinations keep the centre clear for work. Loose objects stay on their own side.
 if(v===0||v===2||v===3||v===5||v===7){
  const z=-side*.074;
  box(.061,top+.001,z,.251,.002,.35,covers[(v+4)%8]);
  unit('deskLeaf',.061,top+.01,z,.247,.016,.344,0xf2efe2);
  // Short lines on the sloping outer page. Match the lower facet normal.
  const angle=side*Math.atan(.00496/(.27*.344));
  for(let i=0;i<6;i++)box(.008+.019*i,top+.01526,z+side*.125,.00097,.00044,.079,0xadc2ca,0,angle);
 }else{
  box(.067,top+.003,-side*.056,.239,.006,.173,paper,.076);
  box(.067,top+.007,-side*.056,.242,.002,.175,covers[(v+1)%8],.076);
  box(.033,top+.0086,-side*.055,.041,.0012,.076,paper,.076);
 }
 const penZ=-side*.296;
 const penColor=[0x374866,0x984341,0x272b30][v%3];
 beam([.018,top+.005,penZ],[.174,top+.005,penZ+side*.025],.005,penColor);
 beam([.018,top+.005,penZ],[.052,top+.005,penZ+side*.00545],.0057,0x9dacb5);
 if((v===1||v===2||v===4||v===6)&&variant<16){
  const x=-.168,z=-side*.261,body=[0x91a9ae,0x809082,0x75859c,0x998b79][v%4];
  const h=.164+.023*(v%3);
  unit('post',x,top+h/2,z,.034,h,.034,body);
  unit('post',x,top+h+.005,z,.035,.01,.035,0xc0c7c1);
  unit('post',x,top+h+.024,z,.031,.028,.031,plastic);
  unit('post',x,top+.008,z,.035,.016,.035,plastic);
 }
 if(v===0||v===3||v===4||v===5){
  const z=-side*.026;
  unit('deskBag',-.152,top+.026,z,.077,.052,.183,covers[(v+1)%8]);
  box(-.152,top+.053,z,.006,.002,.138,0x514f4b);
 }
}
