"""Render selected proof frames from a local .blend without changing it."""
import bpy, sys, os, json, hashlib
from uuid import uuid4
from pathlib import Path
scene=bpy.context.scene
args=sys.argv[sys.argv.index('--')+1:]
if args:
    directory = Path(args[0]).resolve()
    directory.mkdir(exist_ok=True, parents=True)
    cycles = bpy.context.preferences.addons['cycles'].preferences
    backend = os.environ.get('CAMPUS_BACKEND', 'OPTIX')
    if backend != 'CPU' and any(i.type == backend for i in cycles.get_devices_for_type(backend)):
        cycles.compute_device_type = backend
        for device in cycles.devices:
            device.use = device.type == backend
        scene.cycles.device = 'GPU'
    print('RENDER', backend, scene.cycles.device, flush=True)
    scene.render.use_persistent_data = True
    scene.cycles.samples = int(os.environ.get("CAMPUS_SAMPLES", 48))
    scene.render.resolution_x = int(os.environ.get("CAMPUS_WIDTH", 1920))
    scene.render.resolution_y = round(scene.render.resolution_x * 9 / 16)
    fmt = os.environ.get('CAMPUS_FORMAT','PNG').upper()
    ext = {'PNG': '.png', 'JPEG': '.jpg'}[fmt]
    scene.render.image_settings.file_format = fmt
    if fmt=='JPEG':
        scene.render.image_settings.quality=96
    baseline = scene.view_settings.exposure
    def digest(f):
        with f.open('rb') as stream:
            return hashlib.file_digest(stream,'sha256').hexdigest()
    settings=[digest(Path(bpy.data.filepath)),digest(Path(__file__)),bpy.app.version_string,
              backend,scene.cycles.device,scene.cycles.samples,scene.render.resolution_x,fmt]
    cache_file=directory/'renders.json'
    processed=json.loads(cache_file.read_text('utf8')) if cache_file.is_file() else {}
    for k in args[1:]:
        k,_,stamp=k.partition('@')
        if stamp:
            assert len(stamp)==4 and int(stamp[:2])<24 and int(stamp[2:])<60
            scene.frame_set(244+int(stamp[:2])*60+int(stamp[2:]))
        else:
            scene.frame_set(3 if k.startswith('night') else 2 if k.startswith('dusk') else 1)
        scene.camera = scene.objects['Cam.' + k]
        scene.view_settings.exposure = baseline + scene.camera.get('曝光补偿', 0)
        dest = directory/(k+('@'+stamp if stamp else '')+ext)
        previous=processed.get(dest.name,{})
        if dest.exists():
            if not previous or previous['sha256']!=digest(dest):
                raise FileExistsError(f'Preserved untracked or modified frame {dest}. Choose a new directory.')
            if previous.get('settings')==settings:
                print('Using existing review',dest,flush=True)
                continue
        part=dest.with_name(dest.stem+'-'+uuid4().hex[:8]+ext)
        scene.render.filepath = str(part)
        bpy.ops.render.render(write_still=True)
        part.replace(dest)
        processed[dest.name]=dict(settings=settings,sha256=digest(dest))
        state=cache_file.with_suffix('.new')
        state.write_text(json.dumps(processed,indent=1),encoding='utf8')
        state.replace(cache_file)
