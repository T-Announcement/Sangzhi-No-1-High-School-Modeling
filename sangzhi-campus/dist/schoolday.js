'use strict';
// One representative school day in CST. The meridian delay is fixed at 42
// minutes, latitude and declination are rounded for a spring day, not GPS data.
// X east, Y up, Z south. All consumers, including the offline Blender export,
// sample this clock. Nothing reads the system time or needs a network service.
const campusClocks=[];
const schoolDay=(()=>{
 const quick=[920,1102,1225],lat=29.4*Math.PI/180,dec=5.1*Math.PI/180;
 const step=(a,b,t)=>{const u=Math.min(1,Math.max(0,(t-a)/(b-a)));return u*u*(3-2*u)};
 const stamp=t=>[Math.floor(t/60)%24,Math.floor(t)%60].map(x=>String(x).padStart(2,'0')).join(':');
 const elevation=hour=>Math.sin(lat)*Math.sin(dec)+Math.cos(lat)*Math.cos(dec)*Math.cos(hour);
 const ticks=[0,330,345,365,370,375,380,390,405,420,455,470,720,920,1035,1065,1080,1102,1110,1140,1185,1215,1225,1260,1280,1290,1310,1320,1340,1350,1355,1360,1380,1400,1410,1440];
 // One deterministic circuit per room. The same identifier controls the
 // fixture, room irradiance, window and the exported Blender action.
 const channels=Array.from({length:32},(_,i)=>'zone'+i);
 function circuit(group,x,y,z,name,number){
  const band=group==='dorm'?0:group==='lab'?8:name==='知行楼'&&!String(number).startsWith('门厅')?16:
   name==='图书馆'?24:-1;
  if(band<0)return group;
  let h=2166136261;
  for(const c of [name,number,Math.round(x*100),Math.round(y*100),Math.round(z*100)].join('|'))
   h=Math.imul(h^c.charCodeAt(0),16777619);
  return channels[band+((h>>>9)&7)];
 }
 function sample(minutes){
  const m=(minutes%1440+1440)%1440;
  const H=(m-762)*Math.PI/720;
  const x=-Math.cos(dec)*Math.sin(H),y=elevation(H);
  const z=Math.sin(lat)*Math.cos(dec)*Math.cos(H)-Math.cos(lat)*Math.sin(dec);
  const sun=[x,y,z],moon=[-x,-y,-z];
  const day=step(.021,.474,y),dark=1-step(-.156,.079,y),dusk=(1-step(.043,.388,y));
  const outside=1-step(-.052,.155,y);
  const room=1-step(.066,.332,y);
  const active=(a,b,c,d)=>step(a,b,m)*(1-step(c,d,m));
  const study=room*active(375,390,1350,1360);
  const dorm=(.91*active(345,370,455,470)+active(1065,1110,1380,1400))*room;
  const meal=room*active(330,360,1170,1215);
  const library=room*active(390,405,1320,1340);
  const sport=outside*active(345,370,1280,1310);
  const arena=(.53+.47*outside)*active(345,370,1280,1310);
  const watch=.19+.81*room;
  const shop=room*active(375,390,1350,1365);
  const projection=active(375,390,1350,1355);
  const schedule={projection,study,dorm,meal,public:library,read:library,lab:study,shop,sport,arena,watch,exterior:outside};
  // Staggered opening, study and bed times. Smooth fades keep accelerated
  // playback stable, including at midnight. Profiles are shared by both views.
  for(let i=0;i<8;i++){
   const eveningStart=[1065,1125,1200,1170,1220,1280,1300,1320][i];
   const bed=[1370,1380,1385,1370,1375,1385,1390,1380][i];
   schedule[channels[i]]=room*(active(335+5*i,345+5*i,430+5*i,445+5*i)+active(eveningStart,eveningStart+10,bed,bed+10));
   schedule[channels[8+i]]=room*(active(370+5*i,390+5*i,460,480)+active(1040+i*10,1055+i*10,1065+40*i,1080+40*i));
   schedule[channels[16+i]]=room*(active(365+5*i,375+5*i,490,505)+active(1050,1070,1130+30*i,1140+30*i));
   schedule[channels[24+i]]=room*(active(335+5*i,345+5*i,470,485)+active(1045,1060,1130+25*i,1140+25*i));
  }
  // Riverbank homes, hillside flats and late shifts are independent of school.
  const homes=[outside*.71, outside*(1.-.92*active(65,95,292,322)),
    outside*active(305,328,1390,1420),outside*active(330,355,1375,1395),
    outside*active(360,383,1330,1360),outside*active(1095,1120,1285,1320),
    outside*active(1140,1170,1390,1415),outside*active(1080,1095,1200,1230)];
  homes.forEach((gain,i)=>schedule['city'+i]=gain);
  const direct=step(.001,.095,y)*(1.27+3.189*step(.033,.623,y));
  const lunar=.144*(1-step(-.25,-.009,y));
  const key=direct+lunar;
  const phase=y>.305?0:y>-.122?1:2;
  const title=m<345?'夜深':m<390?'清晨':m<455?'早读':m<720?'上午':m<850?'午间':m<1065?'下午':m<1140?'傍晚':m<=1350?'晚自习':m<1380?'离校':'夜深';
  return {m,sun,moon,day,dusk,dark,key,direct,lunar,schedule,phase,title};
 }
 function keys(){
  // A finer arc near sunrise and sunset prevents a key interpolating through
  // the opposite side of the dome at the transition between light sources.
  const nearHorizon=Array.from({length:1440},(_,i)=>i).filter(i=>Math.abs(elevation((i-762)*Math.PI/720))<.105);
  return [...new Set([...ticks,65,95,292,322,328,383,...Array.from({length:35},(_,i)=>305+i*5),...Array.from({length:78},(_,i)=>1040+i*5),...nearHorizon,...Array.from({length:97},(_,i)=>i*15)])].sort((a,b)=>a-b).map(t=>({...sample(t),m:t}));
 }
 return {quick,stamp,sample,keys,channels,circuit};
})();
