'use strict';
// The outside steps rise to .775 m. The academic galleries are at .05 m.
// Keep both benchmarks: five low internal steps connect the atrium to each wing.
function scienceInteriors(){
 const {partition,slab,D,W,stair,walk,rail,record}=spaces;
 const name='科技楼',H=floorH,left=-54.5,right=70.5,b=-75.5,e=-56.5;
 const saved=seed;seed=26121;
 rect(8,-66,128,23,'#d0ccc0');
 part=name+'/两翼折返梯';
 const wells=[-29,45].map(x=>stair(x,-63.63,.05,5,H,1,4.51,.303));
 scienceCrossing();
 part=name+'/屋顶与伸缩缝';
 scienceRoof();
 const windowRange=(lo,hi,k=4.38)=>{
  const n=Math.max(1,Math.round((hi-lo)/k)),s=(hi-lo)/n;
  return Array.from({length:n},(_,i)=>W(lo+s*(i+.5),s*.779,.928,2.89,4));
 };
 for(let f=0;f<5;f++){
  const y=.05+H*f;
  part=name+'/楼板 '+(f+1);
  const holes=f?wells:[];
  slab(left,-7.5,b,e,y,holes);slab(23.5,right,b,e,y,holes);
  if(f){
   const h=f===1?[[-1.573,17.573,-72.357,-57.292],[-5.45,-2.21,-64.2,-58.53]]:[];
   slab(-7.5,23.5,b,-52.625,y,h);
   if(f===1)slab(-7.5,23.5,-52.625,-51.031,y);
  }else{
   slab(-5.5,21.5,b,-52.625,.775,[],0xd8ceba,.775);
   slab(-7.5,23.5,-52.625,-50.95,.775,[],0xd8ceba,.775);
   for(const s of [-1,1]){
    for(let j=0;j<4;j++){
     const x=8+s*(13.65+j*.3),h=.775-.145*(j+1);
     box(x,h/2,-64.0625,.3,h,22.875,0xd1c7b2);
     box(x+s*.122,h+.002,-64.0625,.021,.005,22.612,0x8c806a);
    }
    box(8+s*15.1,.025,-64.0625,.8,.05,22.875,0xbbb9ae);
   }
  }
  part=name+'/外立面 '+(f+1);
  for(const s of [-1,1]){
   const l=s<0?left:23.5,r=s<0?-7.5:right;
   partition(0,l,r,b+.11,y,H,windowRange(l,r),-1,peach,.22,'roomGlass');
   partition(0,l,s<0?r:53,e-.11,y,H,windowRange(l,s<0?r:53),1,peach,.22,'roomGlass');
   if(s<0){
    // End the west corridor at a real opening. Both adjacent lab end
    // walls are solid, so there are no dummy window ledges over them.
    const x=left+.116;
    partition(1,b,-67.562,x,y,H,[],s,ivory,.223);
    partition(1,-64.266,e,x,y,H,[],s,ivory,.223);
    const end=f?W(-65.913,2.77):{...D(-65.913,3.03,'','void'),height:3.012,externalFrame:true};
    partition(1,-67.562,-64.266,x,y,H,[end],s,peach,.223,'roomGlass');
   }else if(f>1)partition(1,b,e,right-.116,y,H,[W(-71.86,2.45),W(-65.97,2.77),W(-60.28,2.4)],s,peach,.223);
   else partition(1,b,-61,right-.116,y,H,[W(-71.86,2.45),W(-65.97,2.77)],1,peach,.223);
   for(const k of [-1,1]){
    const z=k<0?b:e;
    const cap=(s>0&&k>0)?53:r;
    box((l+cap)/2,y+.819,z,cap-l,.122,.366,ivory);
    for(let i=0;i<5;i++){
     const x=l+.243+i*(r-l-.486)/4;
     if(s>0&&k>0&&x>52.76)continue;
     box(x,y+1.81,z+.086*k,.358,H,.408,ivory);
     if(f===0)cyl(x-.222,9.11,z+.206*k,.061,18.22,stone);
    }
    if(!(s===1&&k>0)){
     for(const i of [1,3]){
      const x=l+3.78+(r-l-7.56)*i/4;
      box(x,y+.447,z+.28*k,.953,.556,.494,0xd1d4c7);
      for(let j=0;j<5;j++)box(x,y+.288+.08*j,z+.532*k,.627,.022,.038,0x899392);
     }
    }
   }
  }
  // The two-storey central bay has real open space under the gallery.
  for(const s of [-1,1]){
   const X=8+15.5*s;
   partition(1,b,f<2?-50.95:-52.625,X,y,H,[{...D(-65.913,3.106,'','void'),height:3.205}],s,0xe3e1d8,.212);
  }
  if(f>=2){
   const northWindows=[-5.05,-.683,3.44,12.56,16.683,21.05].map(x=>W(x,3.285,1.033,2.86));
   northWindows.push(W(8,3.978,.977,2.967,4));
   partition(0,-7.5,23.5,-75.414,y,H,northWindows,-1,peach,.172,'roomGlass');
  }
  for(let s of [-1,1])box(8+s*15.379,y+1.78,-54.491,.318,H,3.881,peach);
  // The two lower storeys share the glazed lobby fronts.
  // The main north/south covered walk connects on four storeys. The eastern
  // link only connects on two. End the upper passages with glazed sashes.
  if(f<4){
   partition(0,53,60.5,-61.038,y,H,[D(56.75,2.752,'科技楼','pair')],1);
   partition(1,-61,-56.5,53.09,y,H,[],-1,peach);
   if(f>=2)partition(1,-61,-56.52,60.39,y,H,[W(-58.75,2.77)],1,peach);
   record(0,56.75,-56.51,y,4.02,'科技楼/南北连廊 '+(f+1),.72,'通口');
   walk(name+' 东厅接入',y,[[56.75,-65.99],[56.75,-55.6]],.347);
  }else partition(0,53,60.5,e-.121,y,H,[W(56.75,5.934,1.04,2.77,6)],1,peach);
  if(f<2){
   box(65.5,y+.449,-56.611,10,.898,.22,peach);
   rail(0,60.5,70.5,-56.611,y);
   for(const u of [60.68,65.5,70.32])box(u,y+1.732,-56.675,.336,H,.334,ivory);
   partition(0,60.5,70.5,-61.037,y,H,[W(62.77,2.802),W(68.072,2.845)],1);
   record(1,-58.75,70.49,y,3.62,'科技楼/东连廊 '+(f+1),.72,'通口');
  }else partition(0,60.5,70.5,-56.615,y,H,windowRange(60.5,70.5),1,peach);
  // South laboratories end against the stair walls and bridge landing.
  const subj=['物理实验室','化学实验室','生物实验室','计算机教室','仪器库房'];
  const lw=['校园书店','生物实验室','计算机教室','物理实验室','化学实验室'];
  const rw=['仪器库房','计算机教室','化学实验室','生物实验室','物理实验室'];
  for(const [l,r,j] of [[left,-7.5,0],[23.5,right,3],...(f>=2?[[-7.5,23.5,2]]:[])]){
   if(!f&&!j){
    // Both shops face the same west passage, before the first stair.
    const bays=[left,-40.54,-26.58,-7.5];
    for(let i=0;i<3;i++)scienceRoom(bays[i],bays[i+1],-75.272,-67.562,1,0,i+1,[subj[0],subj[2],'校园超市'][i]);
    continue;
   }
   const n=j===2?2:3;
   for(let i=0;i<n;i++){
    const a=mix(l,r,i/n),b=mix(l,r,(i+1)/n);
    scienceRoom(a,b,-75.272,-67.562,1,f,i+1+j*3,subj[(j+f+i*2)%5]);
   }
  }
  scienceRoom(left,-31.42,-64.266,-56.723,-1,f,20,subj[(f+4)%5]);
  scienceRoom(-26.58,-7.5,-64.266,-56.723,-1,f,21,lw[f]);
  scienceRoom(23.5,42.58,-64.266,-56.723,-1,f,22,rw[f]);
  scienceRoom(47.42,53,-64.266,-56.723,-1,f,23,'器材室');
  if(f>=2){
   if(f===4){
    part='科技楼/天文台入口';
    partition(0,-7.5,-3,-64.266,y,H,[D(-6.19,1.616,'天文台','glazed')],-1);
    walk('天文台进梯',y,[[-6.19,-65.91],[-6.19,-62.67]],.26);
    // Instrument alcove at the south end opens laterally into lab 524.
    for(const xx of [-6.63,-5.27,-3.91]){
     box(xx,y+.91,-56.64,1.24,1.82,.57,0x617278);
     for(let j=0;j<5;j++)box(xx,y+.206+.35*j,-56.64,1.28,.044,.65,0xdddacf);
    }
   }
   scienceRoom(f===4?-3:-7.5,8,-64.266,-52.865,-1,f,24,subj[(f+1)%4]);
   scienceRoom(8,23.5,-64.266,-52.865,-1,f,25,subj[(f+2)%4]);
  }
  if(f===4)scienceRoom(53,60.5,-64.266,-56.723,-1,f,26,'仪器库房');
  scienceRoom(60.5,right,-64.266,f<2?-61.12:-56.723,-1,f,27,f<2?'备品间':'计算机教室');
  part=name+'/走道 '+(f+1);
  for(const [a,b] of [[left,-7.5],[23.5,right],...(f>=2?[[-7.5,23.5]]:[])]){
   const n=Math.ceil((b-a)/5.3);
   for(let i=0;i<n;i++){
    const u=mix(a,b,(i+.5)/n);
    box(u,y+3.187,-65.95,1.277,.137,.361,0xc1bbaa);
    unit('strip',u,y+3.112,-65.95,1.19,.044,.264,0xfffded);
   }
   walk(name+' 内走道 '+(f+1),y,[[a+.5,-65.913],[b-.5,-65.913]],.497);
  }
  // Close only the north side of the bridge. Never infill the through axis.
  if(f<4){
   for(const s of [-1,1])box(56.75+3.615*s,y+1.7,-62.65,.199,3.4,3.224,0xe3e1d8);
  }
 }
 atrium();
 scienceWestDoor();
 seed=saved;
}
function scienceRoom(a,b,n,s,side,f,idx,title){
 const {partition,D,W,room,walk}=spaces;
 const name='科技楼',y=.05+floorH*f,cz=(n+s)/2,cx=(a+b)/2,w=b-a,d=s-n,t=side>0?s:n;
 const label=title+' '+((f+1)*100+idx),shop=title.startsWith('校园'),store=/库房|器材室|备品间/.test(title);
 part=name+'/'+label;
 const entry=shop?b-2.12:a+1.302,doors=[D(entry,shop?2.12:1.248,title,shop?'pair':'glazed')];
 if(w>11.5)doors.push(D(shop?a+1.366:b-1.366,1.311,'','glazed',shop?-1:1));
 if(w>11.5)doors.push(W(cx,w-6.86,shop?.468:1.285,2.818,Math.ceil((w-6.86)/1.25)));
 partition(0,a,b,t,y,3.65,doors,side,0xe2dfd5,.178,'roomGlass');
 partition(1,n,s,a+.078,y,3.65,f===4&&idx===24?[D(-54.12,1.26,'','void')]:[],1,0xe5e5dc,.154);
 partition(1,n,s,b-.077,y,3.65,[],1,0xe5e5dc,.15);
 const set=room(name,label,cx,y,cz,w*.5,d*.5,shop?'shop':'lab',3.39,29);
 const depth=d/2;
 const lamps=Math.max(1,Math.round(w/4.3));
 for(let i=0;i<lamps;i++)for(let j=0;j<(d>6?2:1);j++)set('双管灯',w*((i+.5)/lamps-.5),d>6?d*(j-.5)*.5:0,0,3.178);
 if(shop){
  const bookstore=title==='校园书店';
  // Rotate the north shop as a whole so that the cashier still faces
  // the aisle and the cold cases open towards the shelves.
  const place=(type,u,v,rot=0)=>set(type,-side*u,-side*v,rot+(side>0?PI:0));
  for(let i=-2;i<=2;i++)for(const k of [-1,1]){
   if(i===0&&k===-1)continue;
   const type=bookstore?'书架'+((i+2+(k>0?1:0))%3):'货架'+((i+3+(k>0?2:1))%3);
   place(type,i*2.84,k*.896,PI/2);
  }
  place('收银台',0,-2.53);place('盆栽',8.815,3.081);
  if(bookstore)place('文件推车',7.65,1.441);
   else for(let j=-1;j<=1;j++){
    place('冷饮柜',j*1.397,3.223,PI);
    // The linked shelves are opaque. Glazing is sorted with the rest of the shop.
    for(const s of [-1,1])unit('roomGlass',cx-side*(j*1.397+s*.307),y+1.04,cz-side*2.551,.59,1.635,.012,0x93a794);
   }
 }else if(store){
  if(d<4){
   for(let i=-2;i<=2;i++)set('档案柜',i*1.513,.94,PI);
   set('文件推车',3.96,-.547,PI/2);
  }else{
   for(let i=-floor((w-1.8)/3.92);i<=floor((w-1.8)/3.92);i++)for(let j=-1;j<=1;j++)
    set('器材储架',i*1.94,j*1.509,PI/2);
   set('文件推车',0,depth-.838,0);
  }
 }else{
  const computer=title==='计算机教室';
  const type=computer?'计算机位':title.slice(0,2)+'实验台';
  const count=computer?floor((w-4.32)/1.34):max(1,floor((w-3.75)/3.035));
  const rows=computer?floor((d-1.593)/1.646):max(2,floor((d-1.617)/2.039));
  for(let j=0;j<rows;j++){
   const v=-depth+1.404+(computer?.23:.078)+j*(computer?1.646:2.046);
   for(let i=0;i<count;i++){
    const u=(i-(count-1)*.5)*(computer?1.343:3.042);
    set(computer&&((i+2*j+f)%7===0)?'待机电脑':type,u,side*v,side>0?0:PI);
   }
  }
  // Projection surface between the windows; the podium retains sight of both exits.
  set('教具台',-w*.5+.789,-side*.304,PI/2);
  set('档案柜',w*.5-.555,-side*(depth-1.149),-PI/2);
  box(a+.2,y+1.89,cz,.082,1.35,3.49,0x2a4944);
 }
 walk(label+' 入口',y,[[entry,t+.32*side],[entry,t-.892*side]],.267);
}

