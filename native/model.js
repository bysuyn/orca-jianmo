export const lf = s => s.replace(/\r\n?/g, '\n')
export function delta(a,b) {
  let l=0, r=0
  while(l<a.length && l<b.length && a[l]===b[l]) l++
  while(r<a.length-l && r<b.length-l && a[a.length-1-r]===b[b.length-1-r]) r++
  return {l,oldEnd:a.length-r,newEnd:b.length-r}
}
export function rewrite(raw, next, d) {
  const old=lf(raw)
  if(old===next)return raw
  const at=i=>{
    if(!raw.includes('\r'))return i
    let j=0
    while(i-->0){if(raw[j]==='\r'&&raw[j+1]==='\n')j++; j++}
    return j
  }
  const start=at(d.l), end=at(d.oldEnd), insert=next.slice(d.l,d.newEnd)
  const sep=raw.match(/\r\n|\n|\r/)?.[0]||'\n'
  const prior=raw.slice(start,end).match(/\r\n|\n|\r/g)||[]
  const keep=prior.length===(insert.match(/\n/g)||[]).length
  let i=0
  return raw.slice(0,start)+insert.replace(/\n/g,()=>keep?prior[i++]:sep)+raw.slice(end)
}
export function moveNotes(notes,d,next) {
  for (const n of notes) {
    if(n.start===null)continue
    if(d.oldEnd<=n.start)n.start+=d.newEnd-d.oldEnd
    else if(d.l<n.start+n.quote.length)n.start=null
    if(n.start!==null && next.slice(n.start,n.start+n.quote.length)!==n.quote)n.start=null
  }
}
export function matchPositions(s,q){
  if(!q)return []
  const hits=[]
  for(let i=0;(i=s.indexOf(q,i))!==-1;i+=q.length) hits.push(i)
  return hits
}
export async function signature(s){
  const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))
  return Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('')
}
export function readNotes(payload,hash,body){
  if(payload?.format!=='orca-txt-notes/1' || payload.digest!==hash || !Array.isArray(payload.notes) || payload.notes.length>1000)throw Error('mismatch')
  return payload.notes.map(n=>{
    if(!n || typeof n.quote!=='string'||!n.quote.length||n.quote.length>2048||typeof n.note!=='string'||!n.note.trim()||n.note.length>2000)throw Error('bad')
    if(n.start!==null && (!Number.isSafeInteger(n.start)||n.start<0||body.slice(n.start,n.start+n.quote.length)!==n.quote))throw Error('bad')
    return {start:n.start,quote:n.quote,note:n.note}
  })
}
