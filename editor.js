import {strings} from './lang.js'
import {richDocx,clean,spans,urlOK,sizes} from './rich.js'
import {wordMime} from './docx.js'
import {lf,delta,rewrite,moveNotes,matchPositions,signature,readNotes} from './model.js'
import {parseInlineAnnotations} from './annotations.js'
import {countSpokenStats} from './script-blocks.js'
const $=s=>document.getElementById(s), Quill=window.Quill
const Parchment=Quill.import('parchment')
const Size=Quill.import('attributors/style/size');Size.whitelist=sizes.map(s=>s+'pt');Quill.register(Size,true)
const ColorStyle=Quill.import('attributors/style/color');Quill.register(ColorStyle,true)
const BackgroundStyle=Quill.import('attributors/style/background');Quill.register(BackgroundStyle,true)
const FirstLine=new Parchment.StyleAttributor('firstline','text-indent',{scope:Parchment.Scope.BLOCK,whitelist:['2em']})
Quill.register(FirstLine,true)
const q=new Quill('#editor',{theme:null,formats:['bold','italic','strike','size','link','list','firstline','color','background'],modules:{toolbar:false,history:{delay:450,userOnly:true}}})
q.enable(false)
let doc,raw='',body='',notes=[],dirty=false,version=0,active=false,wrap=true,wrapTouched=false,wrapSave=Promise.resolve(),range={index:0,length:0},capture=null,linkRange=null,lang='',status='',meta=false,colorMode=null,saving=false
let counted=null,countValue=0
const WRAP_KEY='wordWrap',WRAP_LS='jianmo:wordWrap'
const PALETTES={
 color:['#1f2328','#6b7280','#ffffff','#dc2626','#ea580c','#d97706','#ca8a04','#16a34a','#0d9488','#0891b2','#2563eb','#4f46e5','#7c3aed','#db2777','#92400e','#000000'],
 background:['#ffffff','#f3f4f6','#fee2e2','#ffedd5','#fef3c7','#fef08a','#dcfce7','#ccfbf1','#dbeafe','#e0e7ff','#f3e8ff','#fce7f3','#e5e7eb','#fde68a','#bbf7d0']
}
const normHex=v=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v)?v.toLowerCase():null
const locale=()=>/^zh\b/i.test(window.orca?.locale||navigator.language)?'zh':'en'
const isMac=/Mac|iPhone|iPad|iPod/i.test(navigator.platform||navigator.userAgentData?.platform||navigator.userAgent||'')
const saveKey=isMac?'Cmd+S':'Ctrl+S'
const t=k=>strings[lang]?.[k]||k
const saveTip=()=>t('saveTip').replace('{key}',saveKey)
function say(k=''){status=k;$('status').textContent=k?t(k):''}
function lbl(e,key){e.title=t(key);e.setAttribute('aria-label',t(key))}
function press(id,b){$(id).setAttribute('aria-pressed',String(b))}
function applyWrap(on){wrap=!!on;q.root.classList.toggle('nowrap',!wrap);refresh()}
function readLocalWrap(){try{const v=window.localStorage?.getItem(WRAP_LS);return v==='true'?true:v==='false'?false:null}catch{return null}}
function writeLocalWrap(v){try{window.localStorage?.setItem(WRAP_LS,String(!!v))}catch{}}
function saveWrap(v){writeLocalWrap(v);wrapSave=wrapSave.then(()=>window.orca?.storage?.set(WRAP_KEY,!!v)).catch(()=>{})}
async function loadWrap(){
 try{const stored=await window.orca?.storage?.get(WRAP_KEY);if(typeof stored==='boolean'){writeLocalWrap(stored);if(!wrapTouched)applyWrap(stored);return}}catch{}
 const local=readLocalWrap();if(typeof local==='boolean'&&!wrapTouched)applyWrap(local)
}
function setSwatch(id,v){
 const el=$(id);if(!el)return
 const h=normHex(v)
 if(h){el.style.backgroundColor=h;el.classList.add('set')}else{el.style.backgroundColor='';el.classList.remove('set')}
}
function colorFormat(){return q.getFormat(range.index,range.length)}
function refreshColorMenu(f=colorFormat()){
 const menu=$('colorMenu');if(!menu||menu.hidden||!colorMode)return
 menu.setAttribute('aria-label',t(colorMode))
 const cur=normHex(colorMode==='color'?f.color:f.background)
 const pal=PALETTES[colorMode]||[]
 for(const b of $('colorSwatches').children){
  const v=b.dataset.value||''
  let active
  if(v==='__custom__')active=!!cur&&!pal.includes(cur)
  else if(v==='')active=!cur
  else active=v===cur
  b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active))
  if(b.classList.contains('default')){const d=t('defaultColor');b.title=d;b.setAttribute('aria-label',d)}
  if(b.classList.contains('custom')){const d=t('customColor');b.title=d;b.setAttribute('aria-label',d)}
 }
 if(cur)$('colorInput').value=cur
}
function buildSwatches(mode){
 const list=$('colorSwatches');list.replaceChildren()
 const add=(value,cls)=>{
  const b=document.createElement('button');b.type='button';b.className='swatch'+(cls?' '+cls:'');b.dataset.value=value||''
  if(cls==='custom'){b.title=t('customColor');b.setAttribute('aria-label',t('customColor'));b.onclick=()=>$('colorInput').click()}
  else if(cls==='default'){const d=t('defaultColor');b.title=d;b.setAttribute('aria-label',d);b.onclick=()=>{if(!colorMode)return;applyColor(colorMode,false);refreshColorMenu()}}
  else{b.style.backgroundColor=value;b.title=value;b.setAttribute('aria-label',value);b.onclick=()=>{if(!colorMode)return;const f=colorFormat(),cur=normHex(colorMode==='color'?f.color:f.background);applyColor(colorMode,cur===value?false:value);refreshColorMenu()}}
  list.append(b)
 }
 add('__custom__','custom')
 for(const v of PALETTES[mode]||[])add(v)
 add('','default')
}
function setColorMenu(open,mode){
 const menu=$('colorMenu')
 if(!open){
  if(colorMode)$(colorMode)?.setAttribute('aria-expanded','false')
  menu.hidden=true;colorMode=null;return
 }
 if(colorMode&&colorMode!==mode)$(colorMode)?.setAttribute('aria-expanded','false')
 if(mode!==colorMode){colorMode=mode;buildSwatches(mode)}
 setBrandMenu(false)
 menu.hidden=false
 menu.setAttribute('aria-label',t(mode))
 for(const m of ['color','background'])$(m).setAttribute('aria-expanded',String(m===mode))
 const mRect=document.querySelector('main').getBoundingClientRect(),bRect=$(mode).getBoundingClientRect()
 const menuW=menu.offsetWidth||199
 const left=Math.max(8,Math.min(bRect.left-mRect.left,mRect.width-menuW-8))
 menu.style.top=Math.round(bRect.bottom-mRect.top+6)+'px'
 menu.style.left=Math.round(left)+'px'
 menu.style.right='auto'
 refreshColorMenu()
}
function setBrandMenu(open){
 const menu=$('brandMenu'),btn=$('brandBadge')
 menu.hidden=!open;btn.setAttribute('aria-expanded',String(open))
 if(!open)return
 setColorMenu(false)
 const mRect=document.querySelector('main').getBoundingClientRect(),bRect=btn.getBoundingClientRect()
 const menuW=menu.offsetWidth||196
 const left=Math.max(8,Math.min(bRect.left-mRect.left,mRect.width-menuW-8))
 menu.style.top=Math.round(bRect.bottom-mRect.top+6)+'px'
 menu.style.left=Math.round(left)+'px'
 menu.style.right='auto'
}
function refresh(){
 if(counted!==body){counted=body;countValue=countSpokenStats(body).spokenCjk}
 $('count').textContent=countValue+' '+t('count');$('dirty').textContent=dirty?t('dirty'):''
 const f=colorFormat()
 for(const k of ['bold','italic','strike','link'])press(k,!!f[k])
 for(const k of ['bullet','ordered'])press(k,f.list===k)
 press('firstline',f.firstline==='2em')
 setSwatch('colorSwatch',f.color);setSwatch('backgroundSwatch',f.background);refreshColorMenu(f)
 $('size').value=typeof f.size==='string'?f.size:'';press('annotate',active);press('sidebar',!$('drawer').hidden);press('wrap',wrap)
}
function langUI(){lang=locale();document.documentElement.lang=lang==='zh'?'zh-CN':'en';document.title=$('brand').textContent=t('brand')
 const badge=$('brandBadge');if(badge)lbl(badge,'brand')
 document.querySelectorAll('[data-key]').forEach(e=>lbl(e,e.dataset.key))
 const saveBtn=$('saveStyles');if(saveBtn){const tip=saveTip();saveBtn.title=tip;saveBtn.setAttribute('aria-label',tip)}
 document.querySelectorAll('[data-text]').forEach(e=>e.textContent=t(e.dataset.text))
 document.querySelectorAll('[data-ph]').forEach(e=>{e.placeholder=t(e.dataset.ph);lbl(e,e.dataset.ph)})
 q.root.setAttribute('aria-label',t('brand'));q.root.setAttribute('role','textbox');q.root.setAttribute('aria-multiline','true')
 refresh();cards();say(status)
}
function cards(){const list=$('cards');list.replaceChildren();if($('drawer').hidden)return
 function card(n,i,old){const el=document.createElement('article'),quote=document.createElement('blockquote'),text=document.createElement('p'),bar=document.createElement('div')
 quote.textContent=n.quote;text.textContent=n.note;bar.className='card-actions';el.append(quote,text,bar)
 function icon(k,name,fn){const b=document.createElement('button'),ic=document.createElement('i');b.type='button';ic.style.setProperty('--ico','url("./vendor/icons/'+name+'.svg")');b.append(ic);lbl(b,k);b.onclick=fn;bar.append(b);return b}
 icon(n.start===null?'changed':'locate','locate',()=>q.setSelection(n.start,old?n.end-n.start:n.quote.length)).disabled=n.start===null
 if(!old)icon('remove','trash-2',()=>{notes.splice(i,1);setDirty();cards()})
 list.append(el)}
 notes.forEach((n,i)=>card(n,i,false));parseInlineAnnotations(body).forEach((n,i)=>card(n,i,true))
}
function setDirty(){dirty=true;version++;refresh()}
function drawer(on){$('drawer').hidden=!on;refresh();cards()}
function selection(){return {index:Math.min(range.index,body.length),length:Math.min(range.length,Math.max(0,body.length-range.index))}}
function target(r=selection()){q.focus();q.setSelection(r.index,r.length,'silent');return r}
function cutoff(){q.history.cutoff()}
function contents(v){q.setContents([{insert:v+'\n'}],'silent');range={index:0,length:0};q.history.clear()}
function fmt(k,v){if(!doc||doc.readOnly)return;const r=target();cutoff();q.format(k,v,'user');cutoff();range=r;refresh()}
function applyColor(mode,value){
 if(!doc||doc.readOnly)return
 const r=selection();if(!r.length){say('scope');return}
 const v=value===false?false:normHex(value)
 if(v===null){say('bad');return}
 target(r);cutoff();q.format(mode,v,'user');cutoff();range=r;say();refresh()
}
for(const k of ['bold','italic','strike'])$(k).onclick=()=>fmt(k,!q.getFormat(range.index,range.length)[k])
for(const k of ['bullet','ordered'])$(k).onclick=()=>{if(!doc||doc.readOnly)return
 const on=q.getFormat(range.index,range.length).list===k?false:k,r=target();cutoff()
 if(on)q.format('firstline',false,'user')
 q.format('list',on,'user');cutoff();range=r;refresh()}