function atrium(){
 const {rail,room,walk,record}=spaces;
 const y=.775,top=3.7;
 part='科技楼/两层共享大厅';
 record(0,8,-50.95,y,3.26,'科技楼/广场入口',.75,'双开');
 record(0,8,-75.5,y,3.26,'科技楼/北门',.78,'双开');
 walk('科技楼/贯穿门厅',y,[[8,-50.48],[8,-78.206]],.72);
 for(const s of [-1,1]){
  // Bronze inlay and square rose-granite column bases line the high hall.
  for(const d of [1.832,2.055,8.818,9.026]){
   const v=d<4?24.538:22.18;
   box(8+s*d,y+.004,-75.49+v*.5,d%1>.6?.072:.028,.008,v,0x916f4d);
  }
  for(const z of [-71.826,-57.838]){
   const u=8+s*9.041;
   box(u,3.951,z,.726,6.356,.726,0xe1dbce);
   box(u,1.346,z,.819,1.15,.812,0x965f46);
   for(let i=0;i<10;i++)box(u,1.83+i*.543,z,.733,.013,.733,0xa58a6a);
   for(const h of [.891,1.929,6.88])box(u,h,z,.878,.116,.878,0xa4875a);
   box(u,6.978,z,1.384,.176,1.384,0x9a7f5c);
  }
  const x=8+s*9.573;
  // Clear stairwell and a gallery with steel shoes on the inner edge.
  rail(1,-72.357,-57.292,x,top,0x875e3d);
  for(let i=0;i<7;i++)unit('skylight',x,top+.512,-71.268+2.15*i,.023,.878,2.104,0x92abad);
  for(const z of [-71.4,-59.8]){
   // Teaching displays, seen from the nave. Inner columns support gallery.
   const X=8+12.777*s;
   if(s<0&&z>-62)continue;
   box(X,1.514,z,.783,1.461,2.109,0x8e7359);
   box(X,2.254,z,.877,.069,2.254,0xd4d0c3);
   unit('ball',X,2.639,z,.315,.315,.315,0x437594);
   for(let j=0;j<3;j++){
    const r=.489+j*.095;
    for(let i=0;i<24;i++){
     const p=t=>[X+.266*sin(t),2.64+r*sin(t+j),z+r*cos(t+j)];
     beam(p(i*PI/12),p((i+1)*PI/12),.012,0xc0a272);
    }
   }
  }
  for(let j=0;j<4;j++){
   const u=8+s*(4.025+3.07*j);
   box(u,7.005,-64.831,.426,.209,21.431,0xd8ccb7);
   for(let k=0;k<6;k++)unit('strip',u,6.884,-73.08+k*3.312,.183,.033,1.737,0xffeeda);
  }
 }
 for(const z of [-72.357,-57.292]){
  rail(0,-1.573,17.573,z,top,0x826657);
  for(let i=0;i<8;i++)unit('skylight',-.376+i*2.393,top+.51,z,2.323,.881,.022,0x9badb0);
  box(8,top-.158,z,19.226,.271,.184,0x946e4d);
 }
 // A straight open staircase rises from lobby grade to the gallery.
 part='科技楼/大厅楼梯';
 const x=-3.83,rise=(top-y)/18,run=5.67/18;
 for(let i=0;i<18;i++){
  const z=-64.2+run*(i+.5),h=y+(i+1)*rise;
  box(x,h-.113,z,3.236,.226,run+.002,0xcbbaa2);
  box(x,h+.004,z-.12,3.217,.009,.036,0x887052);
  for(const s of [-1,1])box(x+s*1.568,h+.514,z,.051,1.037,.053,0x705547);
 }
 box(x,(top+y)*.5-.119,-61.365,3.23,.169,Math.hypot(5.67,top-y),ivory,0,-Math.atan2(top-y,5.67));
 for(const s of [-1,1]){
  const a=x+s*1.568;
  for(const h of [.69,1.121])beam([a,y+h,-64.2],[a,top+h,-58.53],.043,0x755b41);
  rail(1,-64.2,-58.53,x+1.614*s,top);
 }
 rail(0,-5.45,-2.21,-64.2,top);
 // A suspended model of orbital motion leaves the crossing and its sight line clear.
 part='科技楼/大厅天体模型';
 const Y=5.317,Z=-64.67;
 cyl(8,6.149,Z,.023,1.92,0x736d57);
 unit('ball',8,Y,Z,.593,.593,.593,0xd3a24b);
 for(let j=0;j<5;j++){
  const r=1.14+j*.611,q=j*1.734+.27,tilt=.116+j*.047;
  const point=t=>[8+r*cos(t),Y+r*sin(t)*sin(tilt),Z+r*sin(t)*cos(tilt)];
  for(let i=0;i<64;i++)beam(point(i*PI/32),point((i+1)*PI/32),.016,0xc0a477,'steelRod');
  const p=point(q),d=[.121,.224,.259,.178,.33][j];
  unit('ball',...p,d,d,d,[0x9f9182,0xcb9d62,0x4881a4,0xaa543c,0xc89d76][j]);
  beam(p,[p[0],7.045,p[2]],.008,0xb1ab99,'steelRod');
 }
 for(const r of [3.791,3.893,4.211])arc(8,y+.009,Z,r,.007,.048,0x987952,-PI,PI,88);
 const set=room('科技楼','中央大厅',8,y,-64,15.5,11.61,'public',6.24,39);
 for(const s of [-1,1]){
  set('盆栽',s*7.951,-6.613);set('盆栽',s*7.951,5.061);
  set('大厅座椅',s*6.752,2.137,-s*PI/2);
  set('大厅座椅',s*6.752,-3.669,-s*PI/2);
 }
}

