"""Offline desktop checks. No photos, browser profiles or network requests required."""
import argparse
from pathlib import Path
import json
import time
from playwright.sync_api import sync_playwright

here = Path(__file__).resolve().parent
dist = here.parent / "sangzhi-campus" / "dist"
views = json.loads((here / "shots.json").read_text(encoding="utf-8"))
default_views = "gateWalk plaza westHall roomWest ginkgo entryTurn current overview nightPlaza"

# Move through the same small arc on successive animation frames in either edition.
# V9 renders its own sky, shadows, reflection and AA. In V10 force scale 1 so no
# change in output resolution can be mistaken for a performance improvement.
measure = r"""async ([v, light, count, old])=>{
 const raf=()=>new Promise(requestAnimationFrame);
 const gl=renderer.getContext(),cost=[],tri=[],calls=[],gpu=[],pending=[];
 const clock=gl.getExtension('EXT_disjoint_timer_query_webgl2');
 function drain(){
  if(!clock)return;
  const fault=gl.getParameter(clock.GPU_DISJOINT_EXT);
  while(pending.length&&gl.getQueryParameter(pending[0],gl.QUERY_RESULT_AVAILABLE)){
   const q=pending.shift();
   if(!fault)gpu.push(gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6);
   gl.deleteQuery(q);
  }
 }
 daylight(light);
 camera.fov=v[6];camera.updateProjectionMatrix();
 let t0=0,prev=0,last=0,mirror=-1000;
 for(let i=-18;i<count;i++){
  const t=await raf(), a=Math.max(0,i)/count;
  camera.position.set(v[0]+.72*Math.sin(a*4.6),v[1]+.1*Math.sin(a*6),v[2]-.69*a);
  camera.lookAt(v[3]+.5*Math.sin(a*7.4),v[4],v[5]);
  drain();
  const q=i>=0&&clock?gl.createQuery():null;
  if(q)gl.beginQuery(clock.TIME_ELAPSED_EXT,q);
  if(old){
   camera.near=nearForHeight(camera.position.y);camera.updateProjectionMatrix();
   camera.updateMatrixWorld();sky.position.copy(camera.position);
   riverUniforms.clockSeconds.value=.001*t;
   if(seesRiver()&&t-mirror>135){reflectBanks();mirror=t}
   renderer.render(scene,camera);
  }else renderWorld(t,false,0,1);
  if(q){gl.endQuery(clock.TIME_ELAPSED_EXT);pending.push(q)}
  if(i===-1)t0=t;
  if(i>=0){
   cost.push(t-prev);
   const stats=old?renderer.info.render:frameInfo;
   tri.push(stats.triangles);calls.push(old?stats.calls:stats.draws);last=t;
  }
  prev=t;
 }
 // Wait for real completion. RAF alone can saturate the headless refresh cap.
 gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));
 for(let i=0;pending.length&&i<24;i++){await raf();drain()}
 const nth=(list,p)=>list.sort((a,b)=>a-b)[Math.floor(list.length*p)];
 const round=v=>Math.round(v*10)/10;
 if(gl.isContextLost()||gl.getError())throw Error('WebGL error');
 return {fps:round(count*1000/(last-t0)),median_ms:round(nth(cost,.5)),p95_ms:round(nth(cost,.95)),
         gpu_samples:gpu.length,gpu_ms:gpu.length?round(nth(gpu,.5)):null,gpu_p95_ms:gpu.length?round(nth(gpu,.95)):null,
         main_draws:nth(calls,.5),main_triangles:nth(tri,.5)};
}"""
# Optional cold trip. It must precede the short-path benchmarks and their
# warm-up frames. Otherwise the first visit to a room is never exercised.
def run_tour(page):
    page.wait_for_function("!flight.raf&&flight.sample===jitter.length")
    page.mouse.dblclick(280, 198)
    page.wait_for_timeout(100)
    locked=page.evaluate("document.pointerLockElement===flightCanvas")
    page.keyboard.press("Escape")
    # Headless Escape does not always dispatch the OS-level unlock event.
    if page.evaluate("!!document.pointerLockElement"):
        page.evaluate("document.exitPointerLock()")
    page.wait_for_function("!document.pointerLockElement")
    report=page.evaluate(r"""async()=>{
     const raf=()=>new Promise(requestAnimationFrame);
     const plan=[[-59,3.2,84,-40,3.5,51],[-40,3,52,0,5,0],[-24,2.6,16,0,6,0],
     [14,8,26,0,7,-15],[61,5.45,19,73,5.78,17],[128,5.4,19,111,5.5,15],
     [161,15,16,171,3,-60],[195,41,-72,114,2,-13],[121,28,-119,40,2,-18],
     [29,12,-63,-20,9,-11],[-90,8,-26,-78,2,22],[-75,5,80,-38,3,99],
     [45,-1.3,184,-2,1,211],[134,1.6,192,70,4,113],[143,6.1,80,80,6,71],
     [35,2.9,79,23,4,76],[-24,9,45,10,8,-32]];
     // Each point is [eye x,y,z, look x,y,z]. Track slow frames by leg.
     const frames=[],gaps=[],resolutions=[],costs=[],modes=[];
     const printsAtStart=renderer.info.memory.textures;
     let c=0,initial=await raf(),last=initial,shadowMoves=0;
     const pos=V(1e5,1e5,1e5);
     for(let j=1;j<plan.length;j++){
      const a=plan[j-1],d=plan[j],len=Math.hypot(d[0]-a[0],d[1]-a[1],d[2]-a[2]);
      const duration=len/32*1000;
      if(j===8||j===13){
       const t=performance.now();daylight(j===8?1:2);requestView();
       await raf();await raf();last=await raf();modes.push(Math.round(performance.now()-t));
      }
      const start=last;
      do{
       const now=await raf(),dt=now-last,u=Math.min(1,(now-start)/duration);
       const p=a.map((v,k)=>v+u*(d[k]-v));
       camera.position.set(...p.slice(0,3));camera.lookAt(...p.slice(3));
       flight.pitch=camera.rotation.x;flight.yaw=camera.rotation.y;requestView();
       if(!pos.equals(shadowOrigin)){pos.copy(shadowOrigin);shadowMoves++}
       if(dt>25)gaps.push([j,Math.round(dt)]);
       frames.push(dt);resolutions.push(flight.scale);costs.push(flight.frameCost);last=now;
      }while(last-start<duration);
      c+=len;
     }
     const quant=(a,t)=>Math.round(a.sort((a,b)=>a-b)[Math.min(a.length-1,Math.floor(t*a.length))]*100)/100;
     const g=renderer.getContext();
     return {metres:Math.round(c),seconds:Math.round((last-initial)/1000),frames:frames.length,shadowMoves,
       frameIntervalsMs:[.5,.95,.99,1].map(p=>quant(frames,p)),estimatedCostMs:[.5,.95,.99].map(p=>quant(costs,p)),
       initialTextures:printsAtStart,finalTextures:renderer.info.memory.textures,minimumScale:quant(resolutions,0),slowFrames:gaps.length,slow:gaps.slice(0,8),threeFramesAtSwitchMs:modes,
       gl:g.getError(),lost:g.isContextLost()};
    }""")
    report["pointerLock"]=locked
    assert not report["gl"] and not report["lost"] and report["shadowMoves"]>5,report
    assert len(report["threeFramesAtSwitchMs"])==2
    page.keyboard.press("Home")
    page.keyboard.press("t")
    page.wait_for_function("lightMode===0&&!flight.raf&&flight.sample===jitter.length&&!frameInfo.river")
    dims=page.viewport_size
    page.set_viewport_size({"width":1366,"height":768})
    page.wait_for_function("flight.sample===jitter.length&&flightCanvas.width===1366&&!flight.raf")
    assert page.evaluate('frameInfo.scale===1&&document.getElementById("controls").offsetWidth>0')
    page.set_viewport_size(dims)
    page.wait_for_function("!flight.raf&&flight.sample===jitter.length")
    return report

