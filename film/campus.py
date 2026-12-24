"""Build, verify and package the desktop scene incrementally, from the repository root.

The generated Three.js scene is authoritative. Never edit the files in film/temp.
A changed desktop-only module must not invalidate the Blender scene cache.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import time
from uuid import uuid4

film = Path(__file__).resolve().parent
root = film.parent
web = root / "sangzhi-campus" / "dist"
assets = web / "materials"
model = film / "temp" / "model"
cache = film / "temp" / "incremental"
state_file = cache / "inputs.json"
source_files = re.compile(r'<script src="([^"]+)"( data-desktop)?></script>')
docs = root / "第二十版说明.md"
entry = """<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><title>桑植一中 · 自由漫游</title>
<script>location.replace("三维校园/index.html")</script></head>
<body><noscript>请启用 JavaScript 后打开三维校园文件夹中的 index.html。</noscript></body></html>
"""
def digest(p):
    with p.open('rb') as f:
        return hashlib.file_digest(f, "sha256").hexdigest()

def stamp(files, extra=()):
    h=hashlib.sha256()
    for p in files:
        h.update(str(p.relative_to(root)).encode('utf8'))
        h.update(digest(p).encode())
    h.update(json.dumps(extra,sort_keys=True).encode())
    return h.hexdigest()

def runtime():
    html=(web/"index.html").read_text(encoding="utf8")
    scripts=source_files.findall(html)
    if len(scripts)!=html.count("<script src=") or not any(k=="campus.js" for k,d in scripts):
        raise ValueError("Unexpected script list in index.html")
    files=[web/s for s,d in scripts]
    if len(set(files))!=len(files) or any(not f.resolve().is_relative_to(web.resolve()) for f in files):
        raise ValueError("Unexpected assets")
    geometry=[web/s for s,d in scripts if not d]
    return [web/"index.html",web/"style.css",web/"vendor"/"LICENSE",*files],geometry

def save_state():
    cache.mkdir(parents=True,exist_ok=True)
    tmp=state_file.with_suffix(".new")
    tmp.write_text(json.dumps(state,indent=2,ensure_ascii=False)+"\n",encoding="utf8")
    tmp.replace(state_file)

def step(name,key,cmd,products=(),marker="",*,force=False):
    hit=state.get(name,{})
    files={str(p.relative_to(root)):p for p in products}
    if not force and hit.get("key")==key and all(
            p.is_file() and hit.get("files",{}).get(rel)==digest(p) for rel,p in files.items()):
        print("复用",name,key[:9],flush=True)
        return False
    cache.mkdir(parents=True,exist_ok=True)
    output=cache/(name+".log")
    print("运行",name,key[:9],flush=True)
    begin=time.monotonic()
    with output.open("wb") as f:
        ret=subprocess.run([str(x) for x in cmd],cwd=root,stdout=f,stderr=subprocess.STDOUT,
                           env={**os.environ,"PYTHONUTF8":"1","PYTHONUNBUFFERED":"1"})
    log=output.read_text(encoding="utf8",errors="replace")
    if ret.returncode or (marker and marker not in log) or any(not p.is_file() for p in products):
        # Blender often flushes a long inventory after the actual exception.
        lines=log.splitlines()
        head=next((i for i,s in enumerate(lines) if 'Traceback (most recent call last)' in s),-1)
        if head>=0:print('\n'.join(lines[head:head+12]),file=sys.stderr)
        else:print('\n'.join(lines[-12:]),file=sys.stderr)
        raise RuntimeError(f"{name} failed, see {output}")
    state[name]={"key":key,"files":{str(k):digest(v) for k,v in files.items()}}
    save_state()
    lines=[v for v in log.splitlines() if v.startswith(("PASS layout","FRONTAGE","EXPORT ","QA only","Inside traces","Controls","PASS 24h","SPACE TEST"))]
    print(f"通过 {name} {time.monotonic()-begin:.1f} s",*lines,sep="\n",flush=True)
    return True

def prepare():
    step("roads",stamp([film/"roads.py"]),[sys.executable,film/"roads.py"],[web/"roads.js"],"Inside traces")
    d=sorted(assets.glob("*_Diffuse.jpg"))
    aux=sorted([*assets.glob("*_Rough.jpg"),*assets.glob("*_nor_gl.jpg"),
                *assets.glob("detail/*_4k.hdr"),*assets.glob("detail/tree_bark_03_*.jpg")])
    if len(d)!=4 or len(aux)!=12:raise ValueError("Missing local CC0 maps")
    step("albedo",stamp([film/"embed_maps.mjs",*d]),["node",film/"embed_maps.mjs"],[assets/"albedo.js"])
    for stem in ("relief","sky","wood"):
        inputs=[p for p in aux if ("sky" if p.suffix==".hdr" else "relief" if p.parent==assets else "wood")==stem]
        step(stem,stamp([film/"pack_detail.py",*inputs]),
             [sys.executable,film/"pack_detail.py","--refresh",stem],[assets/(stem+".js")])
    step("badge",stamp([film/"badge_outline.py",assets/"crest.js"]),
         [sys.executable,film/"badge_outline.py"],[assets/"badge.js"],"cut-outs")
    return d+aux

def refresh_panels(runtime_files,force):
    # Never feed a generated monitor back into its own cache signature. Only
    # the scene and renderer affect the six local feeds, not the timebar.
    watch=assets/"watch.js"
    deps=[p for p in runtime_files if p.suffix=='.js' and p.name not in
          ('timebar.js','watch.js','view.js')]
    deps.extend([film/"edge.mjs",film/"panels.json",film/"model.mjs"])
    step("panels",stamp(deps),["node",film/"model.mjs","--panels"],[watch],"nightFeed5",force=force)

def verify_package(folder):
    folder=folder.resolve()
    want={}
    for line in (folder/"SHA256SUMS.txt").read_text(encoding="utf-8-sig").splitlines():
        expected,rel=line.split("  ",1)
        p=(folder/rel).resolve()
        if not p.is_relative_to(folder) or rel in want or expected!=digest(p):
            raise RuntimeError(f"File differs: {rel}")
        want[rel]=expected
    actual={p.relative_to(folder).as_posix() for p in folder.rglob("*")
        if p.is_file() and p.name!="SHA256SUMS.txt" and not re.search(r"\.blend\d+$",p.name)}
    if set(want)!=actual or not want or "index.html" not in actual:
        raise RuntimeError(f"Package file list differs: {actual^set(want)}")
    print("校验通过",len(want),folder)
    return want

def package(target, runtime_files, blend):
    folder=target.resolve()
    # Publish locally only. If an edited or unrelated file is encountered,
    # preserve the entire directory. Use a new destination for another build.
    copies={**{"三维校园/"+p.relative_to(web).as_posix():p for p in runtime_files},
            "建模说明.md":docs,"桑植一中-建筑与植物-v20.blend":blend}
    sums={k:digest(p) for k,p in copies.items()}
    sums["index.html"]=hashlib.sha256(entry.encode("utf8")).hexdigest()
    if folder.exists():
        if not (folder/"SHA256SUMS.txt").is_file() or verify_package(folder)!=sums:
            raise FileExistsError(f"Choose a fresh --output. Preserved {folder}")
        return
    staging=folder.with_name("."+folder.name+"-"+uuid4().hex[:10])
    staging.mkdir(parents=True)
    for rel,p in copies.items():
        dest=staging/rel
        dest.parent.mkdir(parents=True,exist_ok=True)
        shutil.copyfile(p,dest)
    (staging/"index.html").write_bytes(entry.encode("utf8"))
    (staging/"SHA256SUMS.txt").write_text("".join(
        f"{sums[rel]}  {rel}\n" for rel in sorted(sums)),encoding="utf8",newline="\n")
    verify_package(staging)
    staging.rename(folder)
    print("本地交付",folder)

def syntax(files):
    scripts=[p for p in files if p.suffix==".js"]+sorted(film.glob("*.mjs"))+sorted(film.glob("*.js"))
    py=sorted(film.glob("*.py"))
    for path in py:compile(path.read_text("utf-8-sig"),str(path),"exec")
    previous=state.get("syntax",{})
    current={str(path.relative_to(root)):digest(path) for path in scripts}
    changed=0
    for path,(name,h) in zip(scripts,current.items()):
        if h!=previous.get(name):
            subprocess.run(["node","--check",str(path)],check=True,cwd=root)
            changed+=1
    state["syntax"]=current
    save_state()
    print(f"语法通过，JS 新检 {changed}，复用 {len(scripts)-changed}，Python {len(py)}",flush=True)

def build_geometry(signature,source_maps,run_checks,force):
    products=[model/"scene.json",model/"leaves.bin"]
    step("geometry",signature,["node",film/"model.mjs"],products,"PASS layout",force=force)
    state["layout"]={"key":signature,"files":{}}
    save_state()
    blender=os.environ.get("CAMPUS_BLENDER","blender")
    version=subprocess.check_output([blender,"--version"],text=True,errors="replace").splitlines()[0]
    key=stamp([film/"build_blend.py",film/"shots.json",film/"solar_keys.py",film/"sky_path.py",*source_maps],[version,state["geometry"]["files"]])
    out=cache/("campus-"+key[:16]+".blend")
    saved=state.get("blend",{})
    if key==saved.get("key") and saved.get("files"):
        out=root/next(iter(saved["files"]))
        if not out.resolve().is_relative_to(cache.resolve()):raise ValueError(out)
    if out.exists() and (force or key!=saved.get("key") or digest(out)!=saved["files"].get(str(out.relative_to(root)))):
        out=cache/("campus-"+key[:16]+"-"+uuid4().hex[:7]+".blend")
    step("blend",key,[blender,"-b","--factory-startup","--python-exit-code","1","-P",
          film/"build_blend.py","--",out],[out],"EXPORT ",force=force)
    print("工程",out,flush=True)
    if run_checks:
        native=os.environ.get('CAMPUS_NATIVE_RAYS')=='1'
        check_key=stamp([film/"check_blend.py",film/"check_frontage.py",film/"check_day.py",film/"check_routes.py",film/"mesh_probes.py",film/"check_spaces.py",web/"roads.js"],
                        [version,state["blend"]["files"],native])
        step("reopen_native" if native else "reopen",check_key,[blender,"--factory-startup","-b",out,"--python-exit-code","1",
             "-P",film/"check_blend.py"],products=[cache/("access_native.json" if native else "access.json")],marker="PASS interior and field routes",force=force)
    return out

def main():
    global state
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("command",nargs="?",default="quick",
                   choices=["quick","web","panels","model","spaces","verify","package","audit"])
    p.add_argument("--output",type=Path,help="New local folder for package or existing one for audit")
    p.add_argument("--force",action="store_true",help="Repeat checks, preserve existing Blender files")
    args=p.parse_args()
    if args.command in ["package","audit"] and not args.output:p.error("Supply --output")
    if args.command=="audit":
        verify_package(args.output)
        return
    state=json.loads(state_file.read_text(encoding="utf8")) if state_file.exists() else {}
    maps=prepare()
    runtime_files,geometry=runtime()
    if args.command in {"panels","verify","package"}:
        refresh_panels(runtime_files,args.force)
    syntax(runtime_files)
    if args.command=="panels":return
    export=[film/"model.mjs",film/"layout.mjs",film/"edge.mjs"]
    signature=stamp(geometry+export)
    full=args.command in {"verify","package"}
    if args.command in {"quick","web"}:
        step("layout",signature,["node",film/"model.mjs","--layout"],marker="PASS layout",force=args.force)
    if full or args.command=="web":
        report=cache/"browser.json"
        step("web",stamp(runtime_files+[film/"desktop_qa.py",film/"shots.json"]),
             [sys.executable,film/"desktop_qa.py","--report",report],[report],"PASS offline",force=args.force)
        if full:
            step("views",stamp(runtime_files+export+[film/"shots.json"]),["node",film/"model.mjs","--check-views"],
                 marker="render views",force=args.force)
    if full or args.command in {"model","spaces"}:
        out=build_geometry(signature,maps,full or args.command=="spaces",args.force)
    if args.command=="package":package(args.output,runtime_files,out)
if __name__=="__main__":
    main()
