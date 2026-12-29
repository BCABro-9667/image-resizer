const paths={
logo:'M3 9V4h5m8 0h5v5m0 6v5h-5M8 20H3v-5M7 15l4-5 3 3 3-4m-2 0h2v2',
shield:'M12 2L3 6v5q0 7 9 11 9-4 9-11V6z M8 12l3 3 5-6',
help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 3q-1 0-1 2m0 3h.1',
settings:'M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0m6 10a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
reset:'M3 4v6h6M3 10a9 9 0 1 1 2 8',
photo:'M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0M6 21v-2q0-4 6-4t6 4v2',
pen:'M2 18q6-3 10-12Q14 0 9 5T6 17q1 3 6-4-1 6 4 2 1 2 6 0M3 21h18',
eye:'M1 12Q12-5 23 12 12 29 1 12M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
down:'M6 9l6 6 6-6',search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
crop:'M6 2v14q0 2 2 2h14M2 6h14q2 0 2 2v14',
left:'M3 3v6h6M3 9a9 9 0 1 1 1 9',right:'M21 3v6h-6m6 0a9 9 0 1 0-1 9',
fit:'M3 9V4h5m8 0h5v5m0 6v5h-5M8 20H3v-5',
download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5'}
paths.minus=paths.search+'M7 10h6';paths.plus=paths.minus+'M10 7v6'
document.querySelectorAll('[data-i]').forEach(e=>e.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[e.dataset.i]+'"/></svg>'))
const inputs=['Width','Height','Max file size','Resolution'].map((name,i)=>{
 const suffix=i<2?`<select aria-label="${name} unit" autocomplete="off">
 <option value="cm">cm</option><option value="px">px</option><option value="mm">mm</option><option value="in">in</option></select>`:'<span>'+['KB','DPI'][i-2]+'</span>'
 fields.insertAdjacentHTML('beforeend',`<div><label for="measure${i}">${name}</label><div class="field"><input id="measure${i}" type="number" step="${i<2?'any':1}" min="${i<2?0:1}">${suffix}</div></div>`)
 return fields.lastChild.querySelector('input')
})
const units=[...fields.querySelectorAll('select')]
const physical=[NaN,NaN]
const perInch={cm:2.54,mm:25.4,in:1}
function validDpi(d){return d>=1&&Number.isInteger(d)&&d<=65535}
function pixels(i,d){
 return units[i].value==='px'?inputs[i].valueAsNumber:physical[i]*d
}
function displayMeasure(i,d){
 const unit=units[i].value
 const n=inputs[i]
 n.step=unit==='px'?'1':'any'
 n.min=unit==='px'?'1':'0'
 if(!Number.isFinite(physical[i])){n.value='';return}
 n.value=unit==='px'?Math.round(physical[i]*d+1e-9):Number((physical[i]*perInch[unit]).toFixed(7))
}
function readMeasure(i,d){
 const unit=units[i].value
 physical[i]=inputs[i].valueAsNumber/(unit==='px'?d:perInch[unit])
}
function setRatio(){
 const d=inputs[3].valueAsNumber
 const w=pixels(0,d),h=pixels(1,d)
 if(w>0&&h>0&&validDpi(d))ratio=w/h
}
units.forEach(select=>{
 select.onchange=()=>{
  const d=inputs[3].valueAsNumber
  units.forEach((field,i)=>{
   field.value=select.value
   displayMeasure(i,d)
  })
  if(lock.checked)setRatio()
  render()
 }
})
const presetsData=[[['UP Police Photo',2.5,4.5,300,200],['Passport size',3.5,4.5,100,300],['Square photo',5.08,5.08,250,300],['ID photo',3,4,50,200]],[['Standard signature',6,2,50,200],['Compact signature',4,2,20,200],['Wide signature',7,2,100,300]]]
let mode=0,sources=[],angle=0,zoom=1,x=0,y=0,contain=false,job=0,timer,result,drag,limit,editing=false
const ctx=pic.getContext('2d'),values=()=>inputs.map(n=>n.valueAsNumber)
function optionsList(){
 options.replaceChildren()
 for(const row of [...presetsData[mode],['Custom size']]){
 if(!row[0].toLowerCase().includes(query.value.trim().toLowerCase()))continue
 let btn=document.createElement('button')
 btn.innerHTML=row[0]+(row.length>1?'<small>'+row[1]+' × '+row[2]+' cm · '+row[3]+' KB · '+row[4]+' DPI</small>':'')
 btn.onclick=()=>selectRow(row);options.append(btn)
 }
 if(!options.children.length)options.textContent='No matching presets'
}
presets.ontoggle=()=>{if(presets.open){query.value='';optionsList();query.focus()}}
query.oninput=optionsList
document.addEventListener('click',e=>{if(!presets.contains(e.target))presets.open=false})
document.onkeydown=e=>{if(e.key==='Escape')presets.open=false}
function selectRow(row){
 presets.open=false;presetName.textContent=row[0]
 if(row.length>1){
  inputs.forEach((n,i)=>n.value=row[i+1])
  units.forEach((select,i)=>{select.value='cm';readMeasure(i,row[4]);displayMeasure(i,row[4])})
  ratio=row[1]/row[2]
 }
 else inputs[0].focus()
 centerImage()
}
const lock=document.getElementById('ratioLock')
let ratio=1
lock.onchange=()=>{if(lock.checked)setRatio()}
inputs.forEach((n,i)=>n.oninput=()=>{
 const d=inputs[3].valueAsNumber
 if(i<2){
  readMeasure(i,d)
  if(lock.checked&&validDpi(d)&&n.valueAsNumber>0){
   physical[1-i]=i===0?physical[i]/ratio:physical[i]*ratio
   displayMeasure(1-i,d)
  }
 }
 if(i===3&&validDpi(d)){
  if(units[0].value==='px')units.forEach((_,j)=>readMeasure(j,d))
 }
 presetName.textContent='Custom size'
 render()
})
function setMode(m){
 photo.tabIndex=m?-1:0
 signature.tabIndex=m?0:-1
 document.getElementById('tabFields').setAttribute('aria-labelledby',m?'signature':'photo')
 lock.checked=false
 mode=m;photo.setAttribute('aria-selected',!m);signature.setAttribute('aria-selected',!!m)
 angle=0;setCrop(false);fileLabel();selectRow(presetsData[m][0])
}
const toastBox=document.getElementById('uploadToast')
let toastTimeout
function clearToast(){
 clearTimeout(toastTimeout)
 toastBox.textContent=''
}
function showToast(message){
 clearToast()
 toastBox.textContent=message
 toastTimeout=setTimeout(clearToast,3200)
}
function fileLabel(){
 clearToast()
 sample.hidden=!!sources[mode];sample.textContent=mode?'Sample signature':'Sample photo'
 fileText.innerHTML='<em>Upload '+(mode?'signature':'photo')+'</em> or drag & drop<small>JPG, PNG or WebP</small>'
 if(sources[mode]){fileText.innerHTML='<em>Replace image</em><small></small>';fileText.lastChild.textContent=sources[mode].name.slice(0,38)}
}
photo.onclick=()=>setMode(0);signature.onclick=()=>setMode(1);reset.onclick=()=>setMode(mode)
upload.onclick=()=>file.click()
async function loadFile(f){
 if(!f)return
 let m=mode,url=URL.createObjectURL(f),img=new Image()
 try{
 if(!/^image\/(jpeg|png|webp)$/.test(f.type))throw Error()
 img.src=url;await img.decode();sources[m]={img,name:f.name}
 if(m===mode){fileLabel();angle=0;centerImage()}
 }catch{showToast('Choose a valid JPG, PNG or WebP image.')}
 finally{URL.revokeObjectURL(url)}
}
file.onchange=()=>{loadFile(file.files[0]);file.value=''}
document.ondragover=e=>e.preventDefault()
document.ondrop=e=>{e.preventDefault();loadFile(e.dataTransfer.files[0])}
document.onpaste=e=>{if(e.clipboardData.files.length)loadFile(e.clipboardData.files[0])}
function centerImage(){x=y=0;zoom=1;contain=!!mode;render()}
function setCrop(active){
 editing=active;frame.classList.toggle('edit',active);crop.classList.toggle('active',active);crop.lastChild.textContent=active?'Done':'Crop'
}
crop.onclick=()=>setCrop(!editing)
fit.onclick=()=>{x=y=0;zoom=1;contain=true;render()}
left.onclick=()=>{angle=(angle+3)%4;centerImage()}
right.onclick=()=>{angle=(angle+1)%4;centerImage()}
plus.onclick=()=>{zoom=Math.min(30,zoom*1.15);render()}
minus.onclick=()=>{zoom=Math.max(.05,zoom/1.15);render()}
pic.onpointerdown=e=>{pic.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,x,y]}
pic.onpointermove=e=>{if(drag){x=drag[2]+(e.clientX-drag[0])/pic.clientWidth;y=drag[3]+(e.clientY-drag[1])/pic.clientHeight;render()}}
pic.onlostpointercapture=()=>drag=null
function sizePreview(){
 let s=Math.min((stage.clientWidth-40)/pic.width,(stage.clientHeight-52)/pic.height)
 frame.style.width=pic.width*s+'px';frame.style.height=pic.height*s+'px'
}
new ResizeObserver(sizePreview).observe(stage)
function render(){
 clearTimeout(timer);let current=++job;result=null;download.disabled=!!sources[mode];error.textContent='';bytes.textContent='—'
 const [a,b,k,d]=values()
 const w=Math.round(pixels(0,d)+1e-9),h=Math.round(pixels(1,d)+1e-9)
 const label=units[0].value===units[1].value?a+' × '+b+' '+units[0].value:a+' '+units[0].value+' × '+b+' '+units[1].value
 spec.textContent=presetName.textContent==='Custom size'?'':label+' · '+k+' KB · '+d+' DPI'
 dims.textContent='—'
 units.forEach(select=>select.disabled=!validDpi(d))
 if(!validDpi(d)){error.textContent='Enter a whole DPI between 1 and 65535 to convert units.';return}
 if(!(a>0&&b>0&&k>0)){error.textContent='Enter a positive width, height and file size.';return}
 if(units.some((select,i)=>select.value==='px'&&!Number.isInteger(inputs[i].valueAsNumber))){
  error.textContent='Enter whole numbers for pixel dimensions.';return
 }
 if(!(w>=1&&h>=1&&w*h<=16000000&&Math.max(w,h)<=8192)){
  error.textContent='Output must be at least 1 px per side, at most 8192 px per side and 16 MP total.';return
 }
 dims.textContent=w+' × '+h+' px'
 let img=sources[mode]?.img||samples[mode]
 if(!img.naturalWidth)return
 pic.width=w;pic.height=h;sizePreview()
 let iw=angle%2?img.height:img.width,ih=angle%2?img.width:img.height
 let s=(contain?Math.min:Math.max)(w/iw,h/ih)*zoom
 function clamp(v,t){let l=Math.abs(t-1)/2;return Math.max(-l,Math.min(l,v))}
 x=clamp(x,iw*s/w);y=clamp(y,ih*s/h)
 ctx.fillStyle='white';ctx.fillRect(0,0,w,h);ctx.translate(w*(.5+x),h*(.5+y));ctx.rotate(angle*Math.PI/2);ctx.imageSmoothingQuality='high'
 ctx.drawImage(img,-img.width*s/2,-img.height*s/2,img.width*s,img.height*s)
 timer=setTimeout(()=>encode(current,k*1024,d),85)
}
async function encode(id,max,dpi){
 let low=0,high=1,best
 for(let j=0;j<10;j++){
 let q=j===0?1:j===1?0:(low+high)/2
 let blob=await new Promise(ok=>pic.toBlob(ok,'image/jpeg',q))
 if(id!==job)return
 if(blob&&blob.size<=max){best=blob;low=q;if(q===1)break}
 else{high=q;if(q===0)break}
 }
 if(!best){error.textContent='Increase the KB limit or reduce the dimensions.';return}
 const data=new Uint8Array(await best.arrayBuffer())
 if(id!==job)return
 if(String.fromCharCode(...data.slice(6,10))==='JFIF'){
 data.set([1,dpi>>8,dpi&255,dpi>>8,dpi&255],13)
 result=new Blob([data],{type:'image/jpeg'})
 }else result=new Blob([data.slice(0,2),new Uint8Array([255,224,0,16,74,70,73,70,0,1,1,1,dpi>>8,dpi&255,dpi>>8,dpi&255,0,0]),data.slice(2)],{type:'image/jpeg'})
 if(result.size>max){error.textContent='Increase the size limit slightly.';return}
 bytes.textContent=(result.size/1024).toFixed(1)+' KB';download.disabled=false
}
const recentPanel=document.getElementById('recentPanel')
const recentList=document.getElementById('recentList')
const recentHint=document.getElementById('recentHint')
const recentLimit=6
let recentItems=[],recentURLs=[],recentDB
function saveJPEG(item){
 const link=document.createElement('a')
 const url=URL.createObjectURL(item.blob)
 link.href=url
 link.download=item.name
 link.click()
 setTimeout(()=>URL.revokeObjectURL(url),30000)
}
function showRecent(){
 recentURLs.forEach(url=>URL.revokeObjectURL(url))
 recentURLs=[]
 recentList.replaceChildren()
 recentPanel.hidden=!recentItems.length
 recentHint.textContent=recentDB?'Last 6 JPEGs saved in this browser. Clear them on shared devices.':'Available in this tab until you close or reload it.'
 for(const item of recentItems){
  const card=document.createElement('article')
  card.innerHTML='<img alt=""><div><b></b><small></small><button class="again">Download again</button></div><button class="forget" title="Remove from history">×</button>'
  const url=URL.createObjectURL(item.blob)
  recentURLs.push(url)
  card.querySelector('img').src=url
  card.querySelector('b').textContent=item.kind+' · '+item.width+' × '+item.height+' px'
  card.querySelector('small').textContent=(item.blob.size/1024).toFixed(1)+' KB · '+item.dpi+' DPI'
  card.querySelector('.again').onclick=()=>saveJPEG(item)
  const forget=card.querySelector('.forget')
  forget.setAttribute('aria-label','Remove '+item.name+' from history')
  forget.onclick=()=>changeRecent(items=>items.filter(other=>other.id!==item.id))
  recentList.append(card)
 }
}
function openHistory(){
 return new Promise((resolve,reject)=>{
  const req=indexedDB.open('imgresizer-downloads',1)
  req.onupgradeneeded=()=>req.result.createObjectStore('images',{keyPath:'id'})
  req.onerror=req.onblocked=()=>reject()
  req.onsuccess=()=>resolve(req.result)
 })
}
function updateHistory(transform){
 return new Promise((resolve,reject)=>{
  const tx=recentDB.transaction('images',transform?'readwrite':'readonly')
  const table=tx.objectStore('images')
  const request=table.getAll()
  let next
  request.onsuccess=()=>{
   const previous=request.result.sort((a,b)=>b.time-a.time)
   next=transform?transform(previous):previous
   if(transform){
    for(const old of previous)if(!next.some(item=>item.id===old.id))table.delete(old.id)
    for(const item of next)if(!previous.some(old=>old.id===item.id))table.put(item)
   }
  }
  tx.oncomplete=()=>resolve(next)
  tx.onabort=()=>reject()
 })
}
let recentQueue=openHistory().then(async db=>{
 recentDB=db
 recentItems=await updateHistory()
 showRecent()
}).catch(()=>{recentDB=null})
function changeRecent(transform){
 recentQueue=recentQueue.then(async()=>{
  try{
   recentItems=recentDB?await updateHistory(transform):transform(recentItems)
  }catch{
   recentDB=null
   recentItems=transform(recentItems)
   alert('Browser storage unavailable. Changes will only apply to this tab.')
  }
  showRecent()
 })
}
document.getElementById('clearRecent').onclick=()=>changeRecent(()=>[])
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden&&recentDB)recentQueue=recentQueue.then(async()=>{
  recentItems=await updateHistory()
  showRecent()
 }).catch(()=>{recentDB=null;showRecent()})
})
download.onclick=()=>{
 if(!sources[mode]?.img){
  showToast(mode?'Please upload a signature first.':'Please upload a photo first.')
  return
 }
 if(download.disabled||!result)return
 const kind=mode?'Signature':'Photo'
 const item={id:crypto.randomUUID(),time:Date.now(),blob:result,width:pic.width,height:pic.height,dpi:inputs[3].valueAsNumber,kind,
 name:'IMGResizer-'+kind.toLowerCase()+'-'+pic.width+'x'+pic.height+'.jpg'}
 saveJPEG(item)
 changeRecent(items=>[item,...items].slice(0,recentLimit))
}
const samples=['portrait.svg','signature.svg'].map(src=>{let img=new Image();img.onload=()=>render();img.src=src;return img})
setMode(0)

document.getElementById('copyrightYear').textContent = new Date().getFullYear()

document.querySelectorAll('[data-example]').forEach(button=>{
 button.onclick=()=>{
  const [kind,index]=button.dataset.example.split('-').map(Number)
  setMode(kind)
  selectRow(presetsData[kind][index])
  document.getElementById('resizer').scrollIntoView()
  upload.focus({preventScroll:true})
 }
})

document.querySelector('.tabs').addEventListener('keydown',e=>{
 if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return
 e.preventDefault()
 const next=e.key==='Home'?0:e.key==='End'?1:1-mode
 if(next!==mode)setMode(next)
 ;[photo,signature][next].focus()
})
