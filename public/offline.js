(()=>{
 const root=document.documentElement,toggle=document.querySelector('#appearance')
 const install=document.querySelector('#install'),info=document.querySelector('#installInfo'),action=document.querySelector('#installAction'),state=document.querySelector('#offlineState')
 function theme(dark){
  root.dataset.theme=dark?'dark':'light'
  toggle.title='Switch to '+(dark?'light':'dark')+' mode'
  toggle.setAttribute('aria-label',toggle.title)
  document.querySelector('meta[name="theme-color"]').content=dark?'#10111a':'#ffffff'
 }
 theme(root.dataset.theme==='dark')
 toggle.onclick=()=>{
  theme(root.dataset.theme!=='dark')
  try{localStorage.setItem('snapfit-theme',root.dataset.theme)}catch{}
 }
 let promptEvent
 window.addEventListener('beforeinstallprompt',e=>{
  e.preventDefault()
  promptEvent=e
  action.textContent='Install app'
 })
 window.addEventListener('appinstalled',()=>{info.close();install.hidden=true;install.style.display='none'})
 install.onclick=()=>info.showModal()
 action.onclick=async()=>{
  info.close()
  if(!promptEvent)return
  const event=promptEvent
  promptEvent=null
  action.textContent='Got it'
  try{await event.prompt()}catch{info.showModal()}
 }
 const unavailable=()=>state.textContent='Offline storage is unavailable. Open SnapFit online in a supported browser and allow site storage.'
 if('serviceWorker' in navigator){
  navigator.serviceWorker.register('./sw.js').then(reg=>{
   const worker=reg.installing||reg.waiting||reg.active
   if(worker)worker.addEventListener('statechange',()=>{if(worker.state==='redundant'&&!reg.active)unavailable()})
   return navigator.serviceWorker.ready
  }).then(()=>{state.textContent='Ready for offline use on this device.'}).catch(unavailable)
 }else unavailable()
})()
