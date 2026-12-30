// PostgreSQL jsonb can reorder object fields; array order is significant.
function eq(x,y){
 if(x===y)return true
 if(!x||!y||typeof x!=='object'||typeof y!=='object'||Array.isArray(x)!==Array.isArray(y))return false
 const keys=Object.keys(x)
 return keys.length===Object.keys(y).length&&keys.every(k=>Object.hasOwn(y,k)&&eq(x[k],y[k]))
}
function mergeData(base,here,there){
 if(!there)return here
 if(eq(here,base))return there
 if(eq(base,there)||eq(here,there))return here
 const union=(a,b)=>[...new Set([...a,...b])]
 function join(b,a,c,key){
  if(eq(a,b)||eq(a,c))return c
  if(eq(c,b))return a
  if(key==='marks'){
   const index=arr=>Object.fromEntries((arr||[]).map(x=>[x.uid,x]))
   const x=index(b),y=index(a),z=index(c),items=[]
   for(const id of union(Object.keys(y),Object.keys(z))){
     if(eq(y[id],x[id])){if(z[id])items.push(z[id]);continue}
     if(y[id])items.push(y[id])
     if(z[id]&&!eq(z[id],x[id])&&!eq(y[id],z[id]))items.push(y[id]?{...z[id],uid:Date.now()+items.length}:z[id])
   }
   return items
  }
  if(Array.isArray(a)&&Array.isArray(c)){
   if(key==='queue')return a.filter(x=>c.includes(x))
   if(['read','weak','known'].includes(key))return union(a,c).filter(x=>!b?.includes(x)||a.includes(x)&&c.includes(x))
   if(key==='at')return a.map((v,i)=>v===(b?.[i]??0)?c[i]:v)
   if(key==='historyList'){
    let i=0;while(i<Math.min(a.length,c.length)&&eq(a[i],c[i]))i++
    return c.concat(a.slice(i))
   }
   return a
  }
  if(a&&c&&typeof a==='object'&&typeof c==='object'){
   const d={}
   for(const id of union(Object.keys(a),Object.keys(c))){
     let value=join(b?.[id],a[id],c[id],key==='history'?'historyList':id)
     if(value!==undefined)d[id]=value
   }
   return d
  }
  if(!base&&typeof a==='number'&&typeof c==='number')return Math.max(a,c)
  return a
 }
 const merged=join(base,here,there,'root')
 if(!base) merged.last=there.migrated&&!here.migrated?there.last:here.last
 return merged
}
let busy=false,queued=false,cloudTimer,cloudStatus=guestMode?'訪客模式 · 不同步':'正在同步',cloudBase,cloudVersion,started=false
function cloudLabel(message){
 cloudStatus=message
 document.querySelectorAll('.cloudStatus').forEach(x=>x.textContent=message)
}
function pendingSync(){
 if(guestMode||!started)return
 queued=true;cloudLabel('等待同步');clearTimeout(cloudTimer)
 cloudTimer=setTimeout(syncNow,750)
}
function hasProgress(x){
 return !!(x&&(x.migrated||x.legacy||x.marks?.length||['days','draft','ink','cardInk','history','wrong','enrichment','travel'].some(k=>Object.keys(x[k]||{}).length)||
 x.last?.some(Boolean)||Object.values(x.courses||{}).some(v=>v.read?.length||v.weak?.length||v.at?.some(Boolean)||['memory','answers','talk'].some(k=>Object.keys(v[k]||{}).length))))
}
function localSource(){
 const raw=localStorage.getItem(localKey)
 const source=raw?JSON.parse(raw):null
 if(!source)return null
 const prefix=localKey+'.cardInk.'
 const ink=Object.fromEntries(Object.keys(localStorage).filter(k=>k.startsWith(prefix)&&k!==prefix+'touch').map(k=>[k.slice(prefix.length),localStorage.getItem(k)]))
 if(Object.keys(ink).length)source.cardInk=ink
 return hasProgress(source)?source:null
}
function progressSummary(data){
 return '第 '+(data.last[0]+1)+' 課 · 已讀 '+Object.values(data.courses).reduce((s,c)=>s+c.read.length,0)+' 項 · 收藏與標記 '+data.marks.length+' 筆'
}
function snapshot(){
 const {size,voice,rate,hide,hideTr,batch,...data}=db
 const ink=collectInk()
 delete ink.touch
 if(Object.keys(ink).length)data.cardInk=ink
 return structuredClone(data)
}
function applySnapshot(data){
 const {size,voice,rate,hide,hideTr,batch}=db
 const {cardInk={},...progress}=structuredClone(data)
 const next={...progress,size,voice,rate,hide,hideTr,batch}
 const previous=collectInk()
 const raw=localStorage.getItem(studyKey)
 try{
  for(const [key,value] of Object.entries(cardInk)){
   if(!/^\d+-\d+$/.test(key)||typeof value!=='string'||!Array.isArray(JSON.parse(value)))throw Error('ink')
   localStorage.setItem(inkPrefix+key,value)
  }
  localStorage.setItem(studyKey,JSON.stringify(next))
  for(const key of Object.keys(previous))if(key!=='touch'&&!Object.hasOwn(cardInk,key))localStorage.removeItem(inkPrefix+key)
 }catch(e){
  for(const key of Object.keys(cardInk))localStorage.removeItem(inkPrefix+key)
  if(raw===null)localStorage.removeItem(studyKey);else localStorage.setItem(studyKey,raw)
  for(const [key,value] of Object.entries(previous))localStorage.setItem(inkPrefix+key,value)
  throw e
 }
 cardInkCache.clear()
 db=next
 p=state(n)
 if(!modal.open&&!document.querySelector('textarea:focus,.ink canvas:not([hidden]),.card-writing.is-drawing')&&audioPlayer.paused&&!synth?.speaking&&!document.querySelector('#record0')&&!getSelection()?.toString()&&!markDraft&&!markDrag){
  if(page==='lesson'&&t===1){flip=false;batchFromCloud()}
  render()
 }
}
function batchFromCloud(){if(!review)batch=p.session||0}
let offeredLocal=false
async function bringLocal(){
 if(!signedIn||busy)return toast('請等同步完成後再試。')
 if(!localSource())return toast('這個瀏覽器沒有可帶入的本機進度。')
 offeredLocal=false
 await syncNow(true)
}
async function syncNow(manual=false){
 if(!signedIn||!started)return
 if(busy){queued=true;return}
 busy=true;queued=false
 try{
  const headers=cloudVersion?{'x-version':cloudVersion}:{}
  const r=await progressRequest({headers})
  const remote=r.status===204?{version:cloudVersion,data:cloudBase}:await r.json()
  const local=snapshot()
  const empty=!hasProgress(local)&&!hasProgress(remote.data)&&!hasProgress(cloudBase)
  if(manual===true&&!empty)toast('已有帳號進度，未匯入或覆蓋。')
  if(empty){
   const source=!offeredLocal&&localSource()
   if(!source){cloudLabel('已同步');return}
   offeredLocal=true
   if(!confirm('此帳號沒有學習進度。要將本機紀錄複製到以下 Google 帳號嗎？\n'+account.user.email+'\n'+progressSummary(source)+'\n原本的本機資料會保留。取消後可從設定帶入。')){
    cloudLabel('已同步');return
   }
   const {size,voice,rate,hide,hideTr,batch,...progress}=source
   const w=await progressRequest({body:JSON.stringify({version:remote.version,data:progress})})
   if(w.status===409){queued=true;toast('雲端已有更新，已停止搬移。');return}
   if(!w.ok)throw Error('write')
   const version=(await w.json()).version
   if(!eq(local,snapshot())){queued=true;return}
   if(localStorage[studyKey])localStorage[studyKey+'.beforeCloud']=localStorage[studyKey]
   Object.assign(db,{size,voice,rate,hide,hideTr,batch})
   applySnapshot(progress)
   cloudVersion=version;cloudBase=progress
   localStorage[studyKey+'.cloud']=JSON.stringify({version,data:progress})
   toast('已複製本機紀錄，原檔仍保留。')
  }else{
   if(cloudVersion&&!remote.version)throw Error('missing')
   if(document.querySelector('.card-writing.is-drawing,textarea:focus')||markDraft||markDrag){cloudLabel('編輯完成後同步');return}
   const data=mergeData(cloudBase,local,remote.data)
   if(!eq(local,data)){
    if(!localStorage[studyKey+'.beforeCloud'])localStorage[studyKey+'.beforeCloud']=JSON.stringify(db)
    applySnapshot(data)
   }
   let version=remote.version
   if(!eq(data,remote.data)){
    cloudLabel('正在同步')
    const w=await progressRequest({body:JSON.stringify({version,data})})
    if(w.status===409){queued=true;return}
    if(!w.ok)throw Error('write')
    version=(await w.json()).version
   }
   if(version!==cloudVersion)localStorage[studyKey+'.cloud']=JSON.stringify({version,data})
   cloudVersion=version;cloudBase=data
  }
  cloudLabel(queued?'等待同步':'已同步')
 }catch(e){
  cloudLabel(e.name==='QuotaExceededError'?'空間不足，請先匯出備份':e.message==='session'?'請重新登入 Google':'同步未完成，將自動重試')
 }finally{busy=false;if(queued)pendingSync()}
}
function launchSync(){
 if(loginNotice)toast(loginNotice)
 if(!guestMode&&!signedIn){cloudLabel('本機儲存 · 請定期匯出備份');return}
 if(guestMode){cloudLabel('訪客模式 · 不同步');return}
 const cached=JSON.parse(localStorage[studyKey+'.cloud']||'null')
 cloudBase=cached?.data;cloudVersion=cached?.version
 if(!cloudBase){
  if(localStorage[studyKey]&&!localStorage[studyKey+'.beforeCloud'])localStorage[studyKey+'.beforeCloud']=localStorage[studyKey]
  if(!hasProgress(snapshot()))cloudBase=snapshot()
 }
 started=true
 syncNow()
 setInterval(()=>{if(!document.hidden)syncNow()},15000)
 addEventListener('online',syncNow)
 addEventListener('focus',syncNow)
 document.addEventListener('visibilitychange',()=>{if(!document.hidden||queued)syncNow()})
}
const audioPlayer=new Audio()
audioPlayer.setAttribute('playsinline','')
const audioIndex={"Aa0":"a0","Aa1":"a1","Aa2":"a2","Aa3":"a3","Ac0":"c0","Ac1":"c1","Ac10":"c10","Ac11":"c11","Ac12":"c12","Ac13":"c13","Ac14":"c14","Ac15":"c15","Ac16":"c16","Ac17":"c17","Ac18":"c18","Ac19":"c19","Ac2":"c2","Ac20":"c20","Ac21":"c21","Ac22":"c22","Ac23":"c23","Ac24":"c24","Ac25":"c25","Ac26":"c26","Ac27":"c27","Ac28":"c28","Ac29":"c29","Ac3":"c3","Ac4":"c4","Ac45":"c45","Ac46":"c46","Ac47":"c47","Ac48":"c48","Ac49":"c49","Ac5":"c5","Ac50":"c50","Ac51":"c51","Ac52":"c52","Ac53":"c53","Ac54":"c53","Ac55":"c55","Ac56":"c56","Ac57":"c57","Ac58":"c58","Ac59":"c59","Ac6":"c6","Ac7":"c7","Ac8":"c8","Ac9":"c9","Ap0":"p0","Ap1":"p1","Ap2":"p2","Ap3":"p3","Ap4":"p4","Ap5":"p5","At0":"t0","At1":"t1","At2":"t2","At3":"t3","Ba1":"Ba1","Ba2":"Ba2","Ba3":"Ba3","Bc0":"Bc0","Bc1":"Bc1","Bc10":"Bc10","Bc11":"Bc11","Bc12":"Bc12","Bc13":"Bc13","Bc14":"Bc14","Bc15":"Bc15","Bc16":"Bc16","Bc17":"Bc17","Bc18":"Bc18","Bc19":"Bc19","Bc2":"Bc2","Bc20":"Bc20","Bc21":"Bc21","Bc22":"Bc22","Bc23":"Bc23","Bc24":"Bc24","Bc25":"Bc25","Bc26":"Bc26","Bc27":"Bc27","Bc28":"Bc28","Bc29":"Bc29","Bc3":"Bc3","Bc30":"Bc30","Bc31":"Bc31","Bc32":"Bc32","Bc33":"Bc33","Bc34":"Bc34","Bc35":"Bc35","Bc36":"Bc36","Bc37":"Bc37","Bc38":"Bc38","Bc39":"Bc39","Bc4":"Bc4","Bc40":"Bc40","Bc41":"Bc8","Bc42":"Bc42","Bc43":"Bc43","Bc44":"Bc44","Bc45":"Bc45","Bc46":"Bc46","Bc47":"Bc47","Bc48":"Bc48","Bc5":"Bc5","Bc6":"Bc6","Bc7":"Bc7","Bc8":"Bc8","Bc9":"Bc9","Bp0":"Bp0","Bp1":"Bp1","Bp2":"Bp2","Bp3":"Bp3","Bp4":"Bp4","Bt0":"Bt0","Bt1":"Bt1","Bt2":"Bt2","Bt3":"Bt3","Ca0":"Ca0","Ca1":"Ca1","Ca2":"Ca2","Ca3":"Ca3","Cc0":"Cc0","Cc1":"Cc1","Cc10":"Bc27","Cc11":"Cc11","Cc12":"Cc12","Cc13":"Cc13","Cc14":"Cc14","Cc15":"Cc15","Cc16":"Cc16","Cc17":"Cc17","Cc18":"Cc18","Cc19":"Cc19","Cc2":"Cc2","Cc20":"Cc20","Cc21":"Cc21","Cc22":"Cc22","Cc23":"Cc23","Cc24":"Cc24","Cc25":"Cc25","Cc26":"Cc26","Cc27":"Cc27","Cc28":"Cc28","Cc29":"Cc29","Cc3":"Cc3","Cc30":"Cc30","Cc31":"Cc31","Cc32":"Cc32","Cc33":"Cc33","Cc34":"Cc34","Cc35":"Cc35","Cc36":"Cc36","Cc37":"Cc37","Cc38":"Cc38","Cc39":"Cc39","Cc4":"Cc4","Cc40":"Cc40","Cc41":"Cc41","Cc42":"Cc42","Cc43":"Cc43","Cc44":"Cc44","Cc45":"Cc45","Cc46":"Cc46","Cc47":"Cc47","Cc48":"Bc6","Cc49":"Cc49","Cc5":"Cc5","Cc50":"Cc50","Cc51":"Cc51","Cc52":"Cc52","Cc53":"Cc53","Cc54":"Cc54","Cc55":"Cc55","Cc56":"Cc56","Cc57":"Cc57","Cc58":"Cc58","Cc59":"Cc59","Cc6":"Cc6","Cc60":"Cc60","Cc61":"Cc61","Cc62":"Cc62","Cc63":"Cc63","Cc64":"Cc64","Cc65":"Cc61","Cc66":"Cc66","Cc7":"Cc7","Cc8":"Cc8","Cc9":"Cc9","Cp0":"Cp0","Cp1":"Cp1","Cp2":"Cp2","Cp3":"Cp3","Ct0":"Ct0","Ct1":"Ct1","Ct2":"Ct2","Ct3":"Ct3","Da0":"Da0","Da1":"Da1","Da2":"Da2","Da3":"Da3","Dc0":"Dc0","Dc1":"Dc1","Dc10":"Dc10","Dc100":"Dc100","Dc101":"Dc101","Dc11":"Dc11","Dc12":"Dc12","Dc13":"Dc13","Dc14":"Dc14","Dc15":"Dc15","Dc16":"Dc16","Dc17":"Dc17","Dc18":"Dc18","Dc19":"Dc19","Dc2":"Dc2","Dc20":"Dc20","Dc21":"Dc21","Dc22":"Dc22","Dc23":"Dc23","Dc24":"Dc24","Dc25":"Dc25","Dc26":"Dc26","Dc27":"Dc27","Dc28":"Dc28","Dc29":"Dc29","Dc3":"Dc3","Dc30":"Dc30","Dc31":"Dc31","Dc32":"Dc32","Dc33":"Dc33","Dc34":"Dc34","Dc35":"Dc35","Dc36":"Dc36","Dc37":"Dc37","Dc38":"Dc38","Dc39":"Dc39","Dc4":"Dc4","Dc40":"Dc40","Dc41":"Dc41","Dc42":"Dc42","Dc43":"Dc43","Dc44":"Dc44","Dc45":"Dc45","Dc46":"Dc46","Dc47":"Dc47","Dc48":"Dc48","Dc49":"Dc49","Dc5":"Dc5","Dc50":"Dc50","Dc51":"Dc51","Dc52":"Dc52","Dc53":"Dc53","Dc54":"Dc54","Dc55":"Dc55","Dc56":"Dc56","Dc57":"Dc57","Dc58":"Dc58","Dc59":"Dc59","Dc6":"Dc6","Dc60":"Dc60","Dc61":"Dc61","Dc62":"Dc62","Dc63":"Dc63","Dc64":"Bc30","Dc65":"Dc65","Dc66":"Dc66","Dc67":"Dc67","Dc68":"Dc68","Dc69":"Dc69","Dc7":"Dc7","Dc70":"Dc2","Dc71":"Dc3","Dc72":"Dc4","Dc73":"Dc73","Dc74":"Dc5","Dc75":"Dc75","Dc76":"Dc76","Dc77":"Dc77","Dc78":"Dc78","Dc79":"Dc79","Dc8":"Dc8","Dc80":"Dc80","Dc81":"Dc81","Dc82":"Dc82","Dc83":"Dc83","Dc84":"Dc84","Dc85":"Dc85","Dc86":"Dc86","Dc87":"Dc87","Dc88":"Dc88","Dc89":"Dc89","Dc9":"Dc9","Dc90":"Dc90","Dc91":"Dc91","Dc92":"Dc92","Dc93":"Dc93","Dc94":"Dc94","Dc95":"Dc95","Dc96":"Dc96","Dc97":"Dc97","Dc98":"Dc98","Dc99":"Dc99","Dp0":"Dp0","Dp1":"Dp1","Dp2":"Dp2","Dp3":"Dp3","Dp4":"Dp4","Dt0":"Dt0","Dt1":"Dt1","Dt2":"Dt2","Dt3":"Dt3"}
function originalTrack(i,id){return i<4?audioIndex['ABCD'[i]+id]:null}
function audioLabel(id){return originalTrack(n,id)?'男聲音檔':'合成男聲'}
function previewLesson(i){playClip('p0',L[i].points[0].japanesePlain,null,null,true,i)}
const audioPacks=new Map()
function getAudioPack(url){
 if(!audioPacks.has(url)){
  const request=fetch(url.startsWith('voice-')?url+'?v=nemo2':url).then(r=>{if(!r.ok)throw Error('audio');return r.json()}).catch(e=>{audioPacks.delete(url);throw e})
  audioPacks.set(url,request)
  if(audioPacks.size>4)audioPacks.delete(audioPacks.keys().next().value)
 }
 return audioPacks.get(url)
}
async function playClip(item,text,end,el,force=false,lessonNo=0,pack=null){
 const lesson=force?lessonNo:n
 const original=pack?null:originalTrack(lesson,item)
 const file=original||item
 stop()
 const id=token
 let handled=false
 function fail(){
  if(handled||id!==token)return
  handled=true
  toast('音檔無法播放，改用裝置語音')
  speak(text,end,el)
 }
 audioPlayer.onplaying=()=>{if(id===token){el?.classList.add('playing');if($('#diag'))$('#diag').textContent='正在播放第 '+(lesson+1)+' 課男聲音檔'}}
 audioPlayer.onerror=fail
 audioPlayer.onended=()=>{
  if(id!==token)return
  handled=true;el?.classList.remove('playing')
  if($('#diag'))$('#diag').textContent='第 '+(lesson+1)+' 課音檔播放完畢'
  if(end)setTimeout(()=>{if(id===token)end()},800)
 }
 try{
  const tracks=await getAudioPack(pack||(original?'audio.json':'voice-'+L[lesson].id+'.json'))
  if(id!==token)return
  if(!tracks[file+'.mp3'])throw Error()
  audioPlayer.src='data:audio/mpeg;base64,'+tracks[file+'.mp3']
 }catch{fail();return}
 audioPlayer.playbackRate=db.rate
 audioPlayer.play().catch(fail)
}
async function verifyBackup(){
 if(guestMode)return
 const el=$('#cloudCheck')
 el.textContent='正在讀取雲端紀錄…'
 try{
  const r=await progressRequest({cache:'no-store'})
  if(!r.ok)throw Error()
  const {data}=await r.json()
  if(!data){el.textContent='尚未建立雲端備份。若有本機進度，請按「帶入本機紀錄」。';return}
  const count=Object.values(data.courses).reduce((a,b)=>a+b.read.length,0)
  el.textContent=(eq(data,snapshot())?'雲端與本機一致':'雲端與本機有差異')+' · 已讀 '+count+' 個重點，收藏與標記 '+data.marks.length+' 筆'
 }catch{el.textContent='目前無法讀取雲端，請檢查網路或重新登入。'}
}
