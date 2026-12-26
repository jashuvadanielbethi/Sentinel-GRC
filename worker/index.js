import * as M from '../src/model.js'
import {sheets,workbook} from '../src/exports.js'
import {assets} from './assets.generated.js'
const empty=()=>({schema:2,vendors:[],risks:[],evidence:[],history:[],activity:[]})
const json=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}})
export default {async fetch(request,env){
 const url=new URL(request.url),path=url.pathname
 if(!path.startsWith('/api/')){const asset=assets[path]||(!path.includes('.')?assets['/']:null);if(!asset)return new Response('Not found',{status:404});return new Response(Uint8Array.from(atob(asset.data),c=>c.charCodeAt(0)),{headers:{'Content-Type':asset.type,'X-Content-Type-Options':'nosniff','Cache-Control':path.startsWith('/assets/')?'public, max-age=31536000, immutable':'no-cache'}})}
 const user=request.headers.get('oai-authenticated-user-id')
 if(!user)return json({error:'Sign in required'},401)
 if(!env.DB)return json({error:'Storage binding unavailable'},503)
 try{
 const row=await env.DB.prepare('SELECT revision,payload FROM workspace WHERE user_id=?').bind(user).first()
 if(path==='/api/workspace'&&request.method==='GET')return json({revision:row?.revision??0,data:row?JSON.parse(row.payload):empty()})
 if(path==='/api/workspace'&&request.method==='PUT'){
 if(request.headers.get('origin')!==url.origin||!request.headers.get('content-type')?.startsWith('application/json'))return json({error:'Invalid request origin or content type'},403)
 const raw=await request.text();if(new TextEncoder().encode(raw).length>500000)return json({error:'Workspace exceeds 500 KB; export a backup before reducing the dataset'},413)
 let body,data;try{body=JSON.parse(raw);data=M.normalize(body.data)}catch{return json({error:'Invalid workspace records'},400)}
 if(!Number.isInteger(body.revision)||body.revision!==(row?.revision??0))return json({error:'Workspace has changed in another tab. Export your unsaved changes, then reload.'},409)
 const rev=body.revision+1,now=new Date().toISOString(),payload=JSON.stringify(data)
 const result=row?await env.DB.prepare('UPDATE workspace SET revision=?,payload=?,updated_at=? WHERE user_id=? AND revision=?').bind(rev,payload,now,user,body.revision).run():await env.DB.prepare('INSERT OR IGNORE INTO workspace(user_id,revision,payload,updated_at) VALUES(?,?,?,?)').bind(user,rev,payload,now).run()
 if(result.meta.changes!==1)return json({error:'Workspace has changed in another tab'},409)
 return json({revision:rev,updatedAt:now})
 }
 if(path==='/api/export'&&request.method==='GET'){const list=sheets(row?JSON.parse(row.payload):empty()),key=url.searchParams.get('sheet')||'risks',format=url.searchParams.get('format')||'csv',selected=key==='all'?list:list.filter(s=>s.key===key);if(!selected.length||!['csv','xlsx'].includes(format)||format==='csv'&&selected.length!==1)return json({error:'Invalid export'},400);const name='grc-'+key+'-'+new Date().toISOString().slice(0,10)+'.'+format;return new Response(format==='xlsx'?workbook(selected):M.csvText(selected[0].rows),{headers:{'Content-Type':format==='xlsx'?'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':'text/csv; charset=utf-8','Content-Disposition':'attachment; filename="'+name+'"','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}})}
 return json({error:'Not found'},404)
 }catch(e){console.error('Workspace request failed',e.message);return json({error:'Service temporarily unavailable'},503)}
}}
