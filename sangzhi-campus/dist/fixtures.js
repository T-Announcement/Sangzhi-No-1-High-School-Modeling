'use strict';
// Small assemblies are linked once in Blender; in the browser identical rows
// share buffers and fall away behind the building envelope. Front faces +Z.
function sharedFixtures(){
 function rounded(x,y,z,w,h,d,c){unit('deskEdge',x,y,z,w,h,d,c)}
 const wood=0xb99468,edge=0x826748,chalk=0xece8dc,steel=0x535d60,ink=0x2b343a,bronze=0xaf905c;
 function seat(x,z,side,c,high=false){
  const y=.446;
  rounded(x,y,z,.437,.061,.422,c);
  for(const j of [-1,1]){
   beam([x+.186*j,.031,z+.207*side],[x+.16*j,.435,z+.15*side],.018,steel);
   beam([x+.186*j,.031,z-.184*side],[x+.161*j,.435,z-.15*side],.018,steel);
   beam([x+.161*j,.41,z+.138*side],[x+.171*j,.83,z+.238*side],.016,steel);
  }
  unit('deskBag',x,.702,z+.223*side,.458,high?.451:.25,.053,c,0,.119*side);
 }
 for(const style of [0,1,2])kit(['会议桌','阅览桌','自习桌'][style],()=>{
  const deep=style===0,width=deep?2.04:2.28,d=deep?1.52:1.23,c=deep?0x784735:0xcaac80;
  rounded(0,.735,0,width,.07,d,c);
  for(const s of [-1,1]){
   box(s*(width*.5-.255),.356,0,.108,.7,d-.225,deep?edge:steel);
   box(s*(width*.5-.255),.025,0,.161,.049,d-.117,ink);
   for(const k of [-1,1]){
    const x=k*width*.25;
    seat(x,s*(d/2+.26),s,deep?0x41474a:style===1?0x749185:0x6e7a87,deep);
    const u=k*.51+.061*sin(k+3*s),v=s*.316+.042*cos(s+2*k);
    if(deep){
     const tilt=.092*sin(k+s*3);
     box(u,.778,v,.32,.014,.247,ink,tilt);
     box(u,.788,v,.306,.006,.232,chalk,tilt);
     const mark=(i,j,w,h,c)=>box(u+i*cos(tilt)+j*sin(tilt),.7916,v-i*sin(tilt)+j*cos(tilt),w,.00064,h,c,tilt);
     mark(-.079,s*.001,.004,.21,0xceb7a4);
     for(const page of [-1,1])for(let q=0;q<9;q++){
      const line=.092+.031*sin(5*q+3*k+page);
      mark(.069*page,.017*(q-4)*s,line,.0018,0xa6a49c);
     }
     box(u+.17,.782,v,.009,.013,.154,0x282933,.167);
     const px=u-.23,pz=v+.06*k;
     cyl(px,.833,pz,.047,.126,0xf5f1e3);cyl(px,.898,pz,.041,.006,k*s>0?0xb49161:0x785435);
     for(const a of [-1,1])box(px-.058,.838+a*.027,pz,.034,.012,.014,0xede4dc);
     box(px-.074,.838,pz,.012,.053,.014,0xede4dc);
    }else{
     if(k===s||style===2){
      unit('deskLeaf',u,.783,v,.426,.022,.291,0xe7dfca,PI/2+.095*s);
      for(let j=0;j<9;j++)box(u-.098,.795,v-.081+j*.02,.151,.0015,.005,0x898480);
     }else staffBooks(u,.771,v,3,style);
     if(k!==s)box(u+.281,.779,v+.04,.012,.014,.187,0x536783,.16);
    }
   }
  }
  box(0,.684,0,width-.16,.111,.147,edge);
  if(deep){
   box(0,.773,0,1.952,.006,.126,0x9f7452);
   for(const k of [-1,1]){
    box(k*.311,.791,0,.209,.032,.127,ink);
    beam([k*.311,.8,0],[k*.345,1.063,k*.093],.009,ink);
    beam([k*.345,1.063,k*.093],[k*.369,1.084,k*.175],.022,steel);
   }
  }else{
   if(style===2)box(0,.961,0,2.212,.386,.029,0x8faba7);
   for(const k of [-1,1])box(k*.952,.99,0,.026,.449,.06,bronze);
   rounded(0,1.23,0,2.082,.092,.129,0x3f6f63);
   unit('deskLamp',0,1.184,0,1.971,.016,.114,0xffedae);
  }
 });
 kit('档案柜',()=>{
  box(0,1.041,0,1.268,2.042,.485,0x8b9691);
  for(const s of [-1,1]){
   for(const j of [0,1]){
    const x=.311*s,y=.564+j*.99;
    box(x,y,.251,.609,.972,.034,0xc8ccc0);
    box(.046*s,y,.283,.028,.173,.027,steel);
    if(j){
     box(x,y,.272,.427,.686,.014,0x61726d);
     for(let i=-2;i<=2;i++){
      box(x+i*.08,y-.062,.282,.071,.474,.02,[0x8a968a,0x647d8a,0x90a9a4][(i+2)%3]);
      box(x+i*.08,y+.028,.294,.052,.129,.006,0xe3e5db);
     }
    }else for(let i=-2;i<=2;i++)box(x,y-.287+i*.024,.276,.256,.009,.014,steel);
   }
  }
 });
 kit('盆栽',()=>staffPlant(0,0,0,.312));
 kit('饮水机',()=>{
  rounded(0,.488,0,.407,.953,.39,0xe5e4d9);
  box(0,.752,.197,.323,.334,.034,0x6c8687);
  for(const k of [-1,1]){
   box(.083*k,.869,.241,.056,.048,.089,k<0?0xb05546:0x316b93);
   cyl(.083*k,.829,.266,.016,.057,0xd1cfbc);
  }
  box(0,.595,.242,.331,.037,.093,0x979b90);
  box(0,.414,.204,.341,.018,.02,0xbbbbb3);
  cyl(0,1.024,0,.083,.189,0x7d9aad);cyl(0,1.252,0,.148,.365,0x7396a7);
  for(let i=0;i<4;i++)cyl(0,1.108+i*.091,0,.155,.016,0x99bacc);
 });
 for(let row=0;row<3;row++)kit('书架'+row,()=>{
  const colors=[0x7b4242,0x487174,0xd6bb89,0x4a5e74,0x999c6a,0xdccab5,0x965e49,0x748888,0xcc8e58,0xe6dece];
  const oak=row===1?0x967054:0x9e835f;
  box(0,.071,0,1.58,.142,.573,edge);
  for(const s of [-1,1])box(s*.787,1.031,0,.049,2.062,.621,oak);
  box(0,1.03,0,1.57,2.014,.028,0x615346);
  for(let j=0;j<=5;j++){
   const y=.153+j*.375;
   box(0,y,0,1.582,.033,.611,oak);
   if(j===5)continue;
   for(const s of [-1,1]){
    let x=-.74,i=0;
    while(x<.659){
     const w=.042+(.5+.5*cos(j*719+x*7+s*row+i*73))*.046;
     if(i===6&&j===row)x+=.08;
     const u=x+w*.5,h=.255+.058*sin(j*7+i*2.74+row*3+s),d=.211+.025*cos(4*i+j);
     box(u,y+.017+h*.5,s*(d*.5+.046),w-.002,h,d,colors[(j*7+i*3+row+2*s+10)%10]);
     box(u,y+.066,s*(d+.047),w*.73,.028,.004,j%2?0xc7c4af:0xe0dec7);
     if(i%2)box(u,y+h-.039,s*(d+.047),w*.51,.058,.004,0xbfac8b);
     x+=w;i++;
    }
   }
  }
  box(0,2.08,0,1.668,.086,.661,oak);
  for(const s of [-1,1]){
   box(.815*s,1.621,0,.012,.329,.334,0x345858);
   for(let j=0;j<row+1;j++)box(.823*s,1.605+j*.05,0,.006,.023,.174,0xead8a8);
  }
 });
 for(let i=0;i<4;i++)kit('教职桌'+i,()=>staffDesk(i));
 kit('文件推车',()=>{
  for(const y of [.187,.519,.851]){
   box(0,y,0,.88,.039,.54,0x81918b);
   box(0,y+.09,-.257,.88,.182,.029,0x77847f);
   staffBooks(-.201,y+.021,.046,4,2);staffBooks(.207,y+.021,-.028,3,1);
  }
  for(const s of [-1,1]){
   for(let k of [-1,1]){
    cyl(.426*s,.536,.245*k,.021,.892,steel);
    unit('post',.426*s,.078,.245*k,.077,.054,.077,ink,0,0,PI/2);
   }
   beam([.426*s,.984,-.245],[.426*s,.984,.245],.025,steel);
  }
 });
 kit('双管灯',()=>{
  box(0,0,0,1.404,.092,.377,0x939996);
  box(0,-.047,0,1.324,.023,.324,chalk);
  for(let j of [-1,1]){
   unit('deskLamp',0,-.062,j*.082,1.267,.026,.067,0xfff8eb);
   box(j*.533,.1,0,.021,.178,.038,metalColor());
  }
  function metalColor(){return 0x969c9b}
 });
}
function terminal(x,z,y=0,active=true){
 const c=0x31393d;
 box(x,y+.74,z,1.21,.064,.687,0xbbb4a1);
 for(const k of [-1,1]){
  box(x+k*.55,y+.366,z,.055,.702,.598,0x68797a);
  box(x+k*.55,y+.021,z,.077,.04,.62,c);
 }
 box(x,y+.589,z-.279,1.062,.22,.029,0xb7b195);
 box(x+.391,y+.335,z,.198,.525,.437,c);
 for(let i=0;i<7;i++)box(x+.391,y+.312+i*.018,z+.221,.133,.005,.004,0x657174);
 box(x,y+.789,z-.144,.259,.034,.204,c);
 box(x,y+.95,z-.169,.048,.333,.045,0x465155);
 box(x,y+1.086,z-.134,.618,.373,.051,c);
 unit(active?'deskLamp':'box',x,y+1.092,z-.105,.577,.327,.009,active?0x547e8e:0x1e2c30);
 if(active){
  box(x,y+1.096,z-.097,.422,.256,.006,0xcdd9d6);
  box(x,y+1.21,z-.09,.419,.029,.008,0x426a7c);
  for(let i=0;i<7;i++)box(x-.108+.02*(i%2),y+1.16-i*.029,z-.091,.153+i%3*.043,.006,.006,0x567e80);
 }
 box(x-.023,y+.788,z+.18,.433,.032,.137,c);
 for(let j=0;j<4;j++)box(x-.023,y+.806,z+.13+j*.031,.403,.005,.018,0x576267);
 unit('deskBag',x+.29,y+.792,z+.172,.063,.044,.105,c);
 for(let j of [-1,1])for(let s of [-1,1])
  beam([x+j*.195,y+.028,z+.65+s*.199],[x+j*.156,y+.434,z+.65+s*.159],.017,c);
 unit('deskEdge',x,y+.447,z+.65,.451,.062,.445,0x617f83);
 for(let j of [-1,1])beam([x+j*.156,y+.434,z+.811],[x+j*.167,y+.826,z+.896],.017,c);
 unit('deskBag',x,y+.735,z+.889,.448,.317,.059,0x537074,0,.11);
}
