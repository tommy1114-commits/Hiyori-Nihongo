const cloudURL=''
const publicKey=''
const scope='hiyori:'+location.pathname.replace(/index\.html$/,'')+':'
const guestMode=new URLSearchParams(location.search).get('mode')==='guest'
const accountKey=scope+cloudURL+':session'
const account=!guestMode&&cloudURL&&publicKey&&JSON.parse(sessionStorage.getItem(accountKey)||'null')
const signedIn=!!account
const guestPrefix=scope+'guest.'
const studyStore=guestMode?sessionStorage:localStorage
const studyKey=guestMode?guestPrefix+'progress':scope+(signedIn?cloudURL+':'+account.user.id:'local')
const inkPrefix=studyKey+'.cardInk.'
async function authRequest(path,body){
 const r=await fetch(cloudURL+'/auth/v1/'+path,{method:'POST',headers:{apikey:publicKey,'Content-Type':'application/json'},body:JSON.stringify(body)})
 if(!r.ok)throw Error()
 return r.json()
}
async function signIn(){
 const email=prompt('輸入電子郵件以接收登入驗證碼。登入後使用獨立進度，若需搬移本機資料請先匯出 JSON。')?.trim()
 if(!email)return
 try{
  await authRequest('otp',{email,create_user:true})
  const token=prompt('請輸入信箱收到的驗證碼')?.trim()
  if(!token)return
  const session=await authRequest('verify',{email,token,type:'email'})
  if(!session.user?.id||!session.access_token)throw Error()
  sessionStorage.setItem(accountKey,JSON.stringify(session))
  location.reload()
 }catch{toast('登入失敗，請確認信箱、驗證碼或網路。')}
}
async function signOut(){
 if(!confirm('登出此分頁？此裝置仍保留帳號的離線紀錄。'))return
 sessionStorage.removeItem(accountKey)
 try{await fetch(cloudURL+'/auth/v1/logout?scope=local',{method:'POST',headers:{apikey:publicKey,Authorization:'Bearer '+account.access_token},signal:AbortSignal.timeout(4000)})}finally{location.reload()}
}
let refreshing
async function progressRequest(options={}){
 if(!signedIn||sessionStorage.getItem(accountKey)===null)throw Error()
 if(account.expires_at*1000<Date.now()+60000){
  refreshing??=authRequest('token?grant_type=refresh_token',{refresh_token:account.refresh_token}).finally(()=>refreshing=null)
  const next=await refreshing
  if(next.user.id!==account.user.id||!sessionStorage.getItem(accountKey))throw Error()
  Object.assign(account,next)
  sessionStorage.setItem(accountKey,JSON.stringify(account))
 }
 const headers={apikey:publicKey,Authorization:'Bearer '+account.access_token,'Content-Type':'application/json',Prefer:'return=representation'}
 const url=cloudURL+'/rest/v1/hiyori_progress'
 const signal=options.signal||AbortSignal.timeout(15000)
 if(!options.body){
  const r=await fetch(url+'?select=data,version&user_id=eq.'+account.user.id,{headers,signal,cache:'no-store'})
  if(!r.ok)throw Error()
  return Response.json((await r.json())[0]||{version:null,data:null})
 }
 const {version,data}=JSON.parse(options.body)
 const body=JSON.stringify({user_id:account.user.id,version:crypto.randomUUID(),data})
 const r=await fetch(url+(version?'?user_id=eq.'+account.user.id+'&version=eq.'+version:''),{method:version?'PATCH':'POST',headers,signal,body})
 if(!r.ok)return r
 const row=(await r.json())[0]
 return row?Response.json({version:row.version}):new Response(null,{status:409})
}
function collectInk(){
 return Object.fromEntries(Object.keys(studyStore).filter(k=>k.startsWith(inkPrefix)).map(k=>[k.slice(inkPrefix.length),studyStore.getItem(k)]))
}
function importProgress(b){
 const ink=b.cardInk||{}
 delete b.cardInk
 if(!Object.values(ink).every(v=>typeof v==='string'))throw Error()
 const before=collectInk(),raw=studyStore.getItem(studyKey)
 studyStore.setItem(studyKey+'.beforeImport',JSON.stringify({...db,cardInk:before}))
 try{
  for(const [key,value] of Object.entries(ink))studyStore.setItem(inkPrefix+key,value)
  studyStore.setItem(studyKey,JSON.stringify(b))
 }catch(e){
  for(const key of Object.keys(ink))studyStore.removeItem(inkPrefix+key)
  for(const [key,value] of Object.entries(before))studyStore.setItem(inkPrefix+key,value)
  throw e
 }
 location.reload()
}
