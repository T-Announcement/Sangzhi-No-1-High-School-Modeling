'use strict';
// Top long edges run north/south. Chairs sit to the east of the desktops.
// Row centres leave two uninterrupted east/west aisles, z = ±1.81.
const staffPlaces=[-2.98,-.64,.64,2.98].flatMap(z=>
 [-3.43,-1.56,.31,2.18].map(x=>[x,z,0]));

// The four bindings with pale pages and coloured edges recall the piles in IMG_7658.
function staffBooks(x,y,z,count,v){
 const covers=[0x67584c,0x486473,0xb74c3b,0x527d76,0x94966a];
 for(let i=0;i<count;i++){
  const a=.051*sin(i*3.71+v),xx=x+.007*cos(i+v),zz=z+.005*sin(i*1.5),c=covers[(v+i)%covers.length];
  const h=.025+.006*((i+v)%3);
  const book=(u,k,l,t,d,col)=>box(xx+u*cos(a),y+k,zz-u*sin(a),l,t,d,col,a);
  book(0,h*.5-.001,.283,h-.002,.199,i%2?0xeae6db:0xf5f2ea);
  book(.141,h*.5,.003,h,.2,c);
  book(0,h-.001,.287,.002,.204,c);
  if(i===count-1)book(-.042,h+.0007,.024,.0014,.131,0xf4e7c6);
  y+=h;
 }
}
function staffPlant(x,y,z,r){
 unit('post',x,y+r*.56,z,r*.82,r*1.12,r*.82,0xb2a487);
 unit('post',x,y+r*1.08,z,r,.24*r,r,0xe5ddc8);
 unit('post',x,y+r*1.21,z,.91*r,.028*r,.91*r,0x514031);
 for(let k=0;k<11;k++){
  const a=k*2.4,reach=r*(.94-.065*k),h=r*(1.73+.143*k);
  const u=x+reach*sin(a),v=z+reach*cos(a);
  beam([x,y+1.17*r,z],[u,y+h,v],.042*r,0x516738);
  unit('leaves',u,y+h,v,r*.427,r*.139,r*.87,k%2?0x46693b:0x618345,a,-.41-.04*k,.136);
 }
}
function staffDesk(variant){
 const v=variant&3;
 const metal=0xb5bab6,alder=0xc3a47d,linen=0xe1ddd3,trim=0x94816b,ink=0x33393c;
 const upholstered=[0x34434a,0x484a46,0x314553,0x5a4f44][v];
 const table=.755;
 const bar=(x,y,z,w,h,d,c=metal)=>unit('steel',x,y,z,w,h,d,c);
 // Laminate top, inset modesty panel, cable trough and a locking three-drawer pedestal.
 unit('deskEdge',-.315,.738,0,.749,.034,1.386,alder);
 box(-.648,.452,0,.022,.527,1.29,0xc0b8ab);
 box(-.554,.679,0,.181,.077,1.24,0x949a95);
 for(const s of [-1,1]){
  const z=s*.644;
  bar(-.314,.689,z,.667,.067,.043);
  for(const x of [-.605,-.024]){
   bar(x,.336,z,.049,.654,.045);
   box(x,.008,z,.057,.016,.053,ink);
  }
  bar(-.314,.058,z,.6,.035,.042);
 }
 box(-.283,.331,.409,.53,.615,.372,0xa19e96);
 box(-.283,.012,.409,.482,.024,.342,ink);
 box(-.283,.645,.409,.548,.025,.382,linen);
 for(const [y,h] of [[.18,.282],[.398,.134],[.541,.134]]){
  box(-.003,y,.409,.031,h,.355,linen);
  box(.017,y+h*.215,.409,.01,.034,.149,trim);
  bar(.027,y+h*.215,.409,.018,.013,.122);
 }
 // Low screen in an aluminium channel, two pinned slips and a cable port.
 box(-.668,.942,0,.03,.374,1.354,v%2?0x9aa8a4:0x78969a);
 bar(-.668,1.137,0,.041,.022,1.373);
 for(const s of [-1,1])bar(-.668,.943,.68*s,.039,.376,.018);
 for(const s of [-1,1]){
  box(-.651,1.038,.431+s*.049,.004,.086,.081,s===1?0xe3bc95:0xefe4aa);
  box(-.648,1.065,.431+s*.049,.006,.008,.008,0x9a6044);
 }
 unit('post',-.591,table+.003,-.124,.031,.006,.031,ink);
 // Five-spoke swivel base. Each caster touches the floor.
 const cx=.354+.022*(v%3),cz=[.018,-.03,-.006,.037][v];
 for(let i=0;i<5;i++){
  const a=i*TAU/5+.28*v,bx=cx+sin(a)*.271,bz=cz+cos(a)*.271;
  box(cx+sin(a)*.135,.088,cz+cos(a)*.135,.04,.033,.288,ink,a,.129);
  unit('post',bx,.056,bz,.018,.044,.018,ink);
  for(const s of [-1,1])unit('post',bx+s*.013*cos(a),.028,bz-s*.013*sin(a),.028,.017,.028,0x242729,a,0,PI/2);
 }
 unit('post',cx,.185,cz,.041,.242,.041,ink);
 unit('steelRod',cx,.348,cz,.027,.106,.027,metal);
 box(cx,.402,cz,.235,.046,.248,ink);
 unit('deskBag',cx,.458,cz,.462,.082,.486,upholstered);
 for(const s of [-1,1]){
  const z=cz+s*.252;
  bar(cx,.428,cz+s*.162,.044,.029,.211,ink);
  bar(cx,.54,z,.045,.218,.032,ink);
  unit('deskEdge',cx-.011,.656,z,.237,.036,.058,ink);
  beam([cx+.083,.404,cz+s*.162],[cx+.251,.497,cz+s*.162],.016,ink,'steelRod');
  beam([cx+.251,.497,cz+s*.162],[cx+.302,.845,cz+s*.162],.016,ink,'steelRod');
 }
 unit('deskBag',cx+.274,.737,cz,.076,.48,.437,upholstered,0,0,-.134);
 bar(cx+.318,.696,cz,.033,.062,.374,ink);
 // One cleared desk for marking, two desktop PCs and a laptop.
 if(v<2){
  unit('deskEdge',-.45,.764,0,.205,.018,.242,ink);
  bar(-.472,.894,0,.047,.251,.06,ink);
  box(-.449,1.098,0,.046,.319,.534,0x202729);
  box(-.424,1.103,0,.007,.289,.512,v?0x203644:0x243039);
  box(-.419,.95,-.213,.003,.005,.009,0x68ad95);
  beam([-.463,.941,-.014],[-.591,.766,-.124],.005,ink);
  unit('deskEdge',-.136,.767,.015,.151,.024,.405,ink);
  for(let i=0;i<5;i++)box(-.187+i*.025,.782,.018,.019,.007,.363,0x53595b);
  box(-.14,.757,-.287,.199,.004,.15,0x566374);
  unit('deskBag',-.138,.777,-.285,.106,.036,.059,ink);
  box(-.153,.795,-.285,.016,.004,.007,metal);
 }else if(v===2){
  unit('deskEdge',-.206,.764,0,.247,.018,.359,0x848b8a);
  box(-.246,.775,0,.131,.004,.332,ink);
  for(let i=0;i<5;i++)box(-.292+i*.024,.778,0,.018,.003,.301,0x424848);
  box(-.128,.7745,0,.061,.003,.102,0xa6aca8);
  box(-.354,.875,0,.015,.224,.353,ink,0,0,.248);
  box(-.345,.877,0,.004,.203,.331,0x355664,0,0,.248);
  staffBooks(-.483,table,-.317,3,v);
 }else{
  unit('deskLeaf',-.161,.767,0,.289,.024,.399,0xeeeade);
  staffBooks(-.493,table,-.012,5,v);
  beam([-.236,.76,-.249],[-.068,.76,-.219],.005,0x973934);
 }
 // Standing file rack. A small gap above the desk keeps the bottom rail visible.
 box(-.487,.765,.484,.258,.02,.32,0x646f75);
 for(let i=0;i<=3;i++)box(-.487,.89,.328+i*.104,.258,.228,.008,0x788286);
 for(let i=0;i<3;i++){
  const z=.379+i*.104,h=.29+.031*sin(v+i),c=[0x425d70,0xb4946b,0x6b8368][(v+i)%3];
  box(-.483,.775+h/2,z,.219,h,.076,0xebe5db);
  box(-.369,.775+h/2,z,.013,h,.081,c);
  box(-.361,.79+h*.689,z,.004,.109,.05,0xe5e6d8);
  box(-.361,.79+h*.235,z,.004,.019,.022,0x43494a);
 }
 staffBooks(-.143,table,.498,2+(v+1)%3,v+1);
 if(v===0||v===3)staffPlant(-.548,table,-.493,.06);
 else{
  unit('post',-.507,.818,-.495,.046,.126,.046,0x61716f);
  for(let i=0;i<6;i++)beam([-.507,.794,-.495],[-.507+.043*sin(i*2.4),.955+.013*sin(i+1),-.495+.045*cos(i*2.4)],.005,[ink,0x345674,0x973934][i%3]);
 }
 // Enamel mug, tea and an angular handle.
 const glaze=[0xded7c9,0x51716c,0x9a705c,0x7898af][v];
 unit('post',-.167,.812,-.506,.048,.114,.048,glaze);
 unit('post',-.167,.87,-.506,.042,.002,.042,0x65472e);
 for(const y of [.781,.842])box(-.108,y,-.506,.044,.011,.012,glaze);
 box(-.086,.8115,-.506,.011,.071,.012,glaze);
}

