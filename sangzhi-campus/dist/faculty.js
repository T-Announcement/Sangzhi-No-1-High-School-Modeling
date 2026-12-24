'use strict';
// The flat-roof block visible behind the third blue roof on the December oblique.
// Retain the satellite footprint, five model storeys and the two existing links.
// Three classrooms per storey and this interior plan are reconstructions.
function fourthWing(){
 const {partition:wall,D,W,stair,slab,walk,rail}=spaces;
 const name='教学楼 D',z=-67,left=80.5,right=127.5,H=floorH;
 const saved=seed;
 rect(104,-65,49.2,21.2,'#cdc7be');
 part=name+'/西梯';
 const well=stair(89.25,-60.75,.05,5,H,-1,3.94,.29);
 for(let f=0;f<5;f++){
  const y=.05+f*H;
  part=name+'/楼板 '+(f+1);
  slab(left,right,-73.5,-55.5,y,f?[well]:[],0xcec8bb,.26,'box');
  slab(left,93.5,-74.5,-73.5,y,[],0xcec8bb,.26,'box');
  part=name+'/办公室 '+(f+1)+' 墙体';
  wall(0,left,93.5,-74.38,y,H,[W(82.35,2.59),W(86.1,3.23),W(90.27,2.62)],-1,peach);
  wall(0,left,93.5,-66.085,y,H,[D(81.72,1.24,'教师办公室'),W(84.91,3.31,1.08,2.8),D(92.48,1.14,'资料室')],1);
  wall(1,-74.5,-66.08,left+.1,y,H,[],-1,peach);
  wall(1,-74.5,-66.08,91.6,y,H,[],1);
  // A narrow archive room adjoining the office opens from the stair lobby.
  for(let i=0;i<5;i++){
   const z=-73.46+i*1.25;
   box(93.173,y+.975,z,.354,1.95,1.216,0x9da8a5);
   for(let j=0;j<4;j++)box(92.993,y+.287+j*.456,z,.058,.405,1.14,0xcfcfc6);
  }
  wall(1,-74.33,-60.51,93.36,y,H,[],1);
  wall(1,-66.07,f<2?-61:-55.5,left+.12,y,H,[W(-63.54,2.94)],-1,peach);
  if(f<2){
   wall(1,-61,-56.5,left+.12,y,H,[D(-58.75,3.62,'','open')],-1,peach);
   wall(1,-56.5,-55.5,left+.12,y,H,[],-1,peach);
  }
  part=name+'/侧廊 '+(f+1);
  for(let j=0;j<3;j++){
   const cx=99+11*j,num=100*(f+1)+j+1;
   part=name+'/教室 '+num;
   for(let s of [-1,1])classBay(cx+s*2.75,y-.05,z+6.5,5.5,j*2+(s+1)/2,f,s>0,true);
   wall(0,cx-5.5,cx+5.5,-73.36,y,3.6,[W(cx-2.75,3.9,.99,2.967,4),W(cx+2.75,3.9,.99,2.967,4)],-1,peach,.28);
   wall(1,-73.5,-60.5,cx-5.5,y,H);
   if(j===2)wall(1,-73.5,-60.5,cx+5.5,y,H);
  }
  part=name+'/窗带 '+(f+1);
  // A shallow column line and continuous blue-gray sashes, distinct from A–C.
  wall(1,-73.5,-55.5,right-.11,y,H,[W(-70,3.42),W(-64.24,2.82),W(-58.2,3.62)],1,peach);
  wall(0,126.47,127.5,-73.36,y,H,[],-1,peach);
  wall(0,126.47,127.5,-60.61,y,H,[],1,peach);
  const lights=[];
  for(let i=0;i<9;i++)lights.push(W(83.15+5.21*i,4.71,.94,2.81,4));
  if(!f)lights.splice(4,1,D(103.99,3.02,'教学区','pair'));
  wall(0,left,right,-55.61,y,H,lights,1,0xe3a081,.22,'roomGlass');
  for(let j=0;j<10;j++)box(80.7+5.18*j,y+1.76,-55.43,.254,3.58,.34,ivory);
  box(104,y+H-.13,-55.39,47.3,.26,.385,ivory);
  for(let i=0;i<7;i++){
   const x=83.2+i*6.89;
   box(x,y+3.24,-58.02,1.31,.11,.276,0x969993);
   unit('strip',x,y+3.173,-58.02,1.236,.024,.237,0xfff9e6);
  }
  walk(name+' 横廊 '+(f+1),y,[[81,-58.75],[126,-58.75]]);
  walk(name+' 西梯至办公室',y,[[81.72,-58.75],[81.72,-66.89]],.26);
  part=name+'/后排柱墙 '+(f+1);
  wall(1,-74.5,-73.4,93.4,y,H,[],1,peach);
 }
 part=name+'/屋面';
 roof(104,18.41,-64.5,47,18);
 box(87,18.41,-74,13,.37,1.44,0xece7dc);
 for(let i=0;i<=3;i++)cyl(93.65+i*10.87,9.1,-73.62,.081,18.2,0x9c988a);
 seed=saved;
}
function rearOffice(){
 unit('terrazzo',0,.005,0,10.76,.01,8.055,0xcac9be);
 box(0,3.34,0,10.76,.047,8.055,0xf1eee4);
 for(let i=0;i<4;i++){
  const z=-2.76+i*1.45;
  box(5.024,1.09,z,.54,2.12,1.418,0x9dada8);
  for(const k of [-1,1]){
   box(4.744,1.1,z+.351*k,.026,2,.676,0xc5ccc1);
   box(4.714,1.06,z+.063*k,.045,.221,.041,0x5d655f);
   for(let j=0;j<4;j++)box(4.724,1.76+j*.035,z+.351*k,.016,.012,.297,0x7c8785);
  }
 }
 for(const x of [-2.49,0,2.49])for(const z of [-1.89,1.89]){
  box(x,3.232,z,1.343,.157,.355,0x777872);
  unit('deskLamp',x,3.139,z,1.231,.034,.298,0xfff7e4);
 }
 staffPlant(-4.76,0,-3.38,.311);
}

