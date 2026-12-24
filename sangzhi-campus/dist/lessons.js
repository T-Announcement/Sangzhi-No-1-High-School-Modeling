'use strict';
// The two chalk wings and the projector present different parts of one lesson.
// No screenshots, handwriting samples or personal student information are used.
const lessons={
 '物理':{title:'平抛运动',unit:'曲线运动',color:'#19607a',ask:'小球离开桌面后，两个方向怎样运动？',
  l:['一、运动的分解','水平  x = v₀ t','竖直  y = ½ g t²','合速度沿轨迹切线方向'],
  r:['随堂练习','已知 h = 1.25 m','取 g = 10 m/s²','求落地用时与水平位移','若 v₀ = 4 m/s，x = ？'],
  note:['水平方向做匀速直线运动','竖直方向做自由落体运动','两分运动经历的时间相同']},
 '化学':{title:'元素周期律',unit:'原子结构与性质',color:'#11685e',ask:'从左到右，第三周期元素的性质怎样变化？',
  l:['原子半径','Na > Mg > Al','核电荷数逐渐增加','电子层数保持不变'],
  r:['比较金属性','Na > Mg > Al','比较非金属性','Si < P < S < Cl','用原子结构解释趋势'],
  note:['最外层电子数依次增加','金属性逐渐减弱','非金属性逐渐增强']},
 '生物':{title:'细胞的有丝分裂',unit:'细胞的生命历程',color:'#346747',ask:'观察染色体的行为，判断细胞处于哪个时期。',
  l:['间期与分裂期','间期  DNA 复制','前期  染色体出现','中期  着丝粒排列在赤道板上'],
  r:['后期','着丝粒分裂','姐妹染色单体分离','末期','两个细胞核重新形成'],
  note:['分裂前完成遗传物质的复制','中期适合观察染色体形态','两组染色体分别移向两极']},
 '历史':{title:'秦朝的统一',unit:'统一多民族国家的建立',color:'#894b37',ask:'统一后的秦朝采取了哪些巩固统一的措施？',
  l:['从战国到秦','公元前 221 年','秦完成统一，定都咸阳','中央  三公九卿'],
  r:['地方制度','分封制与郡县制','官员如何产生？','权力由谁掌握？','比较两种制度的特点'],
  note:['建立皇帝制度','推行郡县制','统一文字、货币和度量衡']},
 '地理':{title:'山谷风的形成',unit:'大气的热力环流',color:'#1e6174',ask:'白天与夜间，山坡附近的风向为何相反？',
  l:['近地面受热不均','白天  山坡增温快','沿山坡向上吹','形成谷风'],
  r:['夜晚  山坡降温快','冷空气沿山坡下沉','形成山风','联系实际','清晨谷底容易有雾吗？'],
  note:['白天山坡升温较快','暖空气沿山坡向上运动','夜间风向发生反转']},
 '政治':{title:'市场调节',unit:'我国的社会主义市场经济体制',color:'#934930',ask:'供求变化如何通过价格影响生产者的决策？',
  l:['市场配置资源','价格   供求   竞争','供不应求 → 价格上涨','供过于求 → 价格下降'],
  r:['情境讨论','某地柑橘获得丰收','果农收入一定会增加吗？','考虑市场需求与售价','尝试画出因果关系图'],
  note:['价格反映供求状况','价格变化传递市场信号','企业据此调整生产安排']}
};