$('firstline').onclick=()=>{if(!doc||doc.readOnly)return
 const r=target(),on=q.getFormat(r.index,r.length).firstline==='2em'?false:'2em'
 cutoff();q.format('firstline',on,'user')
 if(on)q.formatLine(r.index,Math.max(1,r.length),'list',false,'user')
 cutoff();range=r;refresh()}
$('size').onchange=()=>fmt('size',$('size').value||false)
$('clear').onclick=()=>{if(doc?.readOnly)return;const r=target();cutoff()
 if(r.length){for(const k of ['bold','italic','strike','link','size','color','background'])q.formatText(r.index,r.length,k,false,'user')}else{for(const k of ['bold','italic','strike','link','size','color','background'])q.format(k,false,'user')}
 q.formatLine(r.index,Math.max(1,r.length),'list',false,'user');q.formatLine(r.index,Math.max(1,r.length),'firstline',false,'user');cutoff();refresh()}
for(const mode of ['color','background'])$(mode).onclick=e=>{e.stopPropagation();if(!doc||doc.readOnly)return;const open=$('colorMenu').hidden||colorMode!==mode;setColorMenu(open,mode)}
$('colorInput').onchange=()=>{if(!colorMode)return;const v=normHex($('colorInput').value);if(!v){say('bad');return}applyColor(colorMode,v);refreshColorMenu()}
$('link').onclick=()=>{linkRange=selection();if(!linkRange.length){say('scope');return}
 $('linkbar').hidden=false;$('url').value=q.getFormat(linkRange.index,linkRange.length).link||'';$('url').focus()}
