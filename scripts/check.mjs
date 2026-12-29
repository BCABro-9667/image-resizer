import {readFileSync,statSync} from 'node:fs'
import assert from 'node:assert/strict'
const read=file=>readFileSync('public/'+file,'utf8')
const html=read('index.html')
const manifest=JSON.parse(read('manifest.webmanifest'))
const paths=new Set(manifest.icons.map(icon=>icon.src))
for(const [,path] of html.matchAll(/(?:href|src)="([^"]+)"/g)){
 if(!/^(?:https?:|#|\/)/.test(path))paths.add(path)
}
for(const [,path] of read('sw.js').matchAll(/'\.\/([^']+)'/g))paths.add(path)
for(const path of paths)assert(statSync('public/'+path).isFile(),path)
assert(html.includes('id="recentPanel"') && html.includes('id="uploadToast"'))
console.log('Checked manifest, editor and '+paths.size+' local references')