// West end lettering, the raised central window group and the east connection
// are common to the old elevation and the re-opened five-storey front wing.
function officesAndMeeting(){
 const {slab,partition,stair,D,W,room,walk}=spaces;
 const H=floorH,name='知行楼',west=5.5,east=46.5;
 part=name+'/中央楼梯';
 const hole=stair(23.04,47.62,.05,5,H,-1,3.35,.292);
 for(let f=0;f<5;f++){
  const y=.05+H*f;
  part=name+'/第'+(f+1)+'层';
  slab(west,east,41.8,55.8,y,f?[hole]:[],0xd3cebf);
  partition(1,41.8,55.8,46.39,y,H,f<4?[D(50,2.24,'','pair')]:[W(49.6,2.89)],1,peach);
  partition(1,41.8,55.8,5.58,y,H,[W(48.8,1.55,.91,2.89,2)],-1,peach);
  for(const k of [-1,1]){
   const front=k<0,run=front?47.94:51.15,edge=front?41.9:55.7,end=front?42.014:55.58;
   const sash=[-5,-4,-3,-2,2,3,4,5].map(i=>W(26+3.57*i,f===4?3.17:2.26,.862,2.93));
   sash.push(W(22.65,2.07,1.01,2.82,2),W(29.35,2.07,1.01,2.82,2));
   sash.push(f?W(26.33,2.84,.813,2.856):D(26.58,2.48,'','pair'));
   partition(0,west,east,edge,y,H,sash,k,0xe8b88e,.223);
   // Stone and salmon piers stand clear of the actual opening.
   for(const s of [-1,1]){
    box(26+4.94*s,y+1.74,edge+k*.47,.511,3.65,1.18,ivory);
    box(26+2.132*s,y+1.74,edge+k*.46,.361,3.65,1.16,peach);
   }
   for(const i of [-1,1]){
    const x=26+i*12.78;
    box(x,y-.12,edge+.133*k,15.67,.24,.237,ivory);
    if(f>0&&f<4){
     box(x+i*3.64,y+.45,edge+k*.324,.82,.543,.4,stone);
     for(let j=0;j<5;j++)box(x+i*3.64,y+.239+j*.092,edge+k*.53,.59,.023,.026,slate);
    }
   }
   // Meeting rooms on the south-east have a separate second exit.
   for(const side of [-1,1]){
    const lo=side<0?5.71:31.1,hi=side<0?20.9:46.25;
    const cz=(run+end)*.5,depth=abs(run-end),small=side<0||front;
    partition(1,min(run,end),max(run,end),side<0?hi:lo,y,H);
    if(small){
     const mid=(lo+hi)/2;
     partition(1,min(run,end),max(run,end),mid,y,H);
     for(let j=0;j<2;j++){
      const a=j?mid:lo,b=j?hi:mid,x=(a+b)/2;
      const code=(f+1)*100+(front?1:5)+(side>0?2:0)+j;
      const label='教师办公室 '+code;
      part=name+'/'+label;
      partition(0,a,b,run,y,H,[D(a+1.029,1.18,label),W(b-2.213,2.87,1.372,2.714)],-k);
      const set=room(name,label,x,y,cz,3.8,depth/2,'study');
      for(let r of [-1,1])for(let i=0;i<3;i++)set('教职桌'+(f+i+j+(r>0?1:0))%4,-1.423+i*1.797,r*(front?1.31:1.056));
      for(const z of [-.84,.84])set('档案柜',3.39,z,-PI/2);
      set('盆栽',-3.11,k*(depth/2-.658));
      for(const X of [-1.6,1.6])set('双管灯',X,0,0,3.172);
      walk(name+label,y,[[a+1.029,49.5],[a+1.029,cz],[x+2.76,cz]],.209);
     }
    }else{
     const label='会议室 '+(f+1)+'楼',x=(lo+hi)*.5;
     part=name+'/'+label;
     // Recess both outward-opening leaves. An inward leaf at the west end
     // masks the projection from the long table's north row.
     const returnZ=run+.44;
     partition(0,lo+2.408,hi-2.44,run,y,H,[W(x-2.652,2.73,1.421,2.733),W(x+2.652,2.73,1.421,2.733)],-1);
     for(const [a,b,U,k] of [[lo,lo+2.408,lo+1.422,-1],[hi-2.44,hi,hi-1.515,1]]){
      partition(0,a,b,returnZ,y,H,[D(U,1.14,'','wood',k)],1);
      partition(1,run,returnZ,k<0?b:a,y,H,[],k);
     }
     const set=room(name,label,x,y,cz,7.59,2.28,'study');
     for(let i=-2;i<=2;i++){
      set('会议桌',i*2.038);
      set('双管灯',i*2.377,0,0,3.172);
     }
     box(lo+.157,y+1.799,cz,.124,2.074,3.277,0x263137);
     surface(meetingSlide(f),lo+.224,y+1.799,cz,3.228,1.907,PI/2).userData.projector=true;
     box(lo+.211,y+.728,cz,.121,.064,2.73,0x454644);
     box(lo+.299,y+.713,cz,.085,.027,.097,0x357662);
     set('盆栽',6.823,1.52);set('饮水机',7.11,.36,-PI/2);
    }
   }
  }
  part=name+'/楼层门厅 '+(f+1);
  for(const i of [7.78,14.11,19.67,26.04,32.53,38.29,44.04]){
   box(i,y+3.198,49.32,1.451,.091,.24,0x919998);
   unit('strip',i,y+3.14,49.32,1.35,.036,.173,ivory);
  }
  for(const j of [0,1,2])box(26,y+.002,48.335+j*1.085,40.398,.004,.032,0x8b8271);
  const set=room(name,'门厅 '+(f+1),26,y,49.5,5,7,'study');
  set('饮水机',4.567,-2.416,-PI/2);set('盆栽',-4.414,5.17);set('盆栽',4.35,5.21);
  // Core openings at grade connect both faces to the E/W spine.
  if(!f)walk(name+' 南北入口',y,[[26.58,41.31],[26.58,56.63]],.42);
  walk(name+' 走廊 '+(f+1),y,[[6.73,49.62],[45.81,49.62]],.282);
 }
 for(let k of [-1,1]){
  const edge=48.8+7*k;
  for(const s of [-1,1])box(26+s*4.83,1.79,edge+k*3.08,.46,3.58,.5,stone);
  box(26,3.62,edge+k*2,10.69,.3,3.84,stone);
  if(k<0)box(26,4,edge-3.84,10.6,.61,.12,0x842c28);
  box(26,.02,edge+k*1.947,10.6,.06,3.89,0xbab5a6);
 }
}
function libraryStack(){
 const {room,W,D,partition,slab,walk}=spaces;
 const name='图书馆',titles=['借阅服务','人文社科','自然科学','文学阅览','自习与期刊'];
 const x=-82,z=-10;
 box(x,.846,z,18.994,1.692,26.993,0xd7d3c7);
 for(let f=0;f<5;f++){
  const y=1.92+3.46*f,h=f===4?3.123:3.46,label=titles[f];
  part=name+'/'+label;
  slab(-91.5,-72.5,-23.5,3.5,y,[],0xc4b9a6);
  for(let k of [-1,1]){
   partition(0,-91.5,-72.5,z+k*13.387,y,h,[-2,-1,0,1,2].map(i=>W(x+i*3.5,2.45,.798,2.76)),k,0xdddbd1,.222);
   const cuts=[];
   for(let j=-3;j<=3;j++)if(k<0||abs(j)>1)cuts.push(W(z+3.54*j,2.51,.76,2.77));
   if(k>0)cuts.push(D(-7.18,2.066,label,'pair'));
   partition(1,-23.5,3.5,x+k*9.39,y,h,cuts,k,0xdddbd1,.215);
   box(x,y-.13,z+k*13.463,19.18,.134,.24,0x9c998e);
  }
  const set=room(name,label,x,y,z,9.5,13.52,'public',3.17,35);
  // A clear cross aisle on the landing centreline. The collection stacks
  // face north and south. Desks at the tall windows remain within daylight.
  for(let r=0;r<5;r++)for(let i=0;i<4;i++){
   const X=-7.12+i*4.625,V=-10.85+5.238*r;
   set('双管灯',X,V,0,f===4?2.872:2.995);
  }
  for(let j=0;j<(f===4?2:5);j++)for(let i=0;i<5;i++){
   const X=-4.91+1.698*i,V=-11.17+j*2.65;
   set('书架'+((j+f*2+i)%3),X,V);
  }
  for(let i=0;i<3;i++){
   const X=-7.69+6.47*i;
   if(f===0&&i===2)continue;
   for(let j=0;j<2;j++)set(f===4?'自习桌':'阅览桌',X,6.18+j*3.971);
  }
  for(const X of [-7.86,6.781])for(const v of [-10.2,-6.11,-2.03]){
   if(f===0&&X>0&&v>-4)continue;
   set(f===4?'自习桌':'阅览桌',X,v,PI/2);
  }
  if(f===4)for(let i=-1;i<=1;i++)for(const v of [-5.724,-1.493])set('自习桌',-1.25+3.513*i,v);
  set('盆栽',8.427,-12.422);set('盆栽',-8.418,11.921);
  set('文件推车',-6.42,1.04);
  set('饮水机',8.756,6.12,-PI/2);
  if(!f){
   set('总服务台',5.371,.178);set('检索终端',6.29,8.78,PI/2);
   set('检索终端',6.29,10.11,PI/2);
  }
  walk(name+label,y,[[-71.99,-7.18],[-89.186,-7.18]],.309);
 }
}
function libraryDesk(){
 kit('总服务台',()=>{
  box(0,.464,0,4.898,.923,.787,0x99764f);
  for(let i=-15;i<=15;i++)box(i*.153,.465,.401,.112,.856,.029,0xb0926c);
  unit('deskEdge',0,.954,0,5.044,.069,.94,0xe0d3b5);
  box(0,.535,.444,2.6,.541,.059,0x284e53);
  sign('借  还  处',0,.535,.476,2.416,.433,0,'#284e53','#ffefc1');
  staffBooks(-1.76,.99,0,6,1);staffBooks(-1.36,.99,.15,3,3);
  staffPlant(1.94,.992,0,.138);
  for(const s of [-1,1]){
   box(s*.729,1.022,0,.278,.069,.216,0x454b47);
   box(s*.729,1.174,0,.047,.263,.044,0x23272a);
   box(s*.729,1.329,0,.619,.357,.078,0x343c3b);
   box(s*.729,1.337,-.041,.565,.309,.012,0x507688);
   box(s*.729,1.341,.041,.074,.026,.013,0xadb4b0);
  }
 });
 kit('检索终端',()=>terminal(0,0));
}
