import assert from 'node:assert/strict'
import test from 'node:test'
import {report} from './report.mjs'
test('observations overlap',async()=>{
 const v=await report([3,6,4,1,2,5,3,1,1,4,3,1])
 assert.deepEqual(v.stations,[14,11,9])
 assert.equal(v.floor,14);assert.equal(v.ceiling,34)
 assert.deepEqual(v.species[3].leaders,[0,1,2])
 assert.equal(v.recheck,1)
})
test('maxima can come from three views',async()=>{
 const v=await report([8,0,0,0,0,5,0,0,0,0,3,0])
 assert.equal(v.floor,16);assert.equal(v.ceiling,16);assert.equal(v.recheck,null)
 assert.deepEqual(v.species[3].leaders,[])
})
test('bounds reject malformed counts',async()=>{
 for(const bad of [[],Array(12).fill(-1),Array(12).fill(4.5),Array(12).fill(100)])await assert.rejects(report(bad))
})