$('applyLink').onclick=()=>{const u=$('url').value.trim();if(u&&!urlOK(u)){say('bad');return}
 if(!linkRange||doc?.readOnly)return;target(linkRange);fmt('link',u||false);linkRange=null;$('linkbar').hidden=true;say()}
$('cancelLink').onclick=()=>{$('linkbar').hidden=true;linkRange=null}
q.root.addEventListener('click',e=>{if(e.target.closest('a'))e.preventDefault()})
q.on('selection-change',r=>{if(r){range=r;refresh()}})
q.on('text-change',(d,old,source)=>{
 if(!doc||source==='silent')return
 const next=q.getText().slice(0,-1),diff=delta(body,next),textEdit=body!==next
 if(textEdit){moveNotes(notes,diff,next);raw=rewrite(raw,next,diff);body=next;doc.change(raw);capture=null;linkRange=null;$('compose').hidden=true;$('linkbar').hidden=true}
 const styling=d.ops.some(o=>o.attributes||o.retain&&typeof o.retain==='object')
 if(styling)meta=true
 if(styling||textEdit&&(notes.length||meta))setDirty();else version++
 refresh();cards()
})
q.root.addEventListener('paste',e=>{const plain=e.clipboardData?.getData('text/plain');if(plain===undefined||doc?.readOnly)return
 e.preventDefault();e.stopImmediatePropagation();const r=target();q.updateContents(new (Quill.import('delta'))().retain(r.index).delete(r.length).insert(lf(plain)),'user');q.setSelection(r.index+lf(plain).length,0)},true)