// The west end of the passage reaches the footpath beside the roundabout.
function scienceWestDoor(){
 const x=-54.384,z=-65.913,frame=0x53676b,edge=0xacb5b4;
 part='科技楼/西出口';
 spaces.record(1,z,x,.05,2.63,part,.91,'双开');
 spaces.walk('科技楼/西侧店铺至环岛',.05,[[-7.26,z],[-61.42,z]],.59);
 spaces.walk('科技楼/西侧两店',.05,[[-9.62,-63.03],[-9.62,-68.79]],.38);
 // Staggered stone joints stop at the asphalt edge. Keep the pavement
 // slightly below road level where the curved road overlaps its end.
 rect(-57.884,z,6.924,4.586,'#b8b7af');
 box(-57.834,.028,z,6.668,.056,4.414,0xbfbcb1);
 for(let i=1;i<8;i++)box(-54.5-i*.825,.056,z,.012,.003,4.412,0x928d80);
 for(let i=-2;i<=2;i++)box(-57.834,.056,z+i*.872,6.668,.003,.014,0x928d80);
 box(x,.058,z,.351,.014,3.04,0x83837b);
 for(const s of [-1,1]){
  const u=z+s*1.399;
  box(x,1.556,z+s*1.471,.234,3.012,.088,frame);
  // Hinges on the exterior jamb. Opening toward the path leaves both
  // perpendicular lab / storeroom entrances clear on the corridor side.
  const hinge=x-.103;
  for(const H of [.321,1.312,2.244])cyl(hinge,H,u,.039,.156,edge);
  unit('roomGlass',hinge-.69,1.261,u,1.327,2.29,.019,0xa9c3c8);
  for(const dx of [.021,1.365])box(hinge-dx,1.273,u,.067,2.423,.074,frame);
  for(const h of [.137,1.021,2.439])box(hinge-.692,h,u,1.312,h<.2?.148:.065,.072,frame);
  cyl(hinge-1.192,1.134,u-s*.101,.021,.578,edge);
  for(const h of [.856,1.413])box(hinge-1.192,h,u-s*.05,.042,.038,.113,edge);
  box(x,2.781,z+s*.49,.123,.522,.046,frame);
  // Two steel brackets carry the transparent rain hood.
  const t=z+s*1.836;
  box(x-.178,2.793,t,.145,.711,.143,frame);
  beam([x-.195,2.499,t],[x-1.894,3.016,t],.04,frame,'steelRod');
 }
 unit('roomGlass',x,2.775,z,.022,.481,2.872,0x97b5c2);
 for(const h of [2.531,3.021])box(x,h,z,.212,.081,2.974,frame);
 for(let i=-2;i<=2;i++)box(x-1.276,3.061,z+i*1.069,2.321,.102,.064,frame);
 for(let i=0;i<4;i++)unit('skylight',x-1.276,3.112,z+(i-1.5)*1.069,2.313,.034,1.022,0x92acb3);
 for(const dx of [.134,2.423])box(x-dx,3.063,z,.094,.148,4.365,frame);
 box(x-.523,2.996,z,.208,.088,1.824,frame);
 unit('strip',x-.523,2.944,z,.157,.026,1.786,0xfff4df);
 lightAt(x-.523,2.85,z,76,0xffeed5,5.8,'科技楼西门');
}

