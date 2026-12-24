// Run in the temporary local export page before the viewer discards raw batches.
// This independent check does not ship with the desktop viewer.
export function checkLayout(){
 const require=(value,what)=>{if(!value)throw Error('Layout: '+what)};
 const names=new Set();
 let instances=0;
 for(const [key,rows] of Object.entries(groups)){
  require(!!geo[key],key);
  for(const [m,c,label] of rows){
   names.add(label);instances++;
   require(m.elements.every(Number.isFinite)&&Number.isFinite(c.r+c.g+c.b),label);
  }
 }
 for(const [text,n] of [['/办公室厅门 ',12],['/东梯内隔墙 ',12],['/西梯内隔墙 ',12],
   ['/办公室转角阳台 ',12],['/外廊挑台 ',45],['/外廊檐口 ',15]]){
  const k=[...names].filter(s=>s.includes(text)).length;
  require(n===k,text+k);
 }
 for(const s of ['车辆入口抬杆','车辆出口抬杆','电动推拉门','雨棚下人行闸机'])require(names.has('校门/'+s),s);
 require(gardenLights.length===11&&gardenLights.every(([x,z])=>Math.hypot(x,z)>27.4&&Math.hypot(x,z)<30.4),'lamps');
 require(floodAim.length===72&&emitters.filter(e=>e[6]==='球场灯').length===40,'field arrays');
 const lenses=emitters.filter(e=>e[6].endsWith('球场灯'));
 for(let j=0;j<2;j++)for(let i=0;i<4;i++){
  const heads=lenses.filter((e,n)=>e[6]==='篮球场灯'&&floodAim[n][0]===hoopColumn(i)&&Math.abs(floodAim[n][2]-36-28*j)<7);
  require(heads.length===4&&new Set(heads.map(e=>[e[0]>hoopColumn(i),e[2]>36+28*j].join())).size===4,'court coverage '+i+j);
 }
 for(const [key,n] of [['科技楼后路灯',9],['院门顶灯',2],['院门壁灯',2]])
  require(emitters.filter(e=>e[6]===key).length===n,key);
 require(emitters.filter(e=>e[6]==='球馆'&&Math.abs(e[0]-120)<15.5).length===18,'indoor court');
 require(campusClocks.length===100,'clocks');
 for(let i=1140;i<=1350;i++)require(schoolDay.sample(i).schedule.study>.999,'occupied classroom');
 require(schoolDay.sample(390).schedule.study>.999&&schoolDay.sample(0).schedule.study===0,'school clock');
 require(roomPlan.length===87&&officePlan.length===17,'rooms');
 require(new Set(roomPlan.map(r=>r.topic)).size===8,'lesson rotation');
 require(roomPlan.every(p=>p.on)&&officePlan.every(p=>p.on),'evening study');
 require(spaces.doors.filter(d=>d.label.match(/^教学楼 [ABCD]\/教室 /)).length===174,'paired doors');
 for(const p of roomPlan){
  require(p.items.filter(([k])=>k.startsWith('座位')).length===60&&p.dir===(p.index%2?-1:1),p.number);
 }
 for(const p of officePlan)require(p.items.filter(([k])=>k.startsWith('工位')).length===16,p.name);
 for(const [m,,name] of groups.balcony){
  const j=Number(name.split('-').at(-1));
  require(j>=2&&j<=6&&Math.abs(m.elements[12]-(67+(j-1)*11))<.001,name);
 }
 const rooms=spaces.plans;
 const beds=rooms.filter(p=>String(p.number).startsWith('寝室 '));
 const faculty=rooms.filter(p=>String(p.number).startsWith('教师办公室 '));
 const meetings=rooms.filter(p=>String(p.number).startsWith('会议室 '));
 const shop=rooms.filter(r=>r.group==='shop');
 require(shop.length===2&&shop.every(p=>p.x< -7&&p.x> -28&&p.y<1)&&shop.some(r=>r.z< -66)&&shop.some(r=>r.z> -65),'west shops');
 require(!names.has('科技楼/科学角')&&names.has('科技楼/西出口')&&names.has('科技楼/北入口玻璃幕墙')&&names.has('科技楼/南入口玻璃幕墙'),'atrium');
 require(!names.has('校门/石球与花池边缘')&&names.has('知行楼南庭/停车坪')&&names.has('南园/景观石')&&names.has('南园/四角亭瓦顶'),'south grounds');
 require(names.has('室内篮球馆/绿色铁丝围网')&&names.has('室内篮球馆/木地板与场线')&&spaces.doors.filter(d=>d.label.includes('篮球馆')).length===2,'indoor court');
 require(spaces.doors.filter(d=>d.label.includes('教学区连廊/首层')).length>=4,'open lobby C');
 const live=schoolDay.sample(1225).schedule;
 require(rooms.every(r=>Number.isFinite(live[r.circuit]))&&shop.every(r=>live[r.circuit]>.999),'store lights');
 for(const group of ['dorm','lab']){
  const states=rooms.filter(r=>r.group===group).map(r=>live[r.circuit]);
  require(states.includes(0)&&states.includes(1),'lit and unlit rooms both present in '+group);
 }
 const tables=rooms.reduce((n,p)=>n+(p.tableCount||0),0);
 require(beds.length===349&&new Set(beds.map(p=>p.name)).size===5,'dorm footprint');
 for(const p of beds){
  const count=type=>p.items.filter(([s])=>s.startsWith(type)).length;
  require(count('双层床')===3&&p.items.some(([s,x,z])=>s==='双槽盥洗台'&&z< -4),p.number);
  const links=spaces.doors.filter(s=>s.label===p.name+'/'+p.number);
  require(links.length===3&&links.some(d=>d.style==='bath'&&d.z<p.z-4)&&links.some(d=>d.style==='glazed'&&d.z<p.z-3.5),'dorm door '+p.number);
 }
 require(faculty.length===30&&meetings.length===5&&rooms.filter(p=>p.name==='图书馆').length===5,'faculty/library');
 require(rooms.filter(p=>p.number==='中央大厅'||/^校园(超市|书店)/.test(p.number)).length===3,'atrium and shops');
 require(tables===342&&rooms.filter(p=>p.tableCount).every(p=>p.items.filter(v=>v[0].startsWith('连排餐桌')).length===57),'dining seats');
 for(const [s,outer] of [['东',-33.37],['西',-132.63]]){
  const kitchens=rooms.filter(p=>p.name==='食堂 · '+s&&p.number.startsWith('窗口'));
  require(kitchens.length===3&&kitchens.every(p=>abs(p.x-outer)<.01&&p.items.length===6),'outer kitchens');
 }
 const halls=emitters.filter(e=>e[6].startsWith('食堂'));
 require(halls.length===220&&halls.every(([x,y,z])=>groups.strip.some(([m,,name])=>{
  const v=m.elements;
  return name.startsWith('食堂')&&abs(v[12]-x)<.003&&abs(v[14]-z)<.003&&v[13]>y&&v[13]-y<.21;
 })),'registered dining fixtures');
 require(!groups.strip.some(([m])=>abs(m.elements[12]-56.75)<.01&&abs(m.elements[14]+2)<55),'unlit gallery');
 require(!passagePools.some(([x])=>abs(x-56.75)<.01)&&passagePools.length===72,'only classroom galleries retain lamp pools');
 const wc=spaces.doors.filter(d=>d.label.includes('卫生间')&&d.style==='通口');
 require(wc.length===24&&wc.every(v=>v.a===0&&teachingAxes.some(z=>abs(z+6.4-v.z)<.001)),'south restroom doors');
 require(spaces.doors.filter(d=>d.label.includes('楼连廊')&&d.label.includes('食堂')).length===4,'dining exits');
 require(spaces.doors.filter(d=>d.style==='cubicle').length===96,'washroom cubicle doors');
 require(spaces.doors.length>=1650&&spaces.stairs.length===10&&spaces.stairs.some(s=>s.name==="科技楼/天文台楼梯"&&s.n===2),'opening and stair inventory');
 require(spaces.doors.filter(p=>p.label.includes('羽毛球馆')).length===2,'sports doors');
 require([...names].filter(k=>k.startsWith('运动区/羽毛球场 ')).length===7,'courts');
 require([...names].filter(k=>k.startsWith('校门/浮雕校徽')).length===4,'relief');
 require(scene.children.filter(c=>c.userData.monitor).length===6,'model monitors');
 // Test bounding discs around all hedge instances AND their secondary alpha
 // cards. A clear centre alone is not sufficient near the road and flag base.
 const border='植物 · 绿篱/科技楼前',cards=window.leafMesh,per=cards.userData.cardCount;
 const m=new T.Matrix4(),bounds=new T.Box3(),p=V(),d=V();
 const segments=[];
 for(const rings of streetPlan.drive)for(const ring of rings)for(let i=0;i<ring.length;i++){
  const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length];
  if(Math.max(x,u)<-50||Math.max(z,v)<-54||Math.min(z,v)>-20)continue;
  segments.push([x,z,u-x,v-z]);
 }
 let minGap=Infinity,count=0;
 function check(matrix,key){
  bounds.copy(key.boundingBox).applyMatrix4(matrix);
  bounds.getCenter(p);bounds.getSize(d);
  const r=.5*Math.hypot(d.x,d.z);
  let inside=false;
  for(const [x,z,u,v] of segments){
   if((z>p.z)!==(z+v>p.z)&&p.x<x+(p.z-z)*u/v)inside=!inside;
   const a=p.x-x,b=p.z-z,t=Math.min(1,Math.max(0,(a*u+b*v)/(u*u+v*v||1)));
   minGap=Math.min(minGap,Math.hypot(a-t*u,b-t*v)-r);
  }
  require(!inside,'hedge over road');
  count++;
 }
 cards.geometry.computeBoundingBox();
 for(const k of ['crown','spray']){
  geo[k].computeBoundingBox();
  groups[k].forEach(([matrix,,name],i)=>{
   if(name!==border)return;
   check(matrix,geo[k]);
   if(k==='spray')for(let j=0;j<per;j++){
    cards.getMatrixAt(i*per+j,m);
    check(m,cards.geometry);
   }
  });
 }
 require(count>1000&&minGap>.1,'hedge margin '+minGap);
 return {instances,doors:spaces.doors.length,routes:spaces.routes.length,dorms:beds.length,tables,rooms:roomPlan.length,offices:officePlan.length,balconies:45,stairWalls:24,
  hedgeObjects:count,edgeMargin:Math.round(minGap*1000)/1000,medianBeds:streetPlan.islands.length};
}