function compose(r){if(!r?.length||r.length>2048||notes.length>=1000){say('scope');return}
 capture={start:r.index,quote:body.slice(r.index,r.index+r.length)};drawer(true);$('compose').hidden=false;$('quote').textContent=capture.quote;$('note').value='';$('note').focus()}
$('annotate').onclick=()=>{active=!active;q.root.classList.toggle('annotate',active);refresh()}
q.root.addEventListener('mouseup',()=>{if(active)setTimeout(()=>{const r=q.getSelection();if(r?.length)compose(r)},0)})
$('sidebar').onclick=()=>drawer($('drawer').hidden);$('hide').onclick=()=>drawer(false)
$('cancelNote').onclick=()=>{capture=null;$('compose').hidden=true}
$('add').onclick=()=>{const note=$('note').value.trim();if(!capture||!note){say('bad');return}
 notes.push({...capture,note});capture=null;$('compose').hidden=true;setDirty();cards();say()}
$('wrap').onclick=()=>{wrapTouched=true;applyWrap(!wrap);saveWrap(wrap)}
$('find').onclick=()=>{$('findbar').hidden=!$('findbar').hidden;if(!$('findbar').hidden)$('query').focus()}
function hits(){return matchPositions(body,$('query').value)}
function go(back){const h=hits();if(!h.length)return null;const r=selection(),p=back?(h.filter(i=>i<r.index).at(-1)??h.at(-1)):(h.find(i=>i>=r.index+r.length)??h[0]);q.setSelection(p,$('query').value.length);return p}
$('prev').onclick=()=>go(true);$('next').onclick=()=>go(false)
function replace(all){if(doc?.readOnly)return;const s=$('query').value,h=hits();if(!h.length)return
 const r=selection(),indices=all?h:[body.slice(r.index,r.index+r.length)===s?r.index:go(false)]
 const D=Quill.import('delta');let d=new D(),p=0
 for(const i of indices){d=d.retain(i-p).delete(s.length).insert($('replaceText').value);p=i+s.length}
 cutoff();q.updateContents(d,'user');cutoff()}