// A continuous aluminium grid spans each storey. The opening in the
// lower row fits the pair of open doors and their transom in scienceNorthDoor.
function scienceCurtain(z,s){
 part='科技楼/'+(s>0?'南':'北')+'入口玻璃幕墙';
 const frame=0x53656a,cover=0x9eacae,end=15.406,head=s>0?6.17:7.11;
 const pane=(l,r,y,Y)=>{
  unit('roomGlass',8+(l+r)/2,(y+Y)/2,z,r-l-.026,Y-y-.019,.018,0xabc4ca);
 };
 const jamb=(u,y,Y)=>{
  box(8+u,(y+Y)/2,z,.071,Y-y,.158,frame);
  box(8+u,(y+Y)/2,z+s*.086,.051,Y-y,.022,cover);
 };
 const rail=(l,r,h,H=.063)=>{
  box(8+(l+r)/2,h,z,r-l,H,.155,frame);
  box(8+(l+r)/2,h,z+s*.086,r-l,H*.67,.021,cover);
 };
 for(const k of [-1,1]){
  // Side bays align with the existing stone piers on the plaza.
  const post=[1.906,3.623,5.34,7.136,8.934,10.732,12.29,13.848,end].map(v=>k*v);
  const low=k<0?-end:1.906,high=k<0?-1.906:end;
  for(const u of post)jamb(u,.775,head);
  for(let i=1;i<post.length;i++){
   const a=min(post[i-1],post[i]),b=max(post[i-1],post[i]);
   pane(a,b,.835,3.464);
   pane(a,b,3.708,head);
  }
  // A narrow safety marking follows the glazing. No opaque wall behind it.
  rail(low,high,.826,.109);
  rail(low,high,3.055);
  box(8+k*(end+1.906)/2,1.841,z-s*.018,end-1.906,.024,.009,0xc7d4cf);
  if(s<0){
   // The last few panels continue down to the lower, stepped wing floor.
   const a=k>0?13.5:-end,b=k>0?end:-13.5;
   pane(a,b,.092,.775);
   rail(a,b,.083,.078);
   for(const u of [13.5,13.848,end])jamb(k*u,.05,.775);
  }
 }
 pane(-1.906,1.906,3.708,head);
 for(const x of [-.639,.639])jamb(x,3.705,head);
 rail(-end,end,3.587,.262);
 rail(-end,end,head-.047,.094);
 rail(-end,end,head-.617);
}

