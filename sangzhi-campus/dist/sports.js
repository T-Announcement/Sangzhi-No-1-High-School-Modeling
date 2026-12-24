'use strict';
// The stand carries the west side of the enclosure. The sill is level with
// the approach under the two stair flights, between table 1 and table 2.
function netPrint(diamond){
 return printedMap(diamond?'field-link':'court-net',()=>{
  const c=diamond?canvas(768,1024):canvas(2048,256),w=c.canvas.width,h=c.canvas.height;
  const dx=diamond?24:8,dy=diamond?32:8;
  c.lineWidth=diamond?1.66:1.42;
  c.strokeStyle=diamond?'#15644c':'#3f352c';
  c.beginPath();
  if(diamond){
   for(let x=-w;x<=2*w;x+=dx)for(const s of [-1,1]){
    c.moveTo(x,0);c.lineTo(x+s*w,h);
   }
  }else{
   for(let x=0;x<=w;x+=dx){c.moveTo(x,0);c.lineTo(x,h)}
   for(let y=0;y<=h;y+=dy){c.moveTo(0,y);c.lineTo(w,y)}
  }
  c.stroke();return c;
 });
}
// The mobile bases occupy the two ends of each net. The east clearance
// follows the bases around the outboard wheels, then returns by the seats.
function badminton(rear,front,baseH,step,rise,tiers){
 const {D,W,walk,partition}=spaces,spine=155.72,floorY=.088,x=151.173;
 const paint=0xeee7dc,white=0xf4eee2,metal=0x838887,iron=0x383c40;
 const X=(rear+spine)/2,gap=spine-rear;
 const rod=(a,b,r,c=metal)=>beam(a,b,r,c,'steelRod');
 const rearHoles=[D(-126.14,2.06,'羽毛球馆 · 北门','pair'),D(-5.86,2.06,'羽毛球馆 · 南门','pair')];
 const glazing=[],clerestory=[],equipment=[];
 for(let i=0;i<22;i++){
  const t=-129+i*6;
  glazing.push(W(t,1.936,1.34,3.323,2));
  if(i<2||i>=20)continue; // Leave clear masonry behind both doorway bays.
  rearHoles.push(W(t,2.276,.86,2.451,2));
  clerestory.push(W(t,1.86,1.672,2.855,2));
 }
 // Tie the west wall and the two thresholds into the back pavement.
 // At both jambs the apron ends at 146.82, short of the existing slab.
 part='运动区/球馆西墙';
 const curb=146.82;
 box((curb+rear)/2,floorY/2,-66,rear-curb,floorY,132,0xaaa499);
 box(rear+.0295,.079,-66,.059,.018,131.9,0x9f9589);
 for(const t of [-126.14,-5.86]){
  box(rear-.065,floorY+.002,t,.211,.004,1.915,0xa7a39a);
  for(let j=0;j<3;j++)box(rear-.126+j*.035,floorY+.0045,t,.006,.001,1.888,0x756d61);
 }
 partition(1,-132,0,rear,floorY,2.828,rearHoles,-1,paint,.184,'skylight');
 partition(1,-132,0,rear,2.916,4.752,clerestory,-1,paint,.184,'skylight');
 // Cover the upstairs base course where both wall lifts meet.
 box(rear+.101,2.997,-66,.018,.198,131.665,paint);
 part='运动区/球馆东墙与山墙';
 partition(1,-132,0,spine,floorY,3.759,glazing,1,white,.192,'skylight');
 // The low windows have a separate security grille; the high clerestory
 // remains unbarred. Electrical conduit runs below the upper sills.
 for(let i=0;i<22;i++){
  const t=-129+i*6;
  if(i>=2&&i<20){
   for(let k=-6;k<=6;k++)box(rear+.076,1.744,t+k*.165,.021,1.59,.018,0x847a74);
   for(const h of [1.324,2.122])box(rear+.076,h,t,.023,.021,2.26,metal);
   if(i>=4&&i<18&&i%2===0)cyl(rear-.223,3.821,t-2.81,.051,7.571,0x99998d);
  }
  if(i===0)continue;
  const v=t-3;
  const bottom=i===1||i===21?2.617:.088;
  box(rear+.142,(6.837+bottom)/2,v,.152,6.837-bottom,.385,paint);
  box(spine-.161,1.777,v,.169,3.377,.322,paint);
  for(let n=0;n<3;n++){
   const h=4.348+.042*n,u=rear+.24,d=.064+.03*cos(7*i);
   rod([u,h,v],[u,h-d,v+3],.011,iron);
   rod([u,h-d,v+3],[u,h,v+6],.011,iron);
   box(u-.037,h,v,.102,.025,.055,metal);
  }
  if(i%3===2){
   box(rear+.232,4.451,v,.133,.239,.218,metal);
   part='运动区/球馆西墙 羽毛球场壁灯';
   unit('strip',rear+.317,4.45,v,.056,.167,.146,white);
   part='运动区/球馆东墙与山墙';
  }
 }
 // Dado stops at both jambs and below the west sills. Tile joints continue
 // across each bay. Faint colour shifts break up the long painted walls.
 for(const s of [-1,1]){
  const u=s>0?spine-.1:rear+.094,tileH=s>0?1.15:.786;
  const ranges=s>0?[[-131.8,-.2]]:[[-131.8,-127.18],[-125.1,-6.9],[-4.82,-.2]];
  for(const [a,b] of ranges){
   const n=Math.ceil((b-a)/.604),pitch=(b-a)/n;
   for(let j=0;j<n;j++){
    const t=a+pitch*(j+.5);
    box(u-s*.013,floorY+tileH*.5,t,.028,tileH,pitch-.004,j%7?0xe0dacf:0xe4dfd5);
   }
   box(u-s*.021,floorY+tileH,(a+b)/2,.042,.019,b-a,0xb9b2a9);
   box(u-s*.017,floorY+.033,(a+b)/2,.037,.066,b-a,0x847e73);
  }
 }
 // Structural concrete below the grandstand. The underside of each tread
 // sits above the rake. The uppermost three landings share a flat soffit.
 part='运动区/球馆看台斜梁';
 const pitch=rise/step,roof=u=>baseH-.739+(front-u)*pitch;
 const a=rear+2.046,b=spine+.023,top=roof(a),low=roof(b),slope=Math.atan(pitch);
 const run=Math.hypot(b-a,top-low),u=(a+b)/2,h=(top+low)/2;
 box((rear+a)/2,top+.047,-66,a-rear+.046,.094,131.979,paint);
 box(u,h+.046,-66,run+.042,.085,131.992,paint,0,0,-slope);
 for(let i=0;i<23;i++){
  const t=-131.852+i*(131.704/22);
  box((rear+a)/2,top-.204,t,a-rear+.117,.435,.293,white);
  box(u,h-.201,t,run+.073,.417,.293,white,0,0,-slope);
 }
 // The short side of each end bay is the storage loft shown in the
 // photograph. Cut actual openings rather than drawing dark rectangles.
 for(const side of [-1,1]){
  const z=-66+side*65.906,Z=d=>z-side*d;
  part='运动区/球馆端厅'+(side<0?'北':'南');
  for(let j=0;j<tiers;j++){
   const H=baseH+j*rise-.078,U=front-(j+.5)*step;
   if(U>spine+.433)continue;
   if(j===8||j===9){
    box(U,1.673,z,step,3.346,.188,paint);
    box(U,(4.676+H)/2,z,step,H-4.676,.188,paint);
   }else box(U,H*.5,z,step,H,.188,paint);
  }
  const w=front-9*step;
  unit('skylight',w,4.011,z,step*2,1.33,.015,0xa9bbb9);
  for(let k=-6;k<=6;k++)box(w+k*step/6,4.011,z,abs(k)%3===0?.04:.016,1.358,.067,iron);
  for(const H of [3.36,4.01,4.666])box(w,H,z,1.751,.034,.06,metal);
  const L=153.334-rear;
  box(rear+L/2,2.805,Z(1.042),L,.216,1.91,white);
  for(let j=0;j<35;j++)box(rear+.313+j*.174,3.385,Z(1.923),.021,.95,.023,iron);
  for(const H of [2.967,3.848]){
   rod([rear+.178,H,Z(1.923)],[153.278,H,Z(1.923)],.024,iron);
   rod([153.278,H,Z(1.923)],[153.278,H,Z(.091)],.024,iron);
  }
  for(const U of [147.326,153.217])box(U,1.41,Z(1.873),.193,2.821,.201,paint);
  // The photo shows two dark lacquered door leaves at different levels,
  // the grilles below the gallery and low storage under the vents.
  for(const [U,y] of [[152.249,floorY],[148.112,2.913]]){
   const red=0x68292a;
   box(U,y+1.067,Z(.127),1.047,2.134,.062,0x4f302c);
   box(U,y+1.036,Z(.171),.933,2.072,.038,red);
   for(const k of [-1,1]){
    box(U+k*.39,y+1.052,Z(.198),.037,1.878,.026,0x743632);
    box(U,y+1.041+k*.876,Z(.198),.784,.04,.026,0x743632);
   }
   box(U,y+.813,Z(.198),.784,.052,.026,0x763434);
   box(U+.312,y+.953,Z(.217),.142,.028,.054,0xb5996c);
  }
  for(const [U,l] of [[149.313,2.32],[151.405,1.437]]){
   box(U,2.375,Z(.121),l,.394,.05,0xb0a394);
   box(U,2.375,Z(.15),l-.04,.329,.023,0x534e47);
   for(let j=0;j<l-.02;j+=.105)box(U-l/2+.024+j,2.375,Z(.176),.017,.36,.032,0xc1b8a8);
   box(U,2.375,Z(.182),l,.019,.026,0xbeb6a7);
  }
  for(const U of [148.401,149.693]){
   box(U,1.084,Z(.606),1.29,1.992,1.002,0xa79a88);
   for(const s of [-1,1]){
    box(U+.319*s,1.074,Z(1.135),.633,1.89,.056,0xb3b3a2);
    box(U+.081*s,1.12,Z(1.184),.045,.15,.053,iron);
    for(let k=0;k<4;k++)box(U+.319*s,1.948-k*.049,Z(1.169),.435,.023,.023,0x716f64);
   }
  }
  // A bench independent of the wall leaves the storage door clear.
  for(const k of [-1,1])for(const i of [-1,1])
   box(151.02+k*.479,.303,Z(.695+i*.169),.038,.43,.038,iron);
  unit('timber',151.02,.552,Z(.695),1.182,.069,.42,0x977257);
  walk('架空梯下进球馆 · '+(side>0?'南':'北'),floorY,[[141.85,-66+side*60.14],[154.775,-66+side*60.14]],.365);
 }
 part='运动区/球馆地坪';
 box(X,.078,-66,gap-.118,.02,131.9,0x9f9589);
 const aisle=[[154.708,-126.14]];
 badmintonMoulds();
 for(let i=0;i<7;i++){
  const z=-66+16.417*(i-3);
  aisle.push([154.708,z-1.78],[155.037,z-.678],[155.037,z+.678],[154.708,z+1.78]);
  part='运动区/羽毛球场 '+(i+1);
  badmintonCourt(x,z,i);
  for(const s of [-1,1])for(const j of [-1,1]){
   const U=x+s*2.712,t=z+j*3.964;
   const ceiling=min(roof(U),top)-.014;
   const Y=min(s>0?3.744:6.279,ceiling-.512);
   const depth=ceiling-Y;
   for(const k of [-1,1])box(U,Y+depth/2,t+k*.599,.025,depth+.051,.026,metal);
   box(U,Y,t,.206,.072,1.48,metal);
   for(const k of [-1,1])unit('strip',U+k*.054,Y-.049,t,.058,.028,1.441,0xfffaeb);
   if(j===1)lightAt(U,Y-.196,t,87,0xffefd7,6.377,'球馆');
  }
  part='运动区/蓝色联排椅 '+(i+1);
  // Back-to-wall seat rails. Each four-seat bank stands between the
  // concrete piers; the net posts and aisle remain clear.
  for(const s of [-1,1]){
   const U=s<0?rear+.414:spine-.404;
   for(const j of [-1,1]){
    let t=z+j*4.194;
    const delta=t-6*Math.round(t/6);
    if(abs(delta)<1.256)t+=Math.sign(delta||j)*(1.256-abs(delta));
    badmintonSeats(U,t,s,i+j+2);
    if((i+2*j+s+7)%4===0)equipment.push([U,t+.311*j]);
   }
  }
 }
 aisle.push([154.708,-5.86]);
 walk('球馆侧廊',floorY,aisle,.342);
 badmintonEquipment(spine,equipment);
}
// Reuse one curved, lipped polypropylene shell and one pressure-formed
// ballast cover across all seven courts, including the offline export.
function badmintonMoulds(){
 if(geo.enamelChair)return;
 // Section sweeps from the curled front edge into the backrest. Each
 // successive ring provides the dished seat and rounded shoulder.
 const profile=[[.199,-.054,.204],[.224,-.019,.219],[.212,.009,.229],
  [.164,.015,.229],[.026,-.005,.228],[-.102,-.013,.222],[-.147,.009,.219],
  [-.169,.043,.216],[-.169,.121,.209],[-.179,.229,.207],[-.201,.319,.211],
  [-.204,.353,.2],[-.203,.369,.173]];
 const vertices=[],indices=[];
 const N=10,rows=profile.length,M=rows*(N+1);
 for(let layer=0;layer<2;layer++)for(let i=0;i<rows;i++){
  const [x,y,w]=profile[i],a=profile[max(0,i-1)],b=profile[min(rows-1,i+1)];
  const tilt=Math.atan2(b[1]-a[1],a[0]-b[0]);
  for(let j=0;j<=N;j++){
   const t=j*2/N-1,s=sin(t*1.46);
   const lip=s**4*.024+s*s*.008-layer*.015;
   vertices.push(x+lip*sin(tilt),y+lip*cos(tilt),s*w);
   if(i<rows-1&&j<N){
    const q=layer*M+i*(N+1)+j,p=q+N+1;
    if(layer)indices.push(q,q+1,p,p,q+1,p+1);
    else indices.push(q,p,q+1,p,p+1,q+1);
   }
  }
 }
 function closeEdge(a,b){indices.push(b,a,a+M,b,a+M,b+M)}
 for(let i=0;i<rows-1;i++){
  const q=i*(N+1);
  closeEdge(q,q+N+1);closeEdge(q+2*N+1,q+N);
 }
 for(let j=0;j<N;j++){closeEdge(j+1,j);closeEdge(M-N-1+j,M-N+j)}
 const g=geo.enamelChair=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
 g.setIndex(indices);g.computeVertexNormals();
 const base=new T.Shape();
 base.moveTo(-.106,0);base.lineTo(.411,0);base.lineTo(.391,.083);
 base.lineTo(.308,.119);base.lineTo(.146,.112);base.lineTo(.041,.081);base.lineTo(-.084,.063);
 base.closePath();
 geo.enamelBallast=new T.ExtrudeGeometry(base,{steps:1,depth:.267,bevelSegments:2,bevelSize:.014,bevelThickness:.015});
 geo.enamelBallast.translate(0,0,-.1335);
 geo.enamelMat=new T.BoxGeometry();
}
function badmintonSeats(u,t,s,k){
 const dark=0x323538,blue=[0x22527e,0x1c4778,0x224f86,0x224b77,0x285c92];
 for(let j=0;j<4;j++){
  const z=t+(j-1.5)*.491;
  unit('enamelChair',u,.538,z,1,1,1,blue[(k+j*3)%5],s>0?PI:0);
  for(const a of [-1,1])unit('steel',u,.467,z+a*.137,.299,.072,.053,dark);
 }
 unit('steel',u,.408,t,.094,.083,1.898,dark);
 for(const a of [-1,1]){
  const z=t+.679*a;
  unit('steel',u,.26,z,.079,.343,.072,dark);
  unit('steel',u,.125,z,.48,.051,.09,dark);
  for(const b of [-1,1]){
   const v=u+b*.192;
   box(v,.103,z,.097,.03,.112,0x37383a);
   cyl(v,.155,z,.012,.017,0x928876);
  }
 }
}
function badmintonCourt(x,z,i){
 const yellow=0xe5b329,tape=0xf2e9d7,edge=0x9c875b;
 const mats=[0x558876,0x4d816e,0x548571,0x538777,0x517e6c];
 // Four welded rolls of sport vinyl, with slight differences in finish.
 for(let j=0;j<4;j++)unit('enamelMat',x+(j-1.5)*1.755,.092,z,1.754,.009,15.584,mats[(i*2+j)%5]);
 const stripe=(X,Z,w,l)=>box(X,.097,Z,w,.0019,l,tape);
 for(const s of [-1,1]){
  for(const a of [3.03,2.57])stripe(x+s*a,z,.04,13.4);
  for(const l of [6.68,5.921,1.98])stripe(x,z+s*l,6.098,.04);
  stripe(x,z+s*4.342,.04,4.706);
  const X=x+s*3.063;
  unit('enamelBallast',X,.11,z,1,1,1,yellow,s>0?0:PI);
  for(const a of [-1,1]){
   unit('post',X+.372*s,.147,z+.152*a,.059,.047,.059,0x282c31,0,PI/2);
   unit('post',X+.372*s,.147,z+.179*a,.018,.015,.018,edge,0,PI/2);
  }
  cyl(X,.904,z,.023,1.461,yellow);
  cyl(X,.192,z,.044,.073,yellow);
  cyl(X,1.644,z,.029,.038,yellow);
  beam([X,.672,z],[X+.331*s,.214,z],.009,0x685c4f,'steelRod');
  for(const h of [.681,.887,1.596])cyl(X,h,z,.027,.024,0xb68413);
  for(const h of [.923,1.561])beam([X,h,z],[X-.061*s,h+.021,z],.003,edge,'steelRod');
 }
 // Tensioned bands sag slightly towards the centre.
 surface(netPrint(false),x,1.239,z,6.079,.735);
 for(let j=-16;j<16;j++){
  const left=x+3.063*j/16,right=left+3.063/16;
  const f=n=>1.639-.028*(1-(n/16)**2);
  for(const h of [0,.745]){
   const l=f(j)-h,r=f(j+1)-h;
   box((left+right)/2,(l+r)/2,z,.192,h?.013:.036,.013,tape,0,0,Math.atan2(r-l,right-left));
  }
 }
}
function badmintonEquipment(spine,bags){
 const pipe=0x797571,wood=0x9d794f,metal=0x494946;
 const rod=(a,b,r,c=pipe)=>beam(a,b,r,c,'steelRod');
 part='运动区/器材格与球拍';
 for(let i=0;i<bags.length;i++){
  const [X,z]=bags[i],color=[0x25384e,0x304447,0x394561,0x4c3331][i%4];
  unit('ball',X,.625,z,.141,.104,.246,color);
  for(const s of [-1,1]){
   for(let k=0;k<9;k++){
    const p=j=>[X+s*.069,.616+.143*sin(PI*j/9),z+.118*cos(PI*j/9)];
    rod(p(k),p(k+1),.007,0x22303d);
   }
  }
 }
 for(const s of [-1,1]){
  const U=spine-.391,Z=q=>-66+s*(66-q),b=Z(9.463);
  // Deep storage cubbies with individual folded bags and shuttle tubes.
  for(let j=0;j<7;j++)unit('timber',U,.984,b+(j-3)*.388,.508,1.791,.023,wood);
  for(let j=0;j<6;j++)unit('timber',U,.13+j*.353,b,.516,.029,2.334,0xac855e);
  for(let j=0;j<6;j++){
   for(let k=0;k<5;k++){
    const z=b+(j-2.5)*.388,h=.145+k*.353;
    if((j+2*k)%3===1)continue;
    if((j+2*k)%5===0){
     for(const t of [-1,1]){
      unit('post',U,h+.046,z+t*.05,.045,.39,.045,0xe4ded2,0,0,PI/2);
      unit('post',U-.19,h+.046,z+t*.05,.046,.02,.046,0x437059,0,0,PI/2);
     }
    }else unit('ball',U,h+.074,z,.197,.073,.157,(j+k)%3?0x343b43:0x635652);
   }
  }
  // Steel trestle tables beside the seats, separate from the doorway.
  const X=spine-.512,t=Z(3.23);
  for(const j of [-1,1]){
   const v=t+j*.669;
   for(const k of [-1,1])rod([X+k*.291,.095,v],[X+k*.15,.92,v],.022);
   rod([X-.249,.33,v],[X+.249,.33,v],.018);
  }
  rod([X,.33,t-.67],[X,.33,t+.67],.023);
  unit('timber',X,.951,t,.622,.062,1.693,wood);
  cyl(X,.982+.201,t-.606,.044,.402,0xe6dfcf);
  for(const h of [1.017,1.349])cyl(X,h,t-.606,.045,.049,0x246b61);
  const handle=(dx,dz)=>[X+dx,.999,t+dz+.35];
  const pt=j=>handle(.107*sin(j),.149*cos(j));
  for(let j=0;j<24;j++)rod(pt(j*TAU/24),pt((j+1)*TAU/24),.006,s>0?0x315f98:0xbb592e);
  rod(handle(0,-.144),handle(0,-.537),.0047,metal);
  rod(handle(0,-.38),handle(0,-.537),.014,0x252932);
  for(let j=-7;j<=7;j++)for(const k of [0,1]){
   const m=j/8,h=Math.sqrt(1-m*m);
   rod(handle(.107*(k?m:-h),.149*(k?-h:m)),handle(.107*(k?m:h),.149*(k?h:m)),.0014,0xf3ebe1);
  }
 }
}

