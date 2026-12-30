const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],main=$('main'),modal=$('dialog'),esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),ic=n=>'<i data-lucide="'+n+'"></i>',icons=()=>lucide.createIcons(),btn=(t,f,c='',i='')=>'<button class="'+c+'" onclick="'+f+'">'+(i?ic(i):'')+t+'</button>',row=(a,b)=>'<div class="row">'+a+b+'</div>',box=x=>'<section class="card">'+x+'</section>',tag=x=>'<span class="tag">'+x+'</span>',bar=n=>'<div class="bar"><i style="width:'+n+'%"></i></div>',day=(d=new Date())=>[d.getFullYear(),d.getMonth()+1,d.getDate()].join('-'),pad=n=>('0'+n).slice(-2),mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
let db=JSON.parse(studyStore.getItem(studyKey)||'null')||{courses:{},days:{},marks:[],wrong:{},draft:{},size:0,rate:1,batch:10,last:[0,0]},L,Q,page='home',n=0,t=0,l,p,k=0,expanded=false,flip=false,show=false,result=null,review=null,batch=0,timer,seq=[],order=[],selection,dirty=false,cardView=null,cardLast=null,reviewRef=null,reviewOrder=[]
const names=['講義','字卡','會話','測驗'],glyph=['book-open','layers','messages-square','clipboard-check'],colors=['#a8ceff','#ffe383','#91e4c0','#ffb7cb'],titles='初次見面 尋找失主 百貨公司的營業時間 市場購物 暑假與日期 週末出遊 校園書店 介紹台北 旅行回憶 冰箱裡的點心 喜愛的料理 教室裡的請託 一天的生活 圖書館規則 晨間通話 家人介紹 旅行與文化 聊電視節目'.split(' '),artIcons='messages-square:user-round wallet:pencil store:clock apple:shopping-basket calendar-days:sun train-front:map-pin book-open:coffee building-2:trees camera:mountain-snow refrigerator:cake-slice fish:utensils book-open-text:megaphone alarm-clock:briefcase-business library-big:ban phone:newspaper contact:heart drama:plane tv:message-circle'.split(' '),art=i=>'<div class="art">'+artIcons[i].split(':').map(ic).join('')+'</div>'
function toast(x){let a=$('output');a.textContent=x;a.hidden=false;clearTimeout(timer);timer=setTimeout(()=>a.hidden=true,3200)}
function save(active=false){if(active)db.days[day()]=(db.days[day()]||0)+1;try{studyStore.setItem(studyKey,JSON.stringify(db));if(!guestMode)pendingSync();return true}catch{toast('儲存失敗，請檢查瀏覽器儲存空間。');return false}}
function state(i){return db.courses[i]??={read:[],queue:L[i].cards.map((_,j)=>j),weak:[],memory:{},talk:{},answers:{},at:[0,0,0,0]}}
function stats(i){let a=state(i),b=L[i],max=[b.points.length,b.cards.length,4,10],num=[a.read.length,max[1]-a.queue.length,Object.keys(a.talk).length,Object.keys(a.answers).length],v=num.reduce((s,x,j)=>s+25*x/max[j],0);return{num,max,v:v===100?100:v?Math.max(1,Math.min(99,Math.round(v))):0}}
function progress(i){let {num,max,v}=stats(i);return row(tag(v===100?'已完成':v?'學習中':'未開始'),'<b>'+v+'%</b>')+bar(v)+'<div class="row muted">'+num.map((x,j)=>'<span>'+names[j]+' '+x+'/'+max[j]+'</span>').join('')+'</div>'}
function go(a,i=n,j=t,index){editionOpen=false;if(a==='list'&&page==='lesson')bookChoice=L[n].book;selection=null;stop();page=a;n=i;t=j;l=L[i];p=state(i);k=index??p.at[j];flip=expanded=show=false;result=review=null;cardView=cardLast=reviewRef=null;reviewOrder=[];batch=j===1?(p.session||0):0;seq=[];order=[];if(a==='lesson'){p.at[t]=k;db.last=[i,j];save()}render();scrollTo(0,0)}
function lesson(i,j=0,z){go('lesson',i,j,z)}
function next(index){if(t===0)read(k);k=index;p.at[t]=k;show=false;result=null;seq=[];order=[];save();stop();render();$('.columns,.study')?.scrollIntoView({block:'nearest'})}
function size(x){db.size=x;save();head()}
function head(){document.documentElement.style.setProperty('--size',db.size+'px');$('header').innerHTML='<div class="head">'+btn('<b>日</b>日和日語',"go('home')",'logo')+'<nav>'+['home','list','review','stars'].map((v,i)=>btn(['今日','課程','複習','收藏'][i],"go('"+v+"')",(page==='lesson'?'list':page)===v?'on':'',['sun','book-open','history','bookmark'][i])).join('')+'</nav><div class="tools"><div class="group">'+[-2,0,4].map((x,i)=>btn(['A−','A','A+'][i],'size('+x+')',db.size===x?'on':'')).join('')+'</div><button aria-label="設定" class="circle" onclick="settings()">'+ic('settings')+'</button></div></div>'+modeBar();icons()}
function render(){resetMarkInteraction();if(page!=='lesson'||t===1)markMode=false;document.body.className=page==='lesson'&&l.book===2?'green':'';document.body.classList.toggle('travel-page',page==='visit'||page==='journal');head();main.innerHTML=({home,list,review:reviews,stars,lesson:study,journal,visit:tripQuestion})[page]();$('footer').innerHTML='<button id="topBtn" hidden onclick="toTop()">回到最上面</button>'+btn('AI 家教','tutor()','primary','sparkles');restoreMarks();mountCardWriting();icons();onscroll()}
let rising=false
function toTop(){rising=true;$('#topBtn').hidden=true;scrollTo({top:0,behavior:'smooth'});setTimeout(()=>rising=false,1000)}
onscroll=()=>{if(!$('#topBtn'))return;if(scrollY<350)$('#topBtn').hidden=true;else if(scrollY>700&&!rising)$('#topBtn').hidden=false}
function home(){let [i,j]=db.last,{num,max,v}=stats(i),d=new Date(),today=d.toLocaleDateString('zh-TW',{month:'long',day:'numeric',weekday:'long'}),days=Array.from({length:7},(_,x)=>{let a=new Date();a.setDate(d.getDate()-(d.getDay()+6)%7+x);return a}),done=days.filter(x=>db.days[day(x)]).length
return travelStrip()+'<section class="hero"><img src="coast.svg" alt=""><div class="flex meta">'+ic('calendar-days')+today+'</div><h1>今日課程</h1><p>第 '+L[i].id+' 課　'+titles[i]+'</p>'+btn(v?'繼續學習':'開始學習','lesson('+i+','+j+')','primary','book-open')+'</section><div class="row" style="margin-top:.85rem">'+btn('試聽第一課男聲',"playClip('p0',L[0].points[0].japanesePlain,null,null,true)",'flat','volume-2')+'<small class="cloudStatus" role="status">'+cloudStatus+'</small></div><div class="four">'+names.map((a,h)=>btn('<span class="pic" style="background:'+colors[h]+'">'+ic(glyph[h])+'</span><span>'+a+'</span><small>'+num[h]+' / '+max[h]+' '+['重點','張','回合','題'][h]+'</small>'+bar(num[h]*100/max[h]),'lesson('+i+','+h+')','tile')).join('')+'</div><div class="split"><div class="stack">'+box(row('<h2>'+ic('chart-no-axes-column')+'整體進度</h2>',tag(L.filter((_,x)=>stats(x).v===100).length+' / 18 課'))+[0,10].map((a,h)=>{let b=L.slice(a,h?18:10),r=Math.round(b.reduce((sum,_,x)=>sum+stats(x+a).v,0)/b.length);return '<div class="line '+(h?'green':'')+'">'+row('<b class="meta">第'+(h?'二':'一')+'冊　<span class="muted">第 '+(h?'11–18':'01–10')+' 課</span></b>','<b>'+r+'%</b>')+bar(r)+'</div>'}).join(''))+box('<h2>'+ic('timer')+'安排練習</h2><div class="flex line">'+btn('3 分鐘快速複習','quick()')+btn('15 分鐘完整學習','lesson('+i+',0)')+'</div>')+'</div><div class="stack">'+box(row('<h2>'+ic('calendar-check')+'本週紀錄</h2>',tag('已學習 '+done+' 天'))+'<div class="week">'+days.map((x,h)=>'<span>'+'一二三四五六日'[h]+'<b class="'+(day(x)===day()?'today ':'')+(db.days[day(x)]?'done':'')+'">'+(db.days[day(x)]?'✓':x.getDate())+'</b></span>').join('')+'</div>'+btn('錯題本',"go('review')",'wide','notebook-pen'))+weakness()+'</div></div>'}
function list(){return bookCatalog()}
function study(){return '<div class="stack">'+row(btn('第'+l.book+'冊　/　第 '+l.id+' 課',"go('list')",'flat','library'),tag(stats(n).v+'%'))+'<h1 style="margin:0">'+titles[n]+'</h1><div class="flex tabs">'+names.map((x,i)=>btn(x,'lesson('+n+','+i+')',i===t?'primary':'')).join('')+'</div>'+box(progress(n))+(t===0?editionEntry():'')+memoryGuideEntry()+markModeBar()+'<div class="study"'+(markMode?' data-mark-mode':'')+'>'+(editionOpen&&t===0?editionView():[grammar,cards,talk,quiz][t]())+'</div></div>'}
const ruby=s=>esc(s).replace(/([一-龯々]+)\[([^\]]+)\]/g,'<ruby>$1<rt>$2</rt></ruby>')
let dict={}
function jp(s){return esc(s).replace(/[一-龯々]+/g,w=>dict[w]?ruby(w+'['+dict[w]+']'):w)}
function para(id,x){return '<div data-anchor="'+id+'">'+x+'</div>'}
function read(i){if(!p.read.includes(i)){p.read.push(i);save(true)}}
function grammar(){return '<div class="columns" style="margin:0"><div class="card stack side">'+art(n)+'<h3>講義重點</h3>'+l.points.map((a,i)=>btn(pad(i+1)+'　'+a.title+(p.read.includes(i)?' ✓':''),'expanded=false;next('+i+')',i===k?'selected':'flat')).join('')+'</div><div class="stack">'+box(row(btn(expanded?'單一重點':'展開全部','expand()','flat','list'),'<div class="flex">'+btn('連播','playAll()','','play')+btn(db.rate+'x','rate()')+btn('停止','stop()','','square')+'</div>')+'<div class="flex muted"><label><input type="checkbox" onchange="db.hide=!this.checked;save();render()" '+(!db.hide?'checked':'')+'>漢字假名</label><label><input type="checkbox" onchange="db.hideTr=!this.checked;save();render()" '+(!db.hideTr?'checked':'')+'>顯示翻譯</label></div>')+l.points.map((a,i)=>!expanded&&i!==k?'':box('<div class="stack">'+row('<h2>'+a.title+'</h2>',tag('重點 '+(i+1)+' / '+l.points.length))+'<div id="pt'+i+'" class="jp" lang="ja">'+para('jp'+i,db.hide?esc(a.japanesePlain):ruby(a.japanese))+'</div>'+(db.hideTr?'':para('zh'+i,esc(a.chinese)))+'<div class="flex">'+btn('朗讀 · '+audioLabel('p'+i),'sayPoint('+i+')','','volume-2')+btn('單句重複','loopPoint('+i+')','','repeat')+btn('加筆記',"annotate('jp"+i+"')",'flat','pencil')+'</div><div class="box"><b class="meta">句型筆記</b>'+para('nt'+i,esc(a.note).replace(/「(.*?)」/g,(_,v)=>'「'+jp(v)+'」'))+btn('整段加筆記',"annotate('nt"+i+"')",'flat','pencil')+'</div></div>')).join('')+row(k&&!expanded?btn('上一重點','next(k-1)'):'',expanded||k===l.points.length-1?btn('看完講義','finishRead()','primary'):btn('下一重點','next(k+1)','primary'))+'</div></div>'}
function expand(){expanded=!expanded;if(expanded)l.points.forEach((_,i)=>read(i));render()}
function finishRead(){read(k);let i=l.points.findIndex((_,j)=>!p.read.includes(j));if(i>=0)next(i);else lesson(n,1)}
function rate(){db.rate=db.rate===1?.75:1;save();render()}
function queue(){return review??p.queue}
function quick(){lesson(db.last[0],1);const scheduled=due(n),items=[...new Set([...scheduled,...p.queue])];startCardReview((items.length?items:mix(l.cards.map((_,i)=>i))).slice(0,5))}
function startCardReview(items){review=[...new Set(items)];cardView=cardLast=reviewRef=null;reviewOrder=[];batch=0;flip=false;stop();render()}
function cardOrder(){
 let ids=l.cards.map((_,i)=>i)
 if(review!==null){
  if(reviewRef!==review){reviewRef=review;reviewOrder=review.filter(i=>l.cards[i]);cardView=null;cardLast=null}
  return reviewOrder
 }
 let base=Array.isArray(p.cardOrder)?[...new Set(p.cardOrder.filter(i=>Number.isInteger(i)&&l.cards[i]))]:[]
 if(!base.length)base=[...ids.filter(i=>!p.queue.includes(i)),...p.queue.filter(i=>l.cards[i])]
 p.cardOrder=[...base,...ids.filter(i=>!base.includes(i))]
 return p.cardOrder
}
function currentCard(){const list=cardOrder();return cardView!==null&&list.includes(cardView)?cardView:queue()[0]}
function showCard(i){if(!cardOrder().includes(i))return;cardView=i;flip=false;stop();render()}
function navigateCard(delta){let list=cardOrder(),pos=list.indexOf(currentCard()),id=list[pos+delta];if(id!==undefined)showCard(id)}
function resetBatch(x){if(x)db.batch=x;if(!review)p.session=0;batch=0;cardView=null;flip=false;save();render()}
function cardNote(i){return db.marks.find(m=>m.n===n&&m.t===1&&m.k===i&&m.id.startsWith('card')&&m.label==='字卡筆記')||db.marks.find(m=>m.n===n&&m.t===1&&m.k===i&&m.id.startsWith('card'))}
function editCardNote(i){
 let c=l.cards[i],m=cardNote(i);if(!c)return
 if(m){edit(m.uid);return}
 selection={id:'card'+i,n,t:1,k:i,start:0,text:c.japanese,context:[c.reading,c.chinese].filter(Boolean).join(' · '),label:'字卡筆記'}
 edit()
}
function cardCompletion(list){
 let a=queue(),revisit=cardLast??(a.length?list[list.indexOf(a[0])-1]:list.at(-1))??list[0],ready=due(n),futureWeak=p.weak.filter(i=>!ready.includes(i))
 return box('<h2>'+(!a.length?review?'複習完成':'本輪完成':'本次練習完成')+'</h2><div class="flex line">'+(a.length?btn('繼續練習','resetBatch()','primary'):review?btn('返回本課','lesson(n,1)'):btn('開始新一輪','newRound()','primary'))+(revisit!==undefined?btn('回看字卡','showCard('+revisit+')','','layers'):'')+(ready.length?btn('複習到期字卡（'+ready.length+'）','startCardReview(due(n))'):'')+(futureWeak.length?btn('提前練習待加強','startCardReview(p.weak.filter(i=>!due(n).includes(i)))','flat'):'')+btn('練習會話','lesson(n,2)')+'</div>')
}
function cards(){
 let list=cardOrder(),a=queue(),i=currentCard(),c=l.cards[i],pos=list.indexOf(i),done=batch>=db.batch||!a.length,memo=c&&cardNote(i),pending=a.includes(i),canGrade=pending&&!done
 let top=row('<div class="flex">'+tag(review?'複習模式':'本輪剩餘 '+a.length+' 張')+'<small>待加強 '+p.weak.length+' 張</small></div>','<div class="group">'+[5,10,20].map(x=>btn(x+' 張','resetBatch('+x+')',x===db.batch?'on':'')).join('')+'</div>')
 if(!c||done&&cardView===null)return '<div class="stack">'+top+cardCompletion(list)+'</div>'
 let nav=(label,delta,disabled)=>'<button type="button" onclick="navigateCard('+delta+')" '+(disabled?'disabled':'')+'>'+label+'</button>'
 return '<div class="stack">'+top+'<div class="card-navigation">'+nav('上一張',-1,pos<=0)+'<span class="meta" aria-live="polite">'+(pos+1)+' / '+list.length+'</span>'+nav('下一張',1,pos>=list.length-1)+'</div>'+'<div class="flashcard-practice">'+btn(cardStatus(i)+'<small>'+(flip?'假名與意思':'點一下翻面')+'</small><strong lang="ja">'+esc(c.japanese)+'</strong>'+(flip?'<span lang="ja">'+esc(c.reading)+'</span><h2>'+esc(c.chinese)+'</h2>':ic('rotate-ccw')),'flip=!flip;render()','flip')+cardWritingUI(i)+'</div>'+
 '<div class="card-actions">'+btn('朗讀 · '+audioLabel('c'+i),'playCurrentCard()','','volume-2')+btn(memo?'編輯筆記':'寫筆記','editCardNote('+i+')','','notebook-pen')+btn('詢問 AI','askCurrentCard()','primary','sparkles')+'</div>'+
 (memo?.note?'<div class="card card-memo"><div class="row"><b class="meta">'+ic('notebook-pen')+' 我的筆記</b>'+btn('編輯','editCardNote('+i+')','flat')+'</div><div class="note">'+(flip?esc(memo.note):'<small>翻面即可查看筆記</small>')+'</div></div>':'')+
 (canGrade?'<div class="card-grade" aria-label="選擇字卡熟悉度">'+btn('<span>不熟</span><small>今天再練</small>',"grade('again')",'grade-again')+btn('<span>不太熟</span><small>隔天複習</small>',"grade('hard')",'grade-hard')+btn('<span>記住了</span><small>'+nextGoodDays(i)+' 天後複習</small>',"grade('good')",'grade-good')+'</div>':'<div class="card-review-status"><span class="muted">'+(done?'本次練習已結束，可繼續回看。':'這張已作答，回看不會重複計算進度。')+'</span>'+btn(done?'返回練習結果':'返回待練字卡','cardView=null;flip=false;render()','flat')+'</div>')+
 '<div class="row">'+btn('洗牌','shuffle()','flat','shuffle')+(canGrade?btn('跳過','skip()','flat','skip-forward'):'')+'</div></div>'
}
function playCurrentCard(){let i=currentCard(),c=l.cards[i];if(c)playClip('c'+i,c.reading||c.japanese)}
function newRound(){p.session=0;p.queue=l.cards.map((_,i)=>i);p.cardOrder=[...p.queue];batch=0;cardView=cardLast=null;flip=false;save();render()}
function shuffle(){
 let a=queue(),list=cardOrder(),done=list.filter(i=>!a.includes(i));a.splice(0,a.length,...mix(a))
 if(review)reviewOrder=[...done,...a];else p.cardOrder=[...done,...a]
 cardView=null;flip=false;stop();save();render()
}
function skip(){
 let a=queue(),i=currentCard(),j=a.indexOf(i);if(j<0)return
 a.splice(j,1);a.push(i)
 cardLast=i;cardView=a[0]??null;flip=false;stop();save();render()
}
const cardDay=86400000
function nextGoodStage(i){return Math.max(1,Math.min(3,(Number(p.memory[i]?.stage)||0)+1))}
function nextGoodDays(i){return [1,3,7,14][nextGoodStage(i)]}
function grade(level){
 if(!['again','hard','good'].includes(level))return
 let a=queue(),i=currentCard(),j=a.indexOf(i),list=cardOrder();if(j<0||batch>=db.batch)return
 let old=p.memory[i]||{},good=level==='good',hard=level==='hard'
 let stage=good?nextGoodStage(i):hard?0:-1,days=good?nextGoodDays(i):hard?1:0
 a.splice(j,1);if(review&&p.queue.includes(i))p.queue.splice(p.queue.indexOf(i),1)
 p.weak=p.weak.filter(x=>x!==i);if(!good)p.weak.push(i)
 p.memory[i]={...old,stage,familiarity:good?'熟悉':hard?'不太熟':'不熟',correct:(old.correct||0)+Number(good),wrong:(old.wrong||0)+Number(level==='again'),partial:(old.partial||0)+Number(hard),due:Date.now()+days*cardDay}
 batch++;if(!review)p.session=batch
 cardLast=i;let pos=list.indexOf(i)
 cardView=batch>=db.batch||!a.length?null:(list.slice(pos+1).find(x=>a.includes(x))??a[0])
 flip=false;stop();if(save(true)){render();toast(good?'已記住 · '+days+' 天後複習':hard?'不太熟 · 隔天複習':'不熟 · 今天可再練')}else render()
}
let askCardContext=''
function askCurrentCard(){
 let i=currentCard(),c=l.cards[i];if(!c)return toast('請先選擇一張字卡')
 askCardContext='我是繁體中文母語的日文學習者。請以繁體中文，用初學者容易理解的方式回答。\n課程：第 '+l.id+' 課 '+titles[n]+'\n日文：'+c.japanese+'\n假名：'+(c.reading||'無')+'\n中文：'+c.chinese+'\n請針對這張字卡回答我的問題，必要時附上假名與自然例句。'
 pop('詢問 AI','<div class="box stack"><b lang="ja" class="jp">'+esc(c.japanese)+'</b><span lang="ja">'+esc(c.reading||'')+'</span><span>'+esc(c.chinese)+'</span></div><label for="cardQuestion">你的問題</label><textarea id="cardQuestion" maxlength="2000" placeholder="例如：這個單字和別的單字有什麼不同？"></textarea><div class="flex card-suggestions">'+btn('用法與例句',"setCardQuestion('這個單字怎麼使用？請給三個自然例句。')")+btn('相似單字',"setCardQuestion('這個單字和意思相近的其他單字有什麼差異？')")+btn('記憶技巧',"setCardQuestion('這個單字有什麼好用的記憶方式？')")+'</div><small>將字卡資料與你的問題帶到 ChatGPT 的新對話，原本的練習會保留。</small>'+row(btn('複製提問','copyCardAsk(this)'),btn('在 ChatGPT 詢問','openCardAsk()','primary','sparkles')))
}
function setCardQuestion(q){$('#cardQuestion').value=q;$('#cardQuestion').focus()}
function fullCardQuestion(){let q=$('#cardQuestion')?.value.trim();if(!q){toast('請輸入問題，或選擇上方的提問範例。');$('#cardQuestion')?.focus();return null}return askCardContext+'\n我的問題：'+q}
function openCardAsk(){let q=fullCardQuestion();if(q)window.open('https://chatgpt.com/?q='+encodeURIComponent(q),'_blank','noopener,noreferrer')}
async function copyCardAsk(b){let q=fullCardQuestion();if(!q)return;try{await navigator.clipboard.writeText(q);b.textContent='✓ 已複製'}catch{let a=$('#cardQuestion');a.value=q;a.select();toast('請手動複製已選取的完整提問')}}
function key(){return n+'-'+t+'-'+k}
function entry(){return '<div class="stack"><textarea lang="ja" id="answer" placeholder="在這裡輸入日文" oninput="db.draft[key()]=this.value;save()">'+esc(db.draft[key()])+'</textarea><small>送出前可先修改文字。</small>'+padUI()+'</div>'}
function talk(){let a=l.talks[k];return '<div class="columns" style="margin:0"><div class="card side stack"><h3>會話回合</h3>'+l.talks.map((_,i)=>btn('第 '+(i+1)+' 回合'+(p.talk[i]?' ✓':''),'next('+i+')',k===i?'selected':'flat')).join('')+'</div><div class="stack">'+box('<div class="stack">'+row(tag('對方'),btn('朗讀 · '+audioLabel('t'+k),"playClip('t'+k,l.talks[k].partner)",'flat','volume-2'))+'<div class="jp" lang="ja">'+para('talk'+k,jp(a.partner))+'</div><div class="box">'+para('task'+k,esc(a.task))+'</div>'+(!show?entry()+row(btn('詢問 AI','tutor()','','sparkles'),btn('對照示範','reveal()','primary')):'<b>我的回答</b><div class="note">'+esc(p.talk[k])+'</div><b>示範說法</b><div class="jp">'+jp(a.answer)+'</div>'+btn('朗讀示範 · '+audioLabel('a'+k),"playClip('a'+k,l.talks[k].answer)",'flat','volume-2')+'<p>'+esc(a.hint)+'</p><b>再選一次適合的說法</b>'+mix([a.answer,a.distractor]).map(x=>btn(jp(x),"toast('"+(x===a.answer?'答對了！':'再看看示範裡的說法。')+"')")).join('')+btn(k===3?'完成會話':'下一回合',k===3?'lesson(n,3)':'next(k+1)','primary'))+'</div>')+'</div></div>'}
function reveal(){if(!db.draft[key()]?.trim())return toast('請先寫下自己的回答。');p.talk[k]=db.draft[key()];show=true;save(true);render()}
function question(){return Q[n*10+k]}
function quiz(){let a=question();if(!order.length)order=mix(a.options||a.tokens||[]);return box('<div class="stack">'+row(tag('第 '+(k+1)+' / 10 題'),'<small>本課答對 '+Object.values(p.answers).filter(x=>x.ok).length+' 題</small>')+'<h2>'+para('question'+k,esc(a.question))+'</h2>'+(result?'<div class="box"><b class="'+(result.ok?'good':'bad')+'">'+(result.ok?'答對了！':'再試一次')+'</b><p>你的答案　'+esc(result.value)+'</p><p>正解　'+esc(a.answer)+'</p>'+para('why'+k,esc(a.explanation))+'</div>'+row(btn('重試','retry()'),btn(k===9?'回顧測驗':'下一題',k===9?'summary()':'next(k+1)','primary')):a.type==='choice'?order.map((x,i)=>btn(esc(x),'submitAnswer(order['+i+'])')).join(''):a.type==='fill'?entry()+btn('確認答案',"submitAnswer($('#answer').value)",'primary'):'<div class="box">'+(seq.map(i=>esc(order[i])).join(' ')||'依序點選下方詞語')+'</div><div class="flex">'+order.map((x,i)=>seq.includes(i)?'':btn(esc(x),'seq.push('+i+');render()')).join('')+'</div>'+row(btn('復原','seq.pop();render()'),btn('確認答案',"submitAnswer(seq.map(i=>order[i]).join(' '))",'primary')))+'<div class="flex line">'+Array.from({length:10},(_,i)=>btn(i+1,'next('+i+')',i===k?'primary':p.answers[i]?.ok?'good':p.answers[i]?'bad':'')).join('')+'</div>'+btn('回顧作答','summary()','flat','list')+'</div>')}
function retry(){delete db.draft[key()];next(k)}
function submitAnswer(value){if(!value.trim())return toast('請先作答');let a=question(),norm=x=>x.normalize('NFKC').replace(/[\s。]+/g,'');result={value,ok:[a.answer,...(a.variants||[])].some(x=>norm(x)===norm(value))};recordAnswer(a,value,result.ok);p.answers[k]=result;if(!result.ok)db.wrong[a.qid]=value;else delete db.wrong[a.qid];save(true);render()}
function summary(){main.innerHTML='<div class="stack"><h1>測驗回顧</h1>'+Q.slice(n*10,n*10+10).map((a,i)=>box(row('<b>'+esc(a.question)+'</b>',btn('重做','lesson(n,3,'+i+')'))+(p.answers[i]?'<p class="'+(p.answers[i].ok?'good':'bad')+'">作答　'+esc(p.answers[i].value)+'</p><p>答案　'+esc(a.answer)+'</p>'+esc(a.explanation):'尚未作答'))).join('')+btn('返回課程',"go('list')")+'</div>';scrollTo(0,0)}
function mistakes(){return Q.filter(a=>db.wrong[a.qid])}
function weakness(){let a=[...new Set(mistakes().map(x=>x.concept))];return box('<h2>'+ic('lightbulb')+'易錯文法</h2><p class="muted">'+(a.map(esc).join('、')||'測驗後會在這裡整理需要加強的文法。')+'</p>')}
function due(i){
 let a=state(i),now=Date.now()
 return [...new Set([...Object.entries(a.memory).filter(([_,v])=>v.due!=null&&v.due<=now).map(([x])=>+x),...a.weak.filter(x=>a.memory[x]?.due==null)])].filter(x=>L[i].cards[x])
}
function scheduledReviews(){
 let rows=L.map((_,i)=>{
  let a=state(i),ready=due(i),later=Object.keys(a.memory).map(Number).filter(j=>L[i].cards[j]&&a.memory[j].due>Date.now()),early=a.weak.filter(j=>L[i].cards[j]&&!ready.includes(j))
  if(!ready.length&&!later.length&&!early.length)return ''
  return '<div class="line stack">'+row('<b>'+esc(titles[i])+'</b>',ready.length?tag('今天可複習 '+ready.length+' 張'):tag('尚未到期'))+'<small>'+later.length+' 張已排定未來複習'+(early.length?' · 其中待加強 '+early.length+' 張':'')+'</small><div class="flex">'+(ready.length?btn('開始複習','lesson('+i+',1);startCardReview(due(n))','primary'):'')+(early.length?btn('提前練習待加強','lesson('+i+',1);startCardReview(p.weak.filter(j=>!due(n).includes(j)))','flat'):'')+'</div></div>'
 }).join('')
 return rows||'<p>完成字卡練習後，會在這裡顯示複習安排。</p>'
}
function reviews(){return '<div class="stack"><h1>複習</h1>'+box('<h2 style="color:#5b21b6">'+ic('notebook-pen')+'錯題本</h2>'+(mistakes().map(a=>'<div class="line">'+row('<div>'+tag('第 '+a.lesson+' 課')+' '+esc(a.question)+'</div>',btn('重試','lesson('+(+a.lesson-1)+',3,'+(Q.indexOf(a)%10)+');retry()'))+'</div>').join('')||'<p>目前沒有錯題。</p>'))+historyList(true)+weakness()+box('<h2>單字複習</h2><p class="muted">不熟：今天再練；不太熟：隔天複習；記住了：3、7 或 14 天後複習。</p>'+scheduledReviews()+btn('快速複習','quick()','primary'))+'</div>'}
function pop(title,html){resetMarkInteraction();dirty=false;modal.innerHTML='<div class="stack">'+row('<h2>'+title+'</h2>',btn('關閉','closePop()','flat'))+html+'</div>';modal.showModal();icons()}
function closePop(){if(!dirty||confirm('放棄未儲存的筆記？'))modal.close()}
modal.oncancel=e=>{e.preventDefault();closePop()}
function tutor(){if(page==='lesson'&&t===1&&currentCard()!==undefined){askCurrentCard();return}pop('AI 家教','<p>目前未連接 AI，無法在站內分析。可複製題目與提問，貼到 ChatGPT 繼續討論。</p><textarea id="ask">'+esc('請用繁體中文解釋這段日文，並為漢字加上假名。\n'+(selection?.text||(page==='lesson'?[l.points[p.at[0]].japanesePlain,l.cards[currentCard()]?.japanese,l.talks[p.at[2]].partner+' '+l.talks[p.at[2]].task,question()?.question][t]:'')+'\n'+(page==='lesson'?db.draft[key()]||'':'')))+'</textarea>'+btn('複製提問','copyAsk(this)','primary'));selection=null}
async function copyAsk(b){let a=$('#ask');try{await navigator.clipboard.writeText(a.value)}catch{a.select();if(!document.execCommand('copy'))return toast('請手動複製已選取的文字')}b.textContent='✓ 已複製'}


