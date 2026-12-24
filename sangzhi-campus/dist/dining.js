'use strict';

// Parallel canteens. The bridge level and interior dimensions are estimated.
// Y up, metres. Keep the span separate from both building collections.
function diningHalls(){
 const aisle=-108.5,level=.36,rise=3.9,metal=0x868e8f,skim=0xe9e6da,
       tile=0xd7d0c0,terracotta=0xe69475,grout=0xbeb7a7;
 const rod=(a,b,r=.025,col=metal)=>beam(a,b,r,col,'steelRod');
 function crossing(f){
  const y=level+rise*f;
  part='食堂连廊/跨路梁板 '+(f+1);
  box(-83,y-.14,aisle,11,.28,4.4,tile);
  for(const s of [-1,1]){
   const z=aisle+s*2.07;
   box(-83,y-.395,z,11,.23,.26,ivory);
   box(-83,y+.42,z,11,.84,.16,ivory);
   box(-83,y+.84,z,11,.065,.2,stone);
   box(-83,y+.068,z-s*.082,11,.131,.027,0x968975);
   for(let i=-8;i<=8;i++)box(-83+i*.62,y+.45,z,.012,.706,.165,grout);
   for(let h of [.315,.568])box(-83,y+h,z,11,.008,.166,grout);
   for(let h of [.969,1.126])rod([-88.5,y+h,z],[-77.5,y+h,z],h>1?.039:.021);
   for(let i=-4;i<=4;i++)rod([-83+i*1.25,y+.866,z],[-83+i*1.25,y+1.13,z]);
   box(-83,y+3.366,z,11,.412,.26,ivory);
   if(f===2)box(-83,y+3.771,z+s*.16,11,.16,.138,stone);
   if(f===1)for(let x of [-88.3,-77.7]){
    box(x,(y-.51)/2,z,.4,y-.51,.38,ivory);
    box(x,.225,z,.54,.45,.5,stone);
    cyl(x,1.72,z+s*.205,.061,3.36,stone);
   }
  }
  part='食堂连廊/顶棚与线槽 '+(f+1);
  if(f===2){
   box(-83,y+3.57,aisle,11,.22,4.65,skim);
   box(-83,y+3.708,aisle,11,.058,4.53,0x858989);
  }else box(-83,y+3.54,aisle,11,.16,4.4,skim);
  for(let d of [-1,1]){
   const x=-83+d*5.22;
   box(x,y+2.842,aisle,.063,.333,1.624,0x26534d);
   for(const s of [-1,1])rod([x,y+3.009,aisle+s*.56],[x,y+3.196,aisle+s*.56],.019);
  }
  for(let i=0;i<=4;i++){
   const x=-88.32+i*2.66;
   for(const s of [-1,1])box(x,y+1.75,aisle+s*2.07,.36,3.5,.26,ivory);
   box(x,y+3.305,aisle,.36,.31,4.4,ivory);
   box(x,y+3.033,aisle-1.44,.034,.035,.356,metal);
   box(x,y+3.129,aisle-1.59,.034,.2,.033,metal);
   if(i<4){
    box(x+1.33,y+3.4,aisle,1.302,.12,.234,stone);
    unit('strip',x+1.33,y+3.334,aisle,1.21,.027,.174,0xfff3d3);
    lightAt(x+1.33,y+3.287,aisle,41,0xffedd0,3.9,'食堂连廊');
   }
  }
  box(-83,y+3.094,aisle-1.44,11,.083,.243,ivory);
  for(let s of [-1,1]){
   box(-83,y+.003,aisle+s*1.837,11,.006,.09,0x97826b);
  }
 }
 // The south gallery continues out to a full-width landing. Both flights
 // are outside the building. Local u runs from each outside corner toward the centre.
 function stair(edge,s,y,f,name){
  const X=u=>edge+s*u,mid=-94.1,top=rise/2;
  const slab=(a,b,h,z,len,t=.22,color=tile)=>box(X((a+b)/2),h-t/2,z,b-a,t,len,color);
  const rail=(a,z,b,v,h)=>{
   const n=Math.ceil(Math.hypot(a-b,z-v)/.21);
   for(let i=0;i<=n;i++){
    const x=X(a+(b-a)*i/n),q=z+(v-z)*i/n;
    rod([x,h,q],[x,h+1.106,q],i%5?.016:.031);
   }
   for(let dh of [.14,.68,1.105])rod([X(a),h+dh,z],[X(b),h+dh,v],dh>1?.04:.022,slate);
  };
  part=name+'/室外楼梯平台 '+(f+1);
  if(!f){
   rect(X(2.8),mid,5.76,4.34,'#bbb9b2');
   for(let u of [1.17,4.59,5.42])for(let z of [-95.76,-92.44]){
    const ht=u<2?7.79:5.845;
    box(X(u),ht/2,z,.254,ht,.254,skim);
    box(X(u),.285,z,.412,.57,.412,stone);
   }
   // Two low steps from the south pavement to the entrance landing.
   for(let i=0;i<2;i++)slab(.04,1.21,.12*(i+1),-91.63-.38*i,.38,.12*(i+1),stone);
  }
  slab(0,1.26,y,mid,3.8,f?.23:.36);
  if(f)slab(0,1.26,y-.23,mid,3.8,.14,ivory);
  rail(.06,-95.96,.06,-92.24,y);
  if(f)rail(.06,-92.24,1.26,-92.24,y);
  if(!f)rail(1.26,mid,1.26,-95.96,y);
  if(f===1)rod([X(1.26),y+1.105,mid-.085],[X(1.26),y+1.105,mid+.085],.04,slate);
  if(f===2){rail(1.26,-92.24,1.26,mid,y);return}
  slab(4.38,5.6,y+top,mid,3.8);
  slab(4.38,5.6,y+top-.22,mid,3.8,.14,ivory);
  rail(4.38,-95.96,5.54,-95.96,y+top);
  rail(4.38,-92.24,5.54,-92.24,y+top);
  rail(5.54,-95.96,5.54,-92.24,y+top);
  part=name+'/室外梯段 '+(f+1);
  for(let r=0;r<2;r++){
   const dir=1-r*2,u=r?4.38:1.26,z=mid+dir*.94,base=y+top*r;
   for(let j=0;j<12;j++){
    const x=X(u+dir*(j+.5)*.26),h=base+(j+1)*top/12;
    box(x,h-.12,z,.26,.24,1.84,tile);
    box(x-s*dir*.088,h+.002,z,.039,.004,1.79,0x837968);
   }
   box(X(2.82),base+top/2-.19,z,Math.hypot(3.12,top),.158,1.82,ivory,0,0,s*dir*Math.atan2(top,3.12));
   for(const v of [z-.855,z+.855]){
    for(let i=0;i<=12;i++){
     const x=X(u+dir*.26*i),h=base+top*i/12;
     rod([x,h-.02,v],[x,h+1.106,v],i%3?.018:.031);
    }
    for(const dh of [.22,.68,1.105])rod([X(u),base+dh,v],[X(u+dir*3.12),base+top+dh,v],dh>1?.04:.021,slate);
   }
  }
  rod([X(4.38),y+top+1.105,mid-.085],[X(4.38),y+top+1.105,mid+.085],.04,slate);
 }
 function deck(c,y,f){
  const t=f?.25:.36;
  box(c,y-t/2,-109,49,t,26,tile);
  // Two-tone tiles in the through aisle and bordered with darker inlays.
  for(let i=-24;i<=24;i++)for(let row=-1;row<=1;row++){
   if((i+row)%2===0)box(c+i,y+.002,aisle+row,.988,.004,.988,0xc2b6a3);
  }
  for(const s of [-1,1])box(c,y+.002,aisle+s*1.55,48.47,.004,.095,0x90816f);
 }
 function exterior(c,d,y,f){
  // Ten glazed bays. At grade the middle two become side lights and a clear entrance.
  for(let side of [-1,1]){
   const edge=side>0?-98:-122;
   for(let i=0;i<10;i++){
    const x=c+(i-4.5)*4.9,col=pick([0xb1c4c9,0x94b1b9,0xa7bdc4]);
    if(side>0&&(i===4||i===5)){
     if(f){
      const s=i===4?-1:1;
      box(c+s*4.527,y+1.825,-98.132,.746,3.65,.264,terracotta);
      windowBay(c+s*2.803,y+1.86,-98,1,2.702,2.14,3,col,false,true);
      box(c+s*2.803,y+.395,-98.132,2.702,.79,.264,terracotta);
      box(c+s*2.803,y+3.29,-98.132,2.702,.72,.264,terracotta);
      box(c+s*1.455,y+1.427,-98.132,.101,2.854,.27,metal);
      box(c+s*.727,y+3.248,-98.132,1.454,.804,.264,terracotta);
     }
     continue;
    }
    for(let s of [-1,1])box(x+2.17*s,y+1.825,edge-side*.132,.56,3.65,.264,terracotta);
    box(x,y+.454,edge-side*.132,3.78,.908,.264,f?terracotta:stone);
    box(x,y+3.305,edge-side*.132,3.78,.69,.264,terracotta);
    windowBay(x,y+1.934,edge,side,3.78,2.052,4,col,false,true);
   }
   // Side walls split around the bridge rather than covering it with a window.
   const x=c+24.37*side;
   const panel=(b,t)=>box(x,y+1.825,(b+t)/2,.26,3.65,t-b,terracotta);
   const light=z=>{
    box(x,y+.491,z,.26,.982,2.46,terracotta);
    box(x,y+3.316,z,.26,.668,2.46,terracotta);
    unit('skylight',x,y+1.982,z,.012,2,2.46,0xa6bfc4);
    for(let j of [-1,0,1])box(x,y+1.982,z+j*1.205,.14,2,.058,metal);
    box(x,y+2.513,z,.142,.057,2.46,metal);
    box(x+side*.077,y+.935,z,.492,.094,2.64,stone);
   };
   panel(-121.736,-118.93);light(-117.7);panel(-116.47,-110.5);
   panel(-106.5,-103.23);light(-102);panel(-100.77,-98.264);
   if(side===d&&f>0){
    for(let s of [-1,1])box(x,y+1.525,aisle+s*1.946,.318,3.05,.108,ivory);
    box(x,y+3.35,aisle,.26,.6,4,ivory);
    box(x,y+3.056,aisle,.323,.101,4,metal);
   }else panel(-110.5,-106.5);
   if(f){
    box(c+24.5*side,y-.134,-110,.093,.235,24,ivory);
    box(c,y-.134,edge+(side>0?1.993:0),49,.235,.094,ivory);
   }
  }
  // Open south gallery, with a window in each bay and a central passage.
  for(let i=-2.5;i<=2.5;i++){
   const x=c+9.68*i;
   box(x,y+1.83,-96.24,.433,3.66,.476,ivory);
   if(f&&i<2.5){
    const l=x+(i===-2.5&&d===1?1.55:0),r=x+9.68-(i===1.5&&d===-1?1.55:0);
    box((l+r)/2,y+.368,-96.16,r-l,.736,.151,terracotta);
    box((l+r)/2,y+.753,-96.16,r-l,.06,.202,ivory);
    for(let h of [.896,1.086])rod([l,y+h,-96.16],[r,y+h,-96.16],.036,slate);
    for(let k=0;k<=10;k++)rod([l+k*(r-l)/10,y+.78,-96.16],[l+k*(r-l)/10,y+1.09,-96.16],.023,slate);
   }
  }
  if(f)for(const k of [-1,1]){
   const x=c+k*24.31;
   box(x,y+.368,-97.12,.15,.736,1.76,terracotta);
   for(const h of [.76,1.085])rod([x,y+h,-98],[x,y+h,-96.24],.037,slate);
   for(let i=0;i<4;i++)rod([x,y+.72,-97.9+i*.51],[x,y+1.09,-97.9+i*.51],.024);
  }
 }
 function entrance(c){
  rect(c,-92,16,6,'#b5b1a5');
  for(let i=0;i<3;i++){
   box(c,.06+.12*i,-91.91-.41*i,13.2,.12,.41,stone);
   box(c,.122+.12*i,-91.762-.41*i,13.1,.004,.034,0x958372);
  }
  box(c,.18,-94.4675,13.2,.36,3.065,stone);
  box(c,3.897,-94.36,13.75,.38,3.28,ivory);
  box(c,4.104,-94.36,13.45,.061,3.08,stone);
  box(c,3.887,-92.687,6.63,.624,.148,0xddb598);
  sign('食  堂',c,3.89,-92.603,3.78,.562,0,'#ffffff00','#612d20');
  for(let s of [-1,1]){
   box(c+s*5.6,2.017,-93.27,.51,3.42,.51,ivory);
   box(c+s*5.6,.646,-93.27,.61,.586,.61,stone);
   unit('skylight',c+s*3.42,1.769,-98.128,2.96,2.816,.033,0x769698);
   for(let j=0;j<=2;j++)box(c+s*(1.94+j*1.48),1.794,-98.128,.067,2.863,.12,metal);
   box(c+s*3.42,1.371,-98.128,2.96,.064,.12,metal);
   // The paired inner doors stand open, so neither glass nor a low sill blocks the route.
   unit('skylight',c+s*1.941,1.766,-97.421,.023,2.803,1.296,0x96b6bc);
   for(let h of [.401,1.371,3.158])box(c+s*1.941,h,-97.421,.082,.074,1.342,metal);
   box(c+s*1.941,1.765,-96.779,.082,2.82,.069,metal);
   rod([c+s*1.871,1.198,-96.927],[c+s*1.871,1.712,-96.927],.025);
   for(let h of [1.198,1.712])box(c+s*1.911,h,-96.927,.085,.034,.034,metal);
  }
  box(c,3.226,-98.128,9.8,.097,.132,metal);
  box(c,3.649,-98.128,9.8,.755,.26,terracotta);
  unit('strip',c,3.662,-94.721,1.53,.07,.21,0xfff3df);
  lightAt(c,3.474,-94.72,96,0xffedd1,6.1,'食堂门廊');
 }
 function interior(c,d,y,f,name){
  part=name+'/柱网与管线';
  for(const sign of [-1,1]){
   for(const z of [-101,-112,-118.35])for(let offset of [4.95,14.52,23.25]){
    const x=c+offset*sign;
    box(x,y+1.825,z,.462,3.65,.462,skim);
    box(x,y+.396,z,.506,.792,.506,stone);
    box(x,y+.802,z,.521,.041,.521,0x9c8472);
   }
   const z=aisle+sign*1.65;
   box(c,y+3.456,z,48.48,.388,.34,skim);
   rod([c-24.24,y+3.294,z+sign*.361],[c+24.24,y+3.294,z+sign*.361],.061,0xaf6651);
   for(let j=-4;j<=4;j++){
    box(c+j*5.4,y+3.439,z+sign*.36,.046,.397,.046,metal);
    box(c+j*5.4,y+3.221,z+sign*.36,.047,.043,.22,metal);
   }
  }
  // Every emitter has its own suspended housing and diffuser. Keep both
  // in the same bay, below the slab. The central aisle has its own row.
  for(const u of [-16.44,-9.8,-3.25,3.25,9.8,16.44,21.38]){
   for(const z of [-119.51,-114.06,aisle,-104.1,-100.36]){
    const x=c+d*u;
    for(const k of [-.536,.536])rod([x+k,y+3.42,z],[x+k,y+3.644,z],.012);
    box(x,y+3.382,z,1.557,.096,.212,0xa3a5a0);
    unit('strip',x,y+3.314,z,1.481,.049,.158,0xfff6dc);
    lightAt(x,y+3.249,z,47,0xfff2da,4.87,'食堂');
   }
  }
  mealRoom(c,d,y,f,name);
 }
 for(let [c,d,side] of [[-113,1,'西'],[-53,-1,'东']]){
  const name='食堂 · '+side;
  part=name+'/台基';
  rect(c,-110,52,28,'#d0ccc0');
  for(let f=0;f<3;f++){
   const y=level+rise*f;
   part=name+'/第'+(f+1)+'层地面';
   deck(c,y,f);
   part=name+'/楼梯与平台';
   stair(c-23.94*d,d,y,f,name);
   part=name+'/窗墙与外廊';
   exterior(c,d,y,f);
   interior(c,d,y,f,name);
  }
  part=name+'/入口';
  entrance(c);
  part=name+'/屋面';
  roof(c,level+rise*3-.065,-109,49,26);
  for(const side of [-1,1]){
   const x=c+side*23.79;
   cyl(x,6.1,-96.238,.071,12.2,stone);
   for(let f=0;f<3;f++){
    cyl(x,level+rise*f+.3,-96.238,.086,.068,metal);
    box(x+side*.106,level+rise*f+.3,-96.238,.23,.045,.066,metal);
   }
  }
 }
 crossing(1);crossing(2);
}