function fieldFence(){
 const height=5.015,emerald=0x19634e,band=0x327f67,mat=netPrint(true);
 const frame=(x,z,w,angle,leaf=false)=>{
  for(const h of [.137,2.502,height-.087])box(x,h,z,w,.055,.06,band,angle);
  for(const s of [-1,1]){
   const t=s*(w/2-.044);
   box(x+t*cos(angle),height*.5,z-t*sin(angle),.046,height-.216,.065,emerald,angle);
  }
  surface(mat,x,height*.5,z,w-.076,height-.249,angle);
  if(leaf)for(const h of [.334,1.124,4.539])box(x,h,z,w,.064,.067,emerald,angle);
 };
 function post(x,z,r=.059){
  cyl(x,height*.5,z,r,height,emerald);
  cyl(x,height,z,r*1.09,.042,band);
  box(x,.053,z,.288,.106,.288,0x929785);
  box(x,.128,z,.201,.044,.201,emerald);
 }
 function run(path){
  for(let k=1;k<path.length;k++){
   const [a,b]=path[k-1],[c,d]=path[k],r=Math.hypot(c-a,d-b);
   const angle=Math.atan2(b-d,c-a),n=Math.ceil(r/3.37);
   for(let i=0;i<n;i++){
    if(k>1||i>0)post(mix(a,c,i/n),mix(b,d,i/n));
    frame(mix(a,c,(i+.5)/n),mix(b,d,(i+.5)/n),r/n,angle);
   }
  }
 }
 // Leave the walk alongside the south end of the stand outside the
 // enclosure. The two open leaves fold east into the field at its tip.
 const south=streetPlan.track.gateSouth;
 // Stop at the face of the existing masonry pier. Its centre is on the
 // survey vertex, so a rail running to that vertex would cross the cap.
 const [pierX,pierZ]=streetPlan.wall.find(([x,z])=>x===238.9&&z===19.8);
 const jamb=[pierX-.40,pierZ+.40*(21.29-pierZ)/(pierX-210.3)];
 const ends=[
  [-1,147,[[147,-137.3],[147,-146.711],[158.24,-153.425],[180.581,-164.047],[194,-166.731]]],
  [1,south,[[south,5.3],[south,13.69],[171.4,16.71],[187,19.777],[210.3,21.29],jamb]]
 ];
 for(const [s,X,path] of ends){
  const z=s<0?-132:0,title='田径场 · '+(s<0?'北':'南')+'门';
  part='运动区/'+title;
  const a=z+s*.965,b=z+s*5.3;
  if(s>0)run([[158.21,z],[X,z]]);
  post(X,z);frame(X,(a+z)/2,.965,PI/2);
  // Start at the actual edge of the existing stand-side pavement.
  // The north path stops before the new start chute of the sprint track.
  const begin=146.82,end=s>0?X:159.55,L=end-begin;
  const mid=(a+b)/2;
  unit('walkTile',(begin+end)/2,.024,mid,L,.059,4.304,0xb8ad99);
  for(const k of [-1,1])box((begin+end)/2,.04,mid+k*2.131,L,.04,.079,0x8a908b);
  for(let j=1;j<Math.ceil(L/2.1);j++){
   box(begin+j*L/Math.ceil(L/2.1),.054,mid,.014,.002,4.176,0x958f81);
  }
  // A recessed steel channel receives the last paving slab. The far
  // side is level with the rubber apron, so the walk has no grass gap.
  for(let j=0;j<6;j++){
   const h=.0535-.0074*(j+1);
   box(end+.045+j*.09,h*.5,mid,.09,h,4.304,j===0?0x4a5654:0x989d8a);
  }
  for(let j=-27;j<=27;j++)box(end+.045,.047,mid+j*.077,.088,.005,.024,0x858c88);
  for(const k of [a,b]){
   post(X,k,.099);
   frame(X+1.078,k,2.115,0,true);
   for(const h of [.384,2.447,4.53])cyl(X+.066,h,k,.108,.211,0x849795);
   box(X+2.096,1.088,k,.107,.466,.113,0x44675f);
  }
  box(X,height-.072,mid,.116,.144,4.389,emerald);
  spaces.record(1,mid,X,.04,4.135,title,1.33,'双开');
  spaces.walk(title,.051,[[141.38,mid],[s>0?171.42:159.94,mid]],1.038);
  part='运动区/绿色菱形围网 '+(s<0?'北':'南');
  run(path);
  if(s>0){
   post(...jamb,.084);
   for(const y of [.43,1.78])box(jamb[0]+.088,y,jamb[1],.175,.065,.081,band);
  }
 }
}
function longJump(){
 const saved=seed;seed=182413;
 const x=258.03,z=-63.71,white=0xf2efdc;
 part='运动区/跳远 · 助跑与起跳板';
 box(x,.014,-90.995,2.239,.028,45.522,0xb66148);
 for(const k of [-1,1]){
  box(x+.635*k,.031,-90.994,.052,.009,45.492,white);
  box(x+1.125*k,.021,-90.99,.073,.042,45.491,0x8e9992);
  for(let j=0;j<=7;j++){
   const t=-70.217-j*5;
   box(x+.841*k,.034,t,.366,.008,.056,white);
   for(let i=1;i<=4;i++)box(x+.767*k,.034,t-i,.167,.007,.029,white);
  }
 }
 box(x,.04,-70.217,1.221,.026,.206,white);
 box(x,.039,-70.076,1.223,.028,.076,0x62392b);
 part='运动区/跳远 · 沙坑与量距尺';
 box(x,.016,z,3.524,.032,9.173,0xa6a095);
 for(const s of [-1,1]){
  box(x+s*1.706,.067,z,.118,.105,9.153,0xd5cec0);
  box(x,.054,z+s*4.529,3.407,.077,.116,0xd5cec0);
 }
 // Shallow raked sand with footprints and non-repeating ripples, actual vertices
 // in both scenes rather than a rectangle on the map.
 const g=new T.PlaneGeometry(3.318,8.99,58,126);g.rotateX(-PI/2);
 const pos=g.attributes.position;
 for(let i=0;i<pos.count;i++){
  const u=pos.getX(i),v=pos.getZ(i);
  let h=rand(-.008,.007)+.008*sin(v*25+cos(u*3))+.014*cos(u*3.2+v*2);
  for(const k of [-1,1]){
   const a=(u-k*.153)*5,b=(v+.896+k*.078)*3,r=a*a+b*b;
   h+=.029*Math.exp(-r*1.08)*(r*2.9-1.56);
  }
  pos.setY(i,.076+h);
 }
 g.computeVertexNormals();
 const m=new T.Mesh(g,new T.MeshStandardMaterial({color:0xd4b479,roughness:1}));
 m.position.set(x,0,z);m.receiveShadow=true;place(m);
 for(let i=0;i<=80;i++){
  const z=-68.217+.1*i,w=i%10===0?.174:i%5===0?.112:.057;
  box(x+1.75-w*.5,.125,z,w,.006,.018,0x315f6a);
  if(i%10===0){
   const t=x+1.795;
   box(t,.238,z,.055,.43,.432,0xd8ded1);
   sign(String(i/10+2),t-.031,.26,z,.37,.327,-PI/2,'#f1edd4','#323d41');
  }
 }
 for(let i=0;i<251;i++){
  const u=rand(-1.56,1.56),v=rand(-4.439,4.429);
  unit('grove',x+u,.086,z+v,.023,.012,.026,i%3?0xd7c18c:0xb79c6c);
 }
 seed=saved;
 spaces.walk('跳远助跑',.03,[[x,-113],[x,-68.4]],.574);
}
function fitness(){
 const x=258.274,gold=0xe2aa34,blue=0x237298,ink=0x394950,white=0xe0ded2;
 box(x,.013,-40.713,4.849,.024,28.88,0x72887d);
 const rod=(a,b,r=.037,c=gold)=>beam(a,b,r,c,'steelRod');
 const post=(x,z,h=1.473,r=.073)=>{
  cyl(x,.5*h,z,r,h,blue);
  cyl(x,h,z,r*1.032,.063,gold);
  cyl(x,.11,z,r*1.695,.193,ink);
  cyl(x,.236,z,r*1.14,.056,white);
  orb(x,h+.037,z,r,.053,blue);
 };
 for(let j=0;j<2;j++){
  part='运动区/双位漫步机 '+(j+1);
  const z=-52.476+j*3.83;
  for(const k of [-1,0,1])post(x,z+k*.963,1.28);
  for(const k of [-1,1]){
   const u=z+k*.481;
   rod([x-.29,1.105,u-.491],[x-.29,1.105,u+.492]);
   for(const s of [-1,1]){
    const v=u+s*.365;
    rod([x-.29,1.105,v],[x,1.105,v],.029);
    rod([x,.997,v],[x+s*.144,.293,v],.045);
    rod([x,.998,v],[x,.998,v+s*.117],.069,blue);
    rod([x+s*.144,.293,v],[x+s*.144,.293,v-s*.203]);
    unit('deskEdge',x+s*.144,.334,v-s*.207,.395,.065,.185,ink);
    for(let i=-4;i<=4;i++)box(x+s*.144+.037*i,.369,v-s*.207,.016,.009,.164,0x717973);
   }
  }
 }
 part='运动区/太极揉推器';
 const t=-44.629;
 for(let i of [-1,1]){
  const z=t+i*.923;
  post(x,z,1.516);
  for(let k of [-1,1]){
   const u=z+k*.386;
   rod([x,1.249,z],[x,1.249,u],.06,blue);
   rod([x,1.249,u],[x-.249,1.249,u],.061);
   const point=a=>[x-.237-.077*sin(a),1.249+.334*sin(a),u+.342*cos(a)];
   for(let l=0;l<36;l++){
    const a=TAU*l/36;
    rod(point(a),point(a+TAU/36),.026);
    if(l%9===0)rod(point(a),[x-.237,1.249,u],.024,blue);
    if(l%9===3)orb(...point(a),.041,.039,ink);
   }
  }
 }
 part='运动区/三位扭腰器';
 const z=-40.465;
 post(x,z,1.495);
 for(let i=0;i<3;i++){
  const a=i*TAU/3,u=x+cos(a)*.838,v=z+sin(a)*.838;
  rod([x,.087,z],[u,.087,v],.068,blue);
  cyl(u,.15,v,.122,.22,blue);cyl(u,.248,v,.285,.087,gold);
  cyl(u,.296,v,.266,.016,ink);
  for(let k of [-1,1])unit('deskEdge',u-sin(a)*.107*k,.31,v+cos(a)*.107*k,.302,.025,.136,0x728280,-a);
  for(let j=0;j<8;j++){
   const p=t=>[x+.455*cos(t),1.157,z+.455*sin(t)];
   const b=a+j*TAU/24;
   rod(p(b),p(b+TAU/24),.037);
   if(j===0)rod([x,1.157,z],p(b),.042);
  }
 }
 part='运动区/双杠与单杠';
 for(const s of [-1,1]){
  const u=x+s*.356;
  for(const k of [-1,1])post(u,-36.06+k*1.069,1.163,.057);
  rod([u,1.245,-37.59],[u,1.245,-34.53],.04);
 }
 for(let j of [-1,0,1])post(x,-30.81+j*1.749,j===-1?1.973:2.359);
 for(let s of [-1,1]){
  const h=s<0?1.926:2.308;
  rod([x,h,-30.81],[x,h,-30.81+s*1.749],.028);
 }
 part='运动区/健身区导视';
 const a=x+1.745;
 for(const j of [-1,1])post(a,-55.49+.626*j,1.974,.043);
 spaces.board(1,-55.49,1.66,a-.067,1.523,.594,'全民健身',-1,'#295e77');
 spaces.board(1,-55.49,1.203,a-.067,1.521,.224,'热身准备   量力而行',-1,'#f0e8cc','#244d50');
 spaces.walk('健身步道',.022,[[256.135,-54.866],[256.135,-26.71]],.473);
}

