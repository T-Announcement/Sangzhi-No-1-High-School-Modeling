'use strict';
// x increases eastwards. All four floors share one datum and opening schedule.
// The landing opens onto the long passage. The office north wall, not the
// stair, is now the southern edge of the shared open platform.
const officeLo=60.5,officeHi=roomCentre(0)+doorOffset,officeNorth=12.73,officeSouth=21.2;
const westOfficeX=(officeLo+officeHi)/2,westOfficeZ=(officeNorth+officeSouth)/2;
const eastStairLo=126.6,officeDoorX=61.411,officeDoorZ=officeNorth,loggiaX=69.50,loggiaZ=18.119;
// Every office is staffed during the evening study period. The clock controls shutoff.
function staffOn(){return true}
const stairPeach=0xe6aa7c,stairMilk=0xf1ede2,stairSteel=0x586369;
function walkRail(x1,z1,x2,z2,y,low=.68){
 const w=Math.hypot(x2-x1,z2-z1),u=(x2-x1)/w,v=(z2-z1)/w;
 const slab=(h,d,t,c)=>box((x1+x2)/2,y+h,(z1+z2)/2,w,d,t,c,-Math.atan2(v,u));
 slab(low/2,low,.156,ivory);
 slab(low+.025,.05,.19,0xbbb3a8);
 for(const h of [low+.19,1.087])beam([x1,y+h,z1],[x2,y+h,z2],.034,stairSteel,'steelRod');
 const steps=Math.ceil(w/.93);
 for(let j=0;j<=steps;j++){
  const along=.036+(w-.072)*j/steps;
  box(x1+u*along,y+(1.087+low)/2,z1+v*along,.045,1.09-low,.045,stairSteel);
 }
}
function crossStair(name,z,east){
 // X is east. Full-floor landings are at the west end only. The half-level
 // at the far wall must not acquire a second floor slab from the gallery.
 const label=east?'东梯':'西梯',lo=east?eastStairLo:officeLo,hi=east?133.5:officeHi;
 const start=east?128.86:65.63,step=east?.27:.295,length=11*step,end=start+length;
 const north=z+9.12,south=z+(east?13:officeNorth),center=(north+south)/2,H=4*floorH;
 const full=(a,b,y,h,c)=>box((a+b)/2,y,center,b-a,h,south-north,c);
 part=name+'/'+label+'井';
 if(east)box(lo+.10,H/2,center,.2,H,south-north,stairPeach);
 box(hi-.10,H/2,center,.2,H,south-north,stairPeach);
 for(const x of [start+.088,hi-.108]){
  box(x,H/2,north+.105,.176,H,.21,ivory);
  box(x,H/2,south-.092,.176,H,.184,ivory);
 }
 const middle=(lo+hi)/2;
 box(middle,H+.02,center,hi-lo+.26,.278,south-north+.19,ivory);
 if(east){
  // Small east gable windows. The other bay in the oblique view is solid.
  box(middle,H+.19,center,hi-lo+.11,.112,south-north+.09,0x818787);
  for(const x of [lo+.056,hi-.056])box(x,H+.39,center,.114,.38,south-north,stairPeach);
  for(const v of [north+.056,south-.056]){
   box(middle,H+.39,v,hi-lo,.38,.114,stairPeach);
   box(middle,H+.59,v,hi-lo+.1,.062,.159,ivory);
  }
  for(const x of [lo+.056,hi-.056])box(x,H+.59,center,.158,.062,south-north-.16,ivory);
  cyl(hi+.069,H*.5,south-.217,.062,H+.36,0xa19483);
 }
 for(let f=0;f<4;f++){
  const y=.05+floorH*f;
  part=name+'/'+label+'平台 '+(f+1);
  full(lo,start,y-.136,.272,0xcac2b6);
  if(!f)full(start,hi,y-.136,.272,stone);
  // Keep the wall beside the flights. On the west landing there is no
  // transverse wall, lintel or side jamb facing the corridor.
  part=name+'/'+label+'内隔墙 '+(f+1);
  box((start+hi)/2,y+1.775,north+.093,hi-start,3.65,.186,stairMilk);
  unit('ceramic',(start+hi)/2,y+.586,north-.008,hi-start,1.172,.021,0xddd9c9);
  box((start+hi)/2,y+1.187,north-.013,hi-start,.032,.028,0xb6b0a0);
  box((start+hi)/2,y+.066,north-.016,hi-start,.132,.036,0x716e67);
  if(east){
   box((lo+start)/2,y+3.017,north+.093,start-lo,1.166,.186,stairMilk);
   for(const x of [lo+.202,start-.01])box(x,y+1.218,north+.083,.055,2.436,.224,0xd4cdba);
   box((lo+.19+start)/2,y+2.448,north+.09,start-lo-.19,.049,.234,ivory);
  }else{
   // Open in both directions even on the upper floors. Reserve the
   // clear line to the relocated south rail as well as to the office.
   spaces.walk(name+' 西梯平台 '+(f+1),y,[[56.75,north-1.38],[56.75,center],[64.51,center]],.73);
   spaces.walk(name+' 西梯至办公室 '+(f+1),y,[[61.411,north-1.38],[61.411,south+.644]],.264);
  }
  part=name+'/'+label+'平台 '+(f+1);
  if(east){
   // A tall stair light on the south elevation, plus narrow landing lights.
   const wall=(a,b,h,d)=>box((a+b)*.5,y+h,south-.103,b-a,d,.206,stairPeach);
   let last=lo+.2;
   for(const [a,b] of [[127.43,128.66]]){
    wall(last,a,1.775,3.65);wall(a,b,.302,.704);wall(a,b,3.296,.608);
    windowBay((a+b)/2,y+1.823,south,1,b-a,2.338,2,0x91a3ae,false,'school');
    last=b;
   }
   wall(last,hi-.2,1.775,3.65);
   box(middle,y-.136,south+.019,hi-lo,.272,.044,ivory);
   for(const x of [lo-.016,hi+.016])box(x,y-.136,center,.038,.272,south-north,ivory);
  }else{
   box(hi+.016,y-.136,center,.038,.272,south-north,ivory);
  }
  const lamp=(lo+start)*.5;
  box(lamp,y+3.245,center,.284,.072,1.104,stone);
  unit('strip',lamp,y+3.19,center,.24,.047,1.046,ivory);
  // Mount a shallow light on the far wall at each turn. It sits above
  // the half-floor handrail, clear of the following flight.
  if(f<3){
   box(hi-.229,y+4.391,center,.061,.23,.695,stairSteel);
   unit('strip',hi-.271,y+4.381,center,.039,.177,.599,ivory);
  }
  if(f===3){
   walkRail(start-.085,north+.11,start-.085,center+.009,y);
   continue;
  }
  // Recess the half-turn slab inside the outer masonry. A coplanar end
  // formerly looked like a second floor stripe halfway up each storey.
  box((end+hi-.114)/2,y+floorH/2-.133,center,hi-end-.114,.266,south-north-.31,stone);
  // The half-floor slab meets the solid inner wall at its north edge.
  const rise=floorH/22;
  part=name+'/'+label+'踏步 '+(f+1);
  for(let run=0;run<2;run++){
   const along=run?-1:1,side=run?1:-1,origin=run?end:start,base=y+run*floorH/2;
   const q=center+side*.802;
   box((start+end)/2,base+floorH*.25-.205,q,Math.hypot(length,floorH*.5),.162,1.518,stairMilk,0,0,along*Math.atan2(floorH*.5,length));
   for(let t=0;t<11;t++){
    const x=origin+along*(t+.5)*step,h=base+(t+1)*rise;
    box(x,h-.128,q,step,.256,1.519,0xbdb2a2);
    box(x-along*.009,h-.016,q,step+.018,.032,1.535,0xd6cebf);
    for(const offset of [.075,.11])box(x-along*offset,h+.001,q,.011,.004,1.45,0x80756e);
    box(x,h+.438,center+side*.105,.036,.943,.033,stairSteel);
   }
   for(const v of [center+side*.105,q+side*.689]){
    beam([origin,base+1.03,v],[origin+along*length,base+1.03+floorH/2,v],.037,stairSteel,'steelRod');
    for(let j=0;j<=10;j+=5)box(origin+along*(j+.5)*step,base+(j+1)*rise+.47,v,.046,.953,.044,stairSteel);
   }
  }
  beam([end,y+2.855,center-.105],[end,y+2.855,center+.105],.037,stairSteel,'steelRod');
  if(f)beam([start,y+1.03,center-.105],[start,y+1.03,center+.105],.037,stairSteel,'steelRod');
 }
}
// Daylit end windows in the west office and east washrooms.
function sideSash(x,a,b,y,s,opaque=false){
 const z=(a+b)/2,w=b-a,h=opaque?1.08:1.89,H=opaque?2.32:1.906;
 if(opaque)box(x,y+H,z,.016,h,w,0xb3c6c3);
 else unit('roomGlass',x,y+H,z,.01,h,w,0x92acb0);
 for(const k of [a+.025,z,b-.025])box(x,y+H,k,.108,h,.049,0xb9b8ac);
 for(const k of [-h/2,h/2-.367,h/2])box(x,y+H+k,z,.109,.055,w,0xb9b8ac);
 box(x+s*.041,y+H-h/2-.034,z,.36,.071,w+.086,ivory);
}
// Hipped roof in the oblique aerial view. Use an actual ridge and four
// different planes so that the office does not terminate in a blank gable.
function staffRoof(name,z){
 const X=westOfficeX,Z=z+(9.12+officeSouth)*.5,Y=4*floorH+.24;
 const a=(officeHi-officeLo)*.5+.215,b=(officeSouth-9.12)*.5+.218,r=b-a,h=1.192;
 part=name+'/办公室顶与落水';
 box(X,Y-.103,Z,2*a,.175,2*b,ivory);
 if(!geo.staffRoof){
  const p=[[-a,0,-b],[a,0,-b],[a,0,b],[-a,0,b],[0,h,-r],[0,h,r]];
  const tri=[0,4,1,1,4,5,1,5,2,2,5,3,3,5,4,3,4,0,0,1,2,2,3,0];
  const g=geo.staffRoof=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(tri.flatMap(i=>p[i]),3));
  g.computeVertexNormals();
 }
 unit('staffRoof',X,Y,Z,1,1,1,0x376184);
 const cap=0x57788c,pipe=0x9a9284;
 const join=(p,q,t=.024)=>beam([X+p[0],Y+p[1],Z+p[2]],[X+q[0],Y+q[1],Z+q[2]],t,cap,'steelRod');
 join([0,h,r],[0,h,-r],.082);
 for(const s of [-1,1]){
  box(X+s*a,Y-.028,Z,.082,.136,2*b,cap);
  box(X,Y-.028,Z+s*b,2*a,.136,.082,cap);
  for(const t of [-1,1])join([s*a,0,t*b],[0,h,t*r],.07);
  for(let i=-6;i<=6;i++){
   const j=i*.898,k=Math.max(0,abs(j)-r);
   join([s*a,.01,j],[s*k,h*(1-k/a)+.01,j]);
  }
  for(let i=-5;i<=5;i++){
   const j=i*.898;
   join([j,.01,s*b],[j,h*(1-abs(j)/a)+.01,s*(r+abs(j))]);
  }
  const x=s<0?X-a+.413:loggiaX-.182,v=z+officeSouth+.112;
  cyl(x,Y*.5,v,.057,Y-.07,pipe);
  for(let f=0;f<4;f++)cyl(x,.46+f*floorH,v,.079,.082,stone);
 }
}
// The opening wraps the inside of the south-east corner (MVI_7773 /
// 7815 / 7816). Both ledges stay inside the office footprint. The ground
// floor has a grille. The three open floors have planters on the return.
function staffLoggia(name,f,y,z){
 const a=loggiaX,b=officeHi,n=z+loggiaZ,s=z+officeSouth,w=b-a,d=s-n,X=(a+b)/2,C=(s+n)/2;
 part=name+'/办公室转角阳台 '+(f+1);
 box(X,y+.013,C,w-.019,.026,d-.019,0xaca49a);
 for(const [h,H,extra,col] of [[.477,.954,0,stairPeach],[.972,.053,.045,0xb8a38c],[3.171,.858,0,stairPeach]]){
  box(X,y+h,s-.088,w+extra,H,.176+extra,col);
  box(b-.088,y+h,C-.088,.176+extra,H,d-.176+extra,col);
 }
 box(b-.228,y+.027,n+.241,.177,.009,.17,0x535552);
 for(let k=0;k<5;k++)box(b-.228,y+.035,n+.183+k*.03,.156,.01,.009,0xb4aea3);
 // Sliding interior glazing. Unframed passage at the second east-west aisle.
 const gap=n+1.161;
 spaces.record(1,n+.655,a+.065,y,.91,part,.42,'阳台');
 box(a+.065,y+3.077,C,.13,1.046,d,stairMilk);
 for(const [h,H] of [[.453,.906],[2.983,1.234]])box(X,y+h,n+.073,w,H,.146,stairMilk);
 windowBay(X,y+1.636,n+.146,1,w-.22,1.46,3,0x899fa4,false,'school');
 for(const x of [a+.057,b-.057])box(x,y+1.636,n+.071,.114,1.49,.142,stairMilk);
 box(a+.076,y+.407,(gap+s)/2,.15,.814,s-gap,stairMilk);
 for(const q of [gap,(gap+s)/2,s-.138])box(a+.065,y+1.69,q,.107,1.743,.051,0xa3a9a6);
 for(const h of [.821,2.187,2.541])box(a+.065,y+h,(gap+s)/2,.116,.054,s-gap,0xbabcb6);
 unit('roomGlass',a+.084,y+1.682,(gap+s)/2,.009,1.733,s-gap-.07,0x98acb6);
 box(a+.11,y+.032,(gap+n)/2,.211,.035,gap-n,0x99938a);
 const bars=(x,z,w,d)=>{
  for(const h of (f?[1.055]:[1.019,1.552,2.086,2.68]))
   box(x,y+h,z,w||.033,.033,d||.033,stairSteel);
  const number=Math.ceil((w+d)/(f?.918:.096));
  for(let k=0;k<=number;k++)box(x+w*(k/number-.5),y+(f?1.019:1.832),z+d*(k/number-.5),.016,f?.086:1.701,.016,stairSteel);
 };
 bars(X,s-.093,w-.08,0);bars(b-.093,C,0,d-.08);
 // A deeper return carries the saucers on the room side of the safety rail.
 if(f){
  const saved=seed;seed=48322+f*94+floor(z);
  part=name+'/办公室窗台盆栽 '+(f+1);
  box(X,y+.97,s-.327,w-.09,.057,.257,0xc9baa4);
  box(b-.327,y+.97,n+.639,.257,.057,1.022,0xc9baa4);
  for(let i=0;i<4;i++){
   const x=i<2?a+.397+i*.59:b-.334,v=i<2?s-.334:n+.384+.493*(i-2);
   windowPlant(x,y+.9985,v,(i+f-1+floor(z/40)+3)%3,i);
  }
  seed=saved;part=name+'/办公室转角阳台 '+(f+1);
 }
 box(X,y+3.228,C,.667,.056,.181,stone);
 unit('strip',X,y+3.193,C,.632,.036,.148,ivory);
}
function westWing(name,z,wing){
 crossStair(name,z,false);
 const lo=officeLo,hi=officeHi,X=westOfficeX,c=z+westOfficeZ,n=z+officeNorth,b=z+officeSouth;
 const U=officeDoorX,t=z+loggiaZ;
 staffRoof(name,z);
 for(let f=0;f<4;f++){
  const y=floorH*f+.05;
  part=name+'/办公室外墙 '+(f+1);
  box(X,y-.136,c,hi-lo,.272,b-n,0xcfc6ba);
  const south=(a,d,H,h)=>{
   box((a+d)/2,y+H,b-.101,d-a,h,.198,stairPeach);
   box((a+d)/2,y+H,b-.202,d-a,h,.01,stairMilk);
  };
  let last=lo+.2;
  for(const u of [lo+2.537,lo+5.929]){
   const w=2.886;
   south(last,u-w/2,1.775,3.65);
   south(u-w/2,u+w/2,.424,.948);
   south(u-w/2,u+w/2,3.258,.684);
   windowBay(u,y+1.907,b,1,w,2.018,3,0x93abb0,false,'school');
   for(const k of [-1,1])for(let i=0;i<4;i++)box(u+k*(1.436-i*.071),y+1.916,b-.277+i%2*.055,.079,2.158,.049,i%2?0xb8a890:0xd5c9b1);
   box(u,y+3.048,b-.292,3.118,.043,.06,stone);
   last=u+w/2;
  }
  south(last,loggiaX,1.775,3.65);
  const side=(x,a,d,H=1.775,h=3.65,s=-1)=>{
   box(x-s*.10,y+H,(a+d)/2,.2,h,d-a,stairPeach);
   box(x-s*.202,y+H,(a+d)/2,.009,h,d-a,stairMilk);
  };
  // Continuous west wall along the long gallery. Retain the east and south sashes.
  side(lo,n,b);
  const ea=n+2.91,eb=t-.395;
  side(hi,n,ea,1.775,3.65,1);side(hi,ea,eb,.455,1.01,1);
  sideSash(hi-.098,ea,eb,y,1);
  side(hi,ea,eb,3.224,.752,1);side(hi,eb,t,1.775,3.65,1);
  for(const k of [-1,1])box((k<0?lo:hi)+.016*k,y-.136,c,.036,.272,b-n,ivory);
  box(X,y-.136,b+.017,hi-lo,.272,.038,ivory);
  const north=(a,d,H,h)=>{
   box((a+d)/2,y+H,n+.094,d-a,h,.188,stairMilk);
   box((a+d)/2,y+H,n+.195,d-a,h,.017,0xe9e5d9);
  };
  north(lo+.20,U-.621,1.775,3.65);
  north(U+.621,hi-.20,1.775,3.65);
  north(U-.621,U+.621,3.236,.728);
  part=name+'/办公室厅门 '+(f+1);
  spaces.record(0,U,n+.089,y,1.054,part);
  // Jamb on north wall, opening straight south from the full landing.
  for(const k of [-1,1])box(U+k*.592,y+1.434,n+.089,.062,2.868,.246,0x896244);
  for(const h of [2.294,2.864])box(U,y+h,n+.089,1.247,.081,.248,0x896244);
  unit('roomGlass',U,y+2.577,n+.117,1.137,.527,.017,0x9bb0b2);
  box(U,y+2.576,n+.104,.047,.552,.091,0x936943);
  const x=U-.552,q=n+.718;
  unit('timber',x,y+.713,q,.056,1.41,1.119,0xc19a70);
  box(x,y+2.184,q,.067,.132,1.12,0x9d7951);
  for(const u of [-.503,.503])box(x,y+1.766,q+u,.061,.808,.11,0xa37853);
  unit('skylight',x,y+1.769,q,.015,.746,.913,0x92a5ae);
  box(x+.066,y+.986,q+.435,.106,.037,.162,slate);
  box(U,y+.012,n+.02,1.123,.022,.39,0xb8afa0);
  staffLoggia(name,f,y,z);
 }
}
// The two rooms share the south gallery and retain the original east envelope.
function eastServices(name,z,wing){
 crossStair(name,z,true);
 const H=4*floorH,porcelain=0xeeeae0,grout=0xb4bdb9,trim=0x6e807e;
 part=name+'/东端屋面';
 box(131,H+.025,z+1.31,5.205,.266,15.71,ivory);
 box(131,H+.203,z+1.31,5.151,.101,15.586,0x77828e);
 for(const x of [128.53,133.495])box(x,H+.274,z+1.31,.137,.292,15.598,ivory);
 cyl(133.612,H/2,z-6.31,.068,H,trim);
 for(let f=0;f<4;f++){
  const y=floorH*f+.05;
  part=name+'/东梯门厅 '+(f+1);
  box(131,y-.136,z+1.31,5,.272,15.62,0xb8b9b0);
  const end=z+7.81;
  spaces.partition(1,z+6.5,z+9.12,133.4,y,3.378,
   [f?spaces.W(end,1.838,.962,2.849,3):spaces.D(end,1.89,'','pair')],f?1:-1,stairPeach,.2,'roomGlass');
  if(!f){
   box(133.616,.034,end,.238,.032,1.771,stone);
   spaces.walk(name+' 东端出口',y,[[130.6,end],[133.36,end],[134.97,end]],.28);
  }
  box(133.516,y-.136,z+7.81,.038,.272,2.62,ivory);
  box(131,y-.136,z-6.516,5,.272,.038,ivory);
  // South doorways only. Frosted daylight apertures remain on the north.
  // Work within the original five-metre bay rather than moving the east stair.
  box(128.56,y+1.69,z,.12,3.38,12.99,stairMilk);
  box(131,y+1.69,z,.134,3.38,13,stairMilk);
  box(133.405,y+1.69,z,.19,3.38,13,stairPeach);
  box(133.513,y-.136,z,.026,.272,13,ivory);
  for(const x of [129.24,131.74]){
   box(x,y+3.25,z+7.61,1.253,.195,.242,stone);
   unit('strip',x,y+3.131,z+7.61,1.176,.046,.195,ivory);
  }
  for(let r=0;r<2;r++){
   const L=128.5+2.5*r,u=L+.734,a=z-6.5,b=z+6.5;
   const caption=r?'男卫生间':'女卫生间',ink=r?'#1f586d':'#995248';
   part=name+'/'+caption+' '+(f+1);
   const front=(l,h,c,H)=>box(L+(l+h)/2,y+c,b-.1,h-l,H,.2,stairMilk);
   front(0,.19,1.69,3.38);front(1.278,2.5,1.69,3.38);
   front(.19,1.278,2.89,.98);
   spaces.record(0,u,b-.1,y,1.024,part,.78,'通口');
   for(const k of [-1,1])box(u+k*.538,y+1.189,b-.10,.061,2.378,.235,trim);
   box(u,y+2.384,b-.1,1.136,.068,.235,trim);
   box(u,y+.009,b-.1,1.018,.018,.242,stone);
   box(u,y+2.712,b+.014,.302,.306,.034,0xf3f1ea);
   sign(caption[0],u,y+2.712,b+.034,.215,.223,0,'#ffffff00',ink);
   const frost=(x,Z,s,width,low,high)=>{
    const h=high-low,m=y+(high+low)/2;
    unit('skylight',x,m,Z,width,h,.018,0xa7c6c4);
    for(const t of [-1,0,1])box(x+t*(width-.048)/2,m,Z,.048,h,.092,trim);
    for(const t of [low,high-.372,high])box(x,y+t,Z,width,.048,.096,trim);
    // Ribbed privacy glass and recessed stone sill.
    for(let j=1;j<17;j++)box(x-width*.5+j*width/17,m,Z-.017*s,.022,h-.045,.013,0xb6c9c7);
    box(x,y+low-.035,Z+.039*s,width+.069,.07,.322,stone);
   };
   for(const k of [-1,1])box(L+1.25+k*1.075,y+1.69,a+.098,.35,3.38,.196,stairPeach);
   box(L+1.25,y+.93,a+.098,1.8,1.86,.196,stairPeach);
   box(L+1.25,y+3.151,a+.098,1.8,.458,.196,stairPeach);
   frost(L+1.25,a+.098,-1,1.8,1.86,2.922);
   box(L+1.25,y+.003,z,2.21,.006,12.6,0xa4aba4);
   for(let i=1;i<21;i++)box(L+1.25,y+.007,z-6.3+i*.6,2.21,.002,.012,grout);
   for(const x of [L+(r?.077:.13),L+(r?2.298:2.423)]){
    box(x,y+.715,z,.019,1.43,12.59,0xd8e0dc);
    box(x,y+1.44,z,.023,.037,12.59,0x668780);
   }
   // Continuous west aisle past the basin to four east-facing stalls.
   const X=L+1.167,first=a+.64;
   for(let j=0;j<=4;j++){
    const v=first+j*1.32;
    box(X+.552,y+1.041,v,1.129,1.817,.049,0xa7bfb9);
    box(X,y+1.007,v,.062,2.014,.083,trim);
    if(j===4)break;
    spaces.record(1,v+.66,X,y,.894,part+' 隔间 '+(j+1),.315,'cubicle');
    box(X+.414,y+1.026,v+.064,.84,1.754,.039,0xb3c9c4);
    for(const h of [.369,1.681])cyl(X+.034,y+h,v+.064,.037,.115,trim);
    box(X+.756,y+1.082,v+.096,.092,.084,.053,trim);
    box(X+.786,y+1.1,v+.143,.134,.028,.042,stairSteel);
    box(X,y+1.066,v+1.242,.062,.153,.087,trim);
    box(X-.037,y+1.06,v+1.242,.018,.05,.053,0x386356);
    box(X+.567,y+.004,v+.66,.713,.022,.414,porcelain);
    box(X+.58,y+.016,v+.66,.465,.004,.204,grout);
    for(const s of [-1,1])for(let t=-3;t<=3;t++)
     box(X+.56+t*.066,y+.016,v+.66+s*.159,.021,.004,.056,porcelain);
    cyl(X+1.034,y+.589,v+.66,.027,1.169,trim);
    box(X+.995,y+.97,v+.66,.184,.353,.42,porcelain);
   }
   box(X,y+2.042,first+2.64,.093,.071,5.36,trim);
   const sink=L+1.914;
   box(sink,y+.786,z+2.665,.684,.114,2.73,porcelain);
   box(sink+.35,y+1.52,z+2.665,.046,.911,2.719,trim);
   box(sink+.318,y+1.52,z+2.665,.023,.844,2.651,0x9baeb1);
   for(const v of [1.815,2.665,3.515]){
    box(sink,y+.848,z+v,.391,.009,.572,grout);
    cyl(sink,y+.354,z+v,.046,.716,trim);cyl(sink+.24,y+.948,z+v,.024,.218,trim);
    rodTap(sink,z+v);
   }
   function rodTap(x,v){beam([x+.24,y+1.045,v],[x+.077,y+1.045,v],.024,stairSteel,'steelRod')}
   box(L+1.726,y+1.061,z+.37,1.116,2.12,.078,0x9eb8af);
   for(const v of [-3.3,3.12]){
    box(L+1.024,y+3.282,z+v,.226,.192,1.295,stone);
    unit('strip',L+1.024,y+3.152,z+v,.181,.069,1.237,ivory);
   }
  }
 }
}

