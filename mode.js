function modeBar(){
 const action=guestMode?btn('返回個人學習','switchStudyMode(false)','flat mode-action','user-round'):btn('訪客練習','switchStudyMode(true)','flat mode-action','users')+(signedIn?btn('登出','signOut()','flat mode-action'):cloudURL&&publicKey?btn('雲端登入','signIn()','flat mode-action'):'')
 const copy=(!guestMode&&!signedIn&&page==='home'&&!studyStore.getItem(studyKey)?btn('還原舊站紀錄','showPrivateRestore()','flat mode-action','upload'):'')+btn('複製訪客連結','copyGuestLink()','flat mode-action','link')
 return '<div class="mode-bar '+(guestMode?'is-guest':'')+'"><div class="mode-inner"><span class="mode-label">'+ic(guestMode?'users':'user-round')+'<b>'+(guestMode?'訪客模式':'個人模式')+'</b><span>'+(guestMode?'僅保留在本分頁，不影響個人紀錄':''+(signedIn?esc(account.user.email):'僅儲存在此瀏覽器')+'')+'</span></span><div class="mode-actions">'+action+copy+'</div></div></div>'
}
function switchStudyMode(toGuest){
 if(toGuest===guestMode)return

 const url=new URL(location.href)
 if(toGuest)url.searchParams.set('mode','guest');else url.searchParams.delete('mode')
 // Full navigation discards in-memory notes, ink, audio and cloud state.
 location.assign(url.href)
}
async function copyGuestLink(){
 const url=new URL('./',location.href);url.searchParams.set('mode','guest')
 try{await navigator.clipboard.writeText(url.href);toast('已複製訪客連結')}catch{pop('訪客練習連結','<p>複製下方網址分享。能否開啟仍取決於網站的分享權限。</p><input type="text" readonly value="'+esc(url.href)+'" onclick="this.select()">')}
}
function resetGuestProgress(){
 if(!guestMode||!confirm('清除本分頁的所有訪客學習紀錄及手寫筆跡？個人紀錄不會受到影響。'))return
 for(let i=studyStore.length-1;i>=0;i--){const key=studyStore.key(i);if(key?.startsWith(guestPrefix))studyStore.removeItem(key)}
 location.reload()
}