// Blue vaulted building between the dormitories and the track. One full court
// runs north-south. The frame layout and entrance widths are estimates.
function indoorBasketball(x,z,w,d){
 const half=w/2,end=d/2,name='室内篮球馆',Y=.067,white=0xeeeade;
 const steel=0xb5c4c2,rail=0x176248,meshEdge=0x237c57;
 const roof=u=>11.3-1.9*(u/16.5)**2;
 const seg=(a,b,r,col)=>beam(a,b,r,col,'steelRod');
 part=name+'/周边步道';
 rect(x+.6,z,w+1.6,d+.75,'#aaa89c');
 box(x,.021,z,w+.47,.092,d+.47,0xb4b3ac);
 // Meet the 5.5 m roadway at x=136.90, with no curb across the doors.
 box(x+half+.813,.023,z,1.214,.064,d,0x797f7f);
 for(let j=0;j<32;j++){
  const v=z-end+.75+j*1.5;
  box(x+half+.809,.027,v,1.183,.067,1.496,j%3?0xb7b7b0:0xbdbcb6);
 }
 // Insulated roof panels, a pale soffit and standing seams. Fascia and
 // curved truss chords use the same parabolic section at every frame.
 part=name+'/蓝色拱顶';
 const cover=17.16;
 for(let i=-20;i<20;i++){
  const a=cover*i/20,b=cover*(i+1)/20,u=(a+b)/2;
  const y=(roof(a)+roof(b))/2,L=Math.hypot(b-a,roof(b)-roof(a)),tilt=Math.atan2(roof(b)-roof(a),b-a);
  box(x+u,y,z,L+.008,.272,d+2.9,0x407ba1,0,0,tilt);
  box(x+u,y-.212,z,L+.011,.167,d+2.81,0xe4e3d9,0,0,tilt);
  box(x+a,roof(a)+.155,z,.044,.058,d+2.91,0x427496,0,0,tilt);
  for(const s of [-1,1])box(x+u,y-.204,z+s*(end+1.398),L+.015,.247,.128,white,0,0,tilt);
 }
 for(const s of [-1,1]){
  box(x+s*cover,roof(cover)-.11,z,.144,.269,d+2.886,0x3f6983);
  for(const v of [-end+1,end-1]){
   const X=x+s*(half+.31),t=z+v;
   cyl(X,4.261,t,.059,8.496,steel);
   seg([X,8.49,t],[x+s*cover,roof(cover)-.18,t],.059,steel);
   for(const y of [.535,4.12,8.27])box(X,y,t,.156,.076,.162,rail);
  }
 }
 part=name+'/弧形钢桁架';
 for(let i=-5;i<=5;i++){
  const u=half*i/5;
  box(x+u,roof(u)-.349,z,.127,.153,d+2.62,steel);
 }
 for(let j=0;j<=6;j++){
  const t=z-end+8*j;
  const chord=(i,k)=>{
   const u=half*i/10;
   return [x+u,roof(u)-(k?1.364:.463),t];
  };
  for(let i=-10;i<10;i++){
   for(const k of [0,1])seg(chord(i,k),chord(i+1,k),k?.067:.082,white);
   seg(chord(i,i&1),chord(i+1,(i+1)&1),.04,steel);
   if(i%2===0)seg(chord(i,0),chord(i,1),.036,steel);
  }
 }
 part=name+'/绿色铁丝围网';
 const mat=netPrint(true);
 // Each bay has separate upper and lower chain link. The open leaves turn
 // into the hall, so neither the road nor the doorway contains a mesh plane.
 function panel(X,Z,L,lo,hi,turn,leaf=false){
  const panelBox=(u,y,width,h,depth,c)=>box(X+u*cos(turn),y,Z-u*sin(turn),width,h,depth,c,turn);
  for(const s of [-1,1])panelBox((L-.065)*s/2,(hi+lo)/2,.065,hi-lo,.072,rail);
  for(const y of [lo+.033,hi-.033])panelBox(0,y,L-.12,.066,.071,meshEdge);
  panelBox(0,(lo+hi)/2,L-.127,.046,.061,rail);
  surface(mat,X,(lo+hi)/2,Z,L-.082,hi-lo-.099,turn);
  if(leaf)panelBox(0,1.023,L-.108,.104,.077,meshEdge);
 }
 function upright(X,Z,h,strong){
  const width=strong?.359:.152;
  box(X,(h+Y)/2,Z,width,h-Y,width,strong?white:rail);
  box(X,.199,Z,width+.084,.269,width+.084,0xa3a49b);
  box(X,.359,Z,width+.042,.063,width+.042,rail);
  if(strong)box(X,h-.864,Z,.411,.311,.41,steel);
 }
 for(const s of [-1,1]){
  const X=x+s*half;
  for(let j=0;j<=12;j++){
   const v=z-end+j*4;
   upright(X,v,roof(half)-.326,j%2===0);
   if(j===12)continue;
   const t=v+2,entry=s>0&&(j===1||j===10);
   panel(X,t,3.844,4.671,roof(half)-.381,PI/2);
   if(!entry){
    panel(X,t,3.844,.215,4.659,PI/2);
    box(X,.139,t,.166,.148,3.836,0x777f7c);
    continue;
   }
   const title='篮球馆 · '+(j===1?'北门':'南门');
   part=name+'/'+title;
   panel(X,t,3.844,3.048,4.656,PI/2);
   box(X,2.972,t,.17,.169,3.879,rail);
   for(const k of [-1,1]){
    const v=t+k*1.709;
    box(X,1.484,v,.144,2.844,.143,rail);
    panel(X-.867,v,1.605,.154,2.851,0,true);
    box(X-1.475,1.071,v-.078*k,.055,.316,.077,steel);
    for(const h of [.408,1.039,2.62])cyl(X-.089,h,v,.067,.169,steel);
    box(X+.124,3.292,t+.831*k,.273,.494,.055,rail);
   }
   spaces.board(1,t,3.316,X+.247,2.374,.527,'室 内 篮 球 馆',1,'#14544a');
   spaces.board(1,t,3.295,X-.129,1.234,.306,'安 全 出 口',-1,'#176447');
   spaces.record(1,t,X,Y,3.128,title,1.139,'双开');
   spaces.walk(title+' · 通看台后路',Y,[[139.61,t],[110.87,t]],.534);
   part=name+'/绿色铁丝围网';
  }
  const Z=z+s*end;
  for(let i=-5;i<5;i++){
   const u=half*i/5,U=half*(i+1)/5,mid=x+(u+U)/2;
   if(i!==-5)upright(x+u,Z,roof(u)-.367,false);
   box(mid,.139,Z,3.024,.148,.172,0x777f7c);
   panel(mid,Z,2.991,.215,4.659,0);
   panel(mid,Z,2.991,4.671,min(roof(u),roof(U))-.403,0);
  }
 }
 // The cross-aisles meet the main playing area with clear paths around
 // both padded backstops and the two team benches.
 for(const s of [-1,1])spaces.walk(name+' · '+(s>0?'东':'西')+'通道',Y,[[x+9.13*s,z-18],[x+9.13*s,z+18]],.546);
 spaces.walk(name+' · 中线',Y,[[x-9.13,z],[x+9.13,z]],.51);
 part=name+'/场地照明';
 for(const u of [-8.6,0,8.6])for(let j=-5;j<=5;j+=2){
  const X=x+u,t=z+j*3.7;
  for(const k of [-1,1]){
   const a=X+.577*k;
   cyl(a,(7.99+roof(u+.577*k)-.286)/2,t,.011,roof(u+.577*k)-.286-7.99,0x485357);
  }
  box(X,8.004,t,1.688,.123,.421,0x5c6d75);
  for(let i=-1;i<=1;i++)unit('strip',X,7.926,t+i*.127,1.583,.038,.098,0xfff8e8);
  lightAt(X,7.813,t,825,0xfff6ec,13.162,'球馆');
 }
 indoorFloor(x,z,Y);
 indoorBackstops(x,z,Y+.021);
 bleachers(x,z,Y);
}

