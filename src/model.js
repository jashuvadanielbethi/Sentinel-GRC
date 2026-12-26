import { groups,questions,scoreAnswers,rating,severity,seedVendors,seedRisks } from './data.js'
export {groups,questions,scoreAnswers,rating,severity}
export const KEY='grc-vendor-risk-register-v1'
export const tiers=['Critical','High','Standard']
export const lifecycle=['Onboarding','Active','Under review','Offboarded']
export const treatments=['Mitigate','Accept','Transfer','Avoid','Pending decision']
export const statuses=['Open','In progress','Closed','Accepted']
export const evidenceStatuses=['Requested','Received','Verified','Expired']
export const today=()=>new Date().toLocaleDateString('en-CA')
export const datePlus=n=>{let d=new Date();d.setDate(d.getDate()+n);return d.toLocaleDateString('en-CA')}
export const fmtDate=s=>s?new Date(s+'T12:00:00').toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'}):'—'
export const id=p=>p+'-'+crypto.randomUUID().slice(0,8).toUpperCase()
export const active=r=>!['Closed','Accepted'].includes(r.status)
export const vendorRating=v=>v.answers?.length===20?rating(scoreAnswers(v.answers)):'Not assessed'
export const currentScore=v=>v.answers?.length===20?scoreAnswers(v.answers):null
export const riskLevel=r=>severity(Number(r.impact),Number(r.likelihood))
export const isOverdue=(date,status)=>date&&date<today()&&!['Closed','Accepted','Offboarded','Verified'].includes(status)
export const residualScore=r=>Number(r.residualImpact||r.impact)*Number(r.residualLikelihood||r.likelihood)
export const event=(message,kind='Update')=>({id:id('ACT'),message,kind,date:new Date().toISOString()})
const metaV=[{owner:'IT Infrastructure',tier:'Critical',status:'Active',reviewDate:datePlus(35),dataClass:'Confidential',country:'India',notes:'Fictional cloud provider supporting core services.'},{owner:'People Operations',tier:'High',status:'Under review',reviewDate:datePlus(9),dataClass:'Restricted',country:'India',notes:'Fictional processor of employee payroll information.'}]
const evidenceSeed=()=>[
 {id:'EVD-001',vendor:'VEN-001',name:'ISO 27001 certificate',type:'Certification',framework:'ISO 27001',status:'Received',owner:'IT Infrastructure',due:datePlus(25),url:'',notes:'Sample metadata only; no actual certificate attached.'},
 {id:'EVD-002',vendor:'VEN-002',name:'SOC 2 Type II report',type:'Assurance report',framework:'SOC 2',status:'Requested',owner:'Compliance Team',due:datePlus(7),url:'',notes:'Request the latest report and scope.'},
 {id:'EVD-003',vendor:'VEN-002',name:'MFA configuration evidence',type:'Control evidence',framework:'Access Control',status:'Requested',owner:'IAM Team',due:datePlus(-4),url:'',notes:'Request screenshots or exported configurations with secrets redacted.'},
 {id:'EVD-004',vendor:'VEN-002',name:'Backup recovery test results',type:'Test report',framework:'Data Protection',status:'Requested',owner:'IT Operations',due:datePlus(14),url:'',notes:'Request the latest recovery exercise report.'}
]
export function seed(){let v=seedVendors.map((x,i)=>({...x,...metaV[i],assessed:datePlus(-5-i*3)}));let r=seedRisks.map((x,i)=>({...x,controlIndex:[0,5,7,13,16,8,18,4][i],category:['Access Control','Data Protection','Data Protection','Incident Response','Compliance','Data Protection','Compliance','Access Control'][i],deadline:datePlus([-8,5,17,24,8,30,40,-2][i]),treatment:i===7?'Mitigate':'Mitigate',residualImpact:x.impact,residualLikelihood:i===7?1:x.likelihood,mitigation:['Enable MFA on all privileged accounts and verify enforcement.','Require encryption at rest and evidence of key management.','Schedule and document restoration tests.','Conduct tabletop exercise and update response plan.','Obtain current assurance report and track gaps.','Review retention and disposal policy.','Complete third-party review and document decisions.','Confirm logging policy and sample logs.'][i]}));return {vendors:v,risks:r,evidence:evidenceSeed(),history:v.map(x=>({id:id('ASM'),vendor:x.id,answers:[...x.answers],date:x.assessed,reviewer:'Demo analyst',notes:'Illustrative sample assessment'})),activity:[event('Initialized fictional portfolio demo workspace','System')],schema:2}}
const validAnswers=(a,empty=false)=>Array.isArray(a)&&((empty&&a.length===0)||(a.length===20&&a.every(v=>typeof v==='boolean')))
const validText=x=>typeof x==='string'
const validNumber=x=>Number.isInteger(x)&&x>=1&&x<=5
const validId=x=>typeof x?.id==='string'&&x.id.length>0
const unique=a=>a.every(validId)&&new Set(a.map(x=>x.id)).size===a.length
const validDate=x=>typeof x==='string'&&(!x||(/^\d{4}-\d{2}-\d{2}$/.test(x)&&!isNaN(Date.parse(x))))
export function normalize(s){
 if(!s||!Array.isArray(s.vendors)||!Array.isArray(s.risks)||!unique(s.vendors)||!unique(s.risks))throw Error('Invalid workspace');
 if(!s.vendors.every(x=>validText(x.name)&&x.name.trim()&&validText(x.service)&&validText(x.contact)&&validAnswers(x.answers,true)))throw Error('Invalid vendor record');
 if(!s.risks.every(x=>validText(x.risk)&&x.risk.trim()&&validText(x.owner)&&validDate(x.deadline)&&statuses.includes(x.status)&&validNumber(x.impact)&&validNumber(x.likelihood)&&(!('residualImpact'in x)||validNumber(x.residualImpact))&&(!('residualLikelihood'in x)||validNumber(x.residualLikelihood))))throw Error('Invalid risk record');
 const v=s.vendors.map((x,i)=>({...{owner:'Unassigned',tier:'Standard',status:'Active',reviewDate:'',dataClass:'Not specified',country:'',notes:''},...(s.schema!==2&&x.id==='VEN-00'+(i+1)?metaV[i]||{}:{}),...x}));
 const r=s.risks.map(x=>({category:'Other',treatment:'Pending decision',residualImpact:x.impact,residualLikelihood:x.likelihood,mitigation:'',...x}));
 const e=s.evidence??(v.some(x=>x.id==='VEN-001'&&x.name==='Northstar Cloud')&&v.some(x=>x.id==='VEN-002'&&x.name==='Meridian Payroll')?evidenceSeed():[]);
 const h=s.history??v.filter(x=>x.answers?.length===20).map(x=>({id:id('ASM'),vendor:x.id,answers:[...x.answers],date:x.assessed||today(),reviewer:'Prior assessment',notes:''}));
 const a=s.activity??[];
 if(!Array.isArray(e)||!unique(e)||!e.every(x=>validText(x.name)&&validText(x.vendor)&&validText(x.owner)&&evidenceStatuses.includes(x.status)&&validDate(x.due)&&validText(x.url)&&(!x.url||/^https?:\/\//i.test(x.url))))throw Error('Invalid evidence records');
 if(!Array.isArray(h)||!unique(h)||!h.every(x=>validAnswers(x.answers)&&validDate(x.date)&&validText(x.reviewer)&&validText(x.vendor)))throw Error('Invalid assessment history');
 if(!Array.isArray(a)||!unique(a)||!a.every(x=>validText(x.message)&&validText(x.kind)&&validText(x.date)&&!isNaN(Date.parse(x.date))))throw Error('Invalid activity log');
 return {schema:2,vendors:v,risks:r,evidence:e,history:h,activity:a}
}
export const domainScore=(answers,i)=>answers?.length===20?Math.round(answers.slice(i*5,i*5+5).filter(x=>x===false).length/5*100):null
export function makeFindings(v,risks){let added=[];v.answers?.forEach((a,i)=>{if(a!==false||risks.some(r=>r.vendor===v.id&&r.controlIndex===i&&active(r)))return;let impact=v.tier==='Critical'?4:v.tier==='High'?3:2;added.push({id:id('RSK'),risk:'Control gap: '+questions[i].replace(/\?$/,''),vendor:v.id,category:groups[Math.floor(i/5)].title,controlIndex:i,impact,likelihood:3,residualImpact:impact,residualLikelihood:3,owner:v.owner||'Unassigned',deadline:datePlus(30),status:'Open',treatment:'Mitigate',mitigation:'Validate the control gap with the vendor and request a remediation plan.'})});return added}
export function csvText(rows){return '\ufeff'+rows.map(row=>row.map(v=>{let s=String(v??'');if(/^[\s]*[=+\-@]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'}).join(',')).join('\r\n')}
export function download(name,content,type){const blob=new Blob([content],{type});let url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),500)}
