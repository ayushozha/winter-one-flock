import {queryGeneric as query,mutationGeneric as mutation} from 'convex/server'
import {v} from 'convex/values'
const code=v.string()
function present(row){
  if(!row || row.expires<=Date.now())return null
  return {code:row.code,counts:row.counts,version:row.version,expires:row.expires}
}
const byCode=(ctx,key)=>ctx.db.query('rooms').withIndex('code',q=>q.eq('code',key)).unique()
export const status=query({args:{},handler:async ctx=>{
  await ctx.db.query('rooms').first()
  return 'ready'
}})
export const get=query({args:{code},handler:async(ctx,{code})=>present(await byCode(ctx,code))})
export const open=mutation({args:{code,counts:v.array(v.number())},handler:async(ctx,{code,counts})=>{
  if(!/^[0-9a-f]{24}$/.test(code)||counts.length!==12||!counts.every(n=>Number.isInteger(n)&&n>=0&&n<=99))throw Error('Invalid count')
  if(await byCode(ctx,code))return null
  const now=Date.now()
  const rooms=await ctx.db.query('rooms').withIndex('expires').take(129)
  for(const r of rooms)if(r.expires<=now)await ctx.db.delete(r._id)
  if(rooms.filter(r=>r.expires>now).length>=128)return null
  const row={code,counts,version:0,expires:now+2*60*60*1000}
  await ctx.db.insert('rooms',row)
  return row
}})
export const edit=mutation({args:{code,cell:v.number(),change:v.number()},handler:async(ctx,{code,cell,change})=>{
  const row=await byCode(ctx,code)
  if(!present(row))return null
  if(!Number.isInteger(cell)||cell<0||cell>=12||Math.abs(change)!==1)throw Error('Invalid move')
  const counts=row.counts.slice(),next=counts[cell]+change
  if(next<0||next>99)return present(row)
  counts[cell]=next
  const edit={counts,version:row.version+1}
  await ctx.db.patch(row._id,edit)
  return present({...row,...edit})
}})
