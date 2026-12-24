'use strict';
// Printed matter belongs to the physical rooms. No UI labels or pupil data.
function schoolPrint(w,h,bg){
 const c=canvas(w,h);
 const block=(x,y,b,d,col)=>{c.fillStyle=col;c.fillRect(x,y,b,d)};
 block(0,0,w,h,bg);
 c.textBaseline='middle';
 function type(label,x,y,size,ink,width=w,weight=400,align='left',face='"Microsoft YaHei"'){
  c.fillStyle=ink;c.font=weight+' '+size+'px '+face+', sans-serif';c.textAlign=align;
  c.fillText(label,x,y,width);
 }
 function line(coords,ink,width=2){
  c.beginPath();c.moveTo(...coords[0]);
  for(const p of coords.slice(1))c.lineTo(...p);
  c.lineWidth=width;c.strokeStyle=ink;c.stroke();
 }
 function disk(x,y,r,col){
  c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();
 }
 return {c,type,line,disk,block};
}
function wallSchedule(topic,weekly){
 const track=['物理','生物','化学','数学'].includes(topic);
 const subjects=track?['物理','化学','生物']:['历史','地理','政治'];
 const choices=['语文','数学','英语',...subjects,'体育','班会','自习','艺术'];
 const offset=['物理','历史','化学','地理','生物','政治','数学','语文'].indexOf(topic);
 const ink=weekly?'#3d6256':'#edead8',bg=weekly?'#ebe9dc':'#304941';
 const {c,block,type,line}=schoolPrint(576,607,bg);
 type(weekly?'课 程 表':'值 日 安 排',288,60,48,ink,480,700,'center',weekly?'"Microsoft YaHei"':'KaiTi');
 block(25,113,526,58,weekly?'#465a58':'#bfb994');
 const labels=weekly?['节次','一','二','三','四','五']:['时间','讲台','地面','门窗','走廊'];
 const stride=526/labels.length;
 labels.forEach((t,i)=>type(t,25+(i+.5)*stride,142,26,bg,90,700,'center'));
 const grid=weekly?'#beb79a':'#bbcfbb99',count=weekly?8:5;
 for(let i=0;i<=labels.length;i++)block(25+i*stride,171,1.9,382,grid);
 const table=['02314','13250','25401','41023','30125','04516','62093','88187'];
 for(let i=0;i<count;i++){
  const y=171+i*382/count;
  if(i%2===1)block(25,y,526,382/count,weekly?'#e9e5cf':'#314c46');
  block(25,y,526,1.7,grid);
  const v=y+191/count;
  type(weekly?String(i+1):'周'+'一二三四五'[i],25+.5*stride,v,weekly?24:28,ink,82,600,'center');
  for(let j=1;j<labels.length;j++){
   const idx=+table[i][j-1];
   const course=choices[idx<6?(idx+offset)%6:idx];
   const text=weekly?course:'第'+'一二三四五六七八九十'[(i*4+j+offset)%10]+'组';
   if(weekly)type(text,25+(j+.5)*stride,v,24,ink,83,400,'center');
   else {
    let state=(offset+14)*113+i*517+j*1981;
    const next=()=>{state=state*48271%2147483647;return state/2147483647};
    c.save();writeChalk(c,text,32+j*stride,v+next()*5-2,29+next()*4,92,next,'"STXingkai","KaiTi",cursive',ink,(next()-.5)*.052);c.restore();
   }
  }
 }
 line([[25,553],[551,553]],grid);
 type(weekly?'第  1  学期     '+subjects.join('    '):'离开教室前请关好门窗和电源',288,580,22,ink,480,400,'center');
 if(weekly){
  for(const at of [160,316,448]){
   const g=c.createLinearGradient(0,at-11,0,at+9);
   g.addColorStop(0,'#ffffff00');g.addColorStop(.42,'#87745318');
   g.addColorStop(.53,'#ffffff40');g.addColorStop(1,'#ffffff00');block(0,at-11,576,20,g);
  }
 }else{
  for(let i=0;i<7500;i++){const x=sin(i*74)*287+288,y=cos(i*79)*302+303;block(x,y,1.23,1.7,i%3?'#1c30384f':'#faf9e02b')}
 }
 return c;
}
function meetingSlide(f){
 const data=[
  ['学科教研','课堂提问的设计','梳理单元目标','对照课堂实录','设计追问与反馈'],
  ['集体备课','曲线运动的教学设计','观察运动轨迹','分解水平与竖直运动','设计随堂练习'],
  ['年级会议','新学期班级工作','入学与适应','学习习惯的养成','班级活动安排'],
  ['教学研讨','从读图到解释','观察河谷剖面','比较白天与夜间','描述风向的变化'],
  ['教师培训','阅读课的组织','确定阅读任务','小组讨论与交流','记录课堂观察']
 ][f];
 const tint=['#23574f','#18546b','#773b37','#1d5a5b','#445375'][f];
 const {c,block,type,line,disk}=schoolPrint(1152,680,'#f5f1e6');
 block(0,0,1152,95,tint);block(0,93,1152,7,'#cfab6f');
 type('桑植一中     /     教学交流',47,47,33,'#fcf8ed',780,600);
 type('0'+(f+1),1081,45,37,'#e9ce9c',135,500,'right');
 type(data[0],62,191,86,tint,681,700);
 type(data[1],68,291,42,'#293d42',905,600);
 line([[68,349],[1082,349]],'#b8b9ac');
 for(let i=0;i<3;i++){
  block(66,395+i*79,54,53,tint);
  type('0'+(i+1),93,422+i*79,25,'#fff8df',48,600,'center');
  type(data[i+2],147,424+i*79,34,'#3d5052',530,500);
 }
 // A discussion prompt, not a fabricated grade graph.
 if(f===1){
  for(let j=0;j<=10;j++)block(725+j*34,389,1,219,'#d7d7ce');
  for(let j=0;j<=6;j++)block(725,389+j*36,340,1,'#d7d7ce');
  line([[726,606],[726,390],[1063,390]],tint,4);
  const p=t=>[726+t*317,391+197*t*t];
  line(Array.from({length:50},(_,i)=>p(i/49)),tint,5);
  for(let j=0;j<6;j++)disk(...p(j/5),10,'#be754e');
 }else{
  for(let i=0;i<3;i++){
   const x=743+i*128,y=513-i%2*62;
   if(i<2)line([[x,y],[x+128,513-(i+1)%2*62]],'#bd9d65',7);
   disk(x,y,58,tint);
   type([['目标','活动','反馈'],[],['班级','学生','家校'],['观察','比较','解释'],['阅读','交流','评价']][f][i],x,y,30,'#fbf2dd',96,600,'center');
  }
 }
 block(0,655,1152,25,tint);
 return c;
}

