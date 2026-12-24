'use strict';
// Dormitory wings face the open gallery to the south. Each sleeping room has
// its own north wash balcony; the first hall keeps the through passage at X=8.
function dormBlock(name,x,z,w){
 const {stair,slab,partition,D,W,walk,rail,record,room,board}=spaces;
 const left=x-w/2,right=x+w/2,front=z+6.5,back=z-6.5,wall=z-3.89;
 const H=floorH,n=5,open=z===-105;
 const gap=[5.65,10.35],c=0xe5aa83,trim=0xa7a99c;
 const old=seed;seed=574+(z+200)*4;
 rect(x,z,w+3,17,'#c8c1b7');
 part=name+'/折返楼梯';
 const hole=stair(x+.146,z+3.69,.078,n,H,-1,3.89,.302);
 const coreW=3.5;
 const bays=[];
 function row(l,r){
  const k=Math.round((r-l)/4.97);
  for(let j=0;j<k;j++)bays.push([mix(l,r,j/k),mix(l,r,(j+1)/k)]);
 }
 if(open){
  row(left,gap[0]);bays.push(gap);row(gap[1],x-coreW);
 }else row(left,x-coreW);
 row(x+coreW,right);
 for(let f=0;f<n;f++){
  const y=.078+f*H,grade=f===0;
  part=name+'/楼板与外廊 '+(f+1);
  slab(left,right,back,front+1.98,y,grade?(open?[[5.69,10.31,back,front+1.98]]:[]):[hole],0xcac6b9);
  if(f){
   // Keep both connections to the landing. End the rails on the walls.
   for(const [l,r] of [[left,x-coreW],[x+coreW,right]]){
    box((l+r)/2,y+.374,front+1.865,r-l,.748,.178,peach);
    box((l+r)/2,y+.757,front+1.865,r-l,.073,.253,ivory);
    rail(0,l,r,front+1.865,y);
   }
   for(const u of [left+.084,right-.084])rail(1,front,front+1.85,u,y);
  }
  for(const [j,[a,b]] of bays.entries()){
   const cx=(a+b)*.5,d=b-a,number=(f+1)*100+j+1;
   const wash=wall-1.197,shower=a+1.449;
   const color=(j+f)%2?0x8e9f9b:0x849896;
   if(!f){
    box(a+.101,H*n*.5+.077,front+1.77,.255,H*n,.359,ivory);
    if(j%2===0)cyl(a+.1,H*n*.5,back-.116,.065,H*n,0x9d9f98);
   }
   if(grade&&a===gap[0]&&open){
    part=name+'/过街门洞';
    for(const s of [-1,1]){
     const u=8+s*2.251;
     box(u,1.808,z,.197,3.616,13,peach);
     box(u,.396,z,.239,.792,13.12,stone);
     for(const q of [front,back])box(u,1.6,q,.258,3.2,.354,ivory);
    }
    for(const q of [front,back])box(8,3.329,q,4.72,.426,.375,ivory);
    for(const v of [z-3.91,z,z+3.91])unit('strip',8,3.22,v,1.34,.07,.279,0xfff9de);
    lightAt(8,2.822,z,84,0xffe8c5,7.38,'宿舍过廊');
    continue;
   }
   part=name+'/寝室 '+number;
   box(a+.067,y+H/2,z,.134,H,13,0xdcdcd2);
   if(b===x-coreW||b===right)box(b-.067,y+H/2,z,.134,H,13,c);
   // The door hinges toward the wall. A centre aisle runs to the balcony.
   partition(0,a+.12,b-.1,front-.099,y,H,[W(a+(d-1.16)*.5, d-2.166,1.102,2.873),D(b-.958,1.134,'','wood',1)],1,c,.193,'roomGlass');
   partition(0,a+.121,b-.114,wall,y,H,[D(cx+.296,1.164,'','glazed',-1),W(b-.862,1.057,1.141,2.81,2)],-1,0xe0e3dc,.139,'roomGlass');
   // Frosted shower bay. Separate its inward leaf from the washbasin.
   partition(1,back+.11,wall-.07,shower,y,2.63,[D(wash,1.077,'','bath',-1)],1,0xc7d8d2,.1);
   box(a+.758,y+2.617,wash-.084,1.376,.057,2.398,0xd9d9d0);
   box(a+.774,y+1.767,back+.081,1.42,3.534,.162,0xe7b696);
   box((shower+b)*.5,y+.451,back+.086,b-shower,.902,.164,peach);
   box((shower+b)*.5,y+.912,back+.086,b-shower,.071,.237,ivory);
   for(const h of [1.021,1.19])box((shower+b)*.5,y+h,back+.086,b-shower,.047,.052,slate);
   for(let k=0;k<5;k++)box(mix(shower+.059,b-.145,k/4),y+1.04,back+.086,.033,.302,.033,slate);
   box(cx,y-.128,back-.048,d,.236,.101,ivory);
   for(const x of [a+.23,b-.23])cyl(x,y+2.636,back+.61,.018,.778,slate);
   beam([a+.23,y+2.48,back+.61],[b-.23,y+2.48,back+.61],.019,slate,'steelRod');
   const set=room(name,'寝室 '+number,cx,y,z,d/2,6.5,'dorm',3.37,24);
   set('淋浴',a+.754-cx,-5.186);
   set('双槽盥洗台',b-.494-cx,-5.2);
   // Three bunk frames, two clearly separated levels on each frame.
   for(let i=0;i<3;i++){
    const s=i===2?1:-1;
    set('双层床'+((j+f+i*2)%5),s*(d/2-.727),[-2.181,.653,-1.656][i],s>0?PI:0);
   }
   set('六格衣柜',d/2-.462,2.021,-PI/2);
   set('宿舍长桌',-d/2+.501,4.079,PI/2);
   set('双管灯',0,-1.21,0,3.188);
   set('双管灯',0,3.682,0,3.188);
   if((j+f)%3===1)set('晾衣',d/2-.763,-5.891);
   walk(name+' '+number,y,[[b-.958,front+.666],[b-.958,z+4.677],[cx+.153,z+3.881],[cx+.153,z-3.18],[cx+.296,z-3.4],[cx+.296,z-5.134]],.215);
  }
  part=name+'/楼梯间 '+(f+1);
  // The main gallery stays continuous through the stair core at every level.
  for(const u of [x-coreW+.061,x+coreW-.061]){
   box(u,y+1.74,z,.182,3.52,13,0xe9ceae);
   for(const q of [front+.105,front+2.19])box(u,y+1.744,q,.337,3.58,.316,ivory);
   box(u,y+3.031,front+1.204,.328,.79,2.288,ivory);
  }
  slab(x-coreW,x+coreW,front+1.98,front+2.382,y,[],0xcac6b9,.224);
  if(grade)slab(x-2.21,x+2.21,front+2.382,front+4.124,y,[],0xbbb8b0,.112);
  // Swing the entrance leaves out toward the covered forecourt.
  partition(0,x-3.5,x+3.5,front+2.274,y,H,grade?[D(x,3.267,'','pair')]:[W(x,4.978,.812,2.913,6)],grade?-1:1,peach);
  if(grade)walk(name+' 楼门',y,[[x,front+3.94],[x,front+.847]],.493);
  partition(0,x-3.5,x+3.5,back+.092,y,H,[W(x,4.078,1.114,2.749,5)],-1,c);
  // Both sides of the enclosed stairs lead to a laundry room.
  partition(0,x-3.43,x+3.43,z-2.033,y,H,[D(x-2.602,1.073,'洗衣房'),D(x+2.81,1.016,'','glazed',1)],1);
  const common=room(name,'洗衣房 '+(f+1),x,y,z-4.09,3.52,2.35,'dorm',3.38,24);
  for(let k=-3;k<=3;k++)common('洗衣机',k*.845,-1.777);
  common('双管灯',0,0,0,3.193);
  walk(name+' 主廊 '+(f+1),y,[[left+.383,front+.924],[right-.383,front+.924]],.28);
  for(const u of [x-2.6,x+2.805])walk(name+' 洗衣通道',y,[[u,front+.75],[u,z-3.325]],.223);
  for(let q=left+3;q<right;q+=6.53){
   box(q,y+3.18,front+.893,1.259,.11,.245,0x939591);
   unit('strip',q,y+3.113,front+.893,1.168,.029,.192,0xfff4de);
  }
 }
 part=name+'/入口雨棚';
 box(x,3.17,front+2.902,7.746,.296,1.628,ivory);
 box(x,.038,front+2.199,6.781,.079,1.624,stone);
 lightAt(x,2.871,front+2.695,64,0xffe4bd,4.52,'宿舍入口');
 part=name+'/屋面';
 roof(x,.169+n*H,z,w,13,true);
 box(x,.041+n*H,front+1.104,w+.12,.194,2.202,ivory);
 box(x,.142+n*H,front+1.123,7.38,.331,2.749,ivory);
 seed=old;
}

