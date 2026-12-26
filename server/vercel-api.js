import {createHash,createHmac,randomBytes,timingSafeEqual} from 'node:crypto'
import * as M from '../src/model.js'
import {sheets,workbook} from '../src/exports.js'
const empty=()=>({schema:2,vendors:[],risks:[],evidence:[],history:[],activity:[]})
const cookieName='__Host-grc_session'
const cookieFlags='Path=/; Secure; HttpOnly; SameSite=Strict'
const KEY='sentinel-grc:workspace:owner:v1'
const RATE='sentinel-grc:login-attempts:v1'
const json=(data,status=200,extra={})=>Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...extra}})
function equal(a,b){if(typeof a!=='string'||typeof b!=='string')return false;return timingSafeEqual(createHash('sha256').update(a).digest(),createHash('sha256').update(b).digest())}
function configurationIssues(env){const issues=[];if(!/^https:\/\//.test(env.UPSTASH_REDIS_REST_URL||''))issues.push('Redis REST URL missing or invalid');if(!env.UPSTASH_REDIS_REST_TOKEN)issues.push('Redis read/write REST token missing');if((env.GRC_OWNER_PASSWORD||'').length<16)issues.push('GRC_OWNER_PASSWORD missing or shorter than 16 characters');if((env.GRC_SESSION_SECRET||'').length<32)issues.push('GRC_SESSION_SECRET missing or shorter than 32 characters');return issues}
function signature(body,env){return createHmac('sha256',env.GRC_SESSION_SECRET).update(body).digest('base64url')}
function issue(env){const body=Buffer.from(JSON.stringify({exp:Date.now()+8*60*60*1000,nonce:randomBytes(16).toString('hex')})).toString('base64url');return body+'.'+signature(body,env)}
function session(req,env){try{const raw=(req.headers.get('cookie')||'').split(';').map(s=>s.trim()).find(s=>s.startsWith(cookieName+'='))?.slice(cookieName.length+1);if(!raw||raw.length>512)return false;const [body,sig,...other]=raw.split('.');if(other.length||!equal(sig,signature(body,env)))return false;const x=JSON.parse(Buffer.from(body,'base64url').toString());return Number.isSafeInteger(x.exp)&&x.exp>Date.now()}catch{return false}}
function sameOrigin(req){return req.headers.get('origin')===new URL(req.url).origin}
async function redis(env,command){const r=await fetch(env.UPSTASH_REDIS_REST_URL,{method:'POST',headers:{Authorization:'Bearer '+env.UPSTASH_REDIS_REST_TOKEN,'Content-Type':'application/json'},body:JSON.stringify(command),signal:AbortSignal.timeout(8000)});if(!r.ok)throw Error('Database request failed');const j=await r.json();if(j.error)throw Error('Database command failed');return j.result}
const LIMIT_SCRIPT="local n=redis.call('INCR',KEYS[1]); if n==1 then redis.call('EXPIRE',KEYS[1],600) end; return n"
const SAVE_SCRIPT="local current=redis.call('GET',KEYS[1]); local revision=0; if current then revision=cjson.decode(current).revision end; if revision~=tonumber(ARGV[1]) then return 0 end; redis.call('SET',KEYS[1],ARGV[2]); return 1"
async function record(env){const raw=await redis(env,['GET',KEY]);return raw?JSON.parse(raw):{revision:0,data:empty()}}
export function createHandler(route,env=process.env){
 env={...env,UPSTASH_REDIS_REST_URL:env.UPSTASH_REDIS_REST_URL||env.KV_REST_API_URL||env.STORAGE_KV_REST_API_URL,UPSTASH_REDIS_REST_TOKEN:env.UPSTASH_REDIS_REST_TOKEN||env.KV_REST_API_TOKEN||env.STORAGE_KV_REST_API_TOKEN};
 return async function handle(req){
 const issues=configurationIssues(env);if(issues.length)return json({error:'Configuration incomplete: '+issues.join('; ')+'.',setupRequired:true},503)
 try{
 if(route==='login'&&req.method==='POST'){
  if(!sameOrigin(req)||!req.headers.get('content-type')?.startsWith('application/json'))return json({error:'Forbidden'},403)
  const raw=await req.text();if(raw.length>512)return json({error:'Invalid credentials'},400)
  const attempts=Number(await redis(env,['EVAL',LIMIT_SCRIPT,'1',RATE]));if(attempts>12)return json({error:'Too many sign-in attempts. Try again in 10 minutes.'},429)
  let body;try{body=JSON.parse(raw)}catch{return json({error:'Invalid credentials'},400)}
  if(!equal(body.password,env.GRC_OWNER_PASSWORD))return json({error:'Incorrect password'},401)
  await redis(env,['DEL',RATE]);return json({ok:true},200,{'Set-Cookie':cookieName+'='+issue(env)+'; Max-Age=28800; '+cookieFlags})
 }
 if(route==='logout'&&req.method==='POST'){if(!sameOrigin(req))return json({error:'Forbidden'},403);return json({ok:true},200,{'Set-Cookie':cookieName+'=; Max-Age=0; '+cookieFlags})}
 if(!session(req,env))return json({error:'Sign in required',ownerLogin:true},401)
 if(route==='workspace'&&req.method==='GET'){const data=await record(env);return json({...data,ownerLogin:true})}
 if(route==='workspace'&&req.method==='PUT'){
  if(!sameOrigin(req)||!req.headers.get('content-type')?.startsWith('application/json'))return json({error:'Forbidden'},403)
  const raw=await req.text();if(Buffer.byteLength(raw)>500000)return json({error:'Workspace exceeds 500 KB'},413)
  let body,data;try{body=JSON.parse(raw);data=M.normalize(body.data)}catch{return json({error:'Invalid workspace records'},400)}
  if(!Number.isSafeInteger(body.revision)||body.revision<0)return json({error:'Invalid revision'},400)
  const revision=body.revision+1,updatedAt=new Date().toISOString()
  const ok=await redis(env,['EVAL',SAVE_SCRIPT,'1',KEY,String(body.revision),JSON.stringify({revision,data,updatedAt})])
  return Number(ok)===1?json({revision,updatedAt}):json({error:'Workspace changed in another tab. Export unsaved changes and reload.'},409)
 }
 if(route==='export'&&req.method==='GET'){
  const {data}=await record(env),url=new URL(req.url),key=url.searchParams.get('sheet')||'risks',format=url.searchParams.get('format')||'csv'
  const selected=key==='all'?sheets(data):sheets(data).filter(s=>s.key===key)
  if(!selected.length||!['csv','xlsx'].includes(format)||(format==='csv'&&selected.length!==1))return json({error:'Invalid export'},400)
  const name='grc-'+key+'-'+new Date().toISOString().slice(0,10)+'.'+format
  return new Response(format==='xlsx'?workbook(selected):M.csvText(selected[0].rows),{headers:{'Content-Type':format==='xlsx'?'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':'text/csv; charset=utf-8','Content-Disposition':'attachment; filename="'+name+'"','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}})
 }
 return json({error:'Not found'},404)
 }catch{return json({error:'Private cloud service temporarily unavailable'},503)}
 }
}
