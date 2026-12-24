"""Trace the supplied seal at subpixel precision for extruded relief.
Rebuild only after replacing materials/crest.js. No network or raster output.
"""
from pathlib import Path
import json, base64
import cv2
import numpy as np
from skimage.measure import find_contours

root=Path(__file__).resolve().parents[1]/'sangzhi-campus/dist/materials'
raw=(root/'crest.js').read_text(encoding='utf8').split('base64,')[1].split("'")[0]
img=cv2.imdecode(np.frombuffer(base64.b64decode(raw),np.uint8),1)
assert img.shape==(449,449,3)
paths=[]
for raw in find_contours(img[:,:,1],144):
    outline=np.asarray(raw[:,::-1],dtype=np.float32)
    shape=cv2.approxPolyDP(outline,.27,True).reshape(-1,2)
    if cv2.contourArea(shape)<.31:
        continue
    paths.append(shape)
paths.sort(key=cv2.contourArea,reverse=True)
parent=[]
for i,p in enumerate(paths):
    point=tuple(map(float,p[0]))
    parent.append(next((j for j in range(i-1,-1,-1) if cv2.pointPolygonTest(paths[j],point,False)>0),-1))
# Two circular enamel rings are generated analytically. All remaining red
# islands and enamel cut-outs come from the real mark, including Chinese type.
assert parent[:5]==[-1,0,1,2,3]
def contour(i):
    return np.rint((paths[i]-[218.916,224.768])*[10,-10]).astype(int).ravel().tolist()
shapes=[]
for i in range(4,len(paths)):
    j=i
    depth=-1
    while j>=0:
        depth+=1
        j=parent[j]
    if depth%2==0:
        shapes.append([contour(i)]+[contour(j) for j in range(i+1,len(paths)) if parent[j]==i])
assert len(shapes)>=20
(root/'badge.js').write_text('// Raised enamel. Local XY in tenths of a source pixel.\nconst enamelPaths='
    +json.dumps(shapes,separators=(',',':'))+';\n',encoding='utf8')
print(len(shapes),'islands',sum(len(s)-1 for s in shapes),'cut-outs')