function nodes(el){let w=document.createTreeWalker(el,4),a=[],x;while(x=w.nextNode())if(!x.parentElement?.closest('rt'))a.push(x);return a}
const plain=el=>nodes(el).map(x=>x.data).join('')
function annotate(id){let el=$('[data-anchor="'+id+'"]');selection={id,n,t,k:parseInt(id.match(/\d+/)[0]),start:0,text:plain(el),context:plain(el)};edit()}
function restoreMarks(archive=false){if(!archive&&page!=='lesson')return;all('[data-anchor]').forEach(el=>{let list=db.marks.filter(m=>m.id===el.dataset.anchor&&(archive||m.n===n&&m.t===t));for(let m of list){let pos=0;for(let node of nodes(el)){let start=Math.max(0,m.start-pos),end=Math.min(node.length,m.start+m.text.length-pos);pos+=node.length;if(end<=start)continue;let range=new Range();range.setStart(node,start);range.setEnd(node,end);let mark=document.createElement('mark');mark.dataset.uid=m.uid;mark.onclick=()=>{if(!markMode&&!getSelection()?.toString())edit(m.uid)};range.surroundContents(mark)}}})}
// Reading annotations: use passage-relative offsets measured without ruby readings.
let markMode=false,markDraft=null,markDrag=null,markHold=0,markTimer=0
const touchMarks=()=>navigator.maxTouchPoints>0||matchMedia('(any-pointer: coarse)').matches
const passage=node=>(node?.nodeType===1?node:node?.parentElement)?.closest('main [data-anchor]')
function markModeBar(){
 if(t===1)return ''
 return '<div class="mark-mode-bar"><button type="button" id="markModeToggle" aria-pressed="'+markMode+'" onclick="toggleMarkMode()">'+ic('highlighter')+'<span>'+(markMode?'結束螢光筆':'螢光筆模式')+'</span></button><small id="markModeHint">'+(markMode?'用手指或筆拖過同一段文字後，按螢光標示。從段落外滑動可捲頁。':'長按選取文字，或開啟螢光筆直接拖曳。')+'</small></div>'
}
function toggleMarkMode(){
 resetMarkInteraction();markMode=!markMode
 $('.study')?.toggleAttribute('data-mark-mode',markMode)
 const b=$('#markModeToggle');if(b){b.setAttribute('aria-pressed',String(markMode));b.querySelector('span').textContent=markMode?'結束螢光筆':'螢光筆模式'}
 const hint=$('#markModeHint');if(hint)hint.textContent=markMode?'用手指或筆拖過同一段文字後，按螢光標示。從段落外滑動可捲頁。':'長按選取文字，或開啟螢光筆直接拖曳。'
}
function anchorOffset(el,node,offset){
 if(!el.contains(node))return null
 try{const prefix=document.createRange();prefix.selectNodeContents(el);prefix.setEnd(node,offset);return plain(prefix.cloneContents()).length}catch{return null}
}
function selectionFor(el,a,b){
 if(a==null||b==null)return null
 const context=plain(el),start=Math.min(a,b),end=Math.max(a,b),text=context.slice(start,end),id=el.dataset.anchor,idx=id.match(/\d+/)
 if(!idx||!text.trim())return null
 return {n,t,k:Number(idx[0]),id,start,text,context}
}
function markOverlay(el,draft){
 clearMarkOverlay()
 if(!el||!draft)return
 const overlay=document.createElement('div');overlay.id='markPreview';overlay.setAttribute('aria-hidden','true')
 let pos=0
 for(const node of nodes(el)){
  const a=Math.max(0,draft.start-pos),b=Math.min(node.length,draft.start+draft.text.length-pos);pos+=node.length
  if(b<=a)continue
  const r=document.createRange();r.setStart(node,a);r.setEnd(node,b)
  for(const rect of r.getClientRects()){
   if(!rect.width||!rect.height)continue
   const part=document.createElement('div');Object.assign(part.style,{left:rect.left+'px',top:rect.top+'px',width:rect.width+'px',height:rect.height+'px'});overlay.append(part)
  }
 }
 document.body.append(overlay)
}
function clearMarkOverlay(){$('#markPreview')?.remove()}
function resetMarkInteraction(){
 clearTimeout(markTimer);markHold=0;markDraft=null;markDrag=null;selection=null
 clearMarkOverlay();$('aside').hidden=true
 if(!getSelection()?.isCollapsed)getSelection()?.removeAllRanges()
}
function markToolbar(draft,rect,manual=false){
 markDraft=draft;selection=draft
 const a=$('aside'),touch=touchMarks()||manual
 const open=a.hidden
 a.classList.toggle('touch-mark-toolbar',touch)
 if(open||!a.querySelector('.mark-tools')){
  a.innerHTML='<div class="mark-quote" aria-live="polite"></div><div class="mark-tools">'+btn('螢光標示',"markAction('highlight')",'primary')+btn('加筆記',"markAction('note')")+btn('詢問 AI',"markAction('ai')")+btn('取消','resetMarkInteraction()','flat')+'</div>'
 }
 a.querySelector('.mark-quote').textContent=draft.text
 a.hidden=false
 if(touch){a.style.top='';a.style.left=''}
 else if(rect){a.style.top=Math.max(4,rect.top-a.offsetHeight-8>=4?rect.top-a.offsetHeight-8:Math.min(innerHeight-a.offsetHeight-4,rect.bottom+8))+'px';a.style.left=Math.max(4,Math.min(innerWidth-a.offsetWidth-6,rect.left))+'px'}
}
function nativeMarkSelection(){
 if(markMode||markDrag||Date.now()<markHold)return
 const s=getSelection()
 if(page!=='lesson'||modal.open||!s?.rangeCount||s.isCollapsed){
  // iPad can collapse the native range before a toolbar button receives its click.
  // Keep the visible quote and saved offsets until the user acts or cancels.
  if(!touchMarks()||page!=='lesson'||modal.open){markDraft=null;selection=null;$('aside').hidden=true}
  return
 }
 const r=s.getRangeAt(0),el=passage(r.startContainer)
 if(t===1&&[r.startContainer,r.endContainer].some(node=>(node.nodeType===1?node:node.parentElement)?.closest('.flashcard-practice'))){s.removeAllRanges();return}
 if(!el||!el.contains(r.endContainer)){markDraft=null;selection=null;$('aside').hidden=true;return}
 const draft=selectionFor(el,anchorOffset(el,r.startContainer,r.startOffset),anchorOffset(el,r.endContainer,r.endOffset))
 if(draft)markToolbar(draft,r.getBoundingClientRect())
 else {markDraft=null;selection=null;$('aside').hidden=true}
}
document.addEventListener('selectionchange',nativeMarkSelection)
function queueNativeMark(e){if(markMode||e.target.closest?.('aside,dialog,.flashcard-practice'))return;clearTimeout(markTimer);markTimer=setTimeout(nativeMarkSelection,90)}
document.addEventListener('touchend',queueNativeMark,{passive:true})
document.addEventListener('pointerup',queueNativeMark)
document.addEventListener('keyup',queueNativeMark)
$('aside').addEventListener('pointerdown',e=>{markHold=Date.now()+1200;if(e.pointerType==='mouse')e.preventDefault()})
$('aside').addEventListener('mousedown',e=>e.preventDefault())
function caretOffsetAt(el,x,y){
 // WebKit may return an element boundary (or no caret) on user-select:none text.
 // Geometric hit-testing is independent of the native selection system.
 try{
  const range=document.caretRangeFromPoint?.(x,y)
  if(range?.startContainer.nodeType===3&&el.contains(range.startContainer)&&!range.startContainer.parentElement?.closest('rt'))return anchorOffset(el,range.startContainer,range.startOffset)
  const caret=document.caretPositionFromPoint?.(x,y)
  if(caret?.offsetNode.nodeType===3&&el.contains(caret.offsetNode)&&!caret.offsetNode.parentElement?.closest('rt'))return anchorOffset(el,caret.offsetNode,caret.offset)
 }catch{}
 const bounds=el.getBoundingClientRect()
 if(x<bounds.left-12||x>bounds.right+12||y<bounds.top-12||y>bounds.bottom+12)return null
 let best=null,dist=Infinity,pos=0
 const r=document.createRange()
 for(const node of nodes(el)){
  let i=0
  for(const char of node.data){
   const end=i+char.length
   r.setStart(node,i);r.setEnd(node,end)
   for(const b of r.getClientRects()){
    if(!b.width||!b.height)continue
    const dx=Math.max(b.left-x,0,x-b.right),dy=Math.max(b.top-y,0,y-b.bottom),score=dx*dx+4*dy*dy
    if(score<dist){dist=score;best=pos+(x<(b.left+b.right)/2?i:end)}
   }
   i=end
  }
  pos+=node.length
 }
 return best
}
main.addEventListener('pointerdown',e=>{
 if(!markMode||page!=='lesson'||modal.open||!e.isPrimary||e.button!==0)return
 const el=passage(e.target);if(!el||!el.closest('[data-mark-mode]'))return
 const start=caretOffsetAt(el,e.clientX,e.clientY);if(start==null)return
 resetMarkInteraction();e.preventDefault()
 markDrag={el,start,end:start,pointer:e.pointerId}
 try{el.setPointerCapture(e.pointerId)}catch{}
})
main.addEventListener('pointermove',e=>{
 const d=markDrag;if(!d||e.pointerId!==d.pointer)return
 e.preventDefault()
 const end=caretOffsetAt(d.el,e.clientX,e.clientY);if(end!=null)d.end=end
 markOverlay(d.el,selectionFor(d.el,d.start,d.end))
})
main.addEventListener('pointerup',e=>{
 const d=markDrag;if(!d||e.pointerId!==d.pointer)return
 e.preventDefault()
 const end=caretOffsetAt(d.el,e.clientX,e.clientY);if(end!=null)d.end=end
 markDrag=null
 try{if(d.el.hasPointerCapture(e.pointerId))d.el.releasePointerCapture(e.pointerId)}catch{}
 const draft=selectionFor(d.el,d.start,d.end)
 if(!draft){clearMarkOverlay();toast('請拖過想標記的文字');return}
 markOverlay(d.el,draft);markToolbar(draft,null,true)
})
for(const type of ['pointercancel','lostpointercapture'])main.addEventListener(type,e=>{
 if(markDrag?.pointer===e.pointerId){markDrag=null;clearMarkOverlay()}
})
main.addEventListener('click',e=>{
 if(markMode&&passage(e.target)){e.preventDefault();e.stopPropagation()}
},true)
main.addEventListener('contextmenu',e=>{if(markMode&&passage(e.target))e.preventDefault()})
function refreshMarkOverlay(){
 if(!markMode)return
 if(markDrag){markOverlay(markDrag.el,selectionFor(markDrag.el,markDrag.start,markDrag.end));return}
 if(markDraft)markOverlay(all('main [data-anchor]').find(x=>x.dataset.anchor===markDraft.id),markDraft)
}
window.addEventListener('scroll',refreshMarkOverlay,{passive:true})
window.addEventListener('resize',refreshMarkOverlay)
function markAction(action){
 if(!markDraft)return
 const draft=markDraft
 resetMarkInteraction();selection=draft
 if(action==='highlight')highlight()
 else if(action==='note')edit()
 else if(action==='ai')tutor()
}
function findMark(){return selection&&db.marks.find(m=>m.n===selection.n&&m.t===selection.t&&m.id===selection.id&&m.start===selection.start&&m.text===selection.text)}
function highlight(){if(!selection)return;if(!findMark())db.marks.push({...selection,uid:Date.now(),note:''});const saved=save();render();if(saved)toast('已儲存螢光標記')}
let editing
function edit(uid){editing=uid?db.marks.find(x=>x.uid===uid):findMark()||{...selection,uid:Date.now(),note:''};$('aside').hidden=true;pop('私人筆記','<div style="max-height:20vh;overflow:auto"><mark>'+esc(editing.text)+'</mark></div><textarea id="memo" oninput="dirty=true" placeholder="寫下筆記，留空保留畫線">'+esc(editing.note)+'</textarea>'+row(btn('移除標記','removeMark()'),btn('儲存','saveNote()','primary')))}
function removeMark(){if(confirm('移除畫線與筆記？')){db.marks=db.marks.filter(x=>x.uid!==editing.uid);save();modal.close();render()}}
function saveNote(){db.marks=db.marks.filter(x=>x.uid!==editing.uid);db.marks.push({...editing,note:$('#memo').value});if(save()){modal.close();render()}}
function stars(){return '<div class="stack"><h1>收藏</h1>'+archiveLink()+'<input type="text" placeholder="搜尋原文、筆記或課名" oninput="filterMarks()" id="search"><label><input type="checkbox" id="notes" onchange="filterMarks()"> 只看有筆記</label><div class="stack" id="marks">'+marked()+'</div></div>'}
function filterMarks(){$('#marks').innerHTML=marked($('#search').value,$('#notes').checked)}
function marked(s='',filter=false){return L.map((x,i)=>{let a=db.marks.filter(m=>m.n===i&&(!filter||m.note)&&(m.text+m.note+titles[i]+x.title+m.context).includes(s));return a.length?'<h2>第 '+x.id+' 課　'+titles[i]+'</h2>'+a.map(m=>box('<div>'+tag(m.favorite?'收藏 · '+esc(m.label):esc(m.label||'螢光標記'))+'</div><mark>'+esc(m.text)+'</mark><p class="muted">'+esc(m.context)+'</p><p class="note">'+esc(m.note)+'</p>'+row(btn('回到原文','jump('+m.uid+')'),btn('編輯筆記','edit('+m.uid+')')))).join(''):''}).join('')||box('在講義中選取文字，或在字卡練習中寫筆記，就能在這裡回顧。')}
function jump(uid){let m=db.marks.find(x=>x.uid===uid);if(m.id.startsWith('extra')){if(m.id.startsWith('extraZh'))db.hideTr=false;openEdition(m.n);const mark=$('[data-uid="'+uid+'"]');mark?.scrollIntoView({block:'center'});return}if(openSaved(m))return;if(m.id.startsWith('zh'))db.hideTr=false;lesson(m.n,m.t,m.k);if(m.id.startsWith('why')){result=p.answers[k];render()}let el=$('[data-uid="'+uid+'"]');el?.scrollIntoView({block:'center'});el?.animate([{background:'orange'},{background:'#ffec87'}],{duration:900,iterations:2})}
let synth=window.speechSynthesis,voiceList=()=>synth?synth.getVoices().filter(v=>/^ja/i.test(v.lang)).sort((a,b)=>priority(a)-priority(b)):[],priority=v=>/natural|nanami/i.test(v.name)?0:/haruka|ayumi/i.test(v.name)?1:2,token=0,utter
function stop(){token++;audioPlayer.onerror=audioPlayer.onended=audioPlayer.onplaying=null;audioPlayer.pause();if(synth?.speaking||synth?.pending)synth.cancel();$('.playing')?.classList.remove('playing')}
function speak(text,end,el,mode='auto'){stop();if(!synth)return toast('此瀏覽器不支援裝置語音');let id=token,u=utter=new SpeechSynthesisUtterance(text),vs=voiceList(),v=vs.find(x=>x.name===db.voice)||vs[0];if(mode==='kyoko'&&!(v=vs.find(x=>/kyoko/i.test(x.name))))return toast('裝置沒有 Kyoko 語音');if(mode==='kyoko'||mode==='auto'&&(db.voice||!(/iPad/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)))u.voice=v||null;u.lang='ja-JP';u.rate=mode==='auto'?db.rate:1;u.pitch=u.volume=1;let started=false,report=msg=>{if($('#diag'))$('#diag').textContent=msg+' · speaking '+synth.speaking+' / pending '+synth.pending+' / paused '+synth.paused};u.onstart=()=>{if(id!==token)return;started=true;el?.classList.add('playing');report('onstart')};u.onend=()=>{if(id!==token)return;started=true;el?.classList.remove('playing');report('onend');if(end)setTimeout(()=>{if(id===token)end()},800)};u.onerror=e=>{if(id!==token)return;started=true;el?.classList.remove('playing');report('onerror '+e.error);toast('朗讀失敗 '+e.error+'，請檢查裝置日文語音後再試一次')};if(synth.paused)synth.resume();synth.speak(u);setTimeout(()=>{if(!started&&id===token){if(mode==='auto')speak(text,end,el,'default');else{stop();report('語音未啟動');toast('語音未啟動，請再試一次')}}},3000)}
function sayPoint(i,end){playClip('p'+i,l.points[i].japanesePlain,end,$('#pt'+i))}
function loopPoint(i){sayPoint(i,()=>loopPoint(i))}
function playAll(i=0){expanded=true;render();$('#pt'+i).scrollIntoView({block:'center'});sayPoint(i,()=>{read(i);if(i+1<l.points.length)playAll(i+1);else render()})}
function recordSettings(){return guestMode?'<div class="box stack"><b>訪客學習紀錄</b><small>僅保留在目前的瀏覽器分頁，重新整理後可繼續。關閉分頁後將不再保留，不會同步至任何個人帳號。</small>'+btn('清除本次訪客紀錄','resetGuestProgress()','','trash-2')+'</div>':(signedIn?'<small style="overflow-wrap:anywhere">Google 帳號：'+esc(account.user.email)+'。進度與筆跡會同步，語音和字級保留在各裝置。</small><b class="cloudStatus">'+cloudStatus+'</b>'+btn('立即同步','syncNow()')+btn('帶入本機紀錄','bringLocal()')+btn('核對雲端紀錄','verifyBackup()')+'<small id=cloudCheck></small>':'<small>進度與手寫保存在此瀏覽器，清除網站資料前請先備份。</small>')+(!signedIn?btn('還原舊站紀錄','modal.close();showPrivateRestore()','','upload'):'')+'<small>可另外匯出個人備份。</small>'+btn('匯出 JSON','backup()','','download')+(signedIn?'<small>請先登出，再於本機模式還原備份。雲端已有進度時不會自動覆蓋。</small>':'<label>匯入備份或合併轉換檔<input type="file" accept=".json" onchange="restore(this.files[0])"></label>')}
function settings(){pop('學習設定','<div class="box stack"><b>第 1–18 課日文朗讀</b><small>原有男聲音檔保留，其餘男聲與旅行手帳由 VOICEVOX Nemo 合成。音檔無法播放時改用裝置語音。</small>'+'<div class="flex">'+L.map((_,i)=>btn('試播第 '+(i+1)+' 課','previewLesson('+i+')','primary','volume-2')).join('')+'</div>'+btn('停止播放','stop()')+'</div><label>裝置日文語音<select onchange="db.voice=this.value;save()"><option value="">自動選擇</option>'+voiceList().map(v=>'<option '+(v.name===db.voice?'selected':'')+'>'+esc(v.name)+'</option>').join('')+'</select></label><div class="flex">'+btn('試聽',"speak('こんにちは。')")+btn('系統預設測試',"speak('こんにちは。',null,null,'default')")+btn('Kyoko 測試',"speak('こんにちは。',null,null,'kyoko')")+'</div><small id="diag">可用日文語音 '+voiceList().length+' 種</small><div class="flex">語速 '+[1,.75].map(x=>btn(x+'x','db.rate='+x+';save();settings()',db.rate===x?'primary':'')).join('')+'</div><h3 class="line">學習紀錄</h3>'+recordSettings())}
function backup(){if(guestMode)return;let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(Object.keys(collectInk()).length?{...db,cardInk:collectInk()}:db)],{type:'application/json'}));a.download='日和日語-'+day()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
async function restore(f){if(signedIn||guestMode)return;try{let b=JSON.parse(await f.text());if(b.local?.hiyori){toast("請使用「還原舊站紀錄」");return}if(!Array.isArray(b.last)||b.last.length!==2||!L[b.last[0]]||!names[b.last[1]]||!b.courses||!b.days||!b.draft||!b.wrong||!b.last.every(Number.isInteger)||!b.marks.every(m=>[m.n,m.k,m.t,m.uid,m.start].every(Number.isInteger))||!Object.values(b.courses).every(x=>x.at.length===4&&x.at.every(Number.isInteger)&&x.queue.every(Number.isInteger)&&x.read.every(Number.isInteger)&&x.weak.every(Number.isInteger)&&x.answers&&x.talk&&x.memory)||![.75,1].includes(b.rate))throw Error();if(b.format==='hiyori-migration-1'){migrate(b);return}if(confirm('用備份取代目前的學習紀錄？')){importProgress(b)}}catch{toast('無法匯入，請確認備份格式。')}}
Promise.all(['lessons','question-bank','vocabulary-v2'].map(x=>fetch(x+'.json').then(r=>r.json()))).then(([a,b,c])=>{L=a.lessons;Q=b.questions;L[7].points.forEach(point=>point.title=point.title.replaceAll('⾏','行'));for(let h of L){for(let v of c.cards.filter(v=>v.lesson===h.id)){if(v.cardMatch){let x=h.cards.find(x=>(x.original??x.chinese)===v.cardMatch);if(x)x.original??=x.chinese;if(x&&!x.chinese.split("／").includes(v.chinese))x.chinese+='／'+v.chinese}else h.cards.push(v)}for(let x of h.cards)if(x.reading)dict[x.japanese]??=x.reading;for(let x of h.points){for(let [,w,r] of x.japanese.matchAll(/([一-龯々]+)\[([^\]]+)\]/g))dict[w]??=r}}L[2].points[2].japanese=L[2].points[2].japanese.replace('三分[さんぶん]','三分[さんぷん]');L[2].points[2].note=L[2].points[2].note.replace('さんぶん','さんぷん');L[2].cards.find(c=>c.japanese==='分').reading='ふん／ぷん';L[0].points[3].note=L[0].points[3].note.replace('標出新主題','標出新的主詞／主題。「は」標示主題，林さん與兄在各自的句子中也是主詞');go('home');launchSync()}).catch(e=>{main.textContent='無法載入教材，請重新整理。';console.error(e)})

