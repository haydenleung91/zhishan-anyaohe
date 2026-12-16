/* ========== 示範模式、教學、每頁說明 ========== */
/* 示範同真用分開：入示範之前先將真資料放埋一邊，離開就攞返 */
const REAL=KEY+"_real";
function loadDemo(){if(S.done&&!S.demo)try{localStorage.setItem(REAL,JSON.stringify(S))}catch(e){return toast("手機空間不足，入唔到示範模式")}
S=Object.assign(fresh(),{ai:S.ai,aiSeen:S.aiSeen,voice:S.voice,tapv:S.tapv,sz:S.sz,lang:S.lang,day:new Date().toDateString()});
const wd=new Date().getDay(),A=dd();S.conds=["gout","dm"];
S.meds=[{n:"Metformin",u:"降糖藥",f:"藥丸",lk:"白色圓粒",dn:500,du:"mg",d:"500mg",q:1,qu:"粒",fr:"d2",sl:[0,2],wd},{n:"Allopurinol",u:"痛風藥",f:"藥丸",lk:"白色細粒",dn:100,du:"mg",d:"100mg",q:1,qu:"粒",fr:"d1",sl:[0],wd},{n:"Ozempic（GLP-1）",u:"控糖針",f:"針劑",lk:"筆形針筒",dn:0.25,du:"mg",d:"0.25mg",q:1,qu:"針",fr:"w1",sl:[0],wd}].map(m=>({...m,ad:A}));
S.nick="陳婆婆";S.ec={name:"陳小明",phone:"",ch:"wa"};S.demo=S.done=S.toured=1;S.pin="0000";
/* 已經過咗時限嘅，當佢食咗，唔使一開示範就彈漏服 */
overdue().forEach(x=>{const i=tIdx(x);[boxLeft(i),selfLeft(i)].forEach(L=>{if(L.length){mark(L,i);addLog({t:x.t,n:L.map(m=>m.n).join("、")+"（示範）",s:"按時",i,k:isSelf(L[0])?"j":"b"})}})});
tab="home";U.batch=[];U.res=[];save();closeOv();render()}
function exitDemo(){let r=null;try{r=localStorage.getItem(REAL);localStorage.removeItem(REAL)}catch(e){}const ai=S.ai;S=r?load(r):Object.assign(fresh(),{ai,day:S.day});save();closeOv();tab="home";migrate();rollDay();render();toast(r?"✓ 用返你自己嘅資料":"已離開示範")}
let LV=0;const LVN=["① 準時提醒","② 遲 10 分鐘","③ 未有記錄","④ 搵屋企人"];
function lvDemo(){const x=nextT()||ons()[0];if(!x)return toast("未有藥物");const i=tIdx(x),n=LV%4;LV=n+1;closeOv();[()=>due(i),()=>snooze(i),()=>missed(i),()=>contactSheet(`${who()}${x.l}（${x.t}）嘅藥，未有食藥記錄。`)][n]()}
function demoSheet(){const nx=nextT(),nb=nextBox(),none="toast('今日已經食晒')",R=(ic,t,fn,sub)=>`<button class="nr" onclick="${fn}"><span class="m">${ic} ${t}${sub?`<small>${sub}</small>`:""}</span><span class="chev" aria-hidden="true">›</span></button>`;
sheet(S.demo?`<h1>示範工具</h1><p class="lead">簡報時用</p><div class="list">
${R("⏰","彈出「提早提醒」",nx?`closeOv();preDue(${qi(tIdx(nx))})`:none)}
${R("⏰","彈出「夠鐘食藥」",nx?`closeOv();due(${qi(tIdx(nx))})`:none)}
${R("⚠️","彈出「未有食藥記錄」",nx?`closeOv();missed(${qi(tIdx(nx))})`:none)}
${R("🍲","彈出「食飯提醒」","closeOv();mealDue()","同食藥提醒分開")}
${R("📦","模擬藥盒開蓋取藥",nb?`boxOpen(${tIdx(nb)})`:none,"自動記為已服藥")}
${R("🔁","多級提醒（逐級示範）","lvDemo()","下一級："+LVN[LV%4])}
${R("🤔","示範影唔清楚","closeOv();unclear=1;U.res=[];setRole('elder');go('diet')")}
${R("↺","重新載入示範資料","loadDemo()")}
${R("💡","長者畫面教學","closeOv();setRole('elder');setTimeout(()=>tour(0),300)")}
${R("▶","重睇首次設定","S.done=0;S.aiSeen=0;S.role='elder';tab='home';save();closeOv();render()","會清走示範資料")}
</div><button class="cta blue" onclick="exitDemo()">離開示範</button>`:`<h1>示範工具</h1><p class="lead">簡報時用。會先將你自己嘅資料放埋一邊，離開示範就會攞返。</p><div class="alert">示範期間，唔會提你自己嘅藥。</div><button class="cta" onclick="loadDemo()">🎬 入示範模式</button><button class="link" onclick="closeOv()">返去</button>`)}
/* ---------- 設定完成後教學 ---------- */
function finishSetup(){if(S.ec.phone&&!phoneOf(S.ec.phone))return toast("電話唔啱：香港電話 8 個字，其他地區要加區號");S.done=1;S.toured=0;S.role="elder";tab="home";save();closeOv();render();askTour()}
function askTour(){sheet(`<div class="okc">🎉</div><h1 class="center">設定好喇！</h1><p class="lead center">想唔想我教你點用？主頁得 2 個大掣，好易。我會逐個掣講解。</p><button class="cta" onclick="tour(0)">好，教我</button><button class="link" onclick="S.toured=1;save();closeOv()">遲啲先</button>`,{lock:1});say("設定好喇！想唔想我教你點用？")}
const TOUR=[["#nextc","下一次食藥","呢度話你知下一次幾點食藥，同今日食咗幾多次。"],["#bFood","🍲 食得醒D","食飯之前撳呢度，影相或者打餸名，我話你知啱唔啱食（紅黃綠燈）。"],["#bMed","💊 夠鐘食藥","睇今日食咩藥。食完就撳「我食咗」記低。"],["#bLock","👨‍👩‍👧 屋企人專區","呢個係俾屋企人用嘅，要撳住 1 秒，再輸入密碼先入到。"],["#readb","🔊 讀出嚟","呢個係聲音開關：🔊 即係有聲，我會用粵語讀俾你聽；撳一下變 🔇 就靜音，再撳就開返聲。"],["#helpb","💡 唔識用？","隨時撳呢個燈泡，我再逐個掣教你一次。每一頁都有。"]];
function tour(i){i=i||0;closeOv();if(tab!="home"||S.role=="care"){S.role="elder";tab="home";save();render()}
const st=TOUR[i];if(!st){S.toured=1;save();closeOv();toast("教完喇！有問題隨時撳 💡");try{speechSynthesis.cancel()}catch(e){}return}
const el=$(st[0]);if(!el)return tour(i+1);el.scrollIntoView({block:"center"});
const a=$("#app").getBoundingClientRect(),r=el.getBoundingClientRect(),x=r.left-a.left,y=r.top-a.top,below=(y+r.height/2)<a.height*.5,bw=a.width-32,ax=Math.min(Math.max(x+r.width/2-16-12,18),bw-42),o=$("#ov");
o.className="show tour";o.innerHTML=`<div class="spot" style="left:${x-6}px;top:${y-6}px;width:${r.width+12}px;height:${r.height+12}px;border-radius:${Math.min(30,r.height/2+6)}px"></div><div class="bub ${below?"dn":"up"}" style="${below?`top:${y+r.height+20}px`:`bottom:${a.height-y+20}px`};--ax:${ax}px" role="dialog" aria-label="${st[1]}"><button class="skip" onclick="tour(99)">略過</button><b>${st[1]}</b><p>${st[2]}</p><div class="br"><span>${i+1} / ${TOUR.length}</span><button class="nx" onclick="tour(${i+1})">${i==TOUR.length-1?"明白喇":"下一個"}</button></div></div>`;
tr(o);say(st[1].replace(/^\S+\s/,"")+"。"+st[2])}
/* ---------- 每頁「💡」點用 ---------- */
function helpPop(title,items){sheet(`<h1 class="center">💡 ${title}點用</h1><ol class="howto">${items.map(([e,t])=>`<li><span>${e}</span><p>${t}</p></li>`).join("")}</ol><button class="cta" onclick="closeOv()">明白</button>`);say(title+"點用。"+items.map(x=>x[1]).join("。"))}
const foodHelp=()=>helpPop("食得醒D",[["📸","撳橙色大掣，影相或者打餸名"],["✓","加晒就撳「開始分析」"],["🚦","睇燈：綠色放心食，黃色適量食，紅色食少少；有過敏嘅嘢就唔好食"],["⚪","灰燈即係未有資料，唔代表安全，要問醫生或者營養師"]]);
const medHelp=()=>helpPop("夠鐘食藥",[["🟠","橙色框就係下一格"],["✓","食完就撳「我食咗」記低"],["⚠️","紅色即係過咗時間未有記錄，撳入去睇點做，唔好食雙倍"],["💉","針劑唔放藥盒，打完撳「我打咗針」"]]);
function careHelp(k){const H={sum:[["🏠","一眼睇晒今日食咗幾多次藥、有冇漏服、有冇食要小心嘅餸"],["⚠️","「要留意」有紅色邊嘅，記得打俾長者關心吓"],["👆","撳「睇全部」睇詳細記錄"]],mrec:[["✓","長者撳「我食咗」就會記低"],["⚠️","過咗時限未有記錄，就會寫「漏服」；補返會改做「遲服」"],["💊","撳藍色掣改藥物同提醒時間"]],drec:[["📸","長者每次影相睇餸，都會記喺度"],["🚦","綠色放心食，黃色適量食，紅色食少少；過敏嘅嘢一律唔好食"],["📲","長者想食高風險嘅餸，會問你意見"]],set:[["👵","改長者資料同長期病"],["💊","加、改、刪藥物；食藥同飲食提醒分開設定"],["🆘","設定漏食藥搵邊位、用短訊定 WhatsApp"]]}[k];helpPop(BAND[k][1],H)}
