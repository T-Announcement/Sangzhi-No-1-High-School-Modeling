'use strict';
// Emblem faces are extruded from the contours of the original enamel artwork.
// A stack of solids ties each disc to the recessed stone, with a rounded rim.
function gateSeal(face,angle,side){
 if(!geo.enamelType){
  const shapes=enamelPaths.map(paths=>{
   const loops=paths.map(p=>Array.from({length:p.length/2},(_,i)=>new T.Vector2(p[2*i]*.00049,p[2*i+1]*.00049)));
   const shape=new T.Shape(loops[0]);
   shape.holes=loops.slice(1).map(r=>new T.Path(r));
   return shape;
  });
  geo.enamelType=new T.ExtrudeGeometry(shapes,{depth:.0174,bevelThickness:.00113,bevelSize:.00071,bevelSegments:1,steps:1});
  geo.steelRim=new T.TorusGeometry(.776,.013,8,144);
  geo.steelDisc=new T.CylinderGeometry(1,1,1,144).rotateX(PI*.5);
  geo.enamelRing=new T.TorusGeometry(.499,.0064,8,128);
 }
 part='校门/浮雕校徽 '+(side+1);
 const disc=(r,z,h,color)=>unit('steelDisc',...face(z,11.95),r,r,h,color,angle);
 disc(.792,1.34,.054,0x403932);
 disc(.788,1.37,.038,0xd2b074);
 disc(.757,1.392,.036,0x94273f);
 disc(.728,1.408,.017,0xfff1ce);
 unit('steelRim',...face(1.392,11.95),1,1,1,0xe1c388,angle);
 unit('enamelRing',...face(1.42,11.95),1,1,1,0x8c233b,angle);
 unit('enamelType',...face(1.4157,11.95),1,1,1,0x951e37,angle);
}
geo.watchGlass=new T.BoxGeometry();
const watchGlass=new T.MeshStandardMaterial({transparent:true,opacity:.176,roughness:.158,metalness:.182,depthWrite:false,side:T.DoubleSide});
const enamel=new T.MeshStandardMaterial({roughness:.361,metalness:.086});
const securityScreens=[];
function securityPanel(i,P,a,x,y,z){
 const title=['校门','教学区','运动场','食堂','科技楼','广场'][i];
 const c=canvas(512,288);
 const draw=(ctx,s)=>{
  ctx.drawImage(watchImages[s+i],0,0,512,288);
  ctx.fillStyle='rgba(5,19,25,.52)';ctx.fillRect(0,252,512,36);
  ctx.fillStyle='#ebf4ed';ctx.font='20px "Microsoft YaHei"';
  ctx.fillText('0'+(i+1)+'   '+title,17,278);
  ctx.fillStyle='#acd3cd';ctx.fillText('模拟画面',410,278);
  ctx.fillStyle='#79e295';ctx.beginPath();ctx.arc(489,22,6,0,TAU);ctx.fill();
 };
 surface(c,...P(x,y,z),1.174,.659,a);
 const m=scene.children.at(-1);
 m.userData.monitor=true;m.userData.channel=i;
 const dayMap=m.material.map,nightMap=canvas(512,288);
 finishesReady.then(()=>{
  draw(c,'feed');draw(nightMap,'nightFeed');
  dayMap.needsUpdate=true;
  m.userData.night=texture(nightMap);
  securityScreens.push([m,dayMap,m.userData.night]);
 });
}
function guardRoom(g,B,R,P,a){
 const silver=0xb1b4b2,ink=0x364549,dark=0x202d33,stone=0xada598;
 const K=(u,y,v,w,h,d,col,k='box',theta=0)=>B(g+u,y,v,w,h,d,col,k,theta);
 const glass=(u,y,v,w,h,d)=>K(u,y,v,w,h,d,0xb7d3d5,'watchGlass');
 const rod=(p,q,r,c=silver)=>R([g+p[0],p[1],p[2]],[g+q[0],q[1],q[2]],r,c);
 const post=(u,y,z,r,h,c)=>cyl(...P(g+u,y,z),r,h,c);
 part='校门/岗亭';
 K(0,.095,-.66,6.539,.126,5.219,0x6c6763);
 K(0,.171,-.66,6.4,.028,5.06,0xc7c5bc,'walkTile');
 K(0,3.139,-.66,6.54,.171,5.21,0xe5e6dc);
 K(0,3.4,-.65,6.78,.35,5.51,0x80766b);
 K(0,1.611,-3.095,6.391,2.904,.187,0xdad9ce);
 const panel=(u,v,w,d)=>{
  K(u,.619,v,w,.888,d,0xbfb4a5);
  K(u,2.868,v,w,.409,d,0xc7bcac);
  for(const h of [.907,2.732,3.108])K(u,h,v,w+.044,.133,d+.045,0x655f59);
  K(u,1.026,v,w+.082,.079,d+.118,stone);
 };
 panel(0,1.79,6.407,.157);
 for(let j=-2;j<=2;j++)K(j*1.07,.507,1.877,.019,.704,.014,0x8c857d);
 for(let j=0;j<=6;j++)K(-3.098+j*1.032,1.862,1.856,.052,1.665,.077,silver,'steel');
 glass(0,1.862,1.806,6.155,1.623,.019);
 for(let h of [1.069,2.375,2.651])K(0,h,1.858,6.204,.054,.056,silver,'steel');
 for(let s of [-1,1]){
  const lo=s<0?-1.594:-3.058,hi=1.762,d=hi-lo,v=(lo+hi)/2,n=s<0?3:4;
  panel(s*3.125,v,.162,d);
  glass(s*3.167,1.862,v,.016,1.623,d);
  for(let j=0;j<=n;j++)K(s*3.203,1.876,lo+d*j/n,.071,1.641,.047,silver,'steel');
  for(let h of [1.069,2.375,2.651])K(s*3.209,h,v,.057,.059,d,silver,'steel');
  K(s*3.125,1.727,1.811,.195,2.967,.194,0x797672);
 }
 for(let j=0;j<5;j++)K(-2.4+j*1.2,3.467,2.42,.24,.04,.2,0xffedc7,'led');
 part='校门/值班室门';
 const lo=-2.998,hi=-1.594,v=(lo+hi)/2;
 K(-3.124,2.809,v,.16,.492,hi-lo,stone);
 for(const z of [lo+.033,hi-.035]){
  K(-3.123,1.343,z,.252,2.396,.07,ink);
  for(const h of [.5,1.323,2.197])K(-3.051,h,lo+.071,.091,.126,.084,silver);
 }
 K(-3.125,2.517,v,.25,.111,hi-lo,ink);
 K(-3.125,.168,v,.338,.034,hi-lo,0x8a8b85);
 K(-3.945,.097,v,1.506,.122,1.842,0xb3aaa0,'walkTile');
 K(-4.794,.071,v,.219,.054,1.919,0x8d857c);
 const doorZ=lo+.115;
 for(const u of [-3.028,-1.871])K(u,1.326,doorZ,.098,2.229,.059,ink);
 for(const h of [.247,1.141,2.397])K(-2.45,h,doorZ,1.189,.106,.06,ink);
 K(-2.45,.683,doorZ,1.089,.842,.041,0x537383);
 glass(-2.45,1.754,doorZ,1.083,1.193,.019);
 K(-1.959,1.123,doorZ+.081,.199,.042,.079,silver,'steel');
 K(-3.234,2.79,v,.068,.296,1.161,ink);
 const [dx,,dz]=P(g-3.125,0,v);
 spaces.doors.push({label:part,x:dx,y:.185,z:dz,a:1,angle:gatePlan.angle,w:1.241,reach:1.108,style:'glazed'});
 spaces.walk('门卫室 · 值班台',.184,[[g-4.413,v],[g-1.79,v],[g-1.79,-.409],[g-.354,-.409]].map(([u,z])=>{
  const [x,,t]=P(u,0,z);return [x,t];
 }),.281);
 part='校门/岗亭监控墙';
 K(.595,1.96,-2.923,3.988,1.674,.139,0x3c4c4d);
 for(let i=0;i<6;i++){
  const u=.598+(i%3-1)*1.252,h=i<3?2.332:1.613;
  K(u,h,-2.804,1.238,.706,.133,dark);
  securityPanel(i,P,a,g+u,h,-2.733);
  K(u+.582,h-.339,-2.733,.023,.011,.013,0x6ed084,'led');
 }
 K(.621,.643,-2.475,3.779,.892,.981,0x627070);
 K(.621,1.105,-2.475,3.947,.081,1.044,0xa28c72,'timber');
 for(let j=-1;j<3;j++){
  K(.176+j*.892,.672,-1.963,.854,.711,.056,0x899390);
  K(.428+j*.892,.887,-1.921,.218,.031,.038,silver,'steel');
 }
 for(let j=0;j<2;j++){
  const u=-.688+j*.693;
  K(u,1.206,-2.198,.621,.122,.358,dark);
  for(let k=0;k<5;k++)K(u+.214-.053*k,1.215,-2.014,.024,.018,.014,0x7dd087,'led');
 }
 K(.821,1.165,-2.199,.532,.047,.192,ink);
 for(let k=0;k<11;k++)for(let j=0;j<4;j++)K(.592+k*.044,1.194,-2.257+j*.04,.038,.013,.032,0x89969b);
 K(1.228,1.169,-2.214,.094,.047,.128,dark);
 part='校门/值班工作台';
 K(-.296,.964,1.113,4.631,.092,.744,0xad8664,'timber');
 for(let s of [-1,1]){
  K(-.296+s*2.001,.574,1.113,.446,.741,.628,0x6f7977);
  for(let j=0;j<3;j++){
   K(-.296+s*2.001,.345+j*.234,.779,.423,.217,.051,0x879390);
   K(-.296+s*2.001,.371+j*.234,.746,.17,.021,.047,silver,'steel');
  }
 }
 for(const k of [-1,1]){
  const u=-.726+.177*k;
  K(u,1.024,1.083,.352,.034,.397,0xe7e4d9);
  for(let j=0;j<9;j++)K(u,1.044,.926+.037*j,.31,.003,.002,0x919796);
 }
 K(-1.188,1.035,.999,.019,.019,.241,0x203245,'box',.23);
 K(.567,1.064,1.071,.247,.093,.272,ink);
 K(.481,1.138,1.067,.083,.076,.286,dark);
 for(let i=0;i<4;i++)for(let j=0;j<3;j++)K(.558+.044*j,1.118,1.005+.046*i,.033,.018,.032,silver);
 K(1.09,1.123,1.079,.123,.232,.117,dark);
 post(1.052,1.328,1.097,.016,.222,ink);
 K(1.093,1.161,1.015,.084,.059,.023,0x9bcfb1);
 post(-1.842,1.176,1.061,.078,.341,0x879a9e);
 post(-1.842,1.373,1.061,.079,.066,ink);
 for(const [u,z,r] of [[-1.84,.234,-.16],[1.958,-1.345,PI+.2]]){
  K(u,.648,z,.479,.116,.453,0x445763,'box',r);
  post(u,.44,z,.041,.351,dark);
  K(u+.217*sin(r),.939,z+.217*cos(r),.436,.446,.073,0x445763,'box',r);
  for(let j=0;j<5;j++){
   const a=j*TAU/5;
   rod([u,.337,z],[u+.309*cos(a),.258,z+.309*sin(a)],.027,ink);
   post(u+.309*cos(a),.231,z+.309*sin(a),.042,.074,dark);
  }
 }
 K(2.688,1.083,.376,.51,1.801,.883,0x899595);
 for(let j=0;j<4;j++){
  K(2.422,.457+j*.426,.376,.039,.413,.861,0xa1acaa);
  K(2.381,.552+j*.426,.376,.061,.045,.183,ink);
 }
 for(let u of [-1.719,1.424]){
  K(u,3.006,-.459,1.568,.126,.328,ivory);
  for(let k of [-1,1])K(u,2.936,-.459+.08*k,1.503,.069,.068,0xfff8e6,'strip');
  lightAt(...P(g+u,2.849,-.45),111,0xffedda,4.994,'门卫室');
 }
 part='校门/檐下摄像机';
 for(const u of [10.393,18.791]){
  const v=u<12?1.986:2.1;
  const [x,y,z]=P(u,3.384,v);
  cyl(x,y,z,.107,.222,0xe3e4d9);
  orb(x,y-.097,z,.136,.132,0x28363e);
  const [X,Y,Z]=P(u-.096,3.248,v+.062);
  orb(X,Y,Z,.052,.047,0x607685);
 }
}