// Only the laboratories above the two-storey glass lobby use window reveals.
function scienceGlazing(u,width,z,w,h,n,shade){
 const d=z+52.732;
 const fill=(x,y,b,H,c=peach)=>{
  if(H>.001)box(x,y,-52.732+d*.5,b,H,d,c);
 };
 const side=(width-w)*.5;
 let base=6.84;
 for(const s of [-1,1])fill(u+s*(w+side)/2,(base+23.172)*.5,side,23.172-base);
 for(let i=1;i<5;i++){
  const y=5.67+i*3.62,t=y-h*.5;
  fill(u,(base+t)*.5,w,t-base);
  windowBay(u,y,z+.079,1,w,h,n,shade,n===6&&i===2,'school');
  box(u,t+.009,-52.66+d*.44,w,.035,d-.062,0xc9bead);
  for(const s of [-1,1])box(u+s*(w*.5-.034),y,-52.736,.068,h+.068,.041,0xbeb496);

  base=y+h*.5;
 }
 fill(u,(base+23.172)*.5,w,23.172-base);
}
function scienceFixtures(){
 const wood=0xac8358,steel=0x697571,light=0xf1eee5,dark=0x2f3d3b,white=0xe8e4d8;
 kit('大厅座椅',()=>{
  for(let i=-2;i<=2;i++){
   box(0,.474,.104*i,2.371,.073,.093,wood);
   box(0,.758+i*.086,-.216-i*.015,2.371,.072,.057,wood,0,.111);
  }
  for(const x of [-.904,.904]){
   box(x,.218,0,.116,.435,.435,dark);
   box(x,.621,-.207,.048,.722,.055,dark,0,-.14);
  }
 });
 kit('计算机位',()=>terminal(0,0,0,true));kit('待机电脑',()=>terminal(0,0,0,false));
 kit('教具台',()=>{
  box(0,.51,0,1.664,1.018,.764,wood);
  box(0,1.043,0,1.75,.05,.799,dark);
  for(const s of [-1,1]){
   box(s*.402,.518,.385,.776,.897,.033,0xb59974);
   box(s*.075,.626,.418,.031,.182,.044,steel);
  }
  staffBooks(-.437,1.068,.011,4,1);
  unit('deskLeaf',.236,1.091,.028,.381,.037,.339,white);
 });
 for(const [i,title] of ['物理','化学','生物'].entries())kit(title+'实验台',()=>{
  // Benches carry safe classroom props, no live material or experiments.
  box(0,.789,0,2.435,.079,.882,0x344c4d);
  box(0,.474,-.321,2.296,.457,.058,0x71928c);
  for(const s of [-1,1]){
   box(s*1.127,.359,0,.085,.718,.76,0xaabebb);
   box(s*1.127,.033,0,.123,.066,.799,0x384f51);
   const x=s*.604;
   cyl(x,.453,.788,.201,.068,0x6c8784);
   for(let j=0;j<4;j++){
    const a=j*PI/2;
    beam([x+.112*sin(a),.416,.788+.112*cos(a)],[x+.195*sin(a),.027,.788+.195*cos(a)],.017,steel);
   }
   unit('deskLeaf',x+.208,.837,.168,.288,.018,.238,0xe3dfcb,.135*s);
   if(i===0){
    // Rail and lens holders on an optics bench.
    box(x-.061,.85,-.096,.825,.044,.145,0x536964);
    for(let j=0;j<3;j++){
     const u=x-.327+j*.251;
     box(u,.904,-.104,.085,.061,.154,dark);cyl(u,1.004,-.108,.014,.149,steel);
     unit('post',u,1.087,-.108,.072,.026,.072,0x304042,0,0,PI/2);
     unit('post',u,1.087,-.108,.053,.03,.053,0x88aeb0,0,0,PI/2);
    }
   }else if(i===1){
    for(let j=-1;j<=1;j++){
     const u=x+j*.133;
     unit('post',u,.906,-.191,.046,.147,.046,0xb4bfb5);
     cyl(u,.994,-.191,.024,.069,0x92a8a5);
     cyl(u,1.029,-.191,.026,.02,0x3d5554);
    }
    box(x,.853,-.191,.451,.038,.155,0x8b938b);
   }else{
    const u=x-.14;
    unit('deskEdge',u,.861,-.079,.266,.066,.332,light);
    box(u,1.042,-.18,.104,.319,.081,white,0,-.13);
    box(u,1.015,-.016,.239,.022,.177,dark);
    cyl(u,1.184,-.084,.045,.204,light);
    cyl(u,1.073,-.084,.026,.073,steel);
    beam([u,1.233,-.082],[u,1.351,.021],.027,dark);
    for(const k of [-1,1])unit('post',u+k*.079,1.057,-.166,.036,.061,.036,steel,0,0,PI/2);
   }
  }
  if(i===1){
   box(0,.834,-.095,.342,.019,.396,0x899895);box(0,.845,-.094,.293,.005,.357,0x34474b);
   cyl(0,1.011,-.339,.022,.381,steel);
   beam([0,1.179,-.338],[0,1.179,-.118],.018,steel);
   cyl(0,1.151,-.117,.017,.067,steel);
  }
 });
 kit('器材储架',()=>{
  for(let s of [-1,1])for(let k of [-1,1])box(s*.686,1.012,k*.314,.046,2.024,.041,steel);
  for(let i=0;i<5;i++){
   const h=.122+i*.469;
   box(0,h,0,1.409,.047,.645,steel);
   for(let j=-1;j<=1;j++){
    const c=[0x9a7753,0xa89a80,0x7b928e,0xccb699][(i+j+1)%4];
    box(j*.444,h+.196,0,.41,.342,.527,c);
    box(j*.444,h+.361,0,.089,.021,.538,0xbaaa8a);
    for(let k of [-1,1])box(j*.444,h+.241,k*.267,.147,.092,.014,white);
   }
  }
 });
 for(let idx=0;idx<3;idx++)kit('货架'+idx,()=>{
  const paint=[0xcc6049,0xd8ac48,0x48877d,0x809d68,0x678db8,0xd77c42];
  for(const s of [-1,1])box(s*.783,.971,0,.032,1.942,.652,0x688583);
  for(let j=0;j<5;j++){
   const h=.147+j*.363;
   box(0,h,0,1.56,.03,.654,white);
   for(const s of [-1,1]){
    box(0,h,s*.326,1.573,.063,.028,0xc77743);
    for(let k=0;k<8;k++){
     const x=-.658+k*.187,z=s*.177,c=paint[(j+idx+floor(k/3))%6];
     if((k+idx*2+j)%13===0)continue;
     if(idx===0){
      if(j===1||j===4){
       // A shallow pen bin and a mix of barrel and cap lengths.
       box(x,h+.063,z,.153,.106,.155,c);
       for(let l=0;l<4;l++){
        const u=x-.047+l*.031,v=z+s*.026*sin(k+l),len=.173+.017*cos(k+j+l);
        cyl(u,h+.073+len/2,v,.011,len,l%2?0xa5babf:0xe6e3ce);
        cyl(u,h+.073+len,v,.013,.045,l%3?0x233849:0xb04943);
       }
      }else if(k%2===0){
       for(let l=0;l<5;l++){
        const q=x+.08+.01*sin(k+l),y=h+.038+l*.045;
        unit('deskLeaf',q,y,z,.307,.038,.213,0xe0d9c4);
        box(q,y+.02,z,.309,.008,.214,paint[(j+l+k)%6]);
        box(q,y,z+.105*s,.296,.047,.009,l%2?c:0x59819b);
       }
      }
     }else if(idx===1){
      const tall=j%2===0;
      cyl(x,h+.129,z,.069,.215,c);
      cyl(x,h+.127,z,.07,.062,0xf4ebdc);
      cyl(x,h+.235,z,tall?.052:.068,tall?.056:.012,tall?c:0xafa9a5);
      if(tall){
       cyl(x,h+.273,z,.031,.047,0xeee9da);
       cyl(x,h+.298,z,.033,.022,k%2?0xb84238:0xe9bd44);
      }
     }else if((j+k)%4===1){
      cyl(x,h+.121,z,.063,.211,c);cyl(x,h+.246,z,.034,.042,0xeee9da);
      cyl(x,h+.278,z,.038,.033,0xb84238);cyl(x,h+.123,z,.064,.067,0xddd8ce);
     }else{
      const t=.83+.16*cos(k*j);
      unit('deskBag',x,h+.018+.134*t,z,.17,.252*t,.16,c,.032*sin(k));
      box(x,h+.134*t,z+.081*s,.15,.093,.005,j%2?white:0xe2bb63);
      box(x,h+.154*t,z+.085*s,.109,.029,.004,j%2?0x41756c:0x974534);
      box(x,h+.022+.257*t,z,.168,.017,.141,0xb69353);
     }
     if(k%2===0)box(x,h,.344*s,.121,.041,.009,0xefe7d3);
    }
   }
  }
  box(0,1.88,0,1.638,.172,.699,0x337066);
  for(const s of [-1,1])sign(['学习文具','茶水饮品','饼干零食'][idx],0,1.881,.352*s,.83,.137,s>0?0:PI,'#337066','#f8ebca');
 });
 kit('冷饮柜',()=>{
  box(0,1.001,0,1.312,2,.727,0xd9ded7);
  box(0,1.046,.384,1.18,1.649,.075,0x4f7076);
  for(let i=0;i<4;i++){
   const y=.298+i*.39;
   box(0,y,.542,1.172,.026,.255,0xe7e3d8);
   for(let k=0;k<8;k++){
    const x=-.491+.14*k;
    cyl(x,y+.14,.572,.056,.238,[0xd27739,0x3b7165,0x79a9b6,0xb44935][i]);
    cyl(x,y+.273,.572,.036,.028,white);
   }
  }
  unit('deskLamp',0,1.918,.402,1.186,.094,.059,0xb8dce1);
  for(const s of [-1,1]){
   const x=s*.307;
   for(const dx of [-.297,.297])box(x+dx,1.038,.673,.021,1.645,.034,steel);
   box(.065*s,1.04,.717,.026,.394,.049,dark);
  }
  sign('冷 藏 饮 品',0,1.916,.439,.741,.099,0,'#487481','#fffdf7');
 });
 kit('收银台',()=>{
  box(0,.503,0,2.919,1.006,.746,0x668580);
  box(0,1.038,0,3.114,.066,.795,0xd4c5a9);
  box(.566,1.118,0,.412,.092,.247,0x373e44);
  box(.567,1.299,0,.524,.33,.064,dark,0,.159);
  box(.565,1.305,.031,.461,.265,.019,0x517d84,0,.159);
  sign('收  银',-.676,.678,.375,.804,.304,0,'#21514e','#fff3da');
 });
}

