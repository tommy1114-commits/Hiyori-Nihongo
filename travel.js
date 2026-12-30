const placeRows = [["北海道","ほっかいどう","雪の駅","snow","駅の前に雪_あります。","が","を","で","車站前有積雪。","介紹某處有什麼，物品後接が，再用あります。","10"],
["青森県","あおもりけん","りんご市","apple","りんごを_ください。","三つ","三時","三人","請給我三顆蘋果。","三つ讀みっつ。三時是三點，三人是三個人。","4"],
["岩手県","いわてけん","南部鉄器","cup","この鉄瓶は_ですか。","いくら","いくつ","いつ","這把鐵壺多少錢？","いくら問價錢，いくつ問數量，いつ問時間。","4"],
["宮城県","みやぎけん","松島の船","boat","船_島へ行きます。","で","が","の","搭船去島上。","交通工具接で，目的地接へ。","6"],
["秋田県","あきたけん","温泉の朝","spa","温泉に_ことがあります。","入った","入る","入り","我曾經泡過溫泉。","分享曾有的經驗，用動詞た形接ことがあります。","17"],
["山形県","やまがたけん","さくらんぼ","apple","さくらんぼは_です。","甘かった","甘いでした","甘いかった","櫻桃吃起來很甜。","吃完回想味道，甘い去掉い再接かった。","9"],
["福島県","ふくしまけん","会津の城","castle","お城は駅_北にあります。","の","で","を","城堡在車站的北邊。","用名詞＋の＋方位表示相對位置。","5"],
["茨城県","いばらきけん","花の丘","flower","花を_行きませんか。","見に","見るに","見たに","要不要去賞花？","見ます去掉ます，加に表示前往的目的。","8"],
["栃木県","とちぎけん","日光の森","tree","森の中はとても_。","静かでした","静かかったです","静かいでした","森林裡非常安靜。","回想當時的情景，な形容詞静か接でした。","9"],
["群馬県","ぐんまけん","草津の湯","spa","温泉に入る_、水を飲みます。","前に","た後で","てから","泡溫泉之前先喝水。","前に接辭書形，這裡是入る前に。","15"],
["埼玉県","さいたまけん","川越の鐘","clock","鐘は何時_鳴りますか。","に","を","が","鐘幾點響？","問具體時刻用何時に。","6"],
["千葉県","ちばけん","海辺の電車","train","電車は九時_出ます。","ごろ","ぐらい","から","電車九點左右出發。","ごろ接在時刻後面，表示大約幾點。","7"],
["東京都","とうきょうと","東京駅","train","すみません、出口は_でしょうか。","どちら","何時","何人","不好意思，請問出口在哪邊？","問方向可用どちら，でしょうか讓語氣更客氣。","3"],
["神奈川県","かながわけん","横浜の港","boat","今、港で写真を_います。","撮って","撮る","撮り","我現在正在港邊拍照。","正在做的動作用て形＋います。撮る的て形是撮って。","15"],
["新潟県","にいがたけん","雪国のご飯","rice","このご飯はとても_です。","おいしい","おいしく","おいしな","這碗飯非常好吃。","い形容詞可直接接です。","8"],
["富山県","とやまけん","立山の雪","mountain","山の上は_ですか。","寒い","寒く","寒さに","山上冷嗎？","用寒いですか詢問氣溫，寒く可接動詞或ない。","8"],
["石川県","いしかわけん","金沢の庭","tree","庭を_、お茶を飲みました。","見て","見る","見ます","看完庭園，接著喝了茶。","動詞て形能串起先後發生的動作。","13"],
["福井県","ふくいけん","恐竜の博物館","bone","ここで写真を撮って_ですか。","もいい","ください","います","這裡可以拍照嗎？","自己想拍照，先用てもいいですか徵求同意。","12"],
["山梨県","やまなしけん","富士の湖","mountain","富士山の写真を撮るの_好きです。","が","で","へ","我喜歡拍富士山。","動作接の變成名詞，再接が好きです。","11"],
["長野県","ながのけん","山のそば屋","rice","そばを食べた_、散歩しました。","後で","ながら","てから","吃完蕎麥麵後去散步。","食べた是た形，用た後で表示之後。","13"],
["岐阜県","ぎふけん","山里の家","house","あの家_誰の家ですか。","は","を","で","那棟房子是誰的？","は提示正在談論的房子，誰の問所有人。","2"],
["静岡県","しずおかけん","お茶の時間","cup","このお茶を飲んで_。","みます","います","ください","我來試喝這杯茶。","てみます表示自己嘗試看看。","15"],
["愛知県","あいちけん","名古屋の朝","cup","毎朝、喫茶店_朝ご飯を食べます。","で","に","へ","每天早上在咖啡店吃早餐。","吃飯是動作，發生地點用で。","7"],
["三重県","みえけん","伊勢の道","tree","友達_伊勢へ行きました。","と","を","が","我和朋友去伊勢了。","同行的對象後面加と。","6"],
["滋賀県","しがけん","琵琶湖の風","boat","湖の近く_ホテルがあります。","に","を","へ","湖附近有飯店。","存在的位置用に，存在的東西用が。","10"],
["京都府","きょうとふ","京都の小道","flower","ここでは_歩いてください。","静かに","静かな","静かだ","在這裡請安靜地走。","静か修飾動詞時加に，修飾名詞時加な。","14"],
["大阪府","おおさかふ","市場の昼","rice","たこ焼きを二つ_。","ください","あります","です","請給我兩份章魚燒。","點餐時用商品＋を＋數量＋ください。","4"],
["兵庫県","ひょうごけん","神戸の夜","boat","夜景はとても_。","きれいでした","きれいかったです","きれくでした","夜景非常美。","きれい是な形容詞，過去肯定用でした。","9"],
["奈良県","ならけん","公園の鹿","deer","公園に鹿が_。","います","あります","です","公園裡有鹿。","動物和人的存在用います。","10"],
["和歌山県","わかやまけん","みかん畑","apple","みかんを食べ_、海を見ます。","ながら","たこと","に","我邊吃橘子邊看海。","食べます去掉ます接ながら，主要動作放後面。","13"],
["鳥取県","とっとりけん","砂丘の足跡","mountain","砂の上は_です。","歩きにくい","歩くにくい","歩いてにくい","沙地上不好走。","歩きます去掉ます，加にくい表示不容易做。","14"],
["島根県","しまねけん","出雲の旅","train","昨日、出雲へ_。","行きませんでした","行きません","行かないです","昨天沒有去出雲。","過去否定的禮貌形用ませんでした。","6"],
["岡山県","おかやまけん","白桃の店","apple","_桃は一ついくらですか。","この","これ","ここ","這顆桃子一顆多少錢？","後面直接接名詞桃，要用この。","2"],
["広島県","ひろしまけん","宮島の船","boat","船で十分_かかります。","ぐらい","ごろ","だけに","搭船約要十分鐘。","十分是一段時間，用ぐらい表示約略長度。","7"],
["山口県","やまぐちけん","橋の向こう","mountain","橋を渡って_、右に曲がります。","から","前に","後で","過了橋再右轉。","前面是渡って，用てから表示先後順序。","15"],
["徳島県","とくしまけん","阿波踊り","music","踊る_好きです。","のが","ことを","のに","我喜歡跳舞。","辭書形接の，再用が標出喜歡的事。","11"],
["香川県","かがわけん","うどん巡り","rice","うどんを食べ_来ました。","に","が","の","我是來吃烏龍麵的。","移動的目的用ます形去ます加に。","8"],
["愛媛県","えひめけん","道後の湯","spa","温泉から出た_です。","ばかり","前に","ながら","我剛泡完溫泉出來。","たばかり表示說話者覺得才剛完成。","17"],
["高知県","こうちけん","朝市の野菜","apple","市場には野菜_果物などがあります。","や","で","を","市場有蔬菜、水果等。","や和など搭配，表示舉幾個例子。","10"],
["福岡県","ふくおかけん","屋台の夜","rice","ラーメンを一杯_。","お願いします","食べました","作ります","麻煩給我一碗拉麵。","一杯讀いっぱい。お願いします可用於點餐。","4"],
["佐賀県","さがけん","器の里","cup","このお皿を見せて_。","くださいませんか","もありますか","に行きますか","能請您給我看這個盤子嗎？","請對方做事，用てくださいませんか。","12"],
["長崎県","ながさきけん","坂の街","house","この町は坂が多い_思います。","と","だと","なと","我覺得這座城市坡道很多。","い形容詞普通形直接接と思います。","18"],
["熊本県","くまもとけん","城下町の出会い","castle","初めまして。林_。","です","ます","あります","初次見面，我姓林。","介紹姓名時，名字直接接です。","1"],
["大分県","おおいたけん","湯けむりの町","spa","姉は別府に_います。","住んで","住み","住む","我姊姊住在別府。","住んでいます表示持續的居住狀態。","16"],
["宮崎県","みやざきけん","海辺の休日","boat","海で泳いだり、写真を_します。","撮ったり","撮るたり","撮りたり","在海邊游泳、拍照等等。","撮る的た形是撮った，列舉時接り。","13"],
["鹿児島県","かごしまけん","桜島の空","mountain","フェリーは_出ますか。","何時に","何人を","いくらで","渡輪幾點出發？","問出發時刻用何時に，讀なんじに。","3"],
["沖縄県","おきなわけん","島の音楽","music","沖縄の音楽を聞いたことが_。","あります","います","します","我曾經聽過沖繩的音樂。","經驗句用動詞た形加ことがあります。","17"]]
const tripCards=[["車站前的腳印一排排，走到月台就被新雪蓋住了。","雪","ゆき","雪"],
["挑了三顆蘋果，回程的帆布袋一路都是甜香。","りんご","りんご","蘋果"],
["鐵壺裡的水在唱歌。老闆倒了兩杯茶，示意我坐下。","鉄瓶","てつびん","鐵壺"],
["船靠岸時才發現，剛才遠遠看見的小島上也有一間小店。","島","しま","島嶼"],
["走進木造小旅館，櫃檯旁掛著一排不同花色的浴衣。","温泉","おんせん","溫泉"],
["剛摘下的櫻桃還帶著葉子，兩顆碰在一起像小鈴鐺。","さくらんぼ","さくらんぼ","櫻桃"],
["從車站往北走，城堡的屋頂先從樹梢露了出來。","城","しろ","城堡"],
["爬上花田旁的小坡，一大片藍色就這麼接上了天空。","花","はな","花"],
["林子裡只聽見鞋底踩過落葉的沙沙聲。","森","もり","森林"],
["剛泡完湯又想起來，冰涼的水還放在更衣室的窗邊。","水","みず","水"],
["拿起手機想錄下鐘聲，卻把隔壁店員的招呼聲也錄進去了。","鐘","かね","鐘"],
["列車轉了個彎，整排乘客都望向海的那一邊。","電車","でんしゃ","電車"],
["從地下街鑽出來，終於找到約好碰面的紅磚站房。","出口","でぐち","出口"],
["趁夕陽還沒沉進港裡，替路過的一家人拍了張合照。","港","みなと","港口"],
["剛煮好的白飯冒著熱氣，先吃一口再決定要配什麼。","ご飯","ごはん","米飯"],
["山腳下還穿著短袖，上了山卻想借一件外套。","寒い","さむい","寒冷"],
["繞庭園走了一圈，回到茶席時，杯裡倒映著一棵松樹。","庭","にわ","庭園"],
["仰頭看著天花板下的恐龍骨架，鏡頭怎麼退都拍不全。","写真","しゃしん","照片"],
["等了一早上，雲終於散開，湖裡多了一座倒過來的富士山。","富士山","ふじさん","富士山"],
["麵店門口有張手繪步道圖。吃飽後，就沿著溪邊散散步吧。","散歩","さんぽ","散步"],
["屋頂斜斜的，屋簷下還晾著昨天剛洗好的圍巾。","家","いえ","房子"],
["試喝了兩杯茶，最喜歡那杯喝完後還會回甘的。","お茶","おちゃ","茶"],
["點了咖啡，旁邊配著一片烤得金黃的厚吐司。","喫茶店","きっさてん","咖啡店"],
["兩個人各拿一張地圖，走了半天才發現地圖拿反了。","友達","ともだち","朋友"],
["旅館窗外有片湖，晚上可以看見遠方零星的船燈。","湖","みずうみ","湖泊"],
["小巷裡的木門半掩著，我和朋友放輕了腳步。","静か","しずか","安靜"],
["一人一盒章魚燒，第一顆總是燙得讓人說不出話。","たこ焼き","たこやき","章魚燒"],
["坐在港邊等天黑，看燈光一盞一盞亮起來。","夜景","やけい","夜景"],
["剛收起地圖，一頭鹿已經靠過來，好奇地聞著我的背包。","鹿","しか","鹿"],
["坐在海堤上剝橘子，海風吹得果皮在掌心打轉。","みかん","みかん","橘子"],
["回頭看見一串歪歪斜斜的腳印，鞋子裡也裝了半片沙丘。","砂","すな","沙子"],
["昨天沒趕上車，今天提早到月台，還有時間買個便當。","昨日","きのう","昨天"],
["桃子一顆顆套著白色網套，店員挑了一顆今天就能吃的。","桃","もも","桃子"],
["才剛站到甲板上吹風，對岸的碼頭就近在眼前。","船","ふね","船"],
["過橋後往右轉，河岸邊藏著一間賣明信片的店。","橋","はし","橋"],
["起初只敢跟著拍手，最後也跟著隊伍踏出第一步。","踊る","おどる","跳舞"],
["挑好麵條再選配料，決定今天加一片酥脆的炸蓮藕。","うどん","うどん","烏龍麵"],
["剛走出澡堂，坐在長椅上慢慢把頭髮吹乾。","出る","でる","出來"],
["市場還沒收攤，攤主切了一小片水果讓我嚐嚐。","野菜","やさい","蔬菜"],
["掀開屋台的布簾，剛好剩下一個靠近湯鍋的位子。","一杯","いっぱい","一碗、一杯"],
["盤子邊緣有一圈手繪的青花，每一朵的方向都不一樣。","皿","さら","盤子"],
["沿著長坡慢慢爬，回頭才發現港口已在腳下。","坂","さか","坡道"],
["城門前借問方向，聊著聊著，認識了今天的第一位新朋友。","初めまして","はじめまして","初次見面"],
["姊姊傳來一張照片，屋頂之間升起一縷縷白色水蒸氣。","姉","あね","自己的姊姊"],
["海水沾在鏡頭上，洗出來的小照片竟多了一圈光暈。","泳ぐ","およぐ","游泳"],
["等船時望著海對面的山，差點忘記看發船時間。","何時","なんじ","幾點"],
["旅行最後一晚，隔著窗戶又聽見白天那段熟悉的旋律。","音楽","おんがく","音樂"]]
// Permanent numeric ids follow prefecture order. The journal stores only date → station → true.
const tripRegions=['北海道','東北','關東','中部','近畿','中國','四國','九州・沖繩']
const stampIcons={snow:'snowflake',apple:'apple',cup:'cup-soda',boat:'ship',spa:'bath',castle:'castle',flower:'flower-2',tree:'trees',clock:'clock',train:'train-front',rice:'soup',mountain:'mountain-snow',bone:'bone',house:'house',deer:'rabbit',music:'music-2'}
const stations=placeRows.map(([name,kana,title,icon,line,correct,b,c,zh,note,lesson],i)=>({
 id:i+1,name,kana,title,icon,line,correct,b,c,zh,note,lesson:Number(lesson),
 region:[1,7,14,23,30,35,39,47].findIndex(end=>i<end)
}))
const travelModes=['補一句','聽日文','選日文']
let tripRegion=-1,tripFilter='all',tripFromHome=false
let tripCurrent=null,tripDate='',tripMode=0,tripWon=false,tripOrder=[]
function tripDay(date=day()){
 const [y,m,d]=date.split('-').map(Number)
 return Math.floor(Date.UTC(y,m-1,d)/86400000)
}
function dailyTrip(date=day()){
 return stations[(tripDay(date)*13)%stations.length]
}
function travelLog(){
 const visits={},regions=new Set(),dates=[]
 for(const date of Object.keys(db.travel||{}).filter(x=>/^\d{4}-\d{1,2}-\d{1,2}$/.test(x)).sort((a,b)=>tripDay(a)-tripDay(b))){
  const items=stations.filter(x=>db.travel[date]?.[x.id]===true)
  if(!items.length)continue
  dates.push([date,items])
  for(const x of items){
   visits[x.id]??=date
   regions.add(x.region)
  }
 }
 const count=Object.keys(visits).length
 const days=dates.length
 const milestones=[
  ['map-pin','旅程開始',count,1,'枚章'],
  ['mail','寄來的明信片',count,5,'枚章'],
  ['calendar-days','慢慢走也很好',days,3,'個旅行日'],
  ['train-front','跨區列車',regions.size,4,'個地區'],
  ['book-heart','旅行成了習慣',days,10,'個旅行日'],
  ['map','走遍八區',regions.size,8,'個地區'],
  ['stamp','半本手帳',count,24,'枚章'],
  ['award','日本一周',count,47,'枚章']
 ].map(([icon,name,value,target,unit])=>({icon,name,value,target,unit,met:value>=target}))
 return {visits,dates,count,days,milestones,earned:milestones.filter(x=>x.met)}
}
function stamp(x,filled=true){
 const icon=x.icon==='deer'?'<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><path d="M14 14Q8 11 9 3M10 9 4 6M26 14Q32 11 31 3M30 9 36 6M14 16Q9 12 3 15Q6 21 11 21Q12 36 20 36Q28 36 29 21Q34 21 37 15Q31 12 26 16Q20 12 14 16ZM16 23v1M24 23v1M18 30h4l-2 2z"/></svg>':ic(stampIcons[x.icon])
 return '<span aria-hidden="true" class="postmark mark'+x.region+(filled?' stamped':'')+'"><span>'+pad(x.id)+' · 日本</span>'+icon+'<b lang="ja">'+x.name+'</b></span>'
}
function travelStrip(){
 const date=day(),x=dailyTrip(date),log=travelLog(),won=db.travel?.[date]?.[x.id]
 return '<section class="travel-strip" data-day="'+date+'" aria-label="今日旅行">'+stamp(x,!!won)+
 '<div class="trip-lead"><small>'+(won?'今日已到訪':'今日一站')+'　／　'+travelModes[tripDay(date)%3]+'</small><h2>'+x.name+' · <span lang="ja">'+x.title+'</span></h2></div>'+
 '<div class="trip-actions">'+btn(won?'再練一次':'出發答一題','visitToday()','primary','train-front')+btn('旅行手帳 '+log.count+'/47','openJournal()','flat','book-open')+'</div></section>'
}
function openJournal(){
 tripRegion=-1;tripFilter='all'
 go('journal')
 $('#journalTitle').focus({preventScroll:true})
}
function filterTrip(){
 tripRegion=Number($('#journeyRegion').value)
 tripFilter=$('#journeyFilter').value
 $('#tripShelf').innerHTML=stampShelf(travelLog())
 icons()
}
function stampShelf(log){
 const group=stations.filter(x=>(tripRegion<0||x.region===tripRegion)&&(tripFilter==='all'||!!log.visits[x.id]===(tripFilter==='visited')))
 return '<p class="muted" role="status">'+(group.length?'顯示 '+group.length+' 站 · 點空章答題，點已蓋的章翻閱明信片。':tripFilter==='visited'?'還沒在這裡蓋章，切到全部就能出發。':'這一區已全部到訪。')+'</p><div class="stamp-grid">'+group.map(x=>{
  const when=log.visits[x.id]
  return '<button onclick="browseStation('+x.id+')" class="station" id="station'+x.id+'" aria-label="'+x.name+' '+x.title+(when?' 已收集，查看明信片':' 未收集')+'">'+stamp(x,!!when)+'<span lang="ja">'+x.title+'</span><small>'+(when?'✓ '+when:'前往 '+x.name)+'</small></button>'
 }).join('')+'</div>'
}
function journal(){
 const log=travelLog()
 return '<div class="journal stack">'+row('<h1 tabindex="-1" id="journalTitle">日本旅行手帳</h1>',btn('回到今日',"go('home')",'flat','arrow-left'))+
 '<div class="trip-totals"><div><b>'+log.count+' / 47</b>都道府縣</div><div><b>'+log.days+'</b>旅行日</div><div><b>'+log.earned.length+' / '+log.milestones.length+'</b>成就</div></div>'+
 '<p>每站答對一句，就能收集一枚章和一張旅行明信片。哪天出發都可以。'+(guestMode?'訪客紀錄只留在本分頁。':'')+'</p>'+
 '<details class="travel-fold"><summary>旅途成就 · '+log.earned.length+' 項達成</summary><p class="muted">只算累積，不必連續。一天去好幾站，也算一個旅行日。</p><div class="medals">'+log.milestones.map(m=>'<div class="'+(m.met?'achieved':'')+'">'+ic(m.icon)+'<div><b>'+m.name+'</b><small>'+(m.met?'已達成 · '+m.target:m.value+' / '+m.target)+' '+m.unit+'</small></div></div>').join('')+'</div></details>'+
 '<details class="travel-fold"><summary>旅行足跡 · '+log.days+' 天</summary><div class="travel-dates">'+(log.dates.reverse().map(([date,items])=>'<div><b>'+date+'</b><div class="flex">'+items.map(x=>btn(x.name,'browseStation('+x.id+')','flat')).join('')+'</div></div>').join('')||'<p>第一次蓋章後，這裡會留下日期和地點。</p>')+'</div></details>'+
 '<div class="row"><h2>紀念章</h2><div class="flex trip-filters"><select id="journeyRegion" aria-label="旅行地區" onchange="filterTrip()">'+['所有地區',...tripRegions].map((r,i)=>'<option value="'+(i-1)+'" '+(tripRegion===i-1?'selected':'')+'>'+r+'</option>').join('')+'</select>'+
 '<select id="journeyFilter" aria-label="收集狀態" onchange="filterTrip()">'+[['all','全部'],['visited','已收集'],['new','未收集']].map(([v,text])=>'<option value="'+v+'" '+(tripFilter===v?'selected':'')+'>'+text+'</option>').join('')+'</select></div></div>'+
 '<div id="tripShelf">'+stampShelf(log)+'</div></div>'
}
function browseStation(id){
 const date=travelLog().visits[id]
 if(!date)return visitStation(id)
 tripCurrent=stations[id-1]
 tripFromHome=false
 tripWon={message:'旅行明信片',awards:'首次到訪　'+date,review:true}
 go('visit')
 $('#tripTitle').focus({preventScroll:true})
}
function postcard(x){
 const [line,word,reading,meaning]=tripCards[x.id-1]
 return '<div class="trip-letter">'+tripIllustration(x)+'<small>旅途隨筆　／　'+pad(x.id)+'</small><p>'+line+'</p><b lang="ja">'+word+'</b>'+(word===reading?'':' 〈'+reading+'〉')+' · '+meaning+'</div>'
}
function visitToday(){visitStation(dailyTrip().id,true)}
function visitStation(id,fromHome=false){
 tripCurrent=stations[id-1]
 tripFromHome=fromHome
 tripDate=day()
 tripMode=(tripDay(tripDate)+(id===dailyTrip().id?0:id))%3
 tripWon=false
 const x=tripCurrent
 tripOrder=mix([x.correct,x.b,x.c])
 go('visit')
 $('#tripTitle').focus({preventScroll:true})
}
function leaveTrip(){
 if(tripFromHome){go('home');$('.travel-strip button').focus({preventScroll:true});return}
 go('journal')
 const origin=$('#station'+tripCurrent.id)||$('#journeyFilter')
 origin.focus({preventScroll:true});origin.scrollIntoView({block:'center'})
}
function voiceTrip(button){
 const x=tripCurrent
 playClip('trip'+x.id,x.line.replace('_',x.correct),null,button,false,0,'voice-trip.json')
}
function tripQuestion(){
 const x=tripCurrent,full=x.line.replace('_',x.correct)
 const [a,b]=x.line.split('_')
 const gap='<div class="jp trip-text" lang="ja">'+a+'<span class="blank">　？　</span>'+b+'</div>'
 const play=btn('聽男聲','voiceTrip(this)','','volume-2')
 const clue='<p>'+x.zh+'</p>'
 const formats=[clue+gap,'<p>聽完後，選出空格裡的詞。</p>'+gap,clue+'<p class="muted">哪一句最符合這個意思？</p>']
 const head=row(btn(tripFromHome?'回到今日':'回到手帳','leaveTrip()','flat','arrow-left'),'<small>'+tripRegions[x.region]+'　·　第 '+pad(x.id)+' 站</small>')
 const top='<div class="trip-destination">'+stamp(x,tripWon||!!travelLog().visits[x.id])+'<div><small lang="ja">'+x.kana+'</small><h1 id="tripTitle" tabindex="-1">'+x.name+'</h1><b lang="ja">'+x.title+'</b></div></div>'
 return '<div class="trip-room stack">'+head+top+'<section class="card stack">'+(tripWon?
 '<h2 tabindex="-1" id="arrived">'+tripWon.message+'</h2><div role="status" class="trip-earned">'+tripWon.awards+'</div>'+postcard(x)+'<div class="jp" lang="ja">'+full+'</div>'+clue+'<div class="box">'+x.note+'</div>'+play+
 (tripWon.review?btn('再答一次','visitStation('+x.id+')','primary','refresh-cw'):btn('翻開旅行手帳','openJournal()','primary','book-open'))+btn('相關講義 · 第 '+pad(x.lesson)+' 課 '+titles[x.lesson-1],'lesson('+(x.lesson-1)+')','flat','library'):
 row('<h2>'+travelModes[tripMode]+'</h2>',play)+formats[tripMode]+
 '<div class="trip-options">'+tripOrder.map((word,i)=>'<button lang="ja" onclick="answerTrip('+i+',this)">'+(tripMode===2?x.line.replace('_',word):word)+'</button>').join('')+'</div>'+
 '<div role="status" id="tripFeedback"></div><details><summary>看提示</summary>'+clue+'<p>'+x.note+'</p></details>')+'</section></div>'
}
function answerTrip(index,button){
 if(page!=='visit'||tripWon)return
 const x=tripCurrent
 if(tripOrder[index]!==x.correct){
  button.classList.add('try-again')
  $('#tripFeedback').textContent='再試一次。'+x.note
  return
 }
 stop()
 const before=travelLog()
 const date=day(),already=db.travel?.[date]?.[x.id]
 if(!already){
  const previous=db.travel,oldDay=db.days[date]
  db.travel={...previous,[date]:{...previous?.[date],[x.id]:true}}
  if(!save(true)){
   if(previous)db.travel=previous;else delete db.travel
   if(oldDay===undefined)delete db.days[date];else db.days[date]=oldDay
   return
  }
 }
 const log=travelLog(),unlocked=log.earned.filter(m=>!before.earned.some(a=>a.name===m.name))
 tripWon={message:before.visits[x.id]?'重溫成功 · '+x.name:'蓋章成功 · '+x.name,
  awards:unlocked.length?'新成就　'+unlocked.map(m=>m.name).join('、'):'已收集 '+log.count+' / 47 枚紀念章'}
 render()
 $('#arrived').focus({preventScroll:true});scrollTo(0,0)
}
function refreshToday(){
 const strip=document.querySelector('.travel-strip')
 if(strip&&strip.dataset.day!==day()&&!document.hidden&&!modal.open)render()
}
setInterval(refreshToday,60000)
document.addEventListener('visibilitychange',refreshToday)
// Small, fictional landscapes drawn for the travel album. All SVG choices are from static lesson data.
function tripIllustration(x){
 const winter=x.region===0||[15,16].includes(x.id)
 const water=['boat','spa','music'].includes(x.icon)||[12,19,23,25,28,30,33,34,35,45,47].includes(x.id)
 const night=[11,14,28,36,40,47].includes(x.id)
 const autumn=[3,5,7,9,17,20,21,26,29,31,32,37].includes(x.id)
 const sky=night?'#364369':winter?'#abd9f9':autumn?'#ffd6b5':'#bbe5ef'
 const far=night?'#6973a1':winter?'#deeaf6':autumn?'#de9972':'#82b7ad'
 const near=night?'#394f76':winter?'#f1f9ff':autumn?'#d87747':'#609a86'
 const leaf=winter?'#d9edfa':autumn?'#ef884a':night?'#405984':'#58aa7b'
 const sun=90+(x.id*77)%400
 const train=x.icon==='train'||x.id===1||x.id===13
 const pine=(a,h)=>'<g transform="translate('+a+' 142) scale('+h+')"><path fill="#b58462" d="M-3 0v-25h6V0z"/><path fill="'+leaf+'" d="M0-81l-17 31h8l-14 24h10l-15 18h56L13-26h9L8-50h9z"/></g>'
 const houses=Array.from({length:7},(_,i)=>{
  const h=15+(x.id+i*11)%21
  return '<g transform="translate('+(120+i*50)+' '+(117-h)+')"><rect x="0" y="0" width="42" height="'+h+'" fill="'+(i%2?'#ffedcb':'#fffaf2')+'"/><path d="M-5 0 5-11h32L47 0z" fill="'+(i%3?'#45607b':'#ce5a41')+'"/><path d="M8 6h10v8H8zM25 6h10v8H25z" fill="'+(night?'#ffd96d':'#abc6d1')+'"/></g>'
 }).join('')
 const boat='<g transform="translate('+(145+x.id*5)+' 134)"><path fill="#fff7df" d="M0-7h80l-12 13H13z"/><path d="M21-7v-15h37v15M38-22v-12" fill="#e59963"/><path d="M38-34l14 4-14 4z" fill="#df5c4e"/></g>'
 const rail='<path d="M0 148h640M0 154h640"/><g transform="translate('+(46+x.id*7)+' 99)"><rect width="230" height="46" rx="10" fill="#fff2cb"/><path d="M0 30h230v9H0z" fill="#e87546"/>'+Array.from({length:9},(_,i)=>'<rect x="'+(8+i*24)+'" y="7" width="18" height="16" rx="3" fill="#7eabbc"/>').join('')+'<path d="M114 0v45M70 0 52-12l18-11 18 11z" fill="none"/></g>'
 const stars=Array.from({length:18},(_,i)=>'<circle cx="'+((i*137+18)%640)+'" cy="'+(8+i*31%58)+'" r="2" fill="#ffefae" stroke="none"/>').join('')
 return '<svg viewBox="0 0 640 168" class="postcard-scene" aria-hidden="true" stroke="#23364b" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"><path fill="'+sky+'" stroke="none" d="M0 0h640v168H0z"/>'+
 (night?stars:'<path d="M50 42q4-13 18-11c5-21 36-22 42 0q16-5 23 11zM456 27q5-13 20-10 11-20 31-1 23-3 27 11z" fill="#fffdf3" stroke="none"/>')+
 '<circle cx="'+sun+'" cy="45" r="23" fill="'+(night?'#ffe29d':'#ff8266')+'" stroke="none"/>'+
 '<path d="M0 100 130 49 193 83 310 26 453 85 522 51 640 90v80H0z" fill="'+far+'"/>'+
 (winter||x.icon==='mountain'?'<path d="M247 57 310 26 388 58l-43-5-10 8-35-11-17 10-10-7z" fill="#fffdf4"/>':'')+
 '<path d="M0 77q150-4 230 51Q400 55 640 87v85H0z" fill="'+near+'"/>'+houses+
 '<path fill="'+(water?'#64b6c6':winter?'#ffffff':'#e4ce8f')+'" d="M0 115h640v55H0z"/>'+
 (water?'<path stroke="#e3fffe" d="M120 128h68m10 12h36m87 14h44m18-30h30m41 13h74"/>'+boat:'')+
 pine(36,1.24)+pine(90,.72)+pine(562,1.12)+pine(612,.78)+(train?rail:'')+localScene(x)+
 (x.icon==='spa'?'<path stroke="white" fill="none" stroke-width="4" d="M212 72q-10-12 0-20t0-20M230 69q-10-12 0-20t0-20M248 72q-10-12 0-20t0-20"/>':'')+
 '<rect x="530" y="12" width="92" height="28" rx="4" fill="#fff9eb" stroke-dasharray="3 3"/><text x="576" y="32" text-anchor="middle" fill="#77392d" stroke="none" font-size="16" font-weight="bold">旅　'+pad(x.id)+'</text></svg>'
}

