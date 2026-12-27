export const names=['Pier','Hide','Path']
export const birds=[['Great egret','Ardea alba'],['Mallard','Anas platyrhynchos'],['Black-necked stilt','Himantopus mexicanus'],['Belted kingfisher','Megaceryle alcyon']]
export const rounds=[[3,6,4,1, 2,5,3,1, 1,4,3,1],[0,1,8,2, 0,4,2,0, 2,1,5,0],[5,0,1,2, 3,3,0,0, 1,1,4,1]]
export function count(list){
 if(!Array.isArray(list)||list.length!==12||!list.every(x=>Number.isInteger(x)&&x>=0&&x<=99))throw Error('Check each station')
 const sum=a=>a.reduce((x,y)=>x+y,0)
 const stations=names.map((_,s)=>sum(list.slice(4*s,4*s+4)))
 const species=birds.map((_,b)=>{
  const sightings=names.map((_,s)=>list[4*s+b])
  return {floor:Math.max(...sightings),ceiling:sum(sightings)}
 })
 const gap=species.map(row=>row.ceiling-row.floor)
 return {stations,species,floor:sum(species.map(n=>n.floor)),ceiling:sum(stations),recheck:Math.max(...gap)>0?gap.indexOf(Math.max(...gap)):null}
}
export function exportData(data){
 const r=count(data)
 return [['Species',...names,'Minimum','Maximum'],...birds.map(([b],i)=>[b,data[i],data[4+i],data[8+i],r.species[i].floor,r.species[i].ceiling]),['Total',...r.stations,r.floor,r.ceiling]].map(row=>row.join(',')).join('\r\n')+'\r\n'
}
