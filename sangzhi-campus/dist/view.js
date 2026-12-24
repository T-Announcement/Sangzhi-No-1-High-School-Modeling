'use strict';
// Desktop, one camera, no routes, annotations, capture buttons or location links.
const held=new Set(),movement=V(),forward=V(),lateral=V(),vertical=V(0,1,0);
const flight={pitch:0,yaw:0,drag:-1,button:0,x:0,y:0,wheel:0,raf:0,stopped:0,previous:0,
 changed:true,sample:0,frameCost:16.7,scale:1,refresh:0,clock:null,queries:[],active:false};
const flightCanvas=renderer.domElement;
function homePose(){
 camera.position.set(32.5,15.4,35.65);
 camera.fov=53.8;camera.rotation.order='YXZ';camera.lookAt(-3.2,4.2,-20.2);
 flight.pitch=camera.rotation.x;flight.yaw=camera.rotation.y;flight.wheel=0;
 camera.updateProjectionMatrix();
}
function resizeSurface(){
 const w=max(2,innerWidth),h=max(2,innerHeight);
 const ratio=min(devicePixelRatio,Math.sqrt(8294400/(w*h)));
 renderer.setPixelRatio(ratio);renderer.setSize(w,h,false);
 camera.aspect=w/h;camera.updateProjectionMatrix();
 requestView();
}
function requestView(){
 flight.changed=true;
 if(flight.active&&!flight.raf&&!document.hidden)flight.raf=requestAnimationFrame(frame);
}
function inputReset(){
 held.clear();flight.drag=-1;flight.wheel=0;flight.previous=0;
}
function wireDesktop(){
 const codes=new Set(['KeyW','KeyA','KeyS','KeyD','KeyQ','KeyE','ShiftLeft','ShiftRight','KeyC',
 'ArrowLeft','ArrowRight','ArrowDown','ArrowUp','Home','KeyT','Space']);
 addEventListener('keydown',e=>{
  if(e.metaKey||e.altKey||e.ctrlKey||!codes.has(e.code))return;
  if(e.target.matches?.('input,button')&&e.code!=='KeyT'&&!/^Key[WASDQEC]$/.test(e.code))return;
  e.preventDefault();if(e.repeat)return;
  if(e.code==='Home'){inputReset();homePose()}
  else if(e.code==='KeyT'){timeline.playing=false;timeline.pending=null;refreshPlayer();daylight((lightMode+1)%3)}
  else held.add(e.code);
  requestView();
 });
 addEventListener('keyup',e=>held.delete(e.code));
 addEventListener('blur',inputReset);
 addEventListener('resize',resizeSurface);
 document.addEventListener('visibilitychange',()=>{
  inputReset();if(!document.hidden)requestView();
 });
 flightCanvas.addEventListener('contextmenu',e=>e.preventDefault());
 flightCanvas.addEventListener('pointerdown',e=>{
  if(document.pointerLockElement===flightCanvas)return;
  if(document.activeElement?.matches('button,input'))document.activeElement.blur();
  if(!timeline.bar.tips.hidden)showKeys(false);
  flight.drag=e.pointerId;flight.button=e.button;flight.x=e.clientX;flight.y=e.clientY;
  flightCanvas.setPointerCapture(e.pointerId);
 });
 flightCanvas.addEventListener('lostpointercapture',()=>flight.drag=-1);
 flightCanvas.addEventListener('pointerup',()=>flight.drag=-1);
 flightCanvas.addEventListener('dblclick',e=>{
  if(e.button===0&&!document.pointerLockElement)flightCanvas.requestPointerLock?.()?.catch?.(()=>{});
 });
 document.addEventListener('pointerlockchange',inputReset);
 document.addEventListener('pointermove',e=>{
  const locked=document.pointerLockElement===flightCanvas;
  if(!locked&&e.pointerId!==flight.drag)return;
  const dx=locked?e.movementX:e.clientX-flight.x,dy=locked?e.movementY:e.clientY-flight.y;
  flight.x=e.clientX;flight.y=e.clientY;
  if(!locked&&flight.button!==0){
   const speed=.006+.00086*max(1,camera.position.y);
   lateral.set(1,0,0).applyQuaternion(camera.quaternion);
   camera.position.addScaledVector(lateral,-dx*speed);
   camera.position.addScaledVector(vertical,dy*speed);
  }else{
   const drag=locked?.0021:PI/max(780,innerHeight);
   flight.yaw-=dx*drag;flight.pitch=max(-1.57,min(1.57,flight.pitch-dy*drag));
  }
  requestView();
 });
 flightCanvas.addEventListener('wheel',e=>{
  e.preventDefault();
  const step=e.deltaY*(e.deltaMode===1?24:e.deltaMode===2?240:1);
  flight.wheel=max(-45,min(45,flight.wheel-min(340,max(-340,step))*.012*(1+.029*max(0,camera.position.y))));
  requestView();
 },{passive:false});
 flightCanvas.addEventListener('webglcontextlost',e=>{e.preventDefault();flight.active=false;unavailable()});
 flightCanvas.addEventListener('webglcontextrestored',()=>location.reload());
}
function steer(dt){
 const key=code=>held.has(code)?1:0;
 const turn=key('ArrowLeft')-key('ArrowRight'),tilt=key('ArrowUp')-key('ArrowDown');
 flight.yaw+=dt*turn*1.42;flight.pitch=max(-1.57,min(1.57,flight.pitch+dt*tilt*1.23));
 camera.rotation.set(flight.pitch,flight.yaw,0,'YXZ');
 const boost=key('ShiftLeft')||key('ShiftRight'),creep=key('KeyC');
 const speed=creep?1.55:boost?32:6.85;
 forward.set(0,0,-1).applyQuaternion(camera.quaternion);
 lateral.crossVectors(forward,vertical).normalize();
 movement.setScalar(0).addScaledVector(forward,key('KeyW')-key('KeyS')).addScaledVector(lateral,key('KeyD')-key('KeyA'));
 movement.y+=max(key('KeyE'),key('Space'))-key('KeyQ');
 const moving=movement.lengthSq()>0||abs(flight.wheel)>.007||turn||tilt;
 if(moving){
  const d=flight.wheel*(1-Math.exp(-dt*18));flight.wheel-=d;
  camera.position.addScaledVector(movement.normalize(),speed*dt).addScaledVector(forward,d);
 }
 return moving;
}
function scaleMotion(now){
 const gl=renderer.getContext(),timer=flight.clock;
 if(timer){
  const invalid=gl.getParameter(timer.GPU_DISJOINT_EXT);
  while(flight.queries.length&&gl.getQueryParameter(flight.queries[0],gl.QUERY_RESULT_AVAILABLE)){
   const q=flight.queries.shift(),ms=gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6;
   if(!invalid&&ms>.05&&ms<108)flight.frameCost=mix(flight.frameCost,ms,.125);
   gl.deleteQuery(q);
  }
 }
 if(now-flight.refresh>630){
  const old=flight.scale;
  if(flight.frameCost>19.6)flight.scale=max(.62,flight.scale-.095);
  if(flight.frameCost<12.9)flight.scale=min(1,flight.scale+.095);
  if(abs(old-flight.scale)>.001){flight.refresh=now;flight.frameCost=16.4}
 }
 const query=timer&&flight.queries.length<5?gl.createQuery():null;
 if(query)gl.beginQuery(timer.TIME_ELAPSED_EXT,query);
 renderWorld(now,false,0,flight.scale);
 if(query){gl.endQuery(timer.TIME_ELAPSED_EXT);flight.queries.push(query)}
}
function frame(now){
 flight.raf=0;
 if(!flight.active||document.hidden)return;
 const elapsed=flight.previous?now-flight.previous:16.67,dt=max(.001,min(.063,elapsed*.001));
 flight.previous=now;
 const move=steer(dt),flow=timeFrame(now);
 if(move||flow||flight.changed){
  if(!flight.clock&&elapsed>2&&elapsed<95&&flight.stopped+85>now)flight.frameCost=mix(flight.frameCost,elapsed,.136);
  flight.changed=false;flight.stopped=now;flight.sample=0;
  scaleMotion(now);
 }else if(now-flight.stopped>102){
  if(flight.sample<jitter.length)renderWorld(now,true,flight.sample++,1);
  else if(frameInfo.river&&now-flight.lastWater>33){showImage(now);flight.lastWater=now}
 }
 if(move||timeline.playing||flight.changed||flight.sample<jitter.length||frameInfo.river)flight.raf=requestAnimationFrame(frame);
}
async function beginDesktop(){
 homePose();resizeSurface();
 await initLight();
 flight.clock=renderer.getContext().getExtension('EXT_disjoint_timer_query_webgl2');
 wireDesktop();wireTime();flight.lastWater=0;
 renderWorld(performance.now(),true);
 document.body.classList.add('ready');document.getElementById('loader').hidden=true;
 flight.active=true;flight.changed=false;
 flight.sample=1;flight.raf=requestAnimationFrame(frame);
}
beginDesktop();