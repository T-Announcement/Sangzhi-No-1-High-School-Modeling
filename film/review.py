"""Render just the requested internal review views, from local files only.
Example: python film/review.py atrium market physics@0620 nightRoom
"""
from pathlib import Path
import argparse, json, hashlib, time
from playwright.sync_api import sync_playwright

film=Path(__file__).resolve().parent
web=film.parent/'sangzhi-campus/dist'
shots=json.loads((film/'shots.json').read_text('utf8'))
def open_local(client,entry,width,height):
    browser=client.chromium.launch(channel='msedge',headless=True,args=[
        '--enable-gpu','--use-angle=d3d11','--disable-sync','--disable-background-networking',
        '--disable-renderer-backgrounding','--no-first-run'])
    page=browser.new_page(viewport={'width':width,'height':height},offline=True,reduced_motion='reduce')
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('request',lambda r:errors.append(r.url[:120]) if r.url.startswith(('https:','http:')) else None)
    page.on('console',lambda m:errors.append(m.text[:1600]) if m.type=='error' else None)
    page.set_default_timeout(100000)
    page.goto(entry.resolve().as_uri(),wait_until='commit')
    page.wait_for_function("document.body?.classList.contains('ready')||document.querySelector('#loader.error')")
    assert not errors,errors[:2]
    page.wait_for_function('flight.sample===jitter.length')
    return browser,page,errors

def read_view(label):
    key,_,when=label.partition('@')
    if key!='home' and key not in shots:raise ValueError('unknown shot '+key)
    if when:
        assert len(when)==4 and when.isnumeric() and 0<=int(when[:2])<24 and 0<=int(when[2:])<60
        minute=int(when[:2])*60+int(when[2:])
    else:
        minute=1225 if key.startswith('night') else 1102 if key.startswith('dusk') else 920
    return shots.get(key),minute

def position(page,label,ui=False,tips=False):
    raw,minute=read_view(label)
    page.evaluate("""([v,minute,ui,tips])=>{
      timeline.playing=false;timeline.pending=null;refreshPlayer();
      if(v){
       camera.position.set(...v.slice(0,3));camera.lookAt(...v.slice(3,6));
       flight.pitch=camera.rotation.x;flight.yaw=camera.rotation.y;
       camera.fov=v[6];camera.updateProjectionMatrix();
      }else homePose();
      showKeys(tips);timeline.bar.root.hidden=!ui;setCampusTime(minute,true);requestView();
    }""",[raw,minute,ui,tips])
    page.wait_for_function("flight.sample===jitter.length&&!flight.changed&&frameInfo.scale===1")
    return page.evaluate("""()=>[schoolDay.stamp(campusMinute),frameInfo.draws,frameInfo.triangles,renderer.info.memory.textures]""")

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('views',nargs='+')
    parser.add_argument('--entry',type=Path,default=web/'index.html')
    parser.add_argument('--output',type=Path,default=film/'temp/review')
    parser.add_argument('--ui',action='store_true')
    parser.add_argument('--tips',action='store_true')
    parser.add_argument('--force',action='store_true')
    parser.add_argument('--width',type=int,default=1600)
    parser.add_argument('--height',type=int,default=900)
    args=parser.parse_args()
    args.output.mkdir(parents=True,exist_ok=True)
    state=args.output/'views.json'
    old=json.loads(state.read_text('utf8')) if state.exists() else {}
    entry=args.entry
    runtime=entry.parent/'三维校园' if (entry.parent/'三维校园').is_dir() else entry.parent
    files=[entry,Path(__file__),runtime/'index.html',*sorted(runtime.glob('*.css')),*sorted(runtime.glob('*.js')),
           *sorted((runtime/'materials').glob('*.js')),*sorted((runtime/'vendor').glob('*.js'))]
    base=hashlib.sha256(str((args.width,args.height,args.ui,args.tips)).encode())
    for path in dict.fromkeys(files):
        if path.is_file():base.update(path.read_bytes())
    queue=[]
    for label in args.views:
        key=base.copy()
        key.update(json.dumps(read_view(label)).encode())
        stamp=key.hexdigest()
        path=args.output/(label+'.jpg')
        if not args.force and path.is_file() and old.get(label,{}).get('key')==stamp:
            if hashlib.sha256(path.read_bytes()).hexdigest()==old[label].get('sha256'):continue
        queue.append((label,path,stamp))
    print('views',len(args.views),'changed',len(queue),flush=True)
    if not queue:return
    with sync_playwright() as client:
        browser,page,errors=open_local(client,entry,args.width,args.height)
        for label,path,stamp in queue:
            info=position(page,label,args.ui or args.tips,args.tips)
            page.screenshot(path=str(path),type='jpeg',quality=94,animations='disabled')
            assert not errors,errors[:2]
            old[label]={'key':stamp,'stats':info,'sha256':hashlib.sha256(path.read_bytes()).hexdigest()}
            state.write_text(json.dumps(old,indent=1),encoding='utf8')
            print(label,*info,flush=True)
        browser.close()
if __name__=='__main__':main()