$('replace').onclick=()=>replace(false);$('all').onclick=()=>replace(true)
async function save(name,mime,data){if(!orca.files)throw Error('failed')
 const r=await orca.files.saveAs({suggestedName:name,mimeType:mime,data});if(r.status==='cancelled'){say('cancelled');return false}if(r.status!=='saved')throw Error('failed');say('saved');return true}
async function saveSidecar(){
 const v=version,b=body,ranges=spans(q.getContents().ops),ns=notes.map(n=>({...n}))
 const data=JSON.stringify({format:'jianmo/1',digest:await signature(b),ranges,notes:ns})
 if(!await save(t('brand')+'.jianmo.json','application/json',data))return false
 if(version!==v){dirty=true;refresh();say('dirty');return false}
 dirty=false;refresh();say('saved');return true
}
async function fullSave(){
 if(saving||!doc)return
 saving=true
 try{
  if(doc.readOnly)return
  try{await doc.flush()}catch(e){say('failed');return}
  if(dirty){await saveSidecar();return}
  say('saved')
 }catch(e){say(['bad','mismatch'].includes(e.message)?e.message:'failed')}
 finally{saving=false}
}
function guarded(fn){return async()=>{try{await fn()}catch(e){say(['bad','mismatch'].includes(e.message)?e.message:'failed')}}}
$('brandBadge').onclick=e=>{e.stopPropagation();setBrandMenu($('brandMenu').hidden)}
document.addEventListener('pointerdown',e=>{
 if(!$('brandMenu').hidden&&!e.target.closest('#brandMenu,#brandBadge'))setBrandMenu(false)
 if(!$('colorMenu').hidden&&!e.target.closest('#colorMenu,#color,#background'))setColorMenu(false)
})
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!$('brandMenu').hidden)setBrandMenu(false);if(!$('colorMenu').hidden)setColorMenu(false)}})
window.addEventListener('resize',()=>{if(!$('brandMenu').hidden)setBrandMenu(true);if(!$('colorMenu').hidden)setColorMenu(true,colorMode)})
const topbar=$('topbar')
if(topbar){
 topbar.addEventListener('scroll',()=>{if(!$('brandMenu').hidden)setBrandMenu(true);if(!$('colorMenu').hidden)setColorMenu(true,colorMode)},{passive:true})
 topbar.addEventListener('wheel',e=>{if(topbar.scrollWidth<=topbar.clientWidth)return;if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){topbar.scrollLeft+=e.deltaY;e.preventDefault()}},{passive:false})
}
$('word').onclick=guarded(async()=>{setBrandMenu(false);await save(t('brand')+'.docx',wordMime,richDocx(q.getContents().ops))})
$('txt').onclick=guarded(async()=>{setBrandMenu(false);await save(t('brand')+'.txt','text/plain',raw)})
$('saveStyles').onclick=guarded(async()=>{await saveSidecar()})
$('loadStyles').onclick=()=>{setBrandMenu(false);if(dirty){say('choose');return}$('sidecar').click()}
$('sidecar').onchange=guarded(async()=>{const f=$('sidecar').files[0];$('sidecar').value='';if(!f)return
 if(f.size>32*1024*1024)throw Error('bad')
 const b=body,v=version,o=JSON.parse(await f.text()),hash=await signature(b)
 if(hash!==o.digest)throw Error('mismatch')
 if(!['jianmo/1','orca-txt-notes/1'].includes(o.format))throw Error('bad')
 const ns=readNotes({...o,format:'orca-txt-notes/1'},hash,b)
 const items=o.format==='jianmo/1'?o.ranges:spans(q.getContents().ops)
 if(!Array.isArray(items)||items.length>250000)throw Error('bad')
 const docText=b+'\n',ops=[];let i=0
 for(const {pos,len,attrs} of items){if(!Number.isSafeInteger(pos)||!Number.isSafeInteger(len)||len<=0||pos<i||pos+len>docText.length||!attrs||typeof attrs!=='object')throw Error('bad')
 const a=clean(attrs);if(Object.keys(a).length!==Object.keys(attrs).length)throw Error('bad')
 if(pos>i)ops.push({insert:docText.slice(i,pos)});ops.push({insert:docText.slice(pos,pos+len),attributes:a});i=pos+len}
 if(i<docText.length)ops.push({insert:docText.slice(i)})
 if(b!==body||v!==version||dirty){say('choose');return}
 q.setContents(ops,'silent');q.history.clear();notes=ns;meta=items.length>0;range={index:0,length:0};version++;dirty=false;cards();refresh();say('restored')})