// Painted 28 × 15 m parquet court. The arcs are centred beneath the rims,
// 1.575 m inside each end line. A teal apron separates play from circulation.
function indoorFloor(x,z,Y){
 part='室内篮球馆/木地板与场线';
 const cream=0xf5f0dc,ink=0x245969,paint=0x277576;
 box(x,Y+.006,z,19.1,.011,32.65,paint);
 const wood=[0xd4a16a,0xe1b67b,0xd6a572,0xdbab70,0xdab078,0xe6bc82];
 for(let j=0;j<100;j++){
  const X=x-7.5+(j+.5)*.15;
  let a=-14;
  for(let i=0;a<14;i++){
   const b=min(14,a+(i?4.562:1.12+.46*(j*5%8)));
   unit('timber',X,Y+.016,z+(a+b)/2,.149,.011,b-a-.002,wood[(j*31+i*7+(j*j%5))%6]);
   a=b;
  }
 }
 const line=(X,Z,w,d,c=ink)=>box(X,Y+.028,Z,w,.005,d,c);
 const curve=(Z,r,t,a,b,n,c=ink)=>arc(x,Y+.03,Z,r,.006,t,c,a,b,n);
 box(x,Y+.023,z,15.3,.004,.052,ink);
 cyl(x,Y+.024,z,1.775,.005,paint);
 curve(z,1.8,.05,0,TAU,72);
 line(x,z,3.46,.055,cream);
 for(const s of [-1,1]){
  const b=z+s*14,f=z+s*8.2,rim=z+s*12.425,angle=s>0?PI:0;
  line(x+s*7.5,z,.058,28.06);line(x,b,15,.055);
  box(x,Y+.023,z+s*11.1,4.89,.003,5.798,paint);
  line(x,f,4.9,.05,cream);
  const q=Math.asin(6.6/6.75);
  curve(rim,6.75,.05,angle-q,angle+q,104);
  curve(rim,1.25,.05,angle-PI/2,angle+PI/2,44,cream);
  curve(f,1.8,.05,angle-PI/2,angle+PI/2,47);
  for(let k=0;k<12;k++){
   const a=angle+PI/2+k*PI/12;
   curve(f,1.8,.047,a,a+.151,4,cream);
  }
  for(const side of [-1,1]){
   const L=1.575+Math.sqrt(6.75**2-6.6**2);
   line(x+side*6.6,b-L*.5*s,.052,L);
   line(x+side*2.45,z+11.1*s,.052,5.8,cream);
   line(x+side*1.25,rim+.198*s,.049,.4,cream);
   for(const m of [1.75,2.65,3.05,3.95,4.85])line(x+side*2.54,b-m*s,.181,.051);
  }
 }
}
function indoorBackstops(x,z,Y){
 const scarlet=0xe95f2a,blue=0x24576c,pad=0x327082,white=0xf6f3e9;
 for(const s of [-1,1]){
  part='室内篮球馆/'+(s>0?'南':'北')+'篮架';
  const P=(u,h,v)=>[x+u,Y+h,z+v*s];
  const B=(u,h,v,w,H,d,c)=>box(...P(u,h,v),w,H,d,c);
  B(0,.242,15.69,1.168,.273,1.594,blue);
  B(0,.518,15.774,1.074,.374,1.287,pad);
  for(const i of [-1,1]){
   for(const j of [-1,1]){
    const p=15.69+.539*j;
    unit('steel',...P(.48*i,.114,p),.084,.117,.132,0x34383b);
    beam(P(.412*i,.123,p),P(.558*i,.123,p),.098,0x303534,'steelRod');
   }
   B(.181*i,1.508,15.291,.113,2.28,.136,blue);
   B(.313*i,2.862,14.112,.122,.17,2.742,blue);
   beam(P(.181*i,1.789,15.291),P(.313*i,2.874,13.444),.072,blue,'steelRod');
   beam(P(.181*i,2.611,15.291),P(.313*i,2.862,15.291),.083,blue,'steelRod');
   beam(P(.313*i,2.881,14.648),P(.737*i,3.841,12.873),.046,blue,'steelRod');
   beam(P(.313*i,2.858,12.932),P(.313*i,3.386,12.859),.058,blue,'steelRod');
  }
  B(0,1.086,15.064,.722,2.114,.312,pad);
  B(0,1.875,14.901,.731,.063,.033,white);
  B(0,2.918,12.803,1.866,.103,.147,blue);
  unit('skylight',...P(0,3.477,12.829),1.801,1.05,.052,0xc6dce1);
  for(const [w,h,cy] of [[1.8,1.05,3.477],[.59,.45,3.279]]){
   for(const k of [-1,1]){
    B(k*(w-.047)/2,cy,12.796,.047,h,.012,white);
    B(0,cy+k*(h-.047)/2,12.796,w,.047,.012,white);
   }
  }
  B(0,3.053,12.739,.173,.174,.118,scarlet);
  B(0,3.027,12.669,.158,.052,.167,scarlet);
  unit('rim',...P(0,3.05,12.425),1,1,1,scarlet);
  const pt=(i,j)=>{
   const a=(i+(j%2)*.5)*TAU/12,r=[.229,.197,.159,.137,.142][j];
   return P(r*cos(a),3.041-j*.108,12.425+r*sin(a));
  };
  for(let i=0;i<12;i++)for(let j=0;j<4;j++)for(const k of [0,j%2?1:-1])
   beam(pt(i,j),pt(i+k,j+1),.0052,white,'meshCord');
 }
}

