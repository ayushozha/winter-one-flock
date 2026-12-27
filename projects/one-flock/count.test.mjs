import {test} from 'node:test'
import assert from 'node:assert/strict'
import {rounds,count,exportData} from './count.mjs'
test('simultaneous lower and upper bounds bracket the data',()=>{
 const result=count(rounds[0]);assert.equal(result.floor,14);assert.equal(result.ceiling,34)
 for(const sample of rounds){
  const r=count(sample)
  assert.ok(r.floor>=Math.max(...r.stations)&&r.floor<=r.ceiling)
 }
})
test('a new observation can leave the floor unchanged',()=>{
 const sample=rounds[0].slice()
 sample[8]=2;assert.equal(count(sample).floor,14)
 sample[8]=4;assert.equal(count(sample).floor,15)
 assert.match(exportData(sample),/Total,14,11,12,15,37/)
})
test('zeros, tied views and invalid observations',()=>{
 assert.equal(count(Array(12).fill(0)).recheck,null)
 assert.equal(count(Array(12).fill(99)).floor,396)
 assert.throws(()=>count(Array(12).fill(NaN)))
 assert.throws(()=>count([]))
})
