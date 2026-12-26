import test from 'node:test'
import assert from 'node:assert/strict'
import * as M from './model.js'
test('fictional sample totals and scoring',()=>{const d=M.seed();assert.equal(d.vendors.length,2);assert.equal(d.risks.length,8);assert.equal(d.risks.filter(M.active).length,7);assert.equal(d.risks.filter(r=>M.active(r)&&M.riskLevel(r)==='High').length,3);assert.equal(M.scoreAnswers(Array(20).fill(false)),100);assert.equal(M.scoreAnswers(Array(20).fill(true)),0);assert.equal(M.vendorRating(d.vendors[1]),'High');assert.match(M.today(),/^\d{4}-\d{2}-\d{2}$/)})
test('repeat remediation generation avoids duplicate active gap records',()=>{const d=M.seed();const added=M.makeFindings(d.vendors[1],d.risks);assert.ok(added.length>0);assert.equal(M.makeFindings(d.vendors[1],[...d.risks,...added]).length,0)})
test('backup roundtrip, malformed import rejection',()=>{const d=M.seed();assert.deepEqual(M.normalize(JSON.parse(JSON.stringify(d))),d);assert.throws(()=>M.normalize({vendors:[{}],risks:[]}));assert.throws(()=>M.normalize({...d,history:[{id:'x',answers:[false]}]}));assert.throws(()=>M.normalize({...d,risks:[{...d.risks[0],impact:8}]}))})
test('CSV neutralizes spreadsheet formula prefixes and escapes quotes',()=>{assert.ok(M.csvText([['=1+1','a"b']]).includes('"\'=1+1","a""b"'))})
