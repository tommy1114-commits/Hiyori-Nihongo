// Book numbers and lesson ids are stable. Planned topics never create course state.
const volumes=[
 {label:'第一冊',theme:'日常起步',start:1,end:10},
 {label:'第二冊',theme:'動作與交流',start:11,end:20},
 {label:'第三冊',theme:'描述與表達',start:21,end:30},
 {label:'第四冊',theme:'情境與敬語',start:31,end:40}
]
const upcoming={
 19:'說明原因與求助',20:'許可、指示與禁止',21:'描述人與事物',22:'比較與選擇',23:'願望與需求',24:'能力與可能形',25:'修飾名詞與穿戴',26:'自他動詞與狀態',27:'比喻與命名',28:'計畫與意志形',29:'推測與間接疑問',30:'傳聞與消息來源',31:'義務與建議',32:'原因與轉折',33:'假設與事前準備',34:'條件形與結果',35:'必然條件與指路',36:'外觀與徵兆',37:'被動與遭遇',38:'贈送與受惠',39:'使役與使役被動',40:'尊敬語與謙讓語'
}
let bookChoice=0,editionOpen=false
function changeVolume(value){
 bookChoice=value
 render()
 $('#vol'+value).focus({preventScroll:true})
}
function bookCatalog(){
 const active=bookChoice||L[db.last[0]].book
 const volume=volumes[active-1]
 const ready=L.map((x,i)=>({x,i})).filter(({x})=>x.book===active)
 const future=Object.entries(upcoming).filter(([id])=>+id>=volume.start&&+id<=volume.end&&!L.some(x=>+x.id===+id))
 const selectors=volumes.map((v,i)=>'<button id="vol'+(i+1)+'" aria-pressed="'+(active===i+1)+'" onclick="changeVolume('+(i+1)+')"><b>'+v.label+'</b><span>'+v.theme+'</span><small>第 '+pad(v.start)+'–'+v.end+' 課</small></button>').join('')
 const courses=ready.map(({x,i})=>'<section class="card stack">'+row(art(i),'<div><div class="meta">第 '+x.id+' 課</div><h3>'+titles[i]+'</h3><small lang="ja">'+esc(x.title)+'</small></div>')+progress(i)+btn('進入課程','lesson('+i+')','wide','book-open')+(editionData[x.id]?btn('增訂 · '+editionData[x.id].topic+'　'+editionScore(x.id),'openEdition('+i+')','edition-link','notebook-pen'):'')+'</section>').join('')
 return '<h1>課程</h1><div class="volumes" role="group" aria-label="選擇教材冊別">'+selectors+'</div><section class="volume-body '+(active===2?'green':'')+'">'+
 '<div class="row"><h2>'+volume.label+' · '+volume.theme+'</h2><small role="status">'+(ready.length?'已開放 '+ready.length+' 課':'本冊尚未開放')+'</small></div>'+
 (ready.length?'<p class="muted">講義、字卡、會話、測驗各占 25%。增訂練習另計答對題數。</p><div class="catalog">'+courses+'</div>':'')+
 (future.length?'<h3 class="line">後續課程預告</h3><p class="muted">以下課次尚未開放，不計入進度。</p><ol class="later">'+future.map(([id,title])=>'<li><b>'+id+'</b>'+title+'</li>').join('')+'</ol>':'')+'</section>'
}
function editionScore(id){
 const qs=editionData[id].questions
 return qs.filter(q=>db.enrichment?.[id]?.[q.id]?.ok).length+' / '+qs.length
}
function editionEntry(){
 const unit=editionData[l.id]
 if(!unit)return ''
 return '<div class="edition-entry">'+ic('notebook-pen')+'<div><b>增訂講義 · '+unit.topic+'</b><small>練習答對 <span data-score>'+editionScore(l.id)+'</span>　·　紙本第 '+unit.page+' 頁起</small></div>'+
 (editionOpen?btn('返回原講義','closeEdition()','','arrow-left'):btn('開始增訂','openEdition('+n+')','','arrow-right'))+'</div>'
}
function openEdition(i){
 if(page!=='lesson'||n!==i||t!==0)lesson(i,0)
 stop()
 editionOpen=true
 render()
 $('#extraTitle').focus({preventScroll:true})
 $('.edition-entry').scrollIntoView({block:'start'})
}
function closeEdition(){
 stop()
 editionOpen=false
 render()
 $('.edition-entry button').focus()
}
function extraSound(j,button){
 const u=editionData[l.id]
 const text=j===2?u.task[1]:u.examples[j][0].replace(/\[[^\]]+\]/g,'')
 playClip('e'+j,text,null,button)
}
function editionView(){
 const u=editionData[l.id]
 const sections=u.notes.map((note,i)=>{
  const [jpText,tr]=u.examples[i]
  return '<section class="card stack">'+row('<b class="meta">用法 '+pad(i+1)+'</b>',btn('加筆記',"annotate('extraNote"+i+"')",'flat','pencil'))+
    para('extraNote'+i,esc(note))+'<div class="example-ja"><div class="jp" lang="ja">'+para('extraJp'+i,db.hide?esc(jpText.replace(/\[[^\]]+\]/g,'')):ruby(jpText))+'</div>'+
    (db.hideTr?'':para('extraZh'+i,esc(tr)))+'</div>'+btn('男聲朗讀','extraSound('+i+',this)','flat','volume-2')+'</section>'
 }).join('')
 return '<div class="stack edition-view"><h2 id="extraTitle" tabindex="-1">'+u.title+'</h2>'+
 '<div class="flex muted"><label><input type="checkbox" onchange="db.hide=!this.checked;save();render()" '+(!db.hide?'checked':'')+'>漢字假名</label><label><input type="checkbox" onchange="db.hideTr=!this.checked;save();render()" '+(!db.hideTr?'checked':'')+'>顯示翻譯</label>'+btn('停止','stop()','flat','square')+'</div>'+
 '<div class="edition-pair">'+sections+'</div>'+
 '<div class="row"><h2>增訂練習</h2><b>答對 <span data-score>'+editionScore(l.id)+'</span></b></div>'+
 u.questions.map((q,j)=>'<section class="card stack" id="exQ'+j+'">'+questionExtra(j)+'</section>').join('')+
 '<section class="card stack"><h2>換你說說看</h2><p>'+u.task[0]+'</p><details><summary>展開參考說法</summary><p class="jp" lang="ja">'+u.task[1]+'</p>'+btn('聽示範','extraSound(2,this)','','volume-2')+'</details></section>'+
 row(btn('返回原講義','closeEdition()','','arrow-left'),btn('回到課程',"go('list')",'','library'))+'</div>'
}
function questionExtra(j){
 const q=editionData[l.id].questions[j],record=db.enrichment?.[l.id]?.[q.id]
 const order=(n*7+j*3+Math.floor(j/2))%2?[1,0]:[0,1]
 const choices=order.map((v,i)=>'<button data-choice="'+i+'" aria-pressed="'+(record?.choice===v)+'" onclick="answerExtra('+j+','+i+','+v+')">'+esc(v?q.other:q.correct)+'</button>').join('')
 return '<h3 id="exPrompt'+j+'">'+pad(j+1)+'　'+esc(q.prompt)+'</h3>'+
 (n===3&&j===0?btn('再聽一次','extraSound(0,this)','flat','volume-2'):'')+
 '<div class="flex exChoices" role="group" aria-labelledby="exPrompt'+j+'">'+choices+'</div><div class="exFeedback" role="status">'+(record?extraFeedback(q,record):'')+'</div>'
}
function extraFeedback(q,record){
 return '<b class="'+(record.ok?'good':'bad')+'">'+(record.ok?'答對了！':'再試一次。')+'</b> '+esc(q.why)
}
function answerExtra(j,i,v){
 const q=editionData[l.id].questions[j],unit=(db.enrichment??={})[l.id]??={}
 const record=unit[q.id]={choice:v,ok:v===0,attempts:(unit[q.id]?.attempts||0)+1}
 save(true)
 const section=$('#exQ'+j)
 section.querySelectorAll('[data-choice]').forEach((el,k)=>el.setAttribute('aria-pressed',String(i===k)))
 section.querySelector('.exFeedback').innerHTML=extraFeedback(q,record)
 all('[data-score]').forEach(el=>el.textContent=editionScore(l.id))
}
