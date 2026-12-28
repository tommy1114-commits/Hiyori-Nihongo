// Use only after the user selects their own snapshot.json in the new site.
function restoreHiyori(snapshot, storage) {
  const {local,cloud}=snapshot
  const db=JSON.parse(local.hiyori)
  const {size,voice,rate,hide,hideTr,batch,...progress}=db
  if(!db.courses || !Array.isArray(db.marks) || JSON.stringify(progress)!==JSON.stringify(cloud.data))
    throw Error('本機與雲端備份不一致，請人工核對')
  const keys=Object.keys(local).filter(k=>k==='hiyori'||k==='hiyori.beforeMigration'||k==='hiyori.beforeCloud'||k.startsWith('hiyori.cardInk.'))
  if(keys.some(k=>storage.getItem(k)!==null)||storage.getItem('hiyori.cloud')!==null)throw Error('目標已有紀錄，取消匯入')
  const written=[]
  try {
    for(const key of keys){
      storage.setItem(key,local[key])
      written.push(key)
      if(storage.getItem(key)!==local[key])throw Error('寫入未通過驗證')
    }
  }catch(e){for(const k of written)storage.removeItem(k);throw e}
  return db
}


// Read only snapshot.json and the checksum manifest. Never execute archive code.
async function readPrivateBackup(file){
 if(file.size>32*1024*1024)throw Error()
 if(/\.json$/i.test(file.name))return JSON.parse(await file.text())
 const bytes=new Uint8Array(await file.arrayBuffer()),view=new DataView(bytes.buffer)
 const u16=i=>view.getUint16(i,true),u32=i=>view.getUint32(i,true)
 const decode=b=>new TextDecoder('utf-8',{fatal:true}).decode(b)
 let end=bytes.length-22
 while(end>=0&&u32(end)!==0x06054b50)end--
 if(end<0||u16(end+10)>100)throw Error()
 const entries=new Map()
 for(let i=0,pos=u32(end+16);i<u16(end+10);i++){
  if(u32(pos)!==0x02014b50)throw Error()
  const name=decode(bytes.subarray(pos+46,pos+46+u16(pos+28)))
  if(entries.has(name))throw Error()
  entries.set(name,pos)
  pos+=46+u16(pos+28)+u16(pos+30)+u16(pos+32)
 }
 async function extract(name){
  const p=entries.get(name)
  if(p===undefined)throw Error()
  const h=u32(p+42),method=u16(p+10),size=u32(p+24)
  if(u32(h)!==0x04034b50||size>16*1024*1024||![0,8].includes(method))throw Error()
  const start=h+30+u16(h+26)+u16(h+28)
  const src=bytes.subarray(start,start+u32(p+20))
  if(!method&&src.length===size)return src
  const output=new Uint8Array(size)
  let offset=0
  const stream=new Blob([src]).stream().pipeThrough(new DecompressionStream('deflate-raw'))
  await stream.pipeTo(new WritableStream({write(chunk){output.set(chunk,offset);offset+=chunk.length}}))
  if(offset!==size)throw Error()
  return output
 }
 const raw=await extract('snapshot.json')
 const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',raw)),x=>x.toString(16).padStart(2,'0')).join('')
 const manifest=decode(await extract('SHA256SUMS.txt'))
 if(!manifest.split(/\r?\n/).some(line=>line.toLowerCase().trim()===digest+'  snapshot.json'))throw Error()
 return JSON.parse(decode(raw))
}
function showPrivateRestore(){
 pop('還原舊站紀錄','<p>請選擇自己的 Hiyori-Private ZIP 或 snapshot.json。只在此瀏覽器讀取，不會上傳。已有進度時會停止還原。</p><label>私人備份 <input style="max-width:100%" type="file" accept=".zip,.json" onchange="restorePrivate(this)"></label><p id="restoreStatus" role="status"></p>')
}
async function restorePrivate(input){
 const file=input.files[0],status=document.getElementById('restoreStatus')
 if(!file||guestMode||signedIn)return
 input.disabled=true
 try{
  const snapshot=await readPrivateBackup(file)
  const data=JSON.parse(snapshot.local.hiyori)
  if(!L[data.last[0]]||!Array.isArray(data.marks)||!data.days||!data.courses)throw Error()
  if(!confirm('還原至本機個人模式？第 '+(data.last[0]+1)+' 課，收藏與標記 '+data.marks.length+' 筆，學習 '+Object.keys(data.days).length+' 天。'))return
  const key=k=>studyKey+k.slice('hiyori'.length)
  const commit=()=>{
   if(Object.keys(studyStore).some(k=>k===studyKey||k.startsWith(studyKey+'.')))throw Error('occupied')
   restoreHiyori(snapshot,{
    getItem:k=>studyStore.getItem(key(k)),
    setItem:(k,v)=>studyStore.setItem(key(k),v),
    removeItem:k=>studyStore.removeItem(key(k))
   })
  }
  if(navigator.locks)await navigator.locks.request(studyKey,commit)
  else commit()
  location.reload()
 }catch(e){
  status.textContent=e.message==='occupied'?'此瀏覽器已有個人紀錄，未覆蓋。請改用空白的瀏覽器設定檔。':'還原失敗。請確認檔案完整、本機與雲端紀錄一致且儲存空間足夠。可解壓後選取 snapshot.json 重試。'
 }finally{input.disabled=false;input.value=''}
}