// Two examples for the science gallery. The section is explanatory, not a survey.
function discoveryPanel(valley){
 const pale=valley?'#ebefe4':'#e7ecf3',tint=valley?'#1c564f':'#213b56';
 const {c,block,type,line,disk}=schoolPrint(1560,560,pale);
 const accent=valley?'#ebb65d':'#f4ba6c';
 block(0,0,537,560,tint);
 type('校 园 科 学 角     /     0'+(valley?2:1),46,64,28,accent,410,600);
 type(valley?'山谷里的风':'行星的轨道',40,172,75,'#fffef5',460,700);
 block(47,256,82,5,accent);
 const copy=valley?['白天，坡面受热，空气上升。','夜间，冷空气顺坡而下。','观察山坡和谷底的温度变化。']:['太阳位于椭圆的一个焦点。','行星距离太阳越近，运行越快。','抬头看看大厅里的天体模型。'];
 for(let i=0;i<3;i++)type(copy[i],46,327+i*60,26,'#f7f3e9',442);
 if(valley){
  const ridge=(x,y,k)=>{c.beginPath();c.moveTo(x,435);c.lineTo(x,y);
   for(let i=1;i<=33;i++)c.lineTo(x+i*13*k,y+Math.sin(i*.43)*22+i*7.37);
   c.lineTo(x+429*k,435);c.fillStyle='#54887b';c.fill()};
  disk(685,104,42,'#eeb858');
  ridge(600,169,1);ridge(1499,141,-1);
  block(1008,402,78,33,'#64a7b4');
  for(let k of [-1,1]){
   line([[1041+k*65,290],[1041+k*261,159]],'#bc6947',9);
   line([[1041+k*248,216],[1041+k*261,159],[1041+k*203,151]],'#bc6947',8);
  }
  type('谷底',1046,364,29,tint,120,700,'center');
  type('白天的谷风     /     地形剖面示意',1046,493,31,tint,800,500,'center');
 }else{
  for(let i=0;i<5;i++){
   block(600,87+i*82,883,1.2,'#cbd5d7');
  }
  c.strokeStyle='#53738a';c.lineWidth=4;c.beginPath();c.ellipse(1040,252,348,181,0,0,TAU);c.stroke();
  const fx=1040-sqrt(348*348-181*181);
  disk(fx,252,57,'#e39739');disk(fx,252,46,'#ffca68');
  const P=t=>[1040+348*cos(t),252-181*sin(t)];
  for(let j=0;j<2;j++){
   const p=P(.47+j*1.73);
   line([[fx,252],p],'#8e9c9b',3);
   disk(...p,j?16:21,j?'#b15f44':'#457b9c');
  }
  type('太阳',fx,340,29,tint,161,600,'center');
  type('椭圆轨道示意     /     未按比例绘制',1040,493,31,tint,855,500,'center');
 }
 return c;
}
function scienceDisplays(){
 part='科技楼/科学角';
 for(const s of [-1,1]){
  const x=8+s*8.164,z=-52.751;
  box(x,2.121,z,5.632,2.054,.137,0x765e43);
  box(x,2.121,z-.074,5.525,1.951,.023,0xe8dec9);
  surface(discoveryPanel(s>0),x,2.121,z-.087,5.35,1.92,PI);
  for(const a of [-1,1])for(const b of [-1,1])unit('post',x+a*2.741,2.121+b*.95,z-.095,.021,.023,.021,0xb89b72,0,PI/2);
  box(x,3.178,z-.145,5.487,.083,.406,0x89684a);
  unit('strip',x,3.132,z-.255,5.37,.021,.061,0xfff5da);
 }
}
