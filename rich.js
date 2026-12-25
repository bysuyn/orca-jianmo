import {storeZip} from './docx.js'
import {parseInlineAnnotations} from './annotations.js'
export const sizes=['10','12','14','16','18','24','32']
export function urlOK(s){try{return typeof s==='string'&&s.length<=2048&&['https:','http:','mailto:'].includes(new URL(s).protocol)}catch{return false}}
const hex=v=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v)?v.toLowerCase():null
export function clean(a={}){
 const b={}
 for(const k of ['bold','italic','strike'])if(a[k]===true)b[k]=true
 if(sizes.some(x=>x+'pt'===a.size))b.size=a.size
 if(urlOK(a.link))b.link=a.link
 if(['bullet','ordered'].includes(a.list))b.list=a.list
 if(a.firstline==='2em')b.firstline='2em'
 const c=hex(a.color);if(c)b.color=c
 const bg=hex(a.background);if(bg)b.background=bg
 return b
}
export function spans(ops){
 let pos=0,out=[]
 for(const op of ops){const attrs=clean(op.attributes),len=op.insert.length;if(Object.keys(attrs).length)out.push({pos,len,attrs});pos+=len}
 return out
}
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')
const ns='http://schemas.openxmlformats.org/'
const pkg=ns+'package/2006/',doc=ns+'officeDocument/2006/relationships',w=ns+'wordprocessingml/2006/main'
const xml='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
export function richDocx(ops){
 const full=ops.map(o=>o.insert).join(''), hidden=[]
 if(/[^\u0009\u000a\u000d\u0020-\ud7ff\ue000-\ufffd\u{10000}-\u{10ffff}]/u.test(full))throw Error('invalid')
 for(const n of parseInlineAnnotations(full)){
  if(n.raw[0]==='〖'){hidden.push([n.start,n.start+1],[n.start+1+n.quote.length,n.end])}else hidden.push([n.start,n.end])
 }
 let at=0,h=0,runs=[],pars=[],urls=new Map(),nums=[],last='',num=0,runPt=12
 function run(text,a){
  if(!text)return
  if(!runs.length)runPt=parseInt(a.size||'12',10)
  const sz=2*parseInt(a.size||'12',10)
  const ink=a.color?a.color.slice(1).toUpperCase():(a.link?'17675B':'')
  const props=(a.bold?'<w:b/>':'')+(a.italic?'<w:i/>':'')+(a.strike?'<w:strike/>':'')+
    (ink?'<w:color w:val="'+ink+'"/>':'')+
    '<w:sz w:val="'+sz+'"/><w:szCs w:val="'+sz+'"/>'+
    (a.link?'<w:u w:val="single"/>':'')+
    (a.background?'<w:shd w:val="clear" w:color="auto" w:fill="'+a.background.slice(1).toUpperCase()+'"/>':'')
  let e='<w:r><w:rPr>'+props+'</w:rPr><w:t xml:space="preserve">'+esc(text).replace(/\t/g,'</w:t><w:tab/><w:t xml:space="preserve">')+'</w:t></w:r>'
  if(a.link){if(!urls.has(a.link))urls.set(a.link,'l'+(urls.size+1));e='<w:hyperlink r:id="'+urls.get(a.link)+'">'+e+'</w:hyperlink>'}
  runs.push(e)
 }
 function paragraph(a){
  if(a.list&&last!==a.list){num=nums.length+1;nums.push(a.list)}
  const pt=parseInt(a.size||runPt||'12',10)
  const ppr=a.list?'<w:numPr><w:ilvl w:val="0"/><w:numId w:val="'+num+'"/></w:numPr>':
    a.firstline==='2em'?'<w:ind w:firstLine="'+(2*pt*20)+'" w:firstLineChars="200"/>':''
  pars.push('<w:p>'+(ppr?'<w:pPr>'+ppr+'</w:pPr>':'')+runs.join('')+'</w:p>');last=a.list||'';runs=[];runPt=12
 }
 for(const op of ops){const a=clean(op.attributes);let pending=''
  for(const c of op.insert){
   while(h<hidden.length&&hidden[h][1]<=at)h++
   if(!(h<hidden.length&&hidden[h][0]<=at)){if(c==='\n'){run(pending,a);pending='';paragraph(a)}else pending+=c}
   at+=c.length
  }run(pending,a)
 }
 if(runs.length||!pars.length)paragraph({})
 let numberDefs=['bullet','ordered'].map((k,i)=>'<w:abstractNum w:abstractNumId="'+i+'"><w:multiLevelType w:val="singleLevel"/><w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="'+(i?'decimal':'bullet')+'"/><w:lvlText w:val="'+(i?'%1.':'•')+'"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="360" w:hanging="360"/></w:pPr></w:lvl></w:abstractNum>').join('')
 numberDefs+=nums.map((k,i)=>'<w:num w:numId="'+(i+1)+'"><w:abstractNumId w:val="'+(k==='ordered'?1:0)+'"/></w:num>').join('')
 const rel=(id,type,target,ext=false)=>'<Relationship Id="'+id+'" Type="'+doc+'/'+type+'" Target="'+esc(target)+'"'+(ext?' TargetMode="External"':'')+'/>'
 const rels=s=>xml+'<Relationships xmlns="'+pkg+'relationships">'+s+'</Relationships>'
 const parts=[
 ['[Content_Types].xml',xml+'<Types xmlns="'+pkg+'content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/numbering.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.numbering+xml"/></Types>'],
 ['_rels/.rels',rels(rel('r1','officeDocument','word/document.xml'))],
 ['word/document.xml',xml+'<w:document xmlns:w="'+w+'" xmlns:r="'+doc+'"><w:body>'+pars.join('')+'<w:sectPr/></w:body></w:document>'],
 ['word/numbering.xml',xml+'<w:numbering xmlns:w="'+w+'">'+numberDefs+'</w:numbering>'],
 ['word/_rels/document.xml.rels',rels(rel('n1','numbering','numbering.xml')+[...urls].map(([u,id])=>rel(id,'hyperlink',u,true)).join(''))]]
 const enc=new TextEncoder();return storeZip(parts.map(([n,s])=>[n,enc.encode(s)]))
}
