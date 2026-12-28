function combine(old,incoming){
 const key=incoming.legacy.state.updatedAt
 if(old.migrated===key)return old
 if(old.migrated)throw Error('已有其他匯入版本，請先備份。')
 const merged=structuredClone(old)
 const union=(a,b)=>[...new Set([...a,...b])]
 merged.legacy=incoming.legacy
 merged.migrated=key
 merged.draft={...incoming.draft,...old.draft}
 merged.ink={...incoming.ink,...old.ink}
 merged.history=structuredClone(incoming.history)
 for(const [id,entries] of Object.entries(old.history||{}))merged.history[id]=[...(merged.history[id]||[]),...entries]
 for(const [date,count] of Object.entries(incoming.days))merged.days[date]=Math.max(count,merged.days[date]||0)
 for(const m of incoming.marks){
   let mark=structuredClone(m)
   while(merged.marks.some(x=>x.uid===mark.uid))mark.uid++
   merged.marks.push(mark)
 }
 const active=Object.entries(old.courses).some(([i,c])=>c.read.length||c.queue.length<L[i].cards.length||Object.keys(c.answers).length||Object.keys(c.talk).length)
 if(!active)for(const field of ['last','rate','voice','hide','hideTr','batch','size'])merged[field]=incoming[field]
 for(const [i,b] of Object.entries(incoming.courses)){
   const a=old.courses[i]
   if(!a){merged.courses[i]=b;continue}
   const c=merged.courses[i]
   c.read=union(a.read,b.read)
   c.known=union(a.known||[],b.known)
   c.queue=a.queue.length===L[i].cards.length?b.queue:a.queue.filter(j=>b.queue.includes(j))
   c.weak=union(a.weak,b.weak.filter(j=>!a.memory[j]))
   c.memory={...b.memory,...a.memory}
   c.talk={...b.talk,...a.talk}
   c.answers={...b.answers,...a.answers}
   if(!a.read.length)c.at[0]=b.at[0]
   if(!Object.keys(a.talk).length)c.at[2]=b.at[2]
   if(!Object.keys(a.answers).length)c.at[3]=b.at[3]
   if(a.queue.length===L[i].cards.length)c.session=b.session
   for(let [j,ans] of Object.entries(a.answers)){
     let q=Q[+i*10+(+j)].qid
     if(!old.history?.[q]) (merged.history[q]??=[]).push({answer:ans.value,ok:ans.ok,day:'本站匯入前'})
   }
 }
 merged.wrong={...incoming.wrong,...old.wrong}
 return merged
}
function migrate(data){
 if(guestMode)return
 const raw=localStorage.getItem(studyKey)
 const before=raw?JSON.parse(raw):db
 const merged=combine(before,data)
 if(merged===before){toast('這份紀錄已合併，沒有重複加入。');return}
 if(raw)localStorage.setItem(studyKey+'.beforeMigration',raw)
 localStorage.setItem(studyKey,JSON.stringify(merged))
 db=merged;pendingSync();modal.close();go('home')
 pop('學習紀錄已合併','<p>原有紀錄已保留。可在收藏查看標記、舊版批改與筆記，在複習查看已訂正的錯題。</p>'+btn('查看學習紀錄','modal.close();archivePage()','primary'))
}
function recordAnswer(a,value,ok){
 const histories=db.history??={}
 ;(histories[a.qid]??=[]).push({day:day(),answer:value,ok})
}
function historyList(mistakesOnly){
 const html=Q.map((a,i)=>{
  const h=db.history?.[a.qid]
  if(!h?.length||mistakesOnly&&!h.some(x=>!x.ok))return ''
  return '<div class="line">'+row(tag('第 '+a.lesson+' 課 · 第 '+(i%10+1)+' 題'),tag(h.at(-1).ok?h.some(x=>!x.ok)?'已訂正':'答對':'待訂正'))+'<p>'+esc(a.question)+'</p>'+h.map(x=>'<div class="'+(x.ok?'good':'bad')+'"><small>'+esc(x.day)+'</small>　'+(x.ok?'✓':'×')+' '+esc(x.answer)+'</div>').join('')+btn('再練習','lesson('+Math.floor(i/10)+',3,'+i%10+');retry()','flat','refresh-cw')+'</div>'
 }).join('')
 return html?box('<h2>'+(mistakesOnly?'歷次錯題':'測驗作答紀錄')+'</h2>'+html):''
}
function archiveLink(){return db.legacy?btn('舊版學習紀錄','archivePage()','wide','archive'):''}
function archivePage(){
 stop();page='stars';head()
 const f=db.legacy,s=f.state
 let records=Object.entries(s.lessons).map(([id,a])=>{
  let i=+id-1
  return box('<h2>第 '+esc(id)+' 課　'+titles[i]+'</h2><p>講義已讀 '+a.lectureSeen.length+' 個重點 · 會話 '+a.turn+' 回合</p><p>第 '+esc(a.cardRound.roundNo)+' 輪已答 '+a.cardRound.answered.length+' 張 · 待加強 '+a.cardRound.reinforce.length+' 張</p><details><summary>原課已熟悉字卡（'+a.known.length+'）</summary>'+a.known.map(j=>'<p>'+esc(L[i].cards[j].japanese)+'　'+esc(L[i].cards[j].chinese)+'</p>').join('')+'</details><details><summary>我的會話回答</summary>'+Object.entries(a.self).map(([j,v])=>'<p>'+esc(L[i].talks[j].partner)+'</p><div class="box">'+esc(v)+'</div>').join('')+'</details>')
 }).join('')
 let vocab=Object.entries(s.vocab).map(([id,v])=>{
   let a=L.flatMap(x=>x.cards).find(x=>x.id===id.split(':').at(-1))
   return '<div class="line">'+row('<b>'+esc(a?.japanese||id)+'</b>',tag(esc(v.familiarity)))+'<small>答對 '+esc(v.correct)+' 次 · 答錯 '+esc(v.wrong)+' 次 · 原複習日 '+esc(v.due)+'</small></div>'
 }).join('')
 let ai=f.aiRecords.map((a,i)=>{
   const o=a.output,c=o.correction
   return '<section class="card stack" id="record'+i+'">'+row(tag('第 '+esc(a.lessonId)+' 課'),'<small>'+esc(a.createdAt.slice(0,10))+'</small>')+'<h3>'+esc(o.title)+'</h3><p>'+esc(a.input)+'</p><div class="note">'+para('ai'+i,ruby(o.reply))+'</div><details><summary>修正說明與延伸練習</summary><p>'+ruby(c.fixed)+'</p><p>'+ruby(c.explanationZh)+'</p><p>'+ruby(o.nextTask)+'</p>'+o.newGrammar.map(g=>'<p>'+ruby(g.pattern)+'</p><p>'+ruby(g.explanationZh)+'</p><p>'+ruby(g.example)+'</p>').join('')+o.questions.map(q=>'<p>'+ruby(q.question)+'</p><p>'+esc(q.options.join(' ／ '))+'</p><b>'+ruby(q.answer)+'</b><p>'+ruby(q.explanationZh)+'</p>').join('')+'</details></section>'
 }).join('')
 main.innerHTML='<div class="stack">'+row('<h1>舊版學習紀錄</h1>',btn('返回收藏',"go('stars')"))+'<small>匯入時的紀錄快照。最新進度請看課程，測驗紀錄包含匯入後的作答。</small>'+records+box('<h2>單字熟悉度</h2>'+vocab)+historyList(false)+box('<h2>手寫草稿</h2>'+Object.entries(s.handwriting).map(([id,x])=>'<p>'+esc(id)+'　'+esc(x.text)+'</p>').join(''))+'<h2>歷次 AI 批改</h2>'+ai+'</div>'
 restoreMarks(true);icons();scrollTo(0,0)
}
function openSaved(m){
 if(/^ai\d+$/.test(m.id))archivePage()
 else if(m.id.startsWith('card')){lesson(m.n,1);cardView=m.k;flip=true;render();return true}
 else return false
 const el=$('[data-uid="'+m.uid+'"]')
 el?.scrollIntoView({block:'center'})
 el?.animate([{background:'orange'},{background:'#ffec87'}],{duration:900,iterations:2})
 return true
}
function cardStatus(j){
 const v=p.memory[j],label=v?.familiarity||(p.weak.includes(j)?'待加強':v?.stage>=0?'熟悉':p.known?.includes(j)?'原課已熟悉':'')
 const kind=label==='不熟'?'again':label==='不太熟'?'hard':label==='熟悉'||label==='記住了'?'good':''
 return label?'<span class="tag '+(kind?'grade-tag-'+kind:'')+'">'+esc(label==='熟悉'?'記住了':label)+'</span>':''
}