function padUI(){return '<div class="ink">'+btn('手寫練習板','toggleInk(this)','flat','pen-tool')+'<div hidden><canvas width="1000" height="360"></canvas><div class="flex">'+btn('復原','undoInk()')+btn('清除','undoInk(true)')+'<label>筆粗 <input type="range" min="2" max="12" value="5" id="weight"></label></div><small>練習板保存筆跡，沒有自動辨識。請用系統手寫鍵盤將答案輸入文字框。</small></div></div>'}
let strokes,canvas,pen
function toggleInk(b){let panel=b.nextElementSibling;panel.hidden=!panel.hidden;if(panel.hidden)return;canvas=panel.querySelector('canvas');pen=canvas.getContext('2d');strokes=(db.ink??={})[key()]??=[];drawInk();let pointer=null,add=e=>{let a=canvas.getBoundingClientRect();strokes.at(-1).push([(e.clientX-a.left)*1000/a.width,(e.clientY-a.top)*360/a.height,+$('#weight').value*(.65+e.pressure)]);drawInk()};canvas.onpointerdown=e=>{if(pointer!==null||e.pointerType==='touch'&&(e.width>30||e.height>30))return;pointer=e.pointerId;canvas.setPointerCapture(pointer);strokes.push([]);add(e)};canvas.onpointermove=e=>{if(pointer===e.pointerId)add(e)};canvas.onpointerup=canvas.onpointercancel=e=>{if(pointer===e.pointerId){pointer=null;save()}}}
function undoInk(clear=false){if(clear)strokes.length=0;else strokes.pop();drawInk();save()}
function drawInk(){pen.clearRect(0,0,1000,360);pen.lineCap='round';pen.strokeStyle='#1c2430';for(let line of strokes)line.forEach(([x,y,w],i)=>{pen.beginPath();pen.moveTo(...(line[i-1]||[x-.1,y]));pen.lineTo(x,y);pen.lineWidth=w;pen.stroke()})}



