"""Prepare linear packed normal XY / roughness and an offline RGBE sky.
Input maps are the original local CC0 files. One texture per material layer.
Identical inputs skip recompression. Does not need photos or a network.
"""
from pathlib import Path
from base64 import b64encode
import json,hashlib,sys
import cv2
import numpy as np

m=Path(__file__).resolve().parents[1]/'sangzhi-campus'/'dist'/'materials'
layers=['painted_plaster_wall','concrete_pavement','asphalt_02','aerial_grass_rock']
def b64(data):
    return b64encode(data).decode('ascii')
def packed(stem,sources,generate):
    if '--refresh' in sys.argv and stem not in sys.argv:
        return
    target=m/(stem+'.js')
    h=hashlib.sha256(Path(__file__).read_bytes())
    for p in sources:h.update(p.read_bytes())
    tag="// Local CC0 inputs • "+h.hexdigest()
    if '--refresh' not in sys.argv and target.is_file() and target.open(encoding='utf8').readline().strip()==tag:
        print('Cached',stem); return
    report=generate(sources)
    target.write_text(tag+'\nconst '+stem+'Pack='+json.dumps(report,separators=(',',':'))+';\n',encoding='utf8',newline='\n')
    print('Packed',target.name,round(target.stat().st_size/1048576,2),'MiB')

def relief(src):
    out={}
    for name,n,r in zip(layers,src[::2],src[1::2]):
        # Save normal XY verbatim, including GL +Y. JPEG 4:4:4 avoids
        # chroma subsampling of unrelated channels at small grout lines.
        a=cv2.imdecode(np.fromfile(n,np.uint8),1)
        a[:,:,0]=cv2.imdecode(np.fromfile(r,np.uint8),0)
        params=[cv2.IMWRITE_JPEG_QUALITY,93,cv2.IMWRITE_JPEG_SAMPLING_FACTOR,cv2.IMWRITE_JPEG_SAMPLING_FACTOR_444]
        ok,binmap=cv2.imencode('.jpg',a,params);assert ok
        out[name]=b64(binmap)
    return out

def sky(src):
    # Keep the full angular resolution for the background. The illumination
    # map is a reduced linear RGBE copy without the overexposed solar core.
    bgr=cv2.imdecode(np.fromfile(src[0],np.uint8),-1)
    h,w,_=bgr.shape
    y,x=np.unravel_index(bgr.mean(2).argmax(),bgr.shape[:2])
    offset=round((np.arctan2(.464,-.856)/(2*np.pi)+.5)*w-x)
    bgr=np.roll(bgr[::-1],offset,axis=1)
    energy=bgr.max(2,keepdims=True)
    bgr*=np.minimum(1.,24/np.maximum(energy,1e-6))
    # Fourth root companding keeps the low values in dusk clouds and
    # accommodates HDR highlights. Decode to linear radiance in skyDome.
    visual=(np.sqrt(np.sqrt(bgr*(1./24.)))*255+.5).clip(0,255).astype(np.uint8)
    ok,hi=cv2.imencode('.jpg',visual,[cv2.IMWRITE_JPEG_QUALITY,97])
    assert ok and w==4096 and h==2048
    c=cv2.resize(bgr,(1024,512),interpolation=cv2.INTER_AREA)[:,:,::-1]
    _,ex=np.frexp(c.max(2))
    rgbe=np.empty((512,1024,4),np.uint8)
    rgbe[:,:,:3]=np.ldexp(c,8-ex[:,:,None]).clip(0,255)
    rgbe[:,:,3]=128+ex
    return [1024,512,b64(rgbe),b64(hi)]

def wood(src):
    color=cv2.imdecode(np.fromfile(src[0],np.uint8),1)
    nor=cv2.imdecode(np.fromfile(src[1],np.uint8),1)
    nor[:,:,0]=cv2.imdecode(np.fromfile(src[2],np.uint8),0)
    def jpg(a):
        ok,raw=cv2.imencode('.jpg',a,[cv2.IMWRITE_JPEG_QUALITY,92,
                  cv2.IMWRITE_JPEG_SAMPLING_FACTOR,cv2.IMWRITE_JPEG_SAMPLING_FACTOR_444])
        assert ok
        return b64(raw)
    return [jpg(color),jpg(nor)]

if __name__=='__main__':
    packed('relief',[m/(n+'_'+t+'.jpg') for n in layers for t in ['nor_gl','Rough']],relief)
    detail=m/'detail'
    packed('wood',[detail/('tree_bark_03_'+k+'.jpg') for k in ('Diffuse','nor_gl','Rough')],wood)
    packed('sky',[detail/'kloofendal_48d_partly_cloudy_puresky_4k.hdr'],sky)
