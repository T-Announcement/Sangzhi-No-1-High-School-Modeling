'use strict';
// Shared gate, school drive, quay and river stairs. Metres. The two local
// directions are tangent to the street and perpendicular towards the water.
function gateBox(u,y,v,w,h,d,col,k='box',rot=0){
 unit(k,...gatePoint(u,y,v),w,h,d,col,-gatePlan.angle+rot);
}
function gateBeam(a,b,r,c,k='steelRod'){beam(gatePoint(...a),gatePoint(...b),r,c,k)}
// Viewed from the public road, from the school name column to the
// sheltered guard post. Two independent boom cabinets, one motorised
// sliding gate and two pedestrian lanes. All dimensions are visual fits.
function entranceHardware(B,R){
 const angle=-gatePlan.angle,steel=0x949fa0,black=0x252e31,wat=0x435257,red=0xb23b31;
 const face=(txt,u,y,v,w,h,s,bg,fg)=>sign(txt,...gatePoint(u,y,v),w,h,angle+(s<0?PI:0),bg,fg);
 const mid=gatePlan.vehicle;
 part='校门/分道安全岛';
 for(const u of [mid,mid+4.253]){
  const depth=u===mid?4.12:3.69;
  B(u,.148,0,.733,.17,depth,0xada899);
  for(const s of [-1,1]){
   B(u,.143,s*depth*.5,.367,.159,.367,0xaaa696,'round');
   for(let j=-4;j<=4;j++)B(u+s*.367,.152,j*depth/9,.018,.133,depth/9-.006,j%2?0x363839:0xf3bf43);
  }
 }
 // Exit boom at rest, entrance boom rising. Rubber underside, reflector
 // tabs on both faces, hubs, U-shaped rests, read heads and induction loops.
 for(const s of [-1,1]){
  part='校门/车辆'+(s>0?'入口':'出口')+'抬杆';
  const v=s*.35,x=mid+s*.121,end=mid+s*3.823;
  B(x,.773,v,.284,1.095,.416,0xd7d6ce,'steel');
  B(x,.297,v,.337,.139,.472,wat,'steel');
  B(x,1.126,v,.31,.404,.423,0xdf943b,'steel');
  B(x,.757,v+s*.215,.221,.433,.017,black);
  for(let j=0;j<5;j++)B(x,.558+j*.024,v+s*.221,.144,.008,.009,black);
  const slope=s>0?1.068:.008,L=3.529,h=1.174,z=v+s*.267;
  const p=(d,k=0,t=0)=>[x+s*(d*cos(slope)-k*sin(slope)),h+d*sin(slope)+k*cos(slope),z+t];
  R([x,h,v],[x,h,z+s*.09],.118,black);R([x,h,z+s*.075],[x,h,z+s*.101],.071,steel);
  R(p(0),p(L),.058,0xf6f3e9);R(p(.13,-.064),p(L-.029,-.064),.016,black);
  for(let j=0;j<7;j++)R(p(.274+.465*j),p(.483+.465*j),.061,red);
  R(p(.085),p(.242),.072,black);
  B(end,.581,z,.08,1.042,.074,steel,'steel');
  B(end,1.064,z,.07,.039,.242,wat,'steel');
  for(const t of [-.093,.093])B(end,1.147,z+t,.058,.146,.038,black);
  const lane=mid+s*2.101;
  for(const t of [-1,1]){
   B(lane+t*.978,.068,s*3.672,.022,.007,1.348,0x505355);
   B(lane,.068,s*3.672+t*.671,1.97,.007,.024,0x505355);
  }
  const U=mid+s*4.243,D=s*1.312;
  B(U,.839,D,.096,1.546,.103,wat,'steel');
  B(U,1.043,D,.489,.539,.219,black,'steel');
  face(s>0?'入 口':'出 口',U,1.152,D+s*.117,.433,.188,s,'#111b1b','#a4ffbe');
  B(U,1.549,D,.239,.217,.425,0xe1e0d6,'steel');
  B(U,1.551,D+s*.22,.191,.169,.033,0x303940);
  R([U,1.553,D+s*.22],[U,1.553,D+s*.246],.053,0x14222a);
  B(U,1.677,D+s*.043,.278,.033,.536,wat,'steel');
  for(const t of [-1,0,1])B(U+t*.081,.889,D+s*.114,.035,.023,.011,0x78cf99,'led');
  // Distinct direction arrow on the inside of each lane.
  B(lane,.067,-4.76,.104,.007,1.38,0xeee9d7);
  for(const m of [-1,1])B(lane+m*.155,.068,-4.76-s*.471,.083,.008,.528,0xede8dc,'box',-s*m*.619);
 }
 part='校门/电动推拉门';
 // Stainless steel sliding grille stacked at the right jamb. Runs in
 // twin tracks across the actual opening, clear of the pedestrian wing.
 for(const t of [-.149,.149])B(2,.063,t,12.796,.009,.037,steel,'steel');
 for(let i=0;i<=18;i++){
  const u=5.883+i*.1332;
  for(const d of [-.148,.148]){
   B(u,.944,d,.044,1.665,.046,steel,'steel');
   if(i<18)for(const k of [0,1])R([u,.299+k*1.31,d],[u+.1332,1.609-k*1.31,d],.013,0xd6d3c6);
   if(i%3===0)R([u,.158,d-.034],[u,.158,d+.034],.096,black);
  }
  B(u,1.776,0,.069,.054,.337,0xb8b5aa,'steel');
  B(u,1.461,0,.047,.053,.341,0x995248);
 }
 for(let y of [.264,1.537])B(7.051,y,0,2.581,.054,.064,wat,'steel');
 B(5.533,.962,0,.625,1.806,.668,wat,'steel');
 B(5.533,1.209,.336,.571,.519,.037,0x171d22);
 face('一中',5.533,1.204,.36,.501,.224,1,'#171d22','#e9bd6a');
 for(const s of [-1,1]){
  B(5.533+s*.276,1.15,.348,.036,1.294,.033,steel,'steel');
  for(let j=0;j<3;j++)B(5.533+s*.108,.413+j*.061,.34,.167,.024,.032,black);
 }
 B(5.533,1.891,0,.631,.082,.685,0xb3aea3,'steel');
 B(5.533,1.996,0,.08,.137,.08,0xf3a444,'led');
 part='校门/雨棚下人行闸机';
 const centre=gatePlan.passenger;
 for(const j of [-1,0,1]){
  const u=centre+j*1.229;
  B(u,.102,0,.318,.116,1.67,black,'steel');
  B(u,.556,0,.282,.847,1.634,0xb0b6b3,'steel');
  B(u,.965,0,.311,.078,1.674,0x586268,'steel');
  for(const s of [-1,1]){
   B(u,.879,s*.827,.198,.097,.036,0x38504d);
   B(u,.882,s*.851,.122,.025,.01,j===0?0xd46a55:0x85d08c,'led');
   B(u,1.015,s*.59,.181,.022,.264,0x20272b);
   B(u,1.029,s*.613,.125,.011,.117,0x6f9092);
   B(u+s*.146,.536,.113,.023,.453,.299,wat,'steel');
  }
  if(j!==0){
   B(u,1.241,.26*j,.047,.471,.051,black,'steel');
   B(u,1.438,.26*j,.168,.264,.04,black,'steel');
   B(u,1.442,.283*j,.128,.207,.012,0x416066);
  }
 }
 for(const s of [-1,1])for(const j of [-1,1]){
  const u=centre+s*.6145+j*.389;
  B(u,.624,.18,.038,.644,.397,0x77aaa9,'skylight');
  B(u,.934,.18,.059,.033,.402,0x6a888d,'steel');
 }
 for(const s of [-1,1]){
  // Flush, grooved path; the kerb on the right terminates before the lane.
  B(centre+.6145*s,.051,2.67,.364,.006,2.815,0xbfad7e);
  for(let k=-2;k<=2;k++)B(centre+.6145*s+k*.058,.056,2.67,.023,.007,2.809,0xcfbc85);
 }
}
function gateBed(){
 const B=gateBox;
 const saved=seed;seed=34928;
 // Retain the three-colour beds from V39 / V43 and the unobstructed
 // strip alongside them in the latest alumni correction.
 for(const [U,V,W,D] of gatePlan.beds){
  part='校门/三段三色花带';
  B(U,.173,V,W,.25,D,0x705544);
  for(let s of [-1,1]){
   const segs=Math.ceil(D/.924);
   for(let i=0;i<segs;i++)B(U+s*W*.5,.226,V+((i+.5)/segs-.5)*D,.144,.352,D/segs-.009,0xb6a394);
   for(let i=0;i<5;i++)B(U+(i-2)*W/5,.226,V+s*D/2,W/5-.012,.352,.149,0xb6a394);
  }
  const rows=Math.ceil((D-.34)/.53);
  for(let j=0;j<7;j++)for(let i=0;i<rows;i++){
   const u=U+(j-3)*.458+rand(-.064,.064),v=V+((i+.5)/rows-.5)*(D-.38)+rand(-.047,.047);
   const gold=j>1&&j<5,high=gold?.57:.625;
   const c=new T.Color(gold?pick([0x8a9336,0x99993c,0x8b9033]):pick([0x6a3232,0x733336,0x833b3c]));
   const h=rand(.322,.427),a=rand(-.38,.38);
   B(u,high,v,.41,h*.79,.399,c,'crown',a);
   B(u,high+.08,v,.39,h,.413,c,'lance',a);
   B(u,high+.101,v,.374,h,.39,c.clone().multiplyScalar(1.19),'spray',a+.87);
  }
 }
 part='校门/壁灯与檐灯';
 for(const [u,v] of [[-16.10,1.35],[12.47,1.605]]){
  B(u,2.52,v+.024,.248,.26,.066,zinc);
  B(u,2.52,v+.142,.328,.213,.19,gun);
  B(u,2.457,v+.256,.252,.099,.055,0xffeccb,'led');
  lightAt(...gatePoint(u,2.43,v+.358),84,0xffd8a4,5.69,'门前照明');
 }
 for(const u of [11.2,14.24,17.26]){
  B(u,3.45,.557,.419,.035,.39,0xffedc7,'led');
  lightAt(...gatePoint(u,3.376,.556),108,0xffedc7,6.58,'门前照明');
 }
 for(const u of [-16.81,-13.17]){
  B(u,.158,1.633,.31,.194,.225,0x55524e);
  B(u,.25,1.602,.25,.035,.214,0xf6d4a4,'led');
  lightAt(...gatePoint(u,.42,1.492),56,0xffdbac,4.8,'门前照明');
 }
 seed=saved;
}
// Use the same curve for paint, lights and tree planting; preserve dash
// lengths through the corner instead of changing them at every vertex.
function paintStripe(nodes,shift,colour,width,stroke=0,period=0,skip=()=>false){
 let distance=0;
 const pt=(i,d)=>{
  const [x,z]=nodes[i],[u,v]=nodes[i-1]||nodes[i],[a,b]=nodes[i+1]||nodes[i];
  const s=d/Math.hypot(a-u,b-v);
  return [x-s*(b-v),z+s*(a-u)];
 };
 for(let i=1;i<nodes.length;i++){
  const [x,z]=pt(i-1,shift),[u,v]=pt(i,shift);
  const length=Math.hypot(u-x,v-z);
  if(length<.001)continue;
  const yaw=Math.atan2(z-v,u-x);
  for(let l=0;l<length-1e-5;){
   const phase=period?(l+distance+.00001)%period:0,visible=!period||phase<stroke;
   const step=min(length-l,period?(visible?stroke:period)-phase+.00001:1.46);
   const t=(l+.5*step)/length,a=mix(x,u,t),b=mix(z,v,t);
   if(step>.001&&!skip(a,b))box(a,.066,b,step+.001,.008,width,colour,yaw);
   l+=step;
  }
  distance+=length;
 }
}
function markApproach(){
 const yellow=0xd7ab4d,white=0xebe9db;
 const nodes=streetPlan.avenue;
 const corner=nodes.slice(-25);
 for(const s of [-1,1]){
  paintStripe(streetPlan.approach,s*2.93,white,.106,0,0,(x,z)=>x< -13.65);
  // Taper the painted lane to the narrower stand road.
  const [x,z]=corner[0];
  const line=corner.map(([u,v],i)=>{
   const t=i/24,slope=t*PI/2,delta=s*mix(2.93,2.31,t);
   return [u+delta*sin(slope),v+delta*cos(slope)];
  });
  paintStripe(line,0,white,.106);
 }
 paintStripe(streetPlan.approach,0,yellow,.125,2.44,6,(x,z)=>x< -14.21);
 paintStripe(corner,0,yellow,.125,2.44,6);
 // Quiet campus branches have no highway centre line. Short inset seams
 // guide the two vehicle lanes past the barrier island into the parking fork.
 for(const side of [-1,1])gateBox(gatePlan.vehicle+side*3.823,.067,-.16,.081,.009,8.95,white);
 gateBox(gatePlan.vehicle,.067,-4.89,.104,.008,5.37,yellow);
 for(let j=0;j<5;j++)gateBox(gatePlan.vehicle,.067,2.62+j*.51,.114,.008,.316,yellow);
 // The footpaths meet the straight drive at true openings in the kerb.
 for(const x of [29,77,125]){
  const z=streetPlan.axis;
  for(let j=-2;j<=2;j++)box(x+j*.49,.068,z-3.21,.277,.011,.423,white);
 }
}
// Place the winding garden path in the green belt between the straight
// avenue and the fence. Stagger the rear row instead of following asphalt.
const southStems=[];
function plantSouthWalk(x){
 const path=streetPlan.garden;
 const i=path.findIndex(p=>p[0]>=x);
 let z;
 if(i>0) {
  const [a,b]=path[i-1],[c,d]=path[i];
  const walk=mix(b,d,(x-a)/(c-a));
  z=walk+((x%3===1&&walk<94.7&&x<115)?-3.71:3.66);
  if(x>119&&x<147)z=walk+3.44;
  z=max(87.45,z);
 }else z=83.53+sin(x*.137)*2.27;
 if(x>178)z=min(z,87.7-(x-175)*.333);
 if(x>140&&x<166||x>194)return;
 const r=rand(2.28,3.68),label=pick(['香樟型','桂花型','枫香型','广玉兰型']);
 const a=x+rand(-.91,.91);
 // Consume the existing tree's colour and local branching budget even
 // where the south-garden structures now occupy a former planting spot.
 if(southGardenReserved(a,z,true)){for(let i=0;i<53;i++)rnd();return}
 southStems.push([a,z]);tree(a,z,r,pick(greens),false,label,1.02);
}
function fillSouthBelt(){
 const saved=seed;seed=77221;
 for(const [x,z] of streetPlan.southTrees){
  if(southGardenReserved(x,z,true))continue;
  if(southStems.some(([a,b])=>Math.hypot(a-x,b-z)<4.83))continue;
  tree(x,z,rand(2.51,3.67),pick(greens),false,pick(['香樟型','广玉兰型','枫香型','桂花型']),1.46);
  southStems.push([x,z]);
 }
 for(const [x,z] of streetPlan.southLow){
  if(southGardenReserved(x,z,false))continue;
  part='林荫道/林下灌木';
  const c=pick([0x4b6a35,0x4e652c,0x425c27,0x4a6138,0x6a463a]);
  const n=rand(.48,.84),r=rand(.26,1.);
  bush(x,z,n,c,n*rand(1.04,1.56),.024);
  if(r>.6)bush(x+rand(-.42,.5),z+.479,n*.71,c,n,.016);
  undergrowth(x,z,1.03,.98,7);
 }
 seed=saved;
}
function sportGrove(){
 const saved=seed;seed=32096;
 for(const [i,[x,z]] of streetPlan.sportsGrove.entries()){
  const treeType=['香樟型','香樟型','广玉兰型','桂花型','枫香型'][floor(i/3)%5];
  tree(x,z,rand(2.38,3.44),pick(greens),false,treeType,.96);
 }
 // Outside the campus, small stands break up the wedge behind the wall.
 for(let i=0;i<118;i++){
  const x=rand(279.5,325),z=rand(-121,-52),r=rand(2.4,4.1);
  if(x>286-(z+64)*.56||reserveStreet(x,z,r*2.6))continue;
  part='沿河/东岸次生林';
  tree(x,z,r,pick(greens),true);
 }
 seed=saved;
}
function gateMarkings(){
 const V=gatePlan.street,B=gateBox,gold=0xe5b855,white=0xf3f0df;
 part='沿河/校门禁停网格与斑马线';
 const halfW=11.52,halfD=3.82;
 // Hatch diagonals clipped at the perimeter rather than spilling onto the kerb.
 for(const s of [-1,1]){
  B(0,.066,V+s*halfD,2*halfW+.108,.008,.113,gold);
  B(s*halfW,.066,V,.113,.008,2*halfD,gold);
  for(let i=-5;i<=5;i++){
   const centre=i*2.84,lo=max(-halfD,-halfW-centre),hi=min(halfD,halfW-centre);
   if(hi<=lo)continue;
   const m=(hi+lo)/2;
   B(centre+m,.067+(s+1)*.00052,V+s*m,(hi-lo)*Math.SQRT2,.007,.088,gold,'box',-s*PI/4);
  }
 }
 for(let i=-5;i<=5;i++)B(16.64,.066,V+i*.746,4.21,.008,.38,white);
 for(const s of [-1,1]){
  B(s<0?-14.06:20.17,.066,V+s*2.1,.281,.008,3.66,white);
  for(let i=0;i<6;i++)B(16.64+(i-2.5)*.68,.052,V+s*4.865,.673,.036,.569,0xbfa469);
 }
 // Drained flush foot crossing. No old grey spur beyond the public street.
 for(const u of [-17.58,-9.03,3.85,21.53]){
  B(u,.068,15.059,.894,.012,.344,0x434a49);
  for(let i=-6;i<=6;i++)B(u+i*.066,.077,15.059,.025,.013,.312,0x85867f);
 }
}
function riversideLamp(x,z,heading,y0=0){
 const angle=-heading;
 const pt=(d,y)=>[x+d*sin(heading),y0+y,z-d*cos(heading)];
 footing(x,z,y0+.004,.304);
 unit('mast',x,y0+4.065,z,.117,7.994,.117,0xa3a5a4);
 for(const h of [1.14,7.1,7.76,8.041])cyl(x,y0+h,z,.109,.082,0x747c7d);
 // Short bent outreach and a ribbed IP housing. Optical centre is over the
 // carriageway while the footing stays behind the outer kerb.
 let last=pt(0,7.633);
 for(let i=1;i<=7;i++){
  const a=i*PI/14,next=pt(1.47*(1-cos(a)),7.633+.933*sin(a));
  beam(last,next,.057,zinc,'steelRod');last=next;
 }
 beam(pt(0,7.06),pt(1.34,8.546),.036,zinc,'steelRod');
 beam(last,pt(2.15,8.571),.058,zinc,'steelRod');
 box(...pt(2.239,8.566),.436,.127,1.066,0x727c80,angle);
 for(let j=0;j<8;j++)box(...pt(1.906+j*.108,8.645),.389,.046,.028,zinc,angle);
 unit('led',...pt(2.269,8.474),.379,.075,.936,0xffeac5,angle);
 lightAt(...pt(2.269,8.362),767,0xffdeae,17,'滨河路灯');
}
const terraceTop=.084,stairLip=26.245,riverTread=.302,riverRiser=.1585,riverSteps=33;
function stairFoot(n){return stairLip+n*riverTread+.84*floor(n/11)}
function riverTerrace(){
 const B=gateBox,R=gateBeam,stone=0xc3bcb0,rail=0x6d777a;
 const v0=gatePlan.street+gatePlan.width/2;
 part='沿河/临河平台';
 B(1.55,.016,(v0+stairLip)/2,37.1,.132,stairLip-v0,0xaba597);
 // Staggered slabs and contrasting bands line up with the centre flight.
 const courses=10,W=37.1/25,D=(stairLip-v0)/courses;
 for(let j=0;j<courses;j++){
  const stagger=(j%2)/2;
  for(let k=0;k<25+stagger;k++){
   const a=max(0,k-stagger),b=min(25,k+1-stagger);
   B(-17+(a+b)*W/2,.077,v0+D*(j+.5),W*(b-a)-.012,.014,D-.011,
     (k===6||k===16)&&j>1?0xa49f95:pick([0xc9bfb2,0xc2b9ac,0xc7c0b3,0xc3bbaf]));
  }
 }
 for(const side of [-1,1]){
  // Low stone planting enclosures frame the water view, away from the gate
  // and the tactile strip at the right-hand crossing.
  const u=side*11.87;
  B(u,.38,18.16,5.37,.589,2.182,0x918478);
  B(u,.69,18.16,5.48,.139,2.264,0xbbb2a4);
  B(u,.765,18.16,5.08,.048,1.887,0x5c5143);
  for(let i=0;i<14;i++){
   const t=u+(i%7-3)*.676,p=18.16+(i<7?-.411:.411);
   const hue=pick([0x526633,0x435835,0x4f692d,0x573639]);
   B(t,1.027,p,.415,.315,.534,hue,'crown',2.4*i);
   B(t,1.079,p,.488,.421,.551,hue,'lance',2.4*i);
  }
  for(const x of [u-1.345,u+1.345]){
   for(const s of [-1,1]){
    B(x+s*.842,.302,19.936,.162,.443,.538,0x535a59);
    B(x+s*.842,.738,19.705,.082,.598,.086,0x535a59);
   }
   for(let k=0;k<5;k++)B(x,.528,19.706+k*.112,2.183,.054,.101,0x996c47);
   for(let k=0;k<3;k++)B(x,.765+k*.11,19.761,2.183,.096,.044,0x926848);
  }
 }
 for(const u of [-15.19,7.84]){
  const [x,,z]=gatePoint(u,0,17.36);
  footing(x,z,terraceTop,.232);
  cyl(x,2.111,z,.066,4.055,gun);
  unit('lens',x,4.28,z,.25,.341,.25,0xfff0c8);
  unit('cap',x,4.517,z,.357,.14,.357,gun);
  lightAt(x,4.081,z,224,0xffe4ba,9.42,'步道灯');
 }
 // Three runs follow the stone steps in V56. Cut the bank behind them
 // (groundLevel) so the old terrain never protrudes between adjacent nosings.
 part='沿河/三跑宽石阶';
 const half=7.57;
 for(let i=0;i<riverSteps;i++){
  const a=stairFoot(i),b=stairFoot(i+1),y=terraceTop-(i+1)*riverRiser;
  const colour=[0xabaa9f,0xb5b2ab,0xaba79e,0xb5afa6][i%4];
  for(let j=0;j<9;j++){
   const u=(j-4)*2*half/9;
   B(u,y-.14,(a+b)/2,2*half/9-.008,.28,b-a+.003,j%2?colour:0xb1ac9f);
   B(u,y-.046,b-.047,2*half/9-.007,.091,.111,0xc0bbad);
  }
  for(const s of [-1,1]){
   // Solid return down to the water, including the deeper half of the slope.
   B(s*(half+.196),y/2-3.24,(a+b)/2,.41,y+6.48,b-a+.001,0x867f73);
   B(s*(half+.196),y-.443,(a+b)/2,.428,1.225,b-a+.01,0x908779);
   B(s*(half+.196),y+.161,(a+b)/2,.463,.094,b-a+.018,0xc0b8a9);
  }
 }
 const low=terraceTop-riverSteps*riverRiser,last=stairFoot(riverSteps);
 for(const u of [-7.755,0,7.755]){
  for(let run=0;run<3;run++){
   const n=run*11,z=stairFoot(n),y=terraceTop-riverRiser*n;
   const l=11*riverTread,d=11*riverRiser;
   for(const h of [.678,1.045]){
    R([u,y+h,z],[u,y+h-d,z+l],.037,rail);
    R([u,y+h-d,z+l],[u,y+h-d,z+l+.84],.037,rail);
   }
   for(let i=0;i<=4;i++){
    const t=i/4;
    R([u,y-d*t-.11,z+l*t],[u,y-d*t+1.049,z+l*t],.033,rail);
   }
  }
  R([u,low,last],[u,low+1.045,last],.033,rail);
 }
 // The low apron meets the water rather than finishing in mid-air.
 B(0,low-1.405,last+.548,15.93,2.81,1.107,0x817a6b);
 for(let i=0;i<16;i++)B(i-7.5,low-.039,last+1.103,.992,.096,.164,0x9a9283);
 for(const s of [-1,1]){
  const a=s<0?-17:7.755,b=s<0?-7.755:20.1,l=b-a;
  B((a+b)/2,-.225,stairLip,l,1.06,.61,0x827969);
  B((a+b)/2,.295,stairLip,l,.132,.698,0xada698);
  for(const h of [.614,1.047])B((a+b)/2,h,stairLip,l,.055,.056,0x656b66,'steel');
  for(let j=0;j<=6;j++)B(a+j*l/6,.682,stairLip,.109,.744,.109,0x777773,'steel');
 }
}
// The treads and bank run off the same estimated gate axis.
// Keep the backing below the joints, even at changes in the slope.
function stoneRevetment(){
 const saved=seed;seed=97125;
 part='沿河/石砌护坡';
 const courses=17,start=26.32,foot=34.42;
 function panel(a,b,v0,v1,h,rise,c){
  const y0=revetHeight(v0),y1=revetHeight(v1),rho=Math.atan2(y0-y1,v1-v0);
  const y=(y1+y0)/2+cos(rho)*(rise-h/2),v=(v0+v1)/2+sin(rho)*(rise-h/2);
  unit('box',...gatePoint((a+b)/2,y,v),b-a,h,Math.hypot(v1-v0,y1-y0),c,-gatePlan.angle,rho);
 }
 for(const [a,b] of [[revetLeft,-7.946],[7.946,revetRight]]){
  for(let i=0;i<courses;i++){
   const v0=start+(foot-start)*i/courses,v1=start+(foot-start)*(i+1)/courses;
   panel(a,b,v0-.051,v1+.051,.89,-.018,0x625d52);
   let left=a;
   while(left<b-.03){
    let right=left+(i%2&&left===a?.55:rand(.934,1.205));
    if(right>b-.398)right=b;
    const c=pick(i>13?[0x777365,0x7a7567,0x6d6c60,0x797466]:
                      [0x999689,0x928f82,0x8f897b,0xa49e91,0x969184,0x908a80]);
    panel(left+.009,right-.009,v0+.006,v1-.006,.24,rand(.012,.028),c);
    left=right;
   }
  }
  gateBox((a+b)/2,-5.803,foot+.031,b-a,.928,.298,0x726b5d);
  // Discontinuous small shoals under the toe, clear of the final landing.
  for(let j=0;j<12;j++){
   const mid=rand(a+.88,b-.88),v0=rand(34.58,35.71);
   for(let k=0;k<8;k++){
    const [x,,z]=gatePoint(mid+rand(-.84,.84),0,v0+rand(-.131,.4));
    const y=bankMeshY(x,z),r=rand(.089,.34);
    if(y<waterY-.2)continue;
    if(k<6)unit('rock',x,y-.094*r,z,1.28*r,.79*r,r,pick([0x777467,0x756d60,0x6f7068,0x928677]),rnd()*PI,.15,rnd()*.43);
    else if(y>waterY)unit('sedge',x,y-.034,z,r,rand(1.62,2.27)*r,.78*r,pick([0x677844,0x667846,0x81864a]),rnd()*PI);
   }
  }
 }
 seed=saved;
}
function riverFront(){
 const saved=seed;seed=722101;
 const near=(x,z)=>{
  const [u,v]=gateCoords(x,z);
  return v<36&&v>-4&&u>-22&&u<24||x<bridgePlan.x+11||z<-179||
   Math.hypot(x-gymRoad.at(-1)[0],z-gymRoad.at(-1)[1])<18.86;
 };
 part='沿河/滨河道路标线';
 const avoid=(x,z)=>abs(x-bridgePlan.x)<12||z<-214||Math.hypot(x-gymRoad.at(-1)[0],z-gymRoad.at(-1)[1])<15.33;
 paintStripe(quay,0,0xdbb352,.139,4.1,6.8,(x,z)=>avoid(x,z)||near(x,z));
 for(const s of [-1,1])paintStripe(quay,s*3.816,0xf0ece0,.122,0,0,
   (x,z)=>avoid(x,z)||near(x,z));
 // Through lines extend across the bypass. Leave the throat of each junction clear.
 part='沿河/北侧干道与桥头标线';
 const Y=0xdcb965,W=0xe6e5de,by=streetPlan.bypass;
 const gap=(x,z)=>abs(x-bridgePlan.x)<9.6||Math.hypot(x-eastBridge.top[0],z-eastBridge.top[1])<13.6||
  Math.hypot(x-gymRoad[0][0],z-gymRoad[0][1])<11.4;
 for(const s of [-1,1]){
  paintStripe(by,s*1.063,Y,.128,0,0,gap);
  paintStripe(by,s*4.05,W,.132,4.12,7.97,gap);
  paintStripe(by,s*8.054,W,.158,0,0,gap);
 }
 part='沿河/北侧绿化带';
 for(const [x,z,a,treeHere] of streetPlan.median){
  const c=pick([0x4c6229,0x436239,0x576732,0x526f39]);
  unit('crown',x,.545,z,1.61,.396,.676,c,-a);
  unit('lance',x,.557,z,1.57,.52,.77,c,-a);
  if(treeHere){
   cyl(x,1.686,z,.091,3.12,0x68534a);
   for(let j=0;j<4;j++){
    const ang=2.41*j;
    unit('grove',x+.484*cos(ang),3.86+j*.215,z+.484*sin(ang),
     1.47,1.62,1.38,pick([0x426431,0x536d39,0x3e613a]),ang);
   }
  }
 }
 part='沿河/北侧干道路灯';
 for(const [x,z,a] of streetPlan.bypassLamps)riversideLamp(x,z,a);
 part='沿河/北侧干道与桥头标线';
 const westRoad=[[bridgePlan.x,streetPlan.junction+10.6],[bridgePlan.x,bridgePlan.join-6.7]];
 paintStripe(westRoad,0,Y,.126,3.65,7.22);
 for(const s of [-1,1])paintStripe(westRoad,s*5.054,W,.147);
 part='沿河/体育馆支路与东桥标线';
 const gymLane=[[gymRoad[0][0],gymRoad[0][1]+10.4],[gymRoad[0][0],gymRoad.at(-1)[1]-15.31]];
 const diagonal=[bridgePoint(-60),bridgePoint(-11)];
 for(const nodes of [gymLane,diagonal])paintStripe(nodes,0,Y,.132,3.21,6.82);
 for(const s of [-1,1]){
  paintStripe(gymLane,s*3.24,W,.118);
  paintStripe(diagonal,s*5.1,W,.136);
 }
 for(let n=0;n<9;n++)box(gymRoad[0][0]-2.8+.693*n,.068,-107.38,.342,.008,3.21,W);
 for(let z=-213;z<-17;z+=26.5)riversideLamp(gymRoad[0][0]-4.54,z,PI/2);
 gateMarkings();riverTerrace();stoneRevetment();
 part='沿河/滨河路灯';
 for(const [x,z,a] of streetPlan.lamps){
  if(near(x,z))continue;
  riversideLamp(x,z,a);
 }
 for(const u of [-20.25,23.47]){
  const [x,,z]=gatePoint(u,0,16.98);
  riversideLamp(x,z,gatePlan.angle);
 }
 // Stem positions use the street normal. Never plant a tree on the approach,
 // at the landing of the crossing or over the top of the revetment.
 for(const s of [-1,1]){
  const points=s<0?streetPlan.innerTrees:streetPlan.outerTrees;
  for(const [x,z,a] of points){
   if(near(x,z)||abs(x-gymRoad[0][0])<6.89&&z<3||z< -151||waterDistance(x,z)>-37||x>273&&z< -94)continue;
   const [u,v]=gateCoords(x,z);
   if(abs(v)<16&&abs(u)<23.4)continue;
   if(s<0&&streetPlan.wall.some(([a,b],j)=>{
    if(!j)return false;
    const [X,Z]=streetPlan.wall[j-1],l=(a-X)**2+(b-Z)**2;
    const t=max(0,min(1,((x-X)*(a-X)+(z-Z)*(b-Z))/l));
    return Math.hypot(x-X-t*(a-X),z-Z-t*(b-Z))<1.29;
   }))continue;
   if(streetPlan.lamps.some(([b,c])=>Math.hypot(x-b,z-c)<2.94))continue;
   const r=s>0?rand(2.88,3.78):rand(2.3,3.1);
   tree(x,z,r,pick(greens),false,s>0?'滨河 · 香樟':'滨河 · 广玉兰',1.55);
  }
 }
 seed=saved;
}
