import test from 'node:test'
import assert from 'node:assert/strict'
const url=(process.env.FLOCK_TEST_URL||'http://127.0.0.1:19603')+'/one-flock/api/'
const call=(route,params)=>fetch(url+route,params?{method:'POST',body:JSON.stringify(params),headers:{'content-type':'application/json'}}:{})
test('database responds, two clients edit the same cell and Mastra reports the latest counts',async()=>{
 const status=await call('status')
 assert.equal((await status.json()).database,'ready')
 const opened=await call('rooms',{counts:Array(12).fill(2)})
 assert.equal(opened.status,201)
 const {code}=await opened.json()
 assert.match(code,/^[a-f0-9]{24}$/)
 const route='rooms/'+code
 const changes=await Promise.all([1,1,1].map(change=>call(route,{cell:3,change})))
 assert.ok(changes.every(x=>x.ok))
 const {counts,version}=await (await call(route)).json()
 assert.equal(counts[3],5)
 assert.equal(version,3)
 const r=await (await call('report',{counts})).json()
 assert.equal(r.floor,11);assert.equal(r.ceiling,27)
 assert.equal((await call(route,{cell:3,change:4})).status,400)
 assert.equal((await call('rooms',{counts:[3]})).status,400)
 assert.equal((await call('report',{counts:[-1]})).status,400)
 assert.equal((await call('rooms/not-a-room')).status,404)
})