function windowPlant(x,y,z,kind,i){
 const plant=sculpt(),r=rand(.083,.098),h=kind===0?.125:.155;
 const clay=[0xb36549,0xe2dbcb,0x668b8a,0xb99e74][i];
 const profile=[[.001,0],[1.04,0],[1.087,.017],[.78,.017],[.958,h-.032],[1.024,h-.031],[1.024,h],[.885,h],[.885,h-.012]];
 for(let j=1;j<profile.length;j++){
  const [a,b]=profile[j-1],[c,d]=profile[j];
  plant.grid(32,1,(u,v)=>[x+sin(TAU*u)*r*mix(a,c,v),y+mix(b,d,v),z+cos(TAU*u)*r*mix(a,c,v)],j===5||j===7?0xf3e6cc:clay);
 }
 y+=h-.012;
 unit('round',x,y-.004,z,.891*r,.008,.891*r,0x493624);
 for(let j=0;j<19;j++){
  const a=j*2.4,l=r*rand(.47,.809);
  unit('rock',x+l*sin(a),y+.001,z+l*cos(a),.006,.004,.006,pick([0x916c46,0x59402b,0xd4b78d]),a);
 }
 if(!kind){
  // Ribbed barrel cactus, woolly areoles and a small crown flower.
  const skin=(a,b,r=.073)=>[x+r*cos(b)*sin(a),y+.071+.094*sin(b),z+r*cos(b)*cos(a)];
  plant.grid(84,20,(u,v)=>skin(TAU*u,PI*(v-.5),.068+.005*cos(u*TAU*14)),(u,v)=>new T.Color(0x488448).multiplyScalar(.69+.24*cos(u*TAU*14)+.47*v));
  for(let k=0;k<14;k++)for(let j=-3;j<=4;j++){
   const a=TAU*k/14,b=j*.296,p=skin(a,b);
   for(const t of [-.48,.48])beam(p,skin(a+t*.132,b+.057,.083),.00118,0xe2d29f,'twig');
  }
  for(let j=0;j<9;j++)unit('ball',x+.017*sin(j*.698),y+.166,z+.017*cos(j*.698),.007,.017,.008,0xe18e81,j*.698,.74);
  orb(x,y+.17,z,.01,.012,0xeebe4d);
 }else{
  const vine=kind===1;
  for(let j=0;j<(vine?15:24);j++){
   const a=j*2.39996,S=sin(a),C=cos(a),q=j/(vine?15:24),L=(vine?.155:.182)*(1-.74*q),H=.078+q*(vine?.22:.32);
   const o=vine?.52:0,B=vine&&j<5?.206:.039;
   const stem=t=>[x+S*L*t,y+H*t+B*sin(PI*t)*.42,z+C*L*t];
   if(vine)for(let k=0;k<4;k++)beam(stem(k*o/4),stem((k+1)*o/4),.0027,0x7a993e,'post');
   const [X,Y,Z]=stem(o),c=new T.Color(pick(vine?[0x347139,0x548a33,0x276044]:[0x4b763a,0x77934c,0x335833]));
   plant.grid(10,6,(u,v)=>{
    const w=2*v-1,W=(vine?.061:.013)*w*(vine?sin(PI*u**.65)**.69*(1.27-u*.68):sin(PI*u)**.61);
    const t=vine?(.102+.04*(1-q))*u-.072*abs(w)*sin(PI*u**.49)**3*(1-u):L*u*u;
    return [X+S*t+C*W,Y+(vine?.026:H)*u-(vine?(j<5?.141:.056):B)*u*u+.008*abs(w)*sin(PI*u),Z+C*t-S*W];
   },(u,v)=>c.clone().lerp(new T.Color(0xd3d776),v===.5?.47:vine?(sin(22*u+5*v+j)> .73?.39:.03):abs(v-.5)<.25?.69:.02));
  }
 }
 plant.show(.51).material.name='sillPlanter';
}