function localScene(x){
 const castle='<g transform="translate(300 16)"><path fill="#adb2bd" d="M-44 101l10-24h68l10 24z"/><path fill="#fff7e8" d="M-32 77V56h9V36h8V19h30v17h8v20h9v21Z"/><path fill="#387673" d="M-50 60Q-29 57-18 43h36Q29 57 50 60Q32 66 0 57Q-32 66-50 60ZM-39 39Q-24 40-13 26h26Q24 40 39 39Q36 45 0 40Q-36 45-39 39ZM-28 21Q-12 19 0 4Q12 19 28 21Z"/><path d="M-16 67v5m8-5v5m8-5v5m8-5v5m8-5v5M-8 47v4m8-4v4m8-4v4M0 22v4" stroke-width="4"/></g>'
 const stall='<g transform="translate(275 66)"><path d="M0 87V22h105v65" fill="#ac6341"/><rect x="8" y="38" width="89" height="29" fill="#fff1b5"/><path d="M-5 70h115v8H-5z" fill="#f7c58c"/>'+Array.from({length:7},(_,i)=>'<path transform="translate('+(i*17-7)+' 0)" d="M0 25 5 0h13l-1 25v7q-8 10-17 0Z" fill="'+(i%2?'#fff1c7':'#dc5f40')+'"/>').join('')+'<path d="M25 67q7-15 14 0m2 0q7-15 14 0m3 0q7-15 14 0" fill="#e58e48"/></g>'
 const orchard=Array.from({length:3},(_,j)=>'<g transform="translate('+(180+j*150)+' '+(j%2?144:158)+')"><path d="M-4 0v-45h8V0Z" fill="#926a46"/><circle cy="-48" r="36" fill="#589865"/>'+[[-20,-47],[3,-32],[18,-55],[-5,-68]].map(([a,b])=>'<circle cx="'+a+'" cy="'+b+'" r="7" fill="'+(x.id===30?'#ffae37':'#f36a58')+'"/>').join('')+'</g>').join('')
 const gate='<g transform="translate(287 50)" fill="#e85d38"><path d="M0 100 7 14H19L14 100ZM88 100 81 14H69L74 100Z"/><path d="M-8 31H96V40H-8ZM-20 8Q44 18 108 8L98 20H-10Z"/><path fill="#2f4152" d="M-27 0Q44 11 115 0L110 10Q44 21-22 10Z"/><rect x="37" y="16" width="14" height="19" fill="#ffdc81"/></g>'
 if(x.icon==='castle')return castle
 if([3,22,23,27,37,39,40,41].includes(x.id))return stall
 if(x.icon==='apple'&&x.id!==33)return orchard
 if([24,26,34].includes(x.id))return gate
 if([8,9,17,21,29].includes(x.id))return '<g fill="#f296a0">'+Array.from({length:24},(_,j)=>'<circle cx="'+(7+(j*59)%640)+'" cy="'+(157-(j*19)%22)+'" r="8"/>').join('')+'</g>'
 return ''
}