function bleachers(x,z,Y){
 // Low retractable seating and two stair aisles on the west. Keep both
 // ends and the free strip along the east sideline clear for the players.
 const navy=0x28526b,sage=0x387778,grey=0xaeb8b7;
 for(const s of [-1,1]){
  const Z=z+7.69*s;
  part='室内篮球馆/西侧看台 '+(s>0?'南':'北');
  for(let r=0;r<4;r++){
   const X=x-10.741-r*.918,y=Y+r*.334;
   box(X,y-r*.167,Z,.922,.668+r*.334,14.048,0x909f9c);
   box(X+.429,y+.337,Z,.075,.019,14.062,0xd8b862);
   for(let j=-11;j<=11;j++){
    const t=Z+j*.584,col=abs(j)<3?0xd2b468:(r+j)%3?navy:sage;
    box(X-.071,y+.499,t,.241,.324,.284,0x414f57);
    box(X-.061,y+.687,t,.446,.078,.487,col);
    box(X-.276,y+.831,t,.068,.338,.486,col,0,0,.136);
   }
   for(const k of [-1,1])for(let i=0;i<2;i++){
    const h=.167*(r*2+i+1);
    box(X+.2295-i*.459,Y+h/2,Z+7.32*k,.459,h,.561,grey);
   }
  }
  for(let k=-7;k<=7;k++)cyl(x-14.032,Y+1.751,Z+k,.035,1.148,navy);
  for(const h of [1.738,2.311])box(x-14.032,Y+h,Z,.073,.076,14.184,navy);
  part='室内篮球馆/场边替补席';
  for(const j of [-1,1]){
   const t=Z+1.612*j,X=x+11.228;
   for(const i of [-1,1]){
    box(X,Y+.186,t+1.326*i,.328,.356,.104,navy);
    box(X,Y+.04,t+1.326*i,.511,.074,.124,navy);
   }
   for(const i of [-1,0,1])unit('timber',X+i*.166,Y+.404,t,.157,.08,3.152,0xbf8959);
  }
 }
 part='室内篮球馆/记录台';
 const X=x+11.18;
 box(X,Y+.741,z,.732,.072,3.427,0x7e6250);
 for(const k of [-1,0,1]){
  box(X,Y+.353,z+1.557*k,.673,.703,.059,navy);
  box(X+.77,Y+.444,z+k*.99,.404,.067,.434,sage);
  for(const a of [-1,1])box(X+.77,Y+.204,z+k*.99+.164*a,.335,.411,.054,navy);
 }
 box(X-.329,Y+.453,z,.051,.552,3.331,sage);
 sign('记 录 台',X-.36,Y+.458,z,1.25,.337,-PI/2,'#387778','#fff3db');
 for(const k of [-1,1]){
  box(X,Y+.783,z+k*1.15,.228,.009,.315,0xf4ead4);
  box(X-.05,Y+.795,z+k*1.142,.012,.014,.161,navy);
  box(X-.123,Y+.959,z+k*.318,.194,.354,.61,0x2e4245);
  for(const i of [-1,1]){
   const v=z+k*.318+i*.134;
   sign('0',X-.225,Y+.957,v,.249,.287,-PI/2,k===1?'#983929':'#244760','#fffbea');
   cyl(X-.176,Y+1.146,v,.019,.068,grey);
  }
 }
}
