// Generate same-origin image data so an offline file:// page needs no server.
import {readFileSync, writeFileSync} from 'node:fs'
const dir=new URL('../sangzhi-campus/dist/materials/',import.meta.url)
const names=['aerial_grass_rock','asphalt_02','concrete_pavement','painted_plaster_wall']
const maps=Object.fromEntries(names.map(name=>[name,readFileSync(new URL(name+'_Diffuse.jpg',dir),'base64')]))
writeFileSync(new URL('albedo.js',dir),'const surfaceMaps='+JSON.stringify(maps)+';\n')