document.addEventListener('keydown',e=>{if(e.isComposing||!(e.ctrlKey||e.metaKey))return;const k=e.key.toLowerCase()
 if(k==='s'){e.preventDefault();if(!e.repeat)fullSave();return}
 if(k==='f'||k==='h'){e.preventDefault();$('findbar').hidden=false;$(k==='f'?'query':'replaceText').focus()}
 if(k==='m'&&q.hasFocus()){e.preventDefault();compose(selection())}
})
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=''}})
const initWrap=readLocalWrap();if(typeof initWrap==='boolean')applyWrap(initWrap)
langUI()
const wrapReady=loadWrap()
try{window.orca?.storage?.onDidChange?.(c=>{if(c?.key===WRAP_KEY){wrapSave.then(()=>window.orca.storage.get(WRAP_KEY)).then(v=>{if(typeof v==='boolean'){writeLocalWrap(v);applyWrap(v)}}).catch(()=>{})}})}catch{}
try{doc=await orca.document.session();await wrapReady;raw=doc.value;body=lf(raw);contents(body);q.enable(!doc.readOnly)
 for(const k of ['size','bold','italic','strike','link','clear','bullet','ordered','firstline','color','background'])$(k).disabled=doc.readOnly
 doc.onReplace(v=>{if(v===raw)return;const n=lf(v);if(n!==body){moveNotes(notes,delta(body,n),n);const lost=meta;meta=false;contents(n);if(notes.length||lost)setDirty()}body=n;raw=v;refresh();cards()})
 langUI();q.focus()
}catch{say('failed')}
window.addEventListener('focus',()=>{if(lang!==locale())langUI()})
window.setInterval(()=>{if(!document.hidden&&lang!==locale())langUI()},1000)
