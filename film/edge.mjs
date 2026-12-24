import {spawn,spawnSync} from 'node:child_process'
import {createServer} from 'node:http'
import {resolve} from 'node:path'
import {existsSync,mkdirSync,realpathSync,rmSync} from 'node:fs'
import {randomUUID} from 'node:crypto'
export function launch(html,handler){
 const id=randomUUID()
 const temp=realpathSync('temp')
 const profile=resolve(temp,'profile-'+id)
 // An exclusive test directory prevents reusing an existing browser profile.
 mkdirSync(profile)
 let proc,seq=-1,previous,closed=false
 const done=()=>{
 if(closed)return
 closed=true;clearTimeout(timer);server.close();proc?.kill();proc?.stderr?.destroy()
 // Edge can hand off to a new process. Only release the temporary profile of this launch.
 if(process.platform==='win32'){
 const command=`Get-CimInstance Win32_Process -Filter "Name='msedge.exe'" | Where-Object { $_.CommandLine.Contains($env:SZ_FILM_PROFILE) -and $_.CommandLine.Contains('--user-data-dir') -and !$_.CommandLine.Contains('--type=') } | ForEach-Object { Stop-Process -Id $_.ProcessId }`
 spawnSync('powershell.exe',['-NoProfile','-NonInteractive','-Command',command],{windowsHide:true,timeout:8000,env:{...process.env,SZ_FILM_PROFILE:profile}})
 }
 // Remove only the new, private profile created by this particular launch.
 // A lingering process may still have a file open. Leave it alone in that case.
 try{
  if(realpathSync(profile)===resolve(temp,'profile-'+id))
   rmSync(profile,{recursive:true,maxRetries:2,retryDelay:120})
 }catch(e){console.warn('Preserved temporary profile',id,e.code)}
 }
 const timer=setTimeout(()=>{console.error('Edge handshake timeout');process.exitCode=1;done();setTimeout(()=>process.exit(1),350)},Number(process.env.SZ_EDGE_TIMEOUT||150000))
 const server=createServer(async(req,res)=>{
  if(!req.url.startsWith('/'+id+'/')){res.writeHead(404).end();return}
  const name=req.url.split('/')[2]
  if(!name){res.writeHead(200,{'Content-Type':'text/html;charset=utf-8'}).end(html);return}
  const chunks=[]
  for await(const b of req) chunks.push(b)
  let buf=Buffer.concat(chunks)
  if(name==='log'||name==='error'){console.log(buf.toString());res.end();if(name==='error'){process.exitCode=1;done();setTimeout(()=>process.exit(1),350)}return}
  clearTimeout(timer)
  try{const n=Number(req.headers['x-sequence']??0);if(n!==seq){previous=Promise.resolve(handler(name,buf));seq=n}const val=await previous;res.end(JSON.stringify(val));if(!val)setTimeout(done,200)}
  catch(e){console.error(e);process.exitCode=1;res.writeHead(500).end();done()}
 })
 server.listen(0,'127.0.0.1',()=>{
 const edge=[process.env['ProgramFiles(x86)'],process.env.ProgramFiles].map(p=>p+'/Microsoft/Edge/Application/msedge.exe').find(existsSync)
 proc=spawn(edge,['--headless=new','--enable-gpu','--use-angle=d3d11','--no-first-run','--disable-extensions','--disable-sync','--no-default-browser-check','--disable-background-networking','--disable-component-update','--disable-background-timer-throttling','--disable-renderer-backgrounding','--user-data-dir='+profile,'--disk-cache-size=10485760','http://127.0.0.1:'+server.address().port+'/'+id+'/'],{windowsHide:true,stdio:['ignore','ignore','pipe']})
 proc.stderr.on('data',b=>{if(/ERROR/i.test(String(b)))console.log(String(b).slice(0,280))})
 })
}
if(process.argv.includes('gpu'))launch('<script>let g=document.createElement("canvas").getContext("webgl2",{powerPreference:"high-performance"});fetch("gpu",{method:"POST",body:g?g.getParameter(g.getExtension("WEBGL_debug_renderer_info").UNMASKED_RENDERER_WEBGL):"no WebGL2"})</script>',(n,b)=>console.log(b.toString()))
