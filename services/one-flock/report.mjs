import {createWorkflow,createStep} from '@mastra/core/workflows'
import {z} from 'zod'

const n=z.number().int().nonnegative()
export const observations=z.object({counts:z.array(n.max(99)).length(12)})
const columns=z.object({stations:z.array(n),species:z.array(z.object({floor:n,ceiling:n,leaders:z.array(n)}))})
const result=columns.extend({floor:n,ceiling:n,recheck:n.nullable()})
const sum=xs=>xs.reduce((a,b)=>a+b,0)
const reconcile=createStep({
  id:'compare-simultaneous-views',inputSchema:observations,outputSchema:columns,
  execute:async({inputData:{counts}})=>{
    const stations=[0,1,2].map(s=>sum(counts.slice(s*4,s*4+4)))
    const species=[0,1,2,3].map(b=>{
      const sightings=[0,1,2].map(s=>counts[s*4+b])
      const floor=Math.max(...sightings)
      return {floor,ceiling:sum(sightings),leaders:floor?sightings.flatMap((v,i)=>v===floor?[i]:[]):[]}
    })
    return {stations,species}
  }
})
const teach=createStep({
  id:'suggest-a-recount',inputSchema:columns,outputSchema:result,
  execute:async({inputData:{stations,species}})=>{
    const range=species.map(b=>b.ceiling-b.floor)
    const largest=Math.max(...range)
    return {stations,species,floor:sum(species.map(s=>s.floor)),ceiling:sum(stations),recheck:largest?range.indexOf(largest):null}
  }
})
const workflow=createWorkflow({id:'lagoon-count',inputSchema:observations,outputSchema:result})
  .then(reconcile).then(teach).commit()
export async function report(counts){
  const inputData=observations.parse({counts})
  const run=await workflow.createRun()
  const res=await run.start({inputData})
  if(res.status!=='success')throw Error('Report unavailable')
  return result.parse(res.result)
}
