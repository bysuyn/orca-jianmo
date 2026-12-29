import {lf,readNotes} from './model.js'
import {clean} from './rich.js'

// Text plus one data-only footer. No HTML, script execution or filesystem lookup.
const head='【笺墨稿｜jianmo/2】\n', tail='\n【笺墨排版】'
export function isManuscript(s){return /^\uFEFF?【笺墨稿｜jianmo\//.test(s)}
function check(text){
 // Synchronous checksum for accidental out-of-editor changes, not authentication.
 let h=2166136261
 for(let i=0;i<text.length;i++)h=Math.imul(h^text.charCodeAt(i),16777619)
 return text.length+'-'+(h>>>0).toString(16)
}
export function pack(text,ranges=[],notes=[]){
 const body=lf(text)
 return head+body+tail+JSON.stringify({check:check(body),ranges,notes})
}
export function decode(value){
 const s=lf(value).replace(/^\uFEFF/,'')
 const at=s.lastIndexOf(tail)
 if(!s.startsWith(head)||at<head.length)throw Error('bad')
 const body=s.slice(head.length,at),data=JSON.parse(s.slice(at+tail.length))
 if(data.check!==check(body))throw Error('mismatch')
 const notes=readNotes({format:'orca-txt-notes/1',digest:data.check,notes:data.notes},check(body),body)
 const text=body+'\n',ops=[]
 if(!Array.isArray(data.ranges)||data.ranges.length>250000)throw Error('bad')
 let i=0
 for(const {pos,len,attrs} of data.ranges){
  if(!Number.isSafeInteger(pos)||!Number.isSafeInteger(len)||len<=0||pos<i||pos+len>text.length||!attrs||Array.isArray(attrs)||typeof attrs!=='object')throw Error('bad')
  const attributes=clean(attrs)
  if(Object.keys(attributes).length!==Object.keys(attrs).length)throw Error('bad')
  if(pos>i)ops.push({insert:text.slice(i,pos)})
  ops.push({insert:text.slice(pos,pos+len),attributes})
  i=pos+len
 }
 if(i<text.length)ops.push({insert:text.slice(i)})
 return {body,notes,ops}
}