// Each card has an independent local writing sheet, including in review mode.
function cardWritingUI(i){
 return '<section class="card card-writing" data-card-ink="'+n+'-'+i+'" aria-label="字卡書寫練習">'+
 '<div class="row writing-heading"><h3>'+ic('pencil')+' 書寫練習</h3><small>Apple Pencil</small></div>'+
 '<canvas class="writing-paper" width="1000" height="500" aria-label="自由手寫練習格"></canvas>'+
 '<div class="writing-controls"><button type="button" data-ink-undo>'+ic('undo-2')+' 復原</button><button type="button" data-ink-clear>'+ic('trash-2')+' 清除</button><button type="button" data-ink-touch aria-pressed="false">'+ic('hand')+' <span>手指：關</span></button></div>'+
 '<small class="writing-hint" role="status">可直接手寫假名或漢字，筆跡保留於此裝置。</small></section>'
}
const cardInkCache=new Map(),cardInkW=1000,cardInkH=500
function mountCardWriting(){
 const board=$('.card-writing');if(!board)return
 const paper=board.querySelector('canvas'),ctx=paper.getContext('2d');if(!ctx)return
 const undo=board.querySelector('[data-ink-undo]'),clear=board.querySelector('[data-ink-clear]'),touch=board.querySelector('[data-ink-touch]'),hint=board.querySelector('.writing-hint')
 const storageKey=inkPrefix+board.dataset.cardInk
 let lines=cardInkCache.get(storageKey)
 if(!lines){try{const raw=JSON.parse(studyStore.getItem(storageKey)||'[]');lines=Array.isArray(raw)?raw:[]}catch{lines=[]}cardInkCache.set(storageKey,lines)}
 const ipad=/iPad/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1
 let finger=!ipad,active=null
 try{const pref=studyStore.getItem(inkPrefix+'touch');if(pref!==null)finger=pref==='true'}catch{}
 const prevent=e=>{if(e.cancelable!==false)e.preventDefault()}
 const dismissSelection=()=>{const selection=window.getSelection?.();if(selection&&!selection.isCollapsed)selection.removeAllRanges()}
 const practice=board.closest('.flashcard-practice')||board
 practice.addEventListener('selectstart',e=>{prevent(e);dismissSelection()})
 practice.addEventListener('contextmenu',prevent)
 function update(){undo.disabled=clear.disabled=!lines.length;touch.setAttribute('aria-pressed',String(finger));touch.classList.toggle('touch-enabled',finger);touch.querySelector('span').textContent='手指：'+(finger?'開':'關')}
 function dot(b){ctx.beginPath();ctx.arc(b[0],b[1],b[2]/2,0,Math.PI*2);ctx.fill()}
 function segment(a,b){ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.lineWidth=(a[2]+b[2])/2;ctx.stroke()}
 function redraw(){
  ctx.clearRect(0,0,cardInkW,cardInkH);ctx.strokeStyle=ctx.fillStyle='#192434';ctx.lineCap=ctx.lineJoin='round'
  for(const line of lines){if(!line.length)continue;dot(line[0]);for(let j=1;j<line.length;j++)segment(line[j-1],line[j])}
  update()
 }
 function persist(){try{if(lines.length)studyStore.setItem(storageKey,JSON.stringify(lines));else studyStore.removeItem(storageKey);pendingSync()}catch{hint.textContent='此裝置儲存空間不足，筆跡僅暫時保留。'}}
 function add(e){
  if(!active)return
  const r=paper.getBoundingClientRect(),sx=paper.clientWidth||r.width,sy=paper.clientHeight||r.height
  if(!sx||!sy)return
  const x=Math.max(0,Math.min(cardInkW,(e.clientX-r.left-paper.clientLeft)/sx*cardInkW)),y=Math.max(0,Math.min(cardInkH,(e.clientY-r.top-paper.clientTop)/sy*cardInkH))
  if(!Number.isFinite(x)||!Number.isFinite(y))return
  const force=e.pressure??e.force,p=active.type==='pen'?(force>0?Math.min(1,force):.45):.5,w=4.5+11*p
  const line=lines.at(-1),a=line.at(-1);if(a&&Math.hypot(a[0]-x,a[1]-y)<1.2)return
  const b=[Math.round(x*10)/10,Math.round(y*10)/10,Math.round(w*10)/10];line.push(b);if(a)segment(a,b);else dot(b)
 }
 function finish(){
  if(!active)return
  const previous=active;active=null;board.classList.remove('is-drawing');if(lines.at(-1)?.length===0)lines.pop();update();persist()
  if(previous.source==='pointer'){try{if(paper.hasPointerCapture(previous.id))paper.releasePointerCapture(previous.id)}catch{}}
 }
 function begin(id,type,source,e){
  if(active)finish();dismissSelection();active={id,type,source};lines.push([]);board.classList.add('is-drawing');add(e);update()
  if(source==='pointer'){try{paper.setPointerCapture(id)}catch{}}
 }
 const matches=e=>active?.source==='pointer'&&active.id===e.pointerId
 // Cancel native selection and other gestures even for rejected palm contacts.
 paper.addEventListener('pointerdown',e=>{
  prevent(e);dismissSelection();const type=e.pointerType||'mouse'
  if(type==='mouse'&&e.button!==0||type==='touch'&&(!finger||e.width>40||e.height>40))return
  if(active&&(type!=='pen'||active.source==='touch'&&active.type==='pen'))return
  begin(e.pointerId,type,'pointer',e)
 })
 paper.addEventListener('pointermove',e=>{
  prevent(e)
  if(!matches(e)){
   // Recover a still-pressed Pencil after Safari cancels or loses an earlier pointer.
   if(e.pointerType!=='pen'||!(e.pressure>0||e.buttons&1)||active?.type==='pen')return
   begin(e.pointerId,'pen','pointer',e)
  }
  let events;try{events=e.getCoalescedEvents?.()}catch{}
  if(events?.length)for(const sample of events)add(sample)
  add(e)
 })
 paper.addEventListener('pointerup',e=>{prevent(e);if(matches(e)){add(e);finish()}})
 paper.addEventListener('pointercancel',e=>{if(matches(e))finish()})
 paper.addEventListener('lostpointercapture',e=>{if(matches(e))finish()})
 // iPad WebKit can also expose Apple Pencil via Touch.touchType rather than PointerEvent.
 // Only explicitly identified stylus touches are accepted when finger writing is off.
 paper.addEventListener('touchstart',e=>{
  const stylus=Array.from(e.changedTouches||[]).find(t=>t.touchType==='stylus')
  if(!finger||stylus||active?.type==='pen')prevent(e)
  if(stylus&&active?.type!=='pen')begin(stylus.identifier,'pen','touch',stylus)
 },{passive:false})
 paper.addEventListener('touchmove',e=>{
  if(!finger||active?.type==='pen')prevent(e)
  if(active?.source==='touch'){const stylus=Array.from(e.changedTouches||[]).find(t=>t.identifier===active.id);if(stylus)add(stylus)}
 },{passive:false})
 for(const name of ['touchend','touchcancel'])paper.addEventListener(name,e=>{
  if(active?.source==='touch'){const stylus=Array.from(e.changedTouches||[]).find(t=>t.identifier===active.id);if(stylus){prevent(e);if(name==='touchend')add(stylus);finish()}}
 },{passive:false})
 // A resting hand on the writing panel's caption or margins must not start text selection.
 for(const name of ['touchstart','touchmove'])board.addEventListener(name,e=>{
  if(e.target===paper||e.target.closest?.('button'))return
  prevent(e);dismissSelection()
 },{passive:false})
 board.addEventListener('pointerdown',e=>{if(e.target===paper||e.target.closest?.('button'))return;prevent(e);dismissSelection()})
 undo.addEventListener('click',()=>{if(active)return;lines.pop();redraw();persist()})
 clear.addEventListener('click',()=>{if(active)return;lines.length=0;redraw();persist()})
 touch.addEventListener('click',()=>{if(active)return;finger=!finger;try{studyStore.setItem(inkPrefix+'touch',String(finger))}catch{}update()})
 redraw()
}
