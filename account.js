const scope='hiyori:'+location.pathname.replace(/index\.html$/,'')+':'
const guestMode=new URLSearchParams(location.search).get('mode')==='guest'
const guestPrefix=scope+'guest.'
const studyStore=guestMode?sessionStorage:localStorage
const configured=/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(cloudURL)&&/^sb_publishable_[\w-]+$/.test(publicKey)
let client,account,signedIn=false,studyKey,inkPrefix,loginNotice=''
const localKey=scope+'local'
async function signIn(){
 if(!client)return alert('請先在 config.js 設定 Supabase 專案網址與公開金鑰。')
 try{
  const {error}=await client.auth.signInWithOAuth({provider:'google',options:{
   redirectTo:new URL('./',location.href).href,queryParams:{prompt:'select_account'}
  }})
  if(error)throw error
 }catch{toast('無法登入，請確認網路及 Google 登入設定。')}
}
async function signOut(){
 if(!confirm('登出這台裝置？此瀏覽器會保留帳號的離線快取。'))return
 try{
  await syncNow()
  if((busy||queued||cloudStatus!=='已同步')&&!confirm('還有紀錄未確認同步。要先登出，稍後用同一帳號繼續嗎？'))return
  const {error}=await client.auth.signOut({scope:'local'})
  if(error)throw error
  location.reload()
 }catch{toast('登出未完成，請檢查網路後重試。')}
}
async function bootStudy(){
 const query=new URLSearchParams(location.search)
 const code=query.get('code')
 if(!guestMode&&(code||query.has('error')||location.hash.includes('error='))){
  history.replaceState(null,'',location.pathname)
  loginNotice='Google 登入未完成，請在原瀏覽器重試。'
 }
 if(!guestMode&&configured){
  try{
   client=window.supabase.createClient(cloudURL,publicKey,{auth:{
    flowType:'pkce',detectSessionInUrl:false,persistSession:true,autoRefreshToken:true,
    storageKey:scope+cloudURL+':google'
   }})
   if(code){
    const {error}=await client.auth.exchangeCodeForSession(code)
    if(error)throw error
    loginNotice=''
   }
   const {data,error}=await client.auth.getSession()
   if(error)throw error
   account=data.session
   signedIn=!!account?.user?.id
   client.auth.onAuthStateChange((event,session)=>{
    if(event!=='INITIAL_SESSION'&&session?.user?.id!==account?.user?.id)location.reload()
   })
  }catch{loginNotice='登入未完成，現在使用本機模式。請檢查網路及登入設定。'}
 }else if(!guestMode&&(cloudURL||publicKey))loginNotice='請檢查 config.js 的網址與 Publishable key。'
 studyKey=guestMode?guestPrefix+'progress':signedIn?scope+cloudURL+':'+account.user.id:localKey
 inkPrefix=studyKey+'.cardInk.'
 const appScript=document.createElement('script')
 appScript.src='app.js?v=travel1'
 appScript.onerror=()=>{document.querySelector('main').textContent='程式載入失敗，請重新整理。'}
 document.body.append(appScript)
}
async function progressRequest(options={}){
 if(!signedIn)throw Error()
 const {data:auth,error}=await client.auth.getSession()
 if(error||auth.session?.user.id!==account.user.id)throw Error('session')
 const headers={apikey:publicKey,Authorization:'Bearer '+auth.session.access_token,'Content-Type':'application/json',Prefer:'return=representation'}
 const url=cloudURL+'/rest/v1/hiyori_progress'
 const signal=options.signal||AbortSignal.timeout(15000)
 if(!options.body){
  const filter='&user_id=eq.'+account.user.id
  const version=options.headers?.['x-version']
  if(version){
   const check=await fetch(url+'?select=version'+filter,{headers,signal,cache:'no-store'})
   if(!check.ok)throw Error()
   if((await check.json())[0]?.version===version)return new Response(null,{status:204})
  }
  const r=await fetch(url+'?select=data,version'+filter,{headers,signal,cache:'no-store'})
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