def run_clock(page):
    page.keyboard.press('h')
    assert page.locator('#keycard').is_visible()
    assert '前后左右' in page.locator('#keycard').inner_text()
    page.keyboard.press('Escape')
    assert not page.locator('#keycard').is_visible()
    page.keyboard.press('i')
    assert page.evaluate('document.body.innerText.trim()===""')
    page.keyboard.press('i')
    page.locator('[data-minute="390"]').click()
    page.wait_for_function('campusMinute===390&&schoolLoad.value.x>.999')
    page.locator('[data-minute="1350"]').click()
    page.wait_for_function('campusMinute===1350&&schoolLoad.value.x>.999')
    page.locator('#minute').focus()
    page.keyboard.press('End')
    page.wait_for_function('campusMinute===1439&&schoolLoad.value.x===0&&schoolLoad.value.y===0')
    page.keyboard.press(']')
    page.wait_for_function('campusMinute===14')
    page.keyboard.press('[')
    page.wait_for_function('campusMinute===1439')
    page.locator('#speed').click()
    assert page.evaluate('timeline.rate===1440')
    page.locator('#play').click()
    page.wait_for_function('campusMinute<120&&timeline.playing')
    page.keyboard.press('p')
    assert page.evaluate('!timeline.playing')
    for _ in range(3):page.locator('#speed').click()
    page.evaluate("seekTime(920)")
    page.wait_for_function('campusMinute===920&&flight.sample===jitter.length&&!flight.changed')
    result=page.evaluate("""()=>{
      let frames=0,bright=0,late=0,load=0,prev=null;
      for(let minute=0;minute<=1440;minute++){
       const d=schoolDay.sample(minute);
       if(Math.abs(Math.hypot(...d.sun)-1)>.00001)throw Error('invalid solar vector');
       if(d.direct*d.lunar>0||!Number.isFinite(d.key)||d.key<0||d.key!==d.direct+d.lunar)throw Error('sun and moon overlap');
       const s=d.schedule;
       for(const a of Object.values(s))if(a<0||a>1.001||!Number.isFinite(a))throw Error('lighting power');
       if(prev&&Math.hypot(...d.sun.map((v,i)=>v-prev[i]))>.005)throw Error('solar jump');
       if(minute>=1140&&minute<=1350){if(s.study<.999||s.shop<.999)throw Error('evening');bright++}
       if(minute>1360){if(s.study>0||s.watch<.96)throw Error('after hours');late++}
       if(minute===390&&s.study<.999)throw Error('arrival');
       if(minute===1355&&!(s.study>0&&s.study<1&&s.dorm>.98))throw Error('closing');
       const t=minute;updateDial(t);
       const hands=clockParts.instanceMatrix.array;
       campusClocks.forEach(([x,y,z,s,l,label],i)=>{
        for(let j=0;j<2;j++){
         const a=(s||1)*2*Math.PI*t/(j?60:720),p=16*(2*i+j);
         const len=Math.hypot(...hands.slice(p+4,p+7));
         if(Math.abs(hands[p+5]/len-Math.cos(a))>.0001||Math.abs(hands[p+(s?6:4)]/len-Math.sin(a))>.0001)throw Error('hands '+label);
        }
       });
       prev=d.sun;frames++;
      }
      if(!schoolDay.sample(420).sun[0]||schoolDay.sample(1010).sun[0]>=0)throw Error('sun path');
      if(!roomField.value||clockParts.count!==200||securityScreens.length!==6)throw Error('interior timeline');
      for(const t of [60,392,727,1140,1211,1350,1380,920]){
       setCampusTime(t,true);
       if(campusMinute!==t||clockMinute!==t||timeline.bar.digits.textContent!==schoolDay.stamp(t))throw Error('display');
       if(securityScreens.some(([m,day,night])=>m.material.map!==(currentDay.dark>.52?night:day)))throw Error('screen phase');
       if(spaces.clock.study.value!==schoolLoad.value.x)throw Error('suite time');
       if(circuitPower.value.some((q,i)=>Math.abs(q-currentDay.schedule['zone'+i])>.00001))throw Error('room schedule mismatch');
       if(t===1211){
        for(const band of [0,8,16,24]){
         const z=circuitPower.value.slice(band,band+8);
         if(Math.min(...z)>.01||Math.max(...z)<.98)throw Error('varied rooms '+band);
        }
       }
       const screens=roomPrints.filter(a=>a[2]);
       if(screens.length!==8||!screens.every(([a])=>(a.color.r>.4)===(t>=390&&t<=1350)))throw Error('classroom AV');
       const inks=[...signBrightness.keys(),...roomPrints.map(v=>v[0])];
       if(!inks.length||!inks.every(m=>m.isMeshStandardMaterial&&m.userData.ink))throw Error('unlit prints');
       if(inks.some(m=>m.userData.ink!=='screen'&&m.emissive.getHex()!==0))throw Error('glowing paper');
       const meeting=[...signBrightness].filter(([m,v])=>v[3]===true);
       if(meeting.length!==5||meeting.some(([m,v])=>!v[4]?.startsWith('zone')||
         Math.abs(m.emissive.r-.369*currentDay.schedule.projection*(1-currentDay.schedule.exterior*(1-currentDay.schedule[v[4]])))>.0001))throw Error('meeting AV');
       const occ=localEnergy.value.userData;
       for(const z of teachingAxes)for(let l=0;l<4;l++){
        const y=.05+3.65*l;
        if(visiblePath(60.62,y+1.39,z+16.675,61.47,y+1.39,z+16.675))throw Error('shelf back');
        if(visiblePath(125.55,y+1.36,z+11.13,127.34,y+1.36,z+11.13))throw Error('stair wall');
        if(!visiblePath(129.24,y+1.95,z+5.71,129.24,y+1.95,z+7.38))throw Error('door occlusion');
       }
       if(occ.blockers<5000||occ.lamps<500||!occ.rejected||!occ.accepted)throw Error('occlusion grid');
       if(portalFlux.value.userData.apertures<1000||portalFlux.value.userData.cells<50000)throw Error('portal field');
       if(otherLoad.value.w!==currentDay.schedule.arena||otherLoad.value.y!==currentDay.schedule.watch)throw Error('zoning');
       if(t===920&&(otherLoad.value.w<.5||otherLoad.value.x!==0))throw Error('closed arena');
       if(t===1211&&(!roomPlan.every(r=>r.on)||!officePlan.every(p=>p.on)||currentDay.schedule.study<1))throw Error('dark classrooms');
      }
      requestView();
      return {frames,bright,late,occlusion:localEnergy.value.userData,clocks:clockParts.count/2,screens:securityScreens.length};
    }""")
    page.wait_for_function("!flight.raf&&flight.sample===jitter.length&&!flight.changed")
    return result