// The sixth storey is directly behind the curved facade, below the original lattice sphere.
function observationFloor(){
 const Y=18.30,navy=0x263949,ink=0x182734,brass=0xc59452,milk=0xe7e7dc;
 const {room,walk}=spaces;
 const set=room('科技楼','天文观测厅',8,Y,-59,15.5,7.5,'study',4.51,55);
 part='科技楼/天文台观测厅';
 walk('天文台楼梯至观测台',Y,[[-4.3,-62.74],[-4.3,-64.21],[2.56,-64.21],[2.56,-56.23],[6.42,-56.23],[6.42,-53.02]],.28);
 walk('天文台东侧教学区',Y,[[2.56,-64.21],[17,-64.21],[17,-56.2],[10.6,-56.2]],.28);
 for(const a of [-5.1,.2,5.3,10.7,15.8,21.1])for(const v of [-64.26,-59.2,-54.32]){
  if(a<0&&v===-59.2)continue;
  if(v===-54.32&&abs(a-8)<4){set('双管灯',(a-8)*.84,3.73,0,4.35);continue;}
  set('双管灯',a-8,v+59,0,4.35);
 }
 for(const x of [-2.78,3.35,12.65,18.9])box(x,22.703,-59.48,.245,.273,13.78,0xe6e4da);
 for(const s of [-1,1]){
  const u=8+5.14*s;
  box(u,20.57,-52.12,.396,4.54,1.28,ivory);
  box(8+s*10.69,20.56,-52.1,.221,4.52,1.22,ivory);
  for(const j of [0,1,2])set('档案柜',s*6.23,-2.82+j*1.366,-s*PI/2);
  for(const j of [-1,0,1])set('计算机位',(s<0?-8.26:11.83)+j*1.46,.65,PI);
  set('大厅座椅',s*3.98,4.84,-s*PI/2);
 }
 for(const u of [15.19,18.89,21.52])set('阅览桌',u-8,-2.57);
 set('阅览桌',-9.21,-2.35);
 for(const x of [3.35,12.65]){
  box(x,20.46,-58.3,.216,4.31,.28,navy);
  box(x,18.474,-58.3,.328,.348,.391,0xbdac92);
 }
 // A teaching wall with two constellation sketches and a lunar motif.
 part='科技楼/天文台星图墙';
 box(8,20.32,-58.34,9.25,4.04,.215,navy);
 for(const h of [18.47,21.27,22.23])box(8,h,-58.215,9.23,.043,.043,brass);
 sign('天 文 观 测 厅',8,21.735,-58.211,3.41,.53,0,'#253a4c','#f8e6bd');
 for(const s of [-1,1])for(let j=0;j<13;j++)box(8+s*(2.19+j*.181),21.73,-58.209,.021,j%3?.124:.32,.022,brass);
 const map=printedMap('sky-lesson',()=>{
  const g=canvas(2048,560),grad=g.createLinearGradient(0,0,0,560);
  grad.addColorStop(0,'#0b1b36');grad.addColorStop(1,'#204661');g.fillStyle=grad;g.fillRect(0,0,2048,560);
  const old=seed;seed=870;
  for(let j=0;j<1600;j++){
   const X=rand(0,2048),Z=rand(0,560),r=rand(.34,1.76);
   g.fillStyle=pick(['#afc5d6','#829ca9','#fff1ca']);g.beginPath();g.arc(X,Z,r,0,TAU);g.fill();
  }
  seed=old;
  for(const X of [464,1584]){
   g.strokeStyle='#5886a1';g.lineWidth=1;
   for(let j=1;j<=5;j++){g.beginPath();g.arc(X,280,48*j,0,TAU);g.stroke()}
   for(let j=0;j<12;j++){g.beginPath();g.moveTo(X,280);g.lineTo(X+240*cos(j*PI/6),280+240*sin(j*PI/6));g.stroke()}
  }
  const lines=[[[285,216],[393,188],[423,288],[337,312],[285,216]],[[423,288],[511,308],[583,359],[662,365]],[[1435,214],[1499,341],[1588,239],[1652,319],[1715,182]]];
  for(const pts of lines){
   g.strokeStyle='#dfba7c';g.lineWidth=3;g.beginPath();for(const v of pts)g.lineTo(...v);g.stroke();
   for(const v of pts){g.fillStyle='#fff5d9';g.beginPath();g.arc(...v,7,0,TAU);g.fill()}
  }
  g.fillStyle='#ecd6ab';g.font='30px Microsoft YaHei';g.fillText('北斗七星',51,494);g.fillText('仙后座',1822,494);
  g.beginPath();g.arc(1024,280,129,0,TAU);g.fill();
  g.fillStyle='#192f48';g.beginPath();g.arc(1071,256,121,0,TAU);g.fill();return g;
 });
 surface(map,8,19.881,-58.205,9.02,2.64,0);
 part='科技楼/天文台主镜';
 function scope(x,z,scale,yaw,pitch,tripod){
  const pos=(u,v,w)=>[x+scale*(cos(yaw)*u+sin(yaw)*w),Y+v*scale,z+scale*(cos(yaw)*w-sin(yaw)*u)];
  if(tripod){
   for(let j=0;j<3;j++){
    const a=j*TAU/3;
    beam(pos(.87*cos(a),.026,.87*sin(a)),pos(0,1.44,0),.046*scale,navy);
    beam(pos(.51*cos(a),.616,.51*sin(a)),pos(0,.616,0),.023*scale,brass);
   }
  }else{
   for(const [r,h,t,c] of [[1.046,.022,.044,navy],[.594,.092,.096,brass],[.341,.598,.945,milk],[.416,1.13,.146,navy],[.394,1.24,.074,brass]])
    cyl(x,Y+h,z,r,t,c);
   for(let j=0;j<36;j++)box(x+.94*sin(j*PI/18),Y+.046,z+.94*cos(j*PI/18),.016,.004,j%9?.059:.151,brass,j*PI/18);
  }
  const tube=(t,u=0,v=0)=>pos(u,1.72+t*sin(pitch)+v*cos(pitch),t*cos(pitch)-v*sin(pitch));
  for(const s of [-1,1]){
   beam(pos(s*.35,tripod?1.322:1.24,0),pos(s*.35,1.72,0),.143*scale,navy,'box');
   beam(pos(s*.205,1.72,0),pos(s*.461,1.72,0),.154*scale,brass,'round');
  }
  if(tripod)beam(pos(-.43,1.36,0),pos(.43,1.36,0),.082*scale,navy);
  for(const [a,b,r,c] of [[-1.41,-1.08,.079,ink],[-1.08,-.921,.161,brass],[-.921,1.63,.248,milk],[-.92,-.78,.267,navy],[-.39,-.312,.268,brass],[.366,.444,.268,brass],[1.568,1.935,.297,navy],[1.927,1.963,.306,brass],[1.96,1.969,.26,ink],[1.969,1.974,.205,0x286181]])
   beam(tube(a),tube(b),r*scale,c,'round');
  for(const t of [-.55,-.18])beam(tube(t,0,.22),tube(t,0,.36),.028*scale,navy);
  beam(tube(-.81,0,.36),tube(.146,0,.36),.054*scale,navy);
 }
 scope(8,-53.91,1,0,.333,false);
 part='科技楼/天文台辅镜';
 for(const s of [-1,1])for(const j of [0,1])scope(8+s*(7.84+j*5.21),-53.44,.827,.33*s,.24+j*.147,true);
}
