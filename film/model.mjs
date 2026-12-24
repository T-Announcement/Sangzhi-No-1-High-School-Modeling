// Run with node film/model.mjs from the repository root. Only the bundled web scene is read.
import fs from 'node:fs'
import {launch} from './edge.mjs'
import {check} from './guard.mjs'
import {checkLayout} from './layout.mjs'
check()
const dir='../sangzhi-campus/dist/'
const out='temp/model'
fs.mkdirSync(out,{recursive:true})
const read=file=>fs.readFileSync(dir+file,'utf8')
const survey=process.argv.includes('--survey'),panels=process.argv.includes('--panels'),panelImages={}
// Review coordinates live only in film/. They are never shipped in the viewer.
const shots=JSON.parse(fs.readFileSync(panels?'panels.json':survey?'survey.json':'shots.json','utf8'))
const layoutOnly=process.argv.includes('--layout')
const verifyViews=process.argv.includes('--check-views')
const preview=panels||survey||verifyViews||process.argv.includes('--preview')
const only=process.argv.slice(2).filter(k=>Object.hasOwn(shots,k))
const selected=only.length?only:Object.keys(shots)
function collect(){
 const shapes={},pieces=[],surfaces=[],images=[],imageIndex=new Map()
 function mapId(o){
  const image=o.material.map.image
  if(!imageIndex.has(image)){
   imageIndex.set(image,images.length)
   images.push(image)
  }
  return imageIndex.get(image)
 }
 function shape(g){
  const pos=g.attributes.position
  return {v:Array.from(pos.array),f:g.index?Array.from(g.index.array):null,
    rgb:g.attributes.color?Array.from(g.attributes.color.array):null}
 }
 for(const [key,rows] of Object.entries(groups)){
  shapes[key]=shape(geo[key])
  for(const [m,col,name] of rows){
   if(!name||!m.elements.every(Number.isFinite))throw Error('Invalid part '+key)
   pieces.push([name,key,m.elements,col.toArray()])
  }
 }
 for(const o of scene.children){
  if(o===land||o.userData.part){
   o.updateMatrix()
   const label=o===land?'场地/地表':o.userData.part
   const key='object'+o.id
   if(o.isLineSegments){
    const p=o.geometry.attributes.position
    for(let j=0;j<p.count;j+=2){
     const a=V3(p,j).applyMatrix4(o.matrix),b=V3(p,j+1).applyMatrix4(o.matrix),d=b.clone().sub(a)
     const q=new T.Quaternion().setFromUnitVectors(V(0,1,0),d.clone().normalize())
     const m=new T.Matrix4().compose(a.lerp(b,.5),q,V(.022,d.length(),.022))
     pieces.push([label,'post',m.elements,o.material.color.toArray()])
    }
   }else if(o.material.map){
    surfaces.push({name:label,matrix:o.matrix.elements,width:o.geometry.parameters.width,height:o.geometry.parameters.height,
     image:mapId(o),monitor:o.userData.channel,ink:o.userData.ink,projector:o.userData.projector,
     circuit:o.userData.projector?spaces.plans.find(r=>r.name==='知行楼'&&String(r.number).startsWith('会议室')&&Math.abs(r.y+1.799-o.position.y)<.1)?.circuit:undefined})
   }else{
    shapes[key]=shape(o.geometry);
    if(o===flowingRiver)shapes[key].course=Array.from(o.geometry.attributes.uv.array);
    pieces.push([label,key,o.matrix.elements,o.material.color.toArray()])
   }
  }
 }
 const kits={};
 for(const [id,kit] of Object.entries(teachingKits)){
  const batches={},labels=[];
  for(const [key,arr] of Object.entries(kit.shapes)){
   shapes[key]??=shape(geo[key]);
   batches[key]=arr.map(([m,c])=>[m.elements,c.toArray()]);
  }
  for(const [n,o] of kit.labels.entries()){
   o.updateMatrix();
   labels.push({name:'室内模块/'+id+' '+n,matrix:o.matrix.elements,
     width:o.geometry.parameters.width,height:o.geometry.parameters.height,image:mapId(o),ink:o.userData.ink,projector:o.userData.projector});
  }
  kits[id]={batches,labels};
 }
 const grid=land.geometry.attributes.position;
 const elevation=Array.from({length:grid.count},(_,i)=>Math.round(grid.getZ(i)*10000)/10000);
 const fabric={doors:spaces.doors,routes:spaces.routes,stairs:spaces.stairs};
 window.bundle={clocks:campusClocks,lighting:schoolDay.keys(),get nightScreens(){return securityScreens.map(([,day,night])=>night.image.toDataURL())},get images(){return images.map(c=>c.toDataURL())},kits,roomPlan,officePlan,suitePlan:spaces.plans,fabric,shapes,pieces,surfaces,windowGroups,emitters,floodAim,elevation,waterY,sprays:groups.spray.length}
}
async function review(shots,selected){
 await finishesReady
 let seq=0
 async function send(name,body){
  const r=await fetch(name,{method:'POST',headers:{'X-Sequence':String(++seq)},body})
  if(!r.ok)throw Error(name)
 }
 if(window.layoutResult)await send('layout',JSON.stringify(window.layoutResult))
 if(window.bundle){
  const leaves=window.leafMesh
  window.bundle.cards=leaves.count/window.bundle.sprays
  window.bundle.sprayKinds=Array.from(leaves.userData.sprayKinds)
  window.bundle.atlas=leaves.material.map.image.toDataURL()
  await send('leaves',leaves.instanceMatrix.array)
  await send('mesh',JSON.stringify(window.bundle))
  delete window.bundle
 }
 if(window.geometryOnly)return
 renderer.setPixelRatio(1);renderer.setSize(window.panels?512:1536,window.panels?288:864,false)
 camera.aspect=16/9
 await initLight()
 for(const name of selected){
  const v=shots[name]
  camera.position.set(...v.slice(0,3));camera.lookAt(...v.slice(3,6))
  camera.fov=v[6];camera.updateProjectionMatrix();
  daylight(name.startsWith('night')?2:name.startsWith('dusk')?1:0)
  renderWorld(performance.now(),true)
  const gl=renderer.getContext();
  const status=gl.getError();
  if(gl.isContextLost()||status)throw Error('WebGL failure: '+name+', code='+status+', lost='+gl.isContextLost())
  // Release the event loop between groups of views to avoid overfilling
  // the GPU queue when testing hundreds of positions in one script.
  if(window.testOnly&&(selected.indexOf(name)%8===7)){
   gl.flush();
   await new Promise(ok=>requestAnimationFrame(ok));
  }
  if(!window.testOnly){
   const frame=await new Promise(done=>renderer.domElement.toBlob(done,'image/jpeg',window.panels?.806:.95))
   await send(name,frame)
  }
 }
 if(window.testOnly)await send('checked',selected.length+' render views, free camera')
}
const errorScript='<script>function fail(e){fetch("error",{method:"POST",body:String(e)})};onerror=(e,u,l)=>fail(e+" line "+l);onunhandledrejection=e=>fail(e.reason);console.error=(...args)=>fail(args.join(" "));</script>'
const script='window.panels='+panels+';window.geometryOnly='+(!preview)+';window.testOnly='+verifyViews+';('+review+')('+JSON.stringify(shots)+','+JSON.stringify(selected)+')'
const scripts=[...read('index.html').matchAll(/<script src="([^"]+)"( data-desktop)?><\/script>/g)]
const page='<meta charset="utf-8">'+errorScript+'<div id="world"></div>'+scripts.map(([,file,desktop])=>{
  if(!preview&&desktop)return ''
  let code=read(file)
  if(file==='campus.js'&&!preview){
   const i=code.lastIndexOf('fineLeaves();')
   if(i<0)throw Error('Missing leaf handoff')
   code=code.slice(0,i)+'fineLeaves();window.leafMesh=scene.children.at(-1);window.layoutResult=('+checkLayout+')();'+(layoutOnly?'':'('+collect+')();')
  }
  if(file==='view.js')code=code.replace('beginDesktop();','')
  return '<script>'+code+'</script>'
 }).join('')+'<script>'+script+'</script>'
launch(page,(name,buf)=>{
 if(name==='layout'){console.log('PASS layout',buf.toString());return !layoutOnly}
 if(name==='checked'&&verifyViews){console.log('QA only',buf.toString());return false}
 if(name==='leaves'){
  fs.writeFileSync(out+'/leaves.bin',buf)
 }else if(name==='mesh'){
  const data=JSON.parse(buf)
  console.log(data.pieces.length,'instances,',data.surfaces.length,'textures')
  fs.writeFileSync(out+'/scene.json',buf);return false
 }else if(panels&&selected.includes(name)&&buf.length>1500){
  panelImages[name]=buf.toString('base64')
  console.log(name,buf.length)
  if(name===selected.at(-1)){
   if(Object.keys(panelImages).length!==12)throw Error('Incomplete model screen set')
   fs.writeFileSync(dir+'materials/watch.js','// Offline views of this 3D model. No live video or camera access.\nconst watchFrames='+JSON.stringify(panelImages)+';\n')
  }
 }else if(selected.includes(name)&&buf.length>12000){
  fs.writeFileSync(out+'/'+name+'.jpg',buf);console.log(name,buf.length)
 }else throw Error('Unexpected model output '+name)
 return name!==selected.at(-1)
})