def run_cycle(page):
    """Observe one uninterrupted accelerated day, including the live HUD and shadow passes."""
    page.locator('#speed').click()
    page.evaluate("seekTime(0)")
    page.wait_for_function('campusMinute===0&&timeline.rate===1440&&!flight.raf')
    page.locator('#play').click()
    stats=page.evaluate("""async()=>{
      const raf=()=>new Promise(requestAnimationFrame);
      const n=await raf(),g=renderer.getContext(),gaps=[],hitches=[],phases=new Set();
      let prev=n,minute=campusMinute,lowest=1,transitions=0,last=lightMode,m=0,seconds=0;
      const marks=[390,720,1110,1140,1350,1360,1410],samples=[];
      while(true){
       const t=await raf(),gap=t-prev;
       if(!timeline.playing||g.isContextLost()||t-n>95000)throw Error('clock stopped');
       m=campusMinute;
       if(!Number.isFinite(m)||schoolDay.stamp(m)!==timeline.bar.digits.textContent||
          Math.floor(m)!==clockMinute||Number(timeline.bar.range.value)!==Math.floor(m))throw Error('desync');
       if(m<minute&&minute>1410&&m<60){seconds=(t-n)/1000;break}
       if(m<minute)throw Error('reversed clock');
       if(m>=1140&&m<=1350&&schoolLoad.value.x<.999)throw Error('early lights-out');
       if(m>=1360&&schoolLoad.value.x>.001)throw Error('late lights-out');
       if(m>=marks[samples.length])samples.push([Math.floor(m),...schoolLoad.value.toArray().map(x=>Math.round(x*100))]);
       if(lightMode!==last){last=lightMode;transitions++}
       lowest=Math.min(flight.scale,lowest);phases.add(lightMode);
       gaps.push(gap);if(gap>50)hitches.push([Math.round(m),Math.round(gap)]);
       minute=m;prev=t;
      }
      gaps.sort((a,b)=>a-b);
      const q=p=>Math.round(gaps[Math.min(gaps.length-1,Math.floor(gaps.length*p))]*10)/10;
      return {seconds:Math.round(seconds*100)/100,phases:[...phases],transitions,samples,
        frames:gaps.length,fps:Math.round(gaps.length/seconds*10)/10,
        frameIntervalsMs:[.5,.95,.99,1].map(q),minimumScale:lowest,over50ms:hitches.length,
        worst:hitches.sort((a,b)=>b[1]-a[1]).slice(0,6),gl:g.getError(),lost:g.isContextLost()};
    }""")
    page.keyboard.press('p')
    for i in range(3):page.locator('#speed').click()
    page.evaluate('seekTime(920)')
    page.wait_for_function('timeline.rate===300&&!timeline.playing&&campusMinute===920&&!flight.raf')
    assert stats["transitions"]==4 and len(stats["phases"])==3 and len(stats["samples"])==7,stats
    assert not stats["gl"] and not stats["lost"],stats
    return stats