function staffInterior(on=true){
 const shell=0xc6c9bf,white=0xe9e6dc,metal=0x848b87,body=0x666d6b;
 // Shelves only on E/W walls. Local +d is the shelf face towards the desks.
 for(const side of [-1,1]){
  const file=(v,y,d,w,h,t,c)=>box(side*(5.358-d),y,v,t,h,w,c);
  const centers=side<0?[-.29,.726,1.742,2.758]:[-3.379,-2.363];
  for(const [j,z] of centers.entries()){
   file(z,.037,.231,.937,.074,.434,body);
   file(z,1.021,.021,.996,1.918,.032,shell);
   for(const s of [-1,1]){
    file(z+s*.483,1.021,.23,.031,1.918,.442,shell);
    file(z+s*.232,.423,.443,.452,.68,.033,shell);
    file(z+s*.047,.551,.466,.02,.112,.018,metal);
    for(let i=0;i<3;i++)file(z+s*.225,.218+.023*i,.462,.205,.007,.007,metal);
   }
   for(const y of [.773,1.174,1.575,1.973])file(z,y,.23,.954,.027,.446,shell);
   for(let row=0;row<3;row++){
    const bottom=.7865+.401*row,count=9+((row+j+1)%4);
    if(row===2&&j%2){
     staffBooks(side*5.125,bottom,z-.241,6,1);staffBooks(side*5.125,bottom,z+.199,5,3);
     continue;
    }
    for(let k=0;k<count;k++){
     const u=z-.411+k*.071,h=.304+.019*cos(k*.89+z),d=.262+.016*sin(2*k);
     const col=[0x587687,0x879282,0x769196,0x69747e,0xb6a388][(row+floor(k/3)+j+1)%5];
     file(u,bottom+h/2,.204,.065,h,d,col);
     file(u,bottom+.19,.207+d*.5,.046,.149,.005,white);
     file(u,bottom+.063,.207+d*.5,.014,.014,.005,body);
    }
   }
  }
 }
 // Shift the notice board onto the north wall next to the clock.
 box(-1.81,1.885,-4.002,2.772,1.065,.042,0x92846e);
 box(-1.81,1.885,-3.978,2.704,.977,.01,0x345a53);
 for(let i=0;i<8;i++){
  const x=-2.949+i*.326,y=2.102+.032*cos(i);
  box(x,y,-3.968,.256,.358,.005,i%3?0xe9e6dc:0xe0d3a5);
  box(x,y+.133,-3.965,.153,.019,.005,0x766961);
  for(let k=0;k<6;k++)box(x,y+.07-k*.035,-3.964,.197,.005,.005,0x9d9e93);
  box(x,y+.161,-3.963,.012,.012,.008,0x9c422d);
 }
 // North-wall dial. The two hands are independent of the static furniture kit.
 unit('round',0,2.579,-3.979,.237,.073,.237,0x473d38,0,PI/2);
 unit('round',0,2.579,-3.935,.214,.019,.214,0xf5f0e5,0,PI/2);
 for(let k=0;k<12;k++){
  const a=k*PI/6;
  box(.184*sin(a),2.579+.184*cos(a),-3.922,.009,k%3?.023:.038,.007,0x504544,0,0,-a);
 }
 cyl(0,2.579,-3.914,.011,.011,body);
 // Small printing station in the north-east corner, outside both aisles.
 box(4.342,.352,-3.69,.968,.704,.55,0xaaa496);
 box(4.342,.72,-3.69,.99,.032,.588,0xc7a782);
 box(4.168,.905,-3.724,.542,.338,.455,white);
 box(4.168,1.002,-3.489,.423,.093,.025,body);
 box(4.168,.953,-3.422,.341,.018,.207,metal);
 box(4.168,.967,-3.434,.244,.012,.165,0xeeeeea);
 box(4.168,1.102,-3.724,.57,.062,.472,0x9ba09f);
 box(4.168,1.176,-3.724,.5,.09,.386,white);
 staffBooks(4.617,.736,-3.71,4,1);
 const u=-4.603;
 box(u,.434,3.754,.401,.868,.388,white);
 box(u,.72,3.555,.351,.252,.016,metal);
 for(const s of [-1,1])box(u+s*.077,.794,3.528,.043,.068,.074,s===1?0x476e8d:0xa14b41);
 box(u,.59,3.511,.347,.024,.112,shell);
 unit('post',u,.921,3.754,.067,.123,.067,0x7e939b);
 unit('post',u,1.137,3.754,.149,.349,.149,0x7fa3ba);
 for(const y of [1.002,1.257])unit('post',u,y,3.754,.16,.019,.16,0xa2bbce);
 staffPlant(5.092,.026,3.731,.194);
 // Nine suspended louvred fixtures. Keep the beam of light below the grille.
 for(const x of [-3.08,0,3.08])for(const z of [-2.42,0,2.42]){
  for(const s of [-1,1]){
   unit('post',x,3.222,z+s*.459,.008,.256,.008,metal);
   unit('post',x,3.338,z+s*.459,.035,.024,.035,shell);
   box(x+s*.142,3.026,z,.017,.077,1.246,shell);
  }
  box(x,3.069,z,.306,.057,1.258,white);
  unit(on?'deskLamp':'box',x,3.015,z,.262,.051,1.214,on?0xfdfbf3:0xaaaead);
  for(let j=-6;j<=6;j++)box(x,2.983,z+.093*j,.291,.018,.012,metal);
 }
 for(const x of [-1.52,1.52]){
  box(x,3.256,0,.82,.188,.82,metal);
  box(x,3.123,0,.992,.082,.992,white);
  box(x,3.071,0,.678,.023,.678,body);
  for(let j=-9;j<=9;j++)box(x+.034*j,3.055,0,.014,.012,.651,shell);
  for(const s of [-1,1]){
   box(x+s*.401,3.073,0,.069,.019,.722,body);
   box(x,3.073,s*.401,.722,.019,.069,body);
  }
 }
}
