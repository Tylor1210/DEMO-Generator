// Aggregate local manifests only. Never print run IDs, URLs, prompts or customer fields.
import {existsSync, readFileSync, readdirSync, statSync} from 'node:fs'
import {join} from 'node:path'
const read = file => JSON.parse(readFileSync(file, 'utf8'))
const dirs = path => existsSync(path) ? readdirSync(path,{withFileTypes:true}).filter(d=>d.isDirectory()).map(d=>join(path,d.name)) : []
const runs = dirs('runs').map(d=>join(d,'manifest.json')).filter(existsSync).map(read)
const paid = runs.filter(r=>r.status==='done' && r.stages['03_brief']?.tokensIn>0 && r.stages['04_config']?.tokensIn>0)
function summary(values){
  const a=values.filter(Number.isFinite).sort((x,y)=>x-y)
  const n=a.length
  if(!n)return {n}
  return {n,mean:a.reduce((x,y)=>x+y,0)/n,median:(a[Math.floor((n-1)/2)]+a[Math.floor(n/2)])/2,p95:a[Math.ceil(.95*n)-1]}
}
const totals=key=>summary(paid.map(r=>Object.values(r.stages).reduce((s,v)=>s+v[key],0)))
const sizes=dirs('demos').map(d=>readdirSync(d,{recursive:true}).filter(name=>name!=='events.ndjson').map(name=>statSync(join(d,name))).filter(s=>s.isFile()).reduce((n,s)=>n+s.size,0))
console.log({
  status:runs.reduce((a,r)=>({...a,[r.status]:(a[r.status]||0)+1}),{}),
  successfulMetered:paid.length,
  finalManifestUsd:totals('costUsd'),tokensIn:totals('tokensIn'),tokensOut:totals('tokensOut'),
  stageTimeMs:totals('ms'),publishedBytesAllLocalDemos:summary(sizes),
  stageUsd:Object.fromEntries(Object.keys(paid[0]?.stages||{}).map(k=>[k,summary(paid.map(r=>r.stages[k]?.costUsd))]))
})