def run_controls(page):
    # A compact clock and collapsible guide, including on old tour bookmarks.
    page.wait_for_function("flight.sample===jitter.length")
    assert page.evaluate("""()=>document.querySelector('#controls #minute') &&
      !document.querySelector('nav,aside,header,footer,a,select,video') &&
      document.querySelectorAll('canvas').length===1 && !renderer.getContext().isContextLost()""")
    before = page.evaluate("camera.position.toArray()")
    page.keyboard.down("w")
    page.wait_for_function("a=>camera.position.distanceTo(V(...a))>.12", arg=before)
    page.keyboard.up("w")
    page.keyboard.press("Home")
    page.wait_for_function("a=>camera.position.distanceTo(V(...a))<.001", arg=before)
    page.keyboard.down("e")
    page.wait_for_function("h=>camera.position.y>h+.12", arg=before[1])
    page.keyboard.up("e")
    page.keyboard.press("Home")
    assert page.evaluate("""()=>skyDetail.texture.image.naturalWidth===4096&&
        skyDetail.texture.flipY===false&&timberDepth.texture.image.naturalWidth===1024&&
        skyAccess.value?.image?.depth===26&&renderer.capabilities.isWebGL2""")
    # Right and middle drag translate the observer without turning the view.
    for button in ("middle","right"):
        expected=page.evaluate("flight.yaw")
        page.mouse.move(195,230)
        page.mouse.down(button=button)
        page.mouse.move(271,244, steps=2)
        page.mouse.up(button=button)
        page.wait_for_function("p=>camera.position.distanceTo(V(...p))>.28",arg=before)
        assert abs(expected-page.evaluate("flight.yaw"))<.001
        page.keyboard.press("Home")
    for mod in ["c","Shift"]:
        page.keyboard.down(mod)
        page.keyboard.down("q")
        page.wait_for_function("h=>camera.position.y<h-.08",arg=before[1])
        page.keyboard.up("q")
        page.keyboard.up(mod)
        page.keyboard.press("Home")
    yaw = page.evaluate("flight.yaw")
    page.mouse.move(212, 188)
    page.mouse.down()
    page.mouse.move(286, 203, steps=3)
    page.mouse.up()
    page.wait_for_function("a=>Math.abs(a-flight.yaw)>.055", arg=yaw)
    page.mouse.wheel(0, -105)
    page.wait_for_function("p=>camera.position.distanceTo(V(...p))>.12", arg=before)
    page.keyboard.press("Home")
    page.wait_for_function("a=>camera.position.distanceTo(V(...a))<.001", arg=before)
    for mode in (1,2,0):
        page.keyboard.press("t")
        page.wait_for_function("mode=>lightMode===mode&&flight.sample>=3&&!flight.changed",arg=mode)
    page.wait_for_function("flight.sample===jitter.length")
    assert page.evaluate("frameInfo.scale===1&&!renderer.getContext().isContextLost()")
    # A hidden river must go idle. When it is in view the water clock and
    # resolve pass should advance without another full scene submission.
    try:
        page.wait_for_function("!flight.raf&&!frameInfo.river&&!waterCheck",timeout=9500)
    except Exception:
        print("Water pause",page.evaluate("()=>[flight.raf,frameInfo,watery,!!waterCheck,waterVisible,timeline.playing,camera.position.toArray()]"),flush=True)
        raise
    page.evaluate("""v=>{
      camera.position.set(...v.slice(0,3));camera.lookAt(...v.slice(3,6));
      flight.pitch=camera.rotation.x;flight.yaw=camera.rotation.y;
      camera.fov=v[6];camera.updateProjectionMatrix();requestView()
    }""",views["current"])
    page.wait_for_function("flight.sample===jitter.length&&frameInfo.river&&!flight.changed")
    water=page.evaluate("""async()=>{
      const clock=riverUniforms.clockSeconds,t=clock.value;
      let submissions=0;
      const prev=scene.onBeforeRender;
      scene.onBeforeRender=()=>submissions++;
      await new Promise(resolve=>setTimeout(resolve,275));
      scene.onBeforeRender=prev;
      return {advanced:clock.value>t,worldRedraws:submissions};
    }""")
    assert water["advanced"] and not water["worldRedraws"],water
    page.keyboard.press("Home")
    page.wait_for_function("!flight.raf&&!frameInfo.river&&!flight.changed")
    warm=page.evaluate("renderer.info.memory.textures")
    for mode in (1,2,0):
        page.keyboard.press("t")
        page.wait_for_function("m=>lightMode===m&&flight.sample===jitter.length&&!flight.changed",arg=mode)
    assert page.evaluate("probes.size===3&&renderer.info.memory.textures") == warm
    # Altitude is free. Visibility is evaluated from each observer, not a route table.
    return page.evaluate("""()=>{
      if(!probeActive.value||!leafPattern.value)throw Error('missing desktop materials');
      const cedar=tiles.filter(o=>o.key==='needle');
      for(const o of cedar){
       const g=o.mesh.geometry;
       if(!g.boundingBox)g.computeBoundingBox();
       if(!geo.needle.boundingBox.containsBox(g.boundingBox)||!o.mesh.material.map||!g.attributes.uv)
        throw Error('cedar bounds or texture');
      }
      if(!cedar.length)throw Error('missing cedars');
      if([...printedMaps].some(([key])=>key.startsWith('plaque-')||/教师办公室|[1-9] ?F"|第 [1-9] 层/.test(key)))throw Error('synthetic placard');
      const gains=roomPlan.map(r=>r.gain);
      if(new Set(gains).size<10||Math.min(...gains)<.9||Math.max(...gains)>1.1)throw Error('room balance');
      const rooms=roomPlan.concat(officePlan);
      const fits=(p,y)=>{const x=p.x,z=p.z;fitIndoorView({position:V(x,y,z)},false);
       const n=furnished.find(n=>n.position.distanceToSquared(V(x,p.y,z))<.001);
       return n.visible&&n.children.filter(c=>c.userData.furniture&&c.visible).reduce((sum,c)=>sum+c.count,0)
      };
      for(const p of rooms)if(fits(p,p.y+1.52)!==(p.index===undefined?16:60))throw Error('interior '+p.name+p.number);
      for(const p of roomPlan)for(const dz of [4.8,6.8,7.2,8.8]){
       fitIndoorView({position:V(p.x+4.55,p.y+1.67,p.z+dz)},false);
       const n=furnished.find(n=>n.position.distanceToSquared(V(p.x,p.y,p.z))<.001);
       if(!n.visible||!n.children.some(c=>c.userData.furniture&&c.visible))throw Error('door approach');
      }
      fitIndoorView(camera,false);
      return {cedarBatches:cedar.length,plaques:0,roomGains:new Set(gains).size,sky4k:true,pan:true,speeds:true,riverOnly:true,pausedOnLand:true,stableTextures:true,interiors:rooms.length,approaches:roomPlan.length*4,keys:true,labels:0,fullScale:true};
    }""")

