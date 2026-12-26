import {readFileSync,writeFileSync,readdirSync,mkdirSync,rmSync,cpSync} from 'node:fs'
import {resolve,extname} from 'node:path'
import {build} from 'esbuild'
const types={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.png':'image/png'}
const assets={}
function walk(dir,prefix=''){for(const f of readdirSync(dir,{withFileTypes:true})){let rel=prefix+'/'+f.name;if(f.isDirectory())walk(dir+'/'+f.name,rel);else assets[rel==='/index.html'?'/':rel]={type:types[extname(f.name)]||'application/octet-stream',data:readFileSync(dir+'/'+f.name).toString('base64')}}}
walk('dist');writeFileSync('worker/assets.generated.js','export const assets='+JSON.stringify(assets))
rmSync('dist',{recursive:true,force:true});mkdirSync('dist/server',{recursive:true})
await build({entryPoints:['worker/index.js'],bundle:true,format:'esm',platform:'neutral',target:'es2022',outfile:'dist/server/index.js'})
rmSync('worker/assets.generated.js',{force:true});mkdirSync('dist/.openai',{recursive:true});cpSync('.openai/hosting.json','dist/.openai/hosting.json')
