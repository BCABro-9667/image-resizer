import {cp,readFile,writeFile} from 'node:fs/promises'
import {randomUUID} from 'node:crypto'
const old='https://snapfit-resize-avi.modestmug2049.chatgpt.site'
const env=process.env
const vercel=env.VERCEL_PROJECT_PRODUCTION_URL||env.VERCEL_URL
const address=env.SITE_URL||(env.NETLIFY&&env.URL)||(vercel&&'https://'+vercel)||old
const url=new URL(address)
if(!['http:','https:'].includes(url.protocol)||url.pathname!=='/'||url.username||url.password||url.search||url.hash)
 throw Error('SITE_URL must be a bare site origin, e.g. https://example.com')
await cp('public','dist',{recursive:true})
for(const file of ['index.html','robots.txt','sitemap.xml','sw.js']){
 let source=(await readFile('public/'+file,'utf8')).replaceAll(old,url.origin)
 if(file==='sw.js')source=source.replace(/snapfit-shell-[0-9]+/,'snapfit-shell-'+randomUUID())
 await writeFile('dist/'+file,source)
}
console.log('Static output in dist. Canonical origin '+url.origin)