def run(entry, args, legacy=False):
    errors, blocked = [], []
    def console(m):
        if m.type=="error" or "GL_INVALID" in m.text: errors.append(m.text[:2400])
    with sync_playwright() as p:
        b=p.chromium.launch(channel=args.browser,headless=True,args=[
            "--enable-gpu","--use-angle=d3d11","--no-first-run","--disable-background-networking",
            "--disable-sync","--disable-renderer-backgrounding"])
        page=b.new_page(viewport={"width":args.width,"height":args.height},offline=True,
                        reduced_motion="reduce")
        if legacy:
            page.add_init_script("""const raf=window.requestAnimationFrame.bind(window);
              window.requestAnimationFrame=callback=>callback.name==='frame'?0:raf(callback);""")
        page.on("request",lambda r:blocked.append(r.url) if r.url.startswith(("http:","https:")) else None)
        page.on("pageerror",lambda e: (print(str(e),flush=True),errors.append(str(e)+" "+str(e.stack))))
        page.on("console",console)
        page.set_default_timeout(85000)
        start=time.monotonic()
        page.goto(entry.resolve().as_uri()+"#gate",wait_until="commit")
        page.wait_for_function("document.body?.classList.contains('ready')||document.querySelector('#loader.error')")
        assert not errors,errors[:3]
        page.evaluate("async()=>{await finishesReady}")
        result={"ready_seconds":round(time.monotonic()-start,2),"legacy":legacy,
                "browser":b.version,"viewport":[args.width,args.height],"measured_frames":args.frames,
                "gpu":page.evaluate("""()=>{const g=renderer.getContext(),e=g.getExtension('WEBGL_debug_renderer_info');
                return e?g.getParameter(e.UNMASKED_RENDERER_WEBGL):g.getParameter(g.RENDERER)}""")}
        print("Opened",entry.name,result,flush=True)
        if not legacy:
            if args.tour:
                result["tour"]=run_tour(page)
                print("Tour",result["tour"],flush=True)
            result['controls']=run_controls(page)
            print("Controls",result['controls'],flush=True)
            result['clock']=run_clock(page)
            print('Clock',result['clock'],flush=True)
            if args.cycle:
                result["cycle"]=run_cycle(page)
                print('Day cycle',result["cycle"],flush=True)
            page.evaluate("flight.active=false")
        result["motion"]={}
        if args.frames:
            for key in args.views.split():
                t=2 if key.startswith("night") else 1 if key.startswith("dusk") else 0
                r=page.evaluate(measure,[views[key],t,args.frames,legacy])
                print(key,r,flush=True)
                result["motion"][key]=r
        b.close()
    assert not blocked,blocked[:4]
    assert not errors,errors[:3]
    return result
def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--entry",type=Path,default=dist/"index.html")
    p.add_argument("--legacy",type=Path,help="Optional V9 index for a matched baseline")
    p.add_argument("--browser",default="msedge")
    p.add_argument("--width",type=int,default=1920)
    p.add_argument("--height",type=int,default=1080)
    p.add_argument("--frames",type=int,default=0)
    p.add_argument("--views",default=default_views)
    p.add_argument("--report",type=Path)
    p.add_argument("--cycle",action="store_true",help="Observe real-time rendering of the entire day at 1440x")
    p.add_argument("--tour",action="store_true",help="Add a cold 1.33 km, 32 m/s continuous flight in the current build")
    args=p.parse_args()
    result={}
    if args.legacy:result["previous"]=run(args.legacy,args,True)
    result["desktop"]=run(args.entry,args)
    if args.report:
        args.report.parent.mkdir(parents=True,exist_ok=True)
        args.report.write_text(json.dumps(result,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print("PASS offline desktop")
if __name__=="__main__":
    main()
