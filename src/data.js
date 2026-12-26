export const groups=[
 {title:'Access Control',desc:'Identity, access and account governance',questions:['Is multi-factor authentication (MFA) enforced for privileged and remote access?','Are least privilege and role-based access controls implemented?','Are user access rights reviewed periodically?','Are dormant accounts and departed employee accounts promptly disabled?','Are privileged accounts monitored and audited?']},
 {title:'Data Protection',desc:'Confidentiality, availability and recovery',questions:['Is sensitive data encrypted at rest?','Is data encrypted in transit using secure protocols?','Are regular backups performed and tested?','Are data retention and secure deletion policies documented?','Are sensitive data access and transfers logged?']},
 {title:'Incident Response',desc:'Detection, response and recovery readiness',questions:['Is a documented incident response plan in place?','Are security incidents detected and monitored?','Are incident notifications communicated to affected customers promptly?','Are incident response exercises conducted periodically?','Are vulnerabilities identified, prioritized and remediated?']},
 {title:'Compliance',desc:'Governance, assurance and third-party oversight',questions:['Does the vendor maintain a current ISO 27001 certification?','Does the vendor have a current SOC 2 report?','Are information security policies reviewed at least annually?','Are third-party service providers assessed for risk?','Are security audit findings tracked through remediation?']}
];
export const questions=groups.flatMap(g=>g.questions);
export const scoreAnswers=answers=>Math.round(answers.filter(a=>a===false).length/20*100);
export const rating=s=>s<=25?'Low':s<=50?'Medium':'High';
export const severity=(i,l)=>{let s=i*l;return s>=15?'High':s>=6?'Medium':'Low'};
export const seedVendors=[
 {id:'VEN-001',name:'Northstar Cloud',service:'Cloud infrastructure',contact:'security@northstar.example',answers:[true,true,true,true,true,true,true,true,false,true,true,true,true,true,false,true,true,true,false,true],assessed:'2026-12-20'},
 {id:'VEN-002',name:'Meridian Payroll',service:'Payroll processing',contact:'risk@meridian.example',answers:[false,true,false,false,true,false,true,false,false,true,true,false,false,false,true,false,false,true,false,true],assessed:'2026-12-22'}
];
export const seedRisks=[
 {id:'RSK-001',risk:'Privileged accounts without MFA',impact:5,likelihood:4,owner:'IAM Team',deadline:'2027-01-10',status:'Open',vendor:'VEN-002'},
 {id:'RSK-002',risk:'Unencrypted sensitive data at rest',impact:5,likelihood:4,owner:'Security Team',deadline:'2027-01-15',status:'In progress',vendor:'VEN-002'},
 {id:'RSK-003',risk:'Incomplete backup recovery testing',impact:4,likelihood:3,owner:'IT Operations',deadline:'2027-01-25',status:'Open',vendor:'VEN-002'},
 {id:'RSK-004',risk:'Outdated incident response exercise',impact:4,likelihood:2,owner:'SOC Team',deadline:'2027-02-12',status:'Open',vendor:'VEN-002'},
 {id:'RSK-005',risk:'No current SOC 2 assurance report',impact:4,likelihood:4,owner:'Compliance Team',deadline:'2027-01-31',status:'Open',vendor:'VEN-002'},
 {id:'RSK-006',risk:'Data retention policy gaps',impact:3,likelihood:2,owner:'Privacy Team',deadline:'2027-02-10',status:'In progress',vendor:'VEN-001'},
 {id:'RSK-007',risk:'Third-party security review overdue',impact:3,likelihood:2,owner:'Vendor Manager',deadline:'2027-02-20',status:'Open',vendor:'VEN-001'},
 {id:'RSK-008',risk:'Incomplete access logging',impact:2,likelihood:2,owner:'IT Operations',deadline:'2026-12-21',status:'Closed',vendor:'VEN-001'}
];
export const statusOptions=['Open','In progress','Closed','Accepted'];
export const today=()=>new Date().toISOString().slice(0,10);
export const displayDate=s=>s?new Date(s+'T12:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}):'—';