// Every stroke is ground into a textured board. Use one consistent hand per
// subject, varying line length, pressure, tilt and size within that hand.
function writeChalk(c,text,x,y,size,width,rand,face,colour,slant=0){
 const letters=Array.from(text);
 const alpha='0123456789.+-()=<>∕×ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
 const fontFor=ch=>'²₀½√−×→①②§'.includes(ch)?'"Cambria Math","Segoe UI Symbol",serif':alpha.includes(ch)?'"Segoe Print","Comic Sans MS",KaiTi':face;
 c.textAlign='left';c.textBaseline='alphabetic';
 const em=letters.map(ch=>{
  c.font=size+'px '+fontFor(ch);
  return ch===' '?size*.42:c.measureText(ch).width;
 });
 const step=Math.min(1,width/em.reduce((a,b)=>a+b+size*.04,0));
 let u=x;
 for(const [i,ch] of letters.entries()){
  const sz=size*(.915+.157*rand()),pressure=.68+rand()*.29;
  const wiggle=sin(.47*i+slant*35)*size*.056+(rand()-.5)*.072*size;
  c.save();c.translate(u,y+wiggle+(u-x)*slant);c.rotate((rand()-.54)*.123);
  c.transform(step,.01,(rand()-.58)*.144,1,0,0);
  c.font=sz+'px '+fontFor(ch);c.fillStyle=colour;c.strokeStyle=colour;
  c.globalAlpha=pressure;c.fillText(ch,0,0);
  c.lineWidth=.4+rand()*.81;c.globalAlpha=.27;c.strokeText(ch,-.52,.33);
  c.globalAlpha=.19;c.fillText(ch,.61,-.27);c.restore();
  u+=step*(em[i]+size*(rand()*.067-.002));
 }
 return u;
}
function chalkLesson(c,topic,side){
 const left=side>0,extra={
  '数学':{l:['4.2   直线与圆','圆心 O (a, b)，半径 r','l    Ax + By + C = 0','d = |Aa + Bb + C| / √(A² + B²)'],
         r:['例   判断位置关系','(x − 1)² + (y − 2)² = 5','①   2x + y + 1 = 0','②   x − 2y + 3 = 0']},
  '语文':{l:['杜甫   《登高》','首联   风急、天高、猿啸','颔联   落木    长江','视听结合    动静相衬'],
         r:['景中有情','万里   常作客    空间','百年   多病      时间','独登台    漂泊之悲']}
 };
 const entry=lessons[topic]||extra[topic],lines=left?entry.l:entry.r;
 let seed=topic.charCodeAt(0)*107+97*side;
 const pr=()=>{seed=seed*48271%2147483647;return seed/2147483647};
 const face=['"STXingkai","KaiTi",cursive','"STKaiti","KaiTi",serif','"KaiTi","STKaiti",serif'][Object.keys({...lessons,...extra}).indexOf(topic)%3];
 const pale='#edeede',gold='#f1d884',coral='#eda898',cyan='#b5dce1';
 function trace(points,col=pale,w=3){
  c.save();c.strokeStyle=col;c.lineJoin=c.lineCap='round';
  for(let i=1;i<points.length;i++){
   const [x,y]=points[i-1],[u,v]=points[i],n=Math.ceil(Math.hypot(x-u,y-v)/8);
   for(let j=0;j<n;j++){
    c.globalAlpha=.54+pr()*.39;c.lineWidth=w*(.7+pr()*.5);
    c.beginPath();c.moveTo(x+(u-x)*j/n,y+(v-y)*j/n);
    c.lineTo(x+(u-x)*(j+1)/n+pr()-.5,y+(v-y)*(j+1)/n+pr()-.5);c.stroke();
   }
  }
  c.restore();
 }
 function ring(x,y,a,b,col){
  trace(Array.from({length:51},(_,j)=>[x+a*cos(j*.129),y+(b+pr())*sin(j*.129)]),col,2.6);
 }
 c.save();
 for(let i=0;i<61;i++){
  c.beginPath();c.strokeStyle=i%2?'#cfdbc406':'#102d2d0b';c.lineWidth=9+pr()*44;
  const y=pr()*570,x=pr()*870-340;c.moveTo(x,y);c.bezierCurveTo(x+94,y-80*pr(),x+147,y+41*pr(),x+248+pr()*309,y-26);c.stroke();
 }
 const rowH=lines.length>4?86:94;
 let last;
 for(const [row,text] of lines.entries()){
  const h=row===0||row===3&&lines.length===5&&topic!=='物理',px=h?53+pr()*7:39+pr()*8;
  const y=81+row*rowH+pr()*9,x=h?31+pr()*25:54+pr()*44;
  const tilt=(pr()-.5)*.031;
  last=writeChalk(c,text,x,y,px,((left&&row<2&&topic==='数学')?501:737)-x,pr,face,h?gold:row===2&&!left?cyan:pale,tilt);
  if(h)trace([[x-3,y+14],[x+(last-x)*.41,y+17],[last+11,y+12+tilt*(last-x)]],coral,3.2);
 }
 if(topic==='数学'){
  if(left){
   ring(634,98,67,64,cyan);trace([[531,111],[747,31]],gold);
   trace([[634,98],[626,76],[638,71],[643,86]],pale,2.5);
   writeChalk(c,'O',639,138,33,60,pr,face,pale);
   writeChalk(c,'d',593,111,31,60,pr,face,coral);
  }else{
   for(let i=0;i<3;i++){
    const x=135+206*i;ring(x,485,47,44,cyan);
    trace([[x-73,423+26*i],[x+84,408+26*i]],i===1?gold:pale);
   }
  }
 }else if(left&&topic==='物理'){
  trace([[473,49],[473,168],[472,51],[692,51]],cyan);
  trace(Array.from({length:33},(_,j)=>[473+j*6,51+j*j*.103]),gold);
  trace([[610,105],[674,154],[657,153]],coral);
 }else if(left&&topic==='地理'){
  trace([[451,71],[493,89],[550,152],[605,159],[686,80]],cyan,4);
  trace([[579,142],[541,104],[518,75],[517,92]],gold);
 }else if(left&&topic==='生物'){
  for(let j=0;j<2;j++){
   const u=514+144*j;ring(u,98,68,52,cyan);
   for(let n=-1;n<=1;n++)for(const a of [-1,1])trace([[u+13*a,86+n*24],[u-12*a,109+n*24]],a===1?gold:coral);
  }
 }else if(lines.length===4){
  const note={'语文':'由景入情','化学':'同一周期','历史':'前 221 年','政治':'价格信号'}[topic];
  if(note){trace([[111,404],[113,460],[207,460],[191,449]],coral);writeChalk(c,note,225,479,41,381,pr,face,cyan,.012)}
 }
 // Wiped chalk residue and the grains that skip over the enamel tooth.
 const pixels=c.getImageData(0,0,776,570),a=pixels.data;
 for(let y=0,i=0;y<570;y++)for(let x=0;x<776;x++,i+=4){
  const mark=Math.max(0,(a[i]-89)/160),dry=pr();
  const scrape=dry<.078?.28:dry<.18?.58:.83+pr()*.27;
  const shade=1-.19*Math.exp(-Math.min(x,y,775-x,569-y)/14);
  const dust=(pr()-.5)*12+Math.max(0,(y-510)*.39)*pr();
  for(let j=0;j<3;j++)a[i+j]=(a[i+j]*(1.-mark*(1.-scrape))+dust)*shade;
 }
 c.putImageData(pixels,0,0);c.restore();
}
function slideLesson(c,topic){
 const {title,unit,color,ask,note}=lessons[topic];
 function print(str,x,y,px,ink='#283d3e',limit=1200,bold=false){
  c.font=(bold?'bold ':'')+px+'px "Microsoft YaHei",sans-serif';
  c.fillStyle=ink;c.fillText(str,x,y,limit);
 }
 function line(points,stroke=color,w=6,arrow=false){
  c.beginPath();for(const [i,[x,y]] of points.entries())i?c.lineTo(x,y):c.moveTo(x,y);
  c.lineWidth=w;c.strokeStyle=stroke;c.stroke();
  if(arrow){
   const [x,y]=points.at(-1),[a,b]=points.at(-2),r=Math.atan2(y-b,x-a);
   line([[x-21*cos(r-.563),y-21*sin(r-.563)],[x,y],[x-21*cos(r+.563),y-21*sin(r+.563)]],stroke,w);
  }
 }
 function dot(x,y,r,ink){c.fillStyle=ink;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
 c.fillStyle='#f7f4e9';c.fillRect(0,0,1280,710);
 c.fillStyle=color;c.fillRect(0,0,1280,98);
 print(topic+'     /     '+unit,59,65,37,'#ffffff');
 print(title,56,196,69,color,1170,true);
 print(ask,61,267,35);
 c.fillStyle='#e8ece4';c.fillRect(55,307,605,344);
 const accent='#ca6635';
 for(const [i,t] of note.entries()){
  dot(722,376+102*i,25,color);print(''+(i+1),711,390+102*i,36,'#ffffff');
  print(t,768,389+102*i,33,'#203f41',470,true);
 }
 if(topic==='物理'){
  line([[104,590],[104,358],[602,358]],color,4,true);
  line([[104,358],[104,602]],color,4,true);
  print('x',607,371,32);print('y',91,631,32);
  const a=Array.from({length:51},(_,i)=>[104+8.8*i,358+.087*i*i]);
  line(a,accent,6);
  for(let i=0;i<=50;i+=10)dot(...a[i],8,color);
  line([[352,426],[480,504]],'#b18736',5,true);
  print('v',481,505,35,accent);
 }else if(topic==='化学'){
  for(const [i,s] of ['Na','Mg','Al','Si','P','S','Cl'].entries()){
   const x=104+i*83;
   dot(x,434,39-i*3,color);print(s,x-(s.length>1?19:9),445,26,'#ffffff',43,true);
   print(String(i+11),x-14,530,26);
  }
  line([[97,579],[598,579]],accent,5,true);
  print('原子序数增大',251,627,30,color);
 }else if(topic==='生物'){
  for(let j=0;j<2;j++){
   const x=207+296*j,y=454;
   dot(x,y,126,color);dot(x,y,121,'#c8dbbf');dot(x-103,y,6,color);dot(x+103,y,6,color);
   for(let n=-1;n<=1;n++)for(const s of [-1,1]){
    const p=x+j*s*59;
    line([[x+103*s,y],[p,y+n*62]],'#74966e',2);
    line([[p+(j?-s:1)*19,y+n*62-18],[p,y+n*62],[p+(j?-s:-1)*19,y+n*62+18]],s>0?accent:color,7);
    if(!j&&s===1)line([[p-18,y+n*62-18],[p+18,y+n*62+18]],color,7);
   }
   print(j?'后期':'中期',x-37,623,34,color);
  }
 }else if(topic==='地理'){
  c.fillStyle='#b4d4db';c.fillRect(55,307,605,344);dot(340,369,37,'#f4c464');
  const ridge=[[55,377],[142,413],[254,557],[339,583],[425,555],[535,402],[660,351]];
  line(ridge,color,7);c.lineTo(660,651);c.lineTo(55,651);c.fillStyle='#6f9177';c.fill();
  line([[327,538],[264,514],[152,367]],accent,9,true);
  line([[369,538],[423,497],[527,362]],accent,9,true);
  print('白天',299,467,35,color);print('谷风',302,627,34,'#ffffff');
 }else{
  const rows=topic==='历史'?['中央','郡','县']:['市场供求','价格变动','生产调整'];
  for(const [i,s] of rows.entries()){
   const y=334+105*i;
   c.fillStyle=i===1?accent:color;c.fillRect(203,y,302,67);
   c.textAlign='center';print(s,354,y+48,35,'white');c.textAlign='left';
   if(i<2)line([[354,y+67],[354,y+99]],color,4,true);
  }
 }
}