function dormFixtures(){
 const metal=0x657979,cream=0xe9e5d9,tube=(p,q,r=.018,c=metal)=>beam(p,q,r,c,'steelRod');
 const fabrics=[0x6189a5,0x718e78,0x8b7c93,0x94a9a4,0x4c6783,0x96776d,0x8aabb9];
 for(let j=0;j<5;j++)kit('双层床'+j,()=>{
  for(const s of [-1,1])for(const k of [-1,1]){
   box(.474*s,1.083,1.004*k,.045,2.142,.045,metal);
   box(.474*s,.039,1.004*k,.063,.078,.063,0x374545);
   cyl(.474*s,2.167,1.004*k,.028,.027,0xbebcb4);
  }
  for(const [i,y] of [.407,1.667].entries()){
   const tone=fabrics[(i*3+j)%7],shade=fabrics[(j+i+4)%7];
   for(const s of [-1,1]){
    box(.468*s,y-.061,0,.047,.122,2.044,metal);
    for(const h of [.117,.309,.449])box(0,y+h,s, .931,.033,.033,metal);
    for(const x of [-.301,0,.301])box(x,y+.222,s,.021,.444,.021,metal);
   }
   box(0,y-.031,0,.94,.062,1.984,0x99683c);
   unit('deskBag',0,y+.057,0,.927,.114,1.972,tone);
   unit('deskBag',.014,y+.161,-.706,.671,.116,.384,cream,.057*cos(j));
   for(const k of [-1,1])box(.003,y+.221,-.723+k*.121,.533,.003,.011,shade,.057*cos(j));
   const folded=(i+j)%3!==1;
   if(folded){
    for(let k=0;k<3;k++){
     const top=y+.151+k*.066;
     unit('deskBag',-.082+k*.009,top,.621,.698,.086,.483,shade,.025*sin(j+i));
     box(.249,top,.621,.014,.043,.409,k===1?cream:shade);
    }
   }else{
    unit('deskBag',.01,y+.147,.191,.872,.107,1.392,shade,.031);
    for(let q=-2;q<=2;q++)box(.019,y+.201,.202+q*.247,.788,.003,.014,tone,.031);
    unit('deskBag',-.009,y+.199,-.407,.878,.076,.216,cream,.031);
   }
   if(i){
    for(let s of [-1,1])tube([s*.473,y+.411,-.979],[s*.473,y+.411,s===1?.297:.985]);
    tube([.473,y,.297],[.473,y+.411,.297]);
    tube([.473,y+.224,-.995],[.473,y+.224,.297]);
   }
  }
  for(const k of [.419,.898])tube([.57,.026,k],[.502,1.948,k],.022);
  for(let i=0;i<6;i++)tube([.562-i*.01,.165+.251*i,.419],[.562-i*.01,.165+.251*i,.898],.019,0x8d9c9b);
  box(0,.197,-.62,.741,.337,.553,0x808f9c);
  box(0,.366,-.62,.761,.04,.566,0xbcc6c6);
 });
 kit('六格衣柜',()=>{
  box(0,1.038,0,2.233,2.076,.604,0x536363);
  for(let i=-1;i<=1;i++)for(let j=0;j<2;j++){
   const x=i*.729,y=.544+.995*j;
   box(x,y,.316,.709,.976,.048,0x9eaead);
   box(x-.235,y+.039,.369,.037,.218,.069,0x565e5e);
   box(x+.016,y+.34,.346,.207,.091,.012,0xe4decd);
   for(let k=-1;k<=1;k++)box(x,y-.312+k*.044,.35,.316,.012,.02,0x6e7b7b);
  }
 });
 kit('宿舍长桌',()=>{
  box(0,.758,0,2.433,.048,.626,0xb9976a);
  for(const x of [-1.163,0,1.163])box(x,.371,0,.057,.741,.579,0x8d7356);
  for(const x of [-.849,-.078,.779]){
   unit('deskEdge',x,.401,.575,.443,.057,.33,0x538795);
   for(const s of [-1,1])box(x+.176*s,.192,.575,.032,.384,.29,metal);
   staffBooks(x,.784,-.081,(x>0?2:5),1);
   cyl(x+.224,.864,-.108,.044,.163,cream);
  }
 });
 kit('双槽盥洗台',()=>{
  box(.047,.786,0,.635,.122,1.961,0xc2c6bd);
  for(let i of [-1,1]){
   const z=.491*i;
   box(.038,.86,z,.565,.044,.782,0xf1f0e6);
   box(.008,.883,z,.455,.007,.664,0xabc3c2);
   cyl(.018,.891,z,.049,.009,metal);
   cyl(.019,.342,z,.051,.684,0xd3d3c7);
   cyl(.252,.966,z,.026,.289,metal);tube([.255,1.092,z],[.058,1.092,z],.023);
   cyl(.049,1.06,z,.025,.083,metal);
   cyl(.157,.956,z+.321,.038,.178,i<0?0x568392:0xdfae60);
   cyl(.157,1.067,z+.321,.019,.067,0xf4ebd8);
   box(.335,.424,i*.88,.069,.849,.06,0xbfc7ba);
  }
  box(.342,1.569,0,.04,.786,1.627,metal);
  box(.318,1.569,0,.014,.727,1.567,0xa0b5bd);
 });
 kit('淋浴',()=>{
  box(.004,.031,0,1.104,.061,1.95,0xb6c4bc);
  box(.265,.067,-.717,.163,.012,.163,metal);
  for(let i=-2;i<=2;i++)box(.265+i*.021,.075,-.717,.01,.005,.126,slate);
  // The plumbing occupies the wall side, with a recessed pan beside the drain.
  unit('deskEdge',-.026,.068,.683,.689,.019,.451,0xe5e7d9);
  unit('deskEdge',-.015,.077,.683,.457,.006,.205,0x7b8f89);
  for(const s of [-1,1])for(let i=-2;i<=2;i++)box(.068*i,.08,.683+.156*s,.02,.006,.081,0xd8dbcd);
  box(-.531,.934,.699,.147,.312,.396,cream);
  cyl(-.51,.489,.699,.031,.844,metal);
  tube([-.51,.083,.699],[-.343,.083,.699],.031);
  box(-.438,.941,.696,.028,.065,.087,metal);
  for(const h of [.105,.421,.827,1.234,1.611,2.086,2.42])box(-.608,h,0,.021,.007,2.239,0x677b7c);
  tube([-.52,.946,.166],[-.52,2.196,.166],.021);
  tube([-.52,2.196,.166],[-.11,2.196,.166],.023);
  cyl(-.11,2.168,.166,.111,.044,0x959c97);
  box(-.539,1.036,.166,.123,.113,.299,metal);
  for(const s of [-1,1])cyl(-.477,1.108,.166+s*.109,.033,.082,0xc4bfa9);
 });
 kit('晾衣',()=>{
  for(const s of [-1,1]){
   tube([0,2.477,0],[s*.265,2.191,0],.008);
   tube([0,2.191,0],[s*.265,2.191,0],.008);
   box(s*.244,2.104,0,.172,.156,.064,0x73879b,0,0,-s*.59);
  }
  unit('deskBag',0,1.903,0,.427,.601,.056,0x8196a4);
 });
 kit('洗衣机',()=>{
  unit('deskEdge',0,.497,0,.717,.966,.659,0xe1dfd4);
  box(0,.859,.329,.676,.149,.039,0x738583);
  unit('round',0,.48,.356,.249,.081,.249,0x7f8b8b,0,PI/2);
  unit('round',0,.48,.404,.194,.048,.194,0x364a55,0,PI/2);
  for(let i=0;i<4;i++)box(.09+i*.052,.857,.364,.032,.019,.025,i===0?0x6fb49b:cream);
 });
}
