import {birds,rounds,names,count,exportData} from './count.mjs'
const el=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const local=['127.0.0.1','localhost'].includes(location.hostname)
const practice=local&&!new URLSearchParams(location.search).has('shared')
const endpoint=(local?'http://127.0.0.1:19603':'')+'/one-flock/api/'
const dialog=el('#panel')
let station=0,round=0,list=rounds[0].slice(),code='',version=-1,changing=false,polling=false
const say=t=>{el('#message').textContent=t}
const note=(title,main,tag='Field notes')=>{
 el('#detail').innerHTML='<div class="kicker">'+tag+'</div><h2 id="title">'+title+'</h2>'+main
 if(!dialog.open)dialog.showModal()
}
async function api(path,obj){
 const res=await fetch(endpoint+path,{method:obj?'POST':'GET',signal:AbortSignal.timeout(8000),headers:obj?{'Content-Type':'application/json'}:{},body:obj?JSON.stringify(obj):undefined})
 if(!res.ok)throw Error(res.status===404?'Expired':'Unavailable')
 return res.json()
}
function show(){
 const r=count(list)
 el('#mode').textContent=code?'Live room · '+names[station]:'Practice round 0'+(round+1)
 el('#minimum').textContent=r.floor
 el('#unit').textContent=r.floor===1?'bird':'birds'
 el('#stations').innerHTML=names.map((n,i)=>'<div><b>'+n+'</b><span>'+r.stations[i]+'</span></div>').join('')
 all('[data-station]').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===station)))
 all('.row').forEach((row,i)=>{
  const value=list[station*4+i]
  row.querySelector('output').textContent=value
  row.querySelector('.minus').disabled=changing||value===0
  row.querySelector('.plus').disabled=changing||value===99
 })
 el('#sharing').hidden=!code
 if(code)el('#link').value=location.href
 el('#share').disabled=changing
 el('#share').textContent=code?'Copy room link':'Share room'
 el('#room').textContent=code?'Leave room':'Live room'
 el('#reset').disabled=changing
 el('#reset').textContent=code?'Leave room':'Next round'
 el('#hint').textContent=code?'Shared count · '+version+' updates · Simulated sightings':'Simulated sightings · Practice on your own or invite a friend.'
}
el('#species').innerHTML=birds.map(([n,latin],i)=>'<div class="row"><i class="bird b'+i+'"></i><div class="label"><strong>'+n+'</strong><em>'+latin+'</em></div><div class="controls"><button class="minus" aria-label="Subtract one '+n+'">−</button><output aria-label="'+n+' count"></output><button class="plus" aria-label="Add one '+n+'">+</button></div></div>').join('')
function apply(data,key){
 if(key!==code||data.code!==code||data.version<version)return
 count(data.counts)
 list=data.counts;version=data.version
 show()
}
async function sync(){
 if(!code||changing||polling||document.hidden)return
 polling=true
 const key=code
 try{
  const data=await api('rooms/'+key)
  if(key===code&&data.version>version)apply(data,key)
  if(el('#message').textContent.startsWith('Reconnecting'))say('')
 }catch(err){
  if(code===key){
   if(err.message==='Expired'){leave();say('Room expired. A local copy remains here.')}
   else say('Reconnecting to the room…')
  }
 }finally{polling=false}
}
async function edit(i,change){
 if(changing)return
 const cell=station*4+i
 if(!code){list[cell]=Math.max(0,Math.min(99,list[cell]+change));show();return}
 changing=true;show()
 const key=code
 try{apply(await api('rooms/'+key,{cell,change}),key);say('')}
 catch{say('Check the shared count before retrying.')}
 finally{changing=false;show()}
}
all('.row').forEach((row,i)=>{
 row.querySelector('.minus').onclick=()=>edit(i,-1)
 row.querySelector('.plus').onclick=()=>edit(i,1)
})
all('[data-station]').forEach((btn,s)=>btn.onclick=()=>{station=s;show()})
function leave(){
 history.replaceState(null,'',location.pathname+location.search)
 code='';version=-1;show();say('You kept a practice copy. Other observers can stay.')
}
async function start(key){
 if(changing)return
 changing=true;show();say(key?'Joining…':'Opening a shared room…')
 try{
  const data=key?await api('rooms/'+key):await api('rooms',{counts:list})
  code=data.code;version=-1
  history.replaceState(null,'',location.pathname+location.search+'#room='+code)
  apply(data,code);say(key?'Connected. Choose a station.':'Room ready. Copy the link to invite a friend.')
 }catch{
  if(key)history.replaceState(null,'',location.pathname)
  say(key?'Room unavailable. You’re practicing locally.':'Could not share. Your counts are still here.')
 }finally{changing=false;show()}
}
function share(){
 if(changing)return
 if(practice){note('Shared rooms','<p>Local practice keeps the counts in your browser. To sync a room, open the <a class="text" href="https://winterlabs.srv1165436.hstgr.cloud/one-flock/">live version</a> or start the service described in the README.</p>');return}
 if(code){
  el('#link').select()
  navigator.clipboard.writeText(el('#link').value).then(()=>say('Link copied.'),()=>say('Copy the selected link.'))
  return
 }
 note('Observe together','<p>Start a two-hour room with these counts. Anyone with the link can add or subtract sightings. Choose different stations and describe the same moment.</p><p>Only the twelve tallies are shared. Use practice data for this exercise.</p><button class="primary" id="create">Create shared room</button>','Live room')
 el('#create').onclick=()=>{dialog.close();start('')}
}
el('#room').onclick=()=>{if(!changing)code?leave():share()}
el('#share').onclick=share
el('#link').onclick=()=>el('#link').select()
el('#reset').onclick=()=>{
 if(code){leave();return}
 round=(round+1)%rounds.length
 station=0;list=rounds[round].slice();say('');show()
}
el('#method').onclick=()=>{
 note('When views overlap','<p>Imagine three people counting at exactly the same time. The pier sees three egrets and the hide sees two. Both could have seen the same pair. Counting five would assume the groups never overlap.</p><p>Take the largest count for each species, then add those four numbers for the minimum. Add all sightings for the maximum. Both bounds assume accurate identification and that each observer counts every bird in their view only once.</p><p>This exercise bounds distinct birds <em>observed</em>. Birds outside all three views are unknown. The numbers are fictional.</p><button class="primary" id="analyze">Compare this round</button>')
 el('#analyze').onclick=compare
}
async function compare(){
 const values=list.slice()
 note('Comparing stations','<p>Checking all four species…</p>')
 let source='Local comparison',r=count(values)
 try{
  if(practice)throw Error('Offline comparison')
  const remote=await api('report',{counts:values})
  if(remote.floor===r.floor&&remote.ceiling===r.ceiling){source='Mastra · Station report';r=remote}
 }catch{}
 if(!dialog.open||el('#title').textContent!=='Comparing stations')return
 const row=(n,x)=>'<tr><th scope="row">'+n+'</th><td>'+x.floor+'</td><td>'+x.ceiling+'</td></tr>'
 const recount=r.recheck===null?'The lists cannot overlap for these counts.':'Compare the <strong>'+birds[r.recheck][0].toLowerCase()+'</strong> sightings first. They have the widest gap. Do the observers describe the same group?'
 note(r.floor===r.ceiling?r.floor+' distinct birds':r.floor+' to '+r.ceiling+' birds','<table><thead><tr><th>Species</th><th>Minimum</th><th>Maximum</th></tr></thead><tbody>'+birds.map(([b],i)=>row(b,r.species[i])).join('')+'</tbody><tfoot>'+row('Total',r)+'</tfoot></table><p>'+recount+'</p><p>The low end allows as much overlap as possible. The high end assumes every sighting is a different bird.</p>',source)
}
el('#report').onclick=compare
el('#csv').onclick=()=>{
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([exportData(list)],{type:'text/csv'}))
 a.href=url;a.download='lagoon-count.csv';a.click()
 setTimeout(()=>URL.revokeObjectURL(url),1500)
}
el('.brand').onclick=el('#jump').onclick=e=>{e.preventDefault();scrollTo({top:0})}
show()
const requested=/^#room=([0-9a-f]{24})$/.exec(location.hash)?.[1]
if(requested)start(requested)
setInterval(sync,1700)
document.addEventListener('visibilitychange',sync)
