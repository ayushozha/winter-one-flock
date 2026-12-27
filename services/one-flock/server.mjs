import http from 'node:http'
import {randomBytes} from 'node:crypto'
import {ConvexHttpClient} from 'convex/browser'
import {report,observations} from './report.mjs'
const root='/one-flock/api/'
const db=new ConvexHttpClient(process.env.FLOCK_DB,{skipConvexDeploymentUrlCheck:true})
const allowed='https://winterlabs.srv1165436.hstgr.cloud'
const local=process.env.FLOCK_LOCAL==='1'
const rates=new Map()
const capped=(key,limit)=>{
  const now=Date.now()
  const entry=rates.get(key)
  if(!entry||entry.until<now){rates.set(key,{until:now+60000,n:1});return false}
  return ++entry.n>limit
}
let active=0
const read=async req=>{
  if(!req.headers['content-type']?.startsWith('application/json'))return null
  let s=''
  for await(const buf of req){s+=buf.toString();if(s.length>600)return null}
  try{return JSON.parse(s)}catch{return null}
}
const srv=http.createServer(async(req,res)=>{
  const send=(status,data={})=>{if(!res.writableEnded){res.writeHead(status);res.end(JSON.stringify(data))}}
  res.setHeader('Content-Type','application/json')
  res.setHeader('Cache-Control','no-store')
  res.setHeader('X-Content-Type-Options','nosniff')
  const origin=req.headers.origin
  if(origin&&origin!==allowed){
    if(!local||!/^http:\/\/(localhost|127\.0\.0\.1):\d{1,5}$/.test(origin))return send(403)
    res.setHeader('Access-Control-Allow-Origin',origin)
    res.setHeader('Access-Control-Allow-Headers','Content-Type')
    res.setHeader('Access-Control-Allow-Methods','GET, POST, OPTIONS')
  }
  if(req.method==='OPTIONS')return send(204)
  if(!req.url.startsWith(root))return send(404)
  const route=req.url.slice(root.length)
  const get=req.method==='GET'
  if(!get&&req.method!=='POST')return send(405)
  if(active>=24)return send(503)
  active++
  try{
    if(route==='status'&&get)return send(200,{database:await db.query('rooms:status',{})})
    if(capped('all',2400))return send(429)
    const obj=get?null:await read(req)
    if(!get&&!obj)return send(400)
    if(route==='report'&&!get){
      if(!observations.safeParse(obj).success)return send(400)
      if(capped('report',100))return send(429)
      return send(200,await report(obj.counts))
    }
    if(route==='rooms'&&!get){
      if(!observations.safeParse(obj).success)return send(400)
      if(capped('open',20))return send(429)
      const room=await db.mutation('rooms:open',{code:randomBytes(12).toString('hex'),counts:obj.counts})
      return room?send(201,room):send(503)
    }
    const code=/^rooms\/([a-f0-9]{24})$/.exec(route)?.[1]
    if(!code)return send(404)
    if(!get&&(!Number.isInteger(obj.cell)||obj.cell<0||obj.cell>11||![1,-1].includes(obj.change)))return send(400)
    const state=get?await db.query('rooms:get',{code}):await db.mutation('rooms:edit',{code,cell:obj.cell,change:obj.change})
    return state?send(200,state):send(404)
  }catch{return send(503)}finally{active--}
})
srv.requestTimeout=9000
srv.headersTimeout=8000
srv.listen(8081,'0.0.0.0')
