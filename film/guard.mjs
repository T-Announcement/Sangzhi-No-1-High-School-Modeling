// Project-local working directories and resource checks. Does not read account data.
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
process.chdir(here)
for (const dir of ['audio', 'output', 'shots', 'temp', 'tools', 'titles']) {
  fs.mkdirSync(dir, { recursive: true })
}
process.env.TEMP = process.env.TMP = path.resolve('temp')

// The build keeps old named Blender outputs in case the user edited them.
// Budget the live working set separately. The free-space check still sees
// every archive. If the manifest is unreadable, count every file as active.
function activeBuild(){
  try{
    const state = JSON.parse(fs.readFileSync('temp/incremental/inputs.json','utf8'))
    const [file] = Object.keys(state.blend.files)
    const active=path.resolve('..',file)
    if(fs.statSync(active).isFile())return active
  } catch {}
  return null
}
function used(dir,stats) {
  let size = 0
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isSymbolicLink() || entry.name === '.git') continue
    const p = path.join(dir, entry.name)
    try {
      if (entry.isDirectory()) size += used(p,stats)
      else if (entry.isFile()) {
        const bytes = fs.statSync(p).size
        if (stats.active && path.resolve(dir) === path.resolve('temp/incremental')
            && path.resolve(p) !== stats.active && /^campus-[a-f0-9]{16}(-[a-f0-9]{7})?[.]blend$/.test(entry.name))
          stats.archive += bytes
        else size += bytes
      }
    } catch (error) {
      if (error.code !== 'ENOENT') throw error
    }
  }
  return size
}
export function record(message) {
  console.log(message)
  fs.appendFileSync('temp/progress.log', new Date().toISOString() + ' ' + message + '\n')
}
export function check(label = '', reserve = 500e6) {
  const stats={active:activeBuild(),archive:0}
  const size = used('..',stats)
  const disk = fs.statfsSync('.')
  const memory = Math.round(os.freemem() / 1048576)
  const summary = '当前工作集 ' + (size / 1e6).toFixed(2) + ' MB，历史工程 ' + (stats.archive / 1e6).toFixed(2) + ' MB，可用内存 ' + memory + ' MiB。'
  if (size + reserve > 8e9 || disk.bavail * disk.bsize < reserve + 100e6 || memory < 550) {
    record('空间或内存不足，保留已校验镜头。' + summary)
    throw Error('暂停渲染')
  }
  if (label) record(label + ' ' + summary)
  else console.log(summary)
}
if (process.argv[1]?.endsWith('guard.mjs')) check()
