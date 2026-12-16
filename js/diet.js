/* ---------- 食得醒D：連續影多張 → 完成拍攝 → 分析 ---------- */
/* 冇接 AI 就影唔到相認餸：真用戶淨係用打字，示範模式先會出隨機結果 */
const camOn=()=>aiOn()||!!S.demo;
function diet(){const B=U.batch,cam=`<input type='file' accept='image/*' capture='environment' multiple hidden onchange='pic(this)'>`,
th=b=>b.ph?`<img src="${b.ph}" alt="" style="width:76px;height:76px;border-radius:16px;object-fit:cover;display:block">`:`<div style="width:76px;height:76px;border-radius:16px;background:var(--bg);display:grid;place-items:center;font-size:2em">${FOODS[b.i].e}</div>`;
if(busy)return `${topBar(0)}${U.aiBusy?`<div class="center" style="margin:4px 0 -6px">${BOT}</div>`:""}<h1${U.aiBusy?' class="center"':""}>${U.aiBusy?"AI 睇緊你碟餸…":"睇緊你碟餸…"}</h1><div class="card"><div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap">${B.map(th).join("")}</div><p class="sub center" style="margin-top:10px">對比你嘅病同你食緊嘅藥${U.aiBusy?"，大約要十幾秒":""}</p><div class="bar ${U.aiBusy?"ai":""}"><i id="pb"></i></div></div>`;
if(U.res.length)return resultView();
return `${topBar(1,"","foodHelp()")}<h1>食得醒D 🥢</h1><p class="sub">${camOn()?"每碟餸影一張，影完撳「完成拍攝」":"打食物名稱，睇下啱唔啱食"}</p>${S.demo&&!aiOn()?`<div class="alert demo" role="note">🎬 示範模式：冇接 AI，影相結果係隨機，唔係真係認到</div>`:""}${srvOn()&&!ownAI()&&aiOn()?`<p class="hint">🎁 ${S.srvld==dd()&&S.srvleft!=null?`今日免費 AI 分析仲有 <b>${S.srvleft}</b> 次`:"每日有免費 AI 分析次數"}</p>`:""}
${unclear?`<div class="alert">🤔 有張相睇唔清楚係咩餸<div style="display:flex;gap:8px;margin-top:10px"><label class="btn s" style="flex:1;text-align:center;margin:0">📸 再影${cam}</label><button class="btn o s" style="flex:1;margin:0" onclick="nameSheet()">⌨️ 手動輸入</button></div></div>`:""}
${B.length?`<div class="card"><b>已影 ${B.length} 張</b><div style="display:flex;gap:16px;flex-wrap:wrap;margin-top:14px">${B.map((b,k)=>`<div style="position:relative">${th(b)}<button class="del" aria-label="刪除呢張" onclick="U.batch.splice(${k},1);render();toast('已刪除一張')">✕</button></div>`).join("")}</div></div>
<button class="cta" style="min-height:84px;font-size:1.4em" onclick="analyze()" data-say="完成拍攝">✓ 完成拍攝，開始分析</button>
<label class="cta ghost2" data-say="再影一張">📸 再影一張${cam}</label>`
:!camOn()?`${srvOn()||ownAI()?`<div class="alert">${srvOn()&&srvQuota()?"⏳ 今日免費 AI 次數用晒":"📶 而家冇網絡"}，暫時影唔到相。打食物名稱一樣得。</div>`:""}<button class="big" style="flex-direction:column;height:30vh;min-height:200px;border-radius:60px;font-size:2.2em;gap:4px" onclick="nameSheet()"><span style="font-size:1.4em">⌨️</span>打食物名稱</button>`:`<label class="big" style="flex-direction:column;height:36vh;min-height:220px;border-radius:60px;font-size:2.4em;gap:4px"><span style="font-size:1.4em">📸</span>影張餸相${cam}</label>`}
${camOn()||B.length?`<button class="link" onclick="nameSheet()">⌨️ 手動輸入食物名稱</button>`:""}${!aiOn()&&!srvOn()&&!S.demo?`<p class="hint center">想影相認餸？屋企人可以喺「設定 → AI 帳戶」連接。</p>`:""}
<details style="margin-top:8px"><summary data-say='撳圖揀常見食物'>🍱 撳圖揀常見食物</summary><div class='grid' style='margin-top:10px'>${[0,1,2,3,4,5].map(i=>`<button class='chip' onclick='addFood(${i})'><span class='e' aria-hidden='true'>${FOODS[i].e}</span>${FOODS[i].n}</button>`).join('')}</div><select aria-label='更多餸菜' data-say='更多餸菜' style='margin-top:14px' onchange="if(this.value!=='')addFood(+this.value)"><option value=''>更多餸菜（資料庫 ${FOODS.filter(f=>!f.ai).length} 款）…</option>${FOODS.map((f,i)=>[f,i]).filter(([f,i])=>i>5&&!f.ai).map(([f,i])=>`<option value='${i}'>${f.e||''} ${esc(f.n)}</option>`).join('')}</select></details>`}
function addFood(i,src){if(U.fix!=null&&U.res[U.fix]){const x=U.res[U.fix];U.res[U.fix]={i,ph:x.ph,sim:0};U.fix=null;closeOv();render();sayResult();return toast("已改做："+FOODS[i].n)}
U.batch.push({ph:null,i,src:src||"pick"});unclear=0;closeOv();render();toast("已加入："+FOODS[i].n)}
function pic(inp){const fs=[...(inp.files||[])];if(!fs.length)return;unclear=0;let left=fs.length;
fs.forEach(f=>{const url=URL.createObjectURL(f),im=new Image(),fin=(ok,d)=>{if(ok)U.batch.push({ph:url,i:null,src:"photo",d});else unclear=1;if(--left==0){render();say(unclear?"有張相睇唔清楚，可以再影，或者手動輸入食物名稱。":"影好咗。影晒就撳完成拍攝。")}};
im.onload=()=>{let flat=0;try{const c=document.createElement("canvas");c.width=c.height=24;const x=c.getContext("2d");x.drawImage(im,0,0,24,24);const d=x.getImageData(0,0,24,24).data,n=d.length/4;let a=0,q=0;for(let k=0;k<d.length;k+=4){const y=.3*d[k]+.59*d[k+1]+.11*d[k+2];a+=y;q+=y*y}const m=a/n;flat=Math.sqrt(Math.max(0,q/n-m*m))<14||m<25||m>245}catch(e){}let d="";try{d=shrink(im,1600)}catch(e){}fin(camOn()&&!!d&&!flat,d)};im.onerror=()=>fin(0);im.src=url})}
async function analyze(){if(!U.batch.length||busy)return;try{speechSynthesis.speak(new SpeechSynthesisUtterance(""))}catch(e){}
const useAI=aiOn()&&U.batch.some(b=>b.i==null);U.aiBusy=useAI;busy=1;render();
setTimeout(()=>{const b=$("#pb");if(b){if(useAI)b.style.transition="width 15s cubic-bezier(.1,.6,.3,1)";b.style.width=useAI?"92%":"100%"}},50);
let res,err="";const t0=Date.now();
if(useAI){say("等等，A I 睇緊你碟餸。");
res=await Promise.all(U.batch.map(async b=>{if(b.i!=null)return{i:b.i,ph:b.ph,sim:0};if(!b.d){b.bad=1;return null}
try{const j=await aiJSON(imgMsg(foodPrompt(),b.d));if(isNo(j.food)||(!j.name&&!isYes(j.food))){b.bad=1;return null}return{i:aiFood(await aiFill(j)),ph:b.ph,ai:1}}catch(e){err=e.message;return null}}));res=res.filter(Boolean)}
else if(!S.demo&&U.batch.some(b=>b.i==null)){busy=0;U.aiBusy=0;render();return aiFallback()}
else{/* 淨係示範模式先會行到呢度：隨機結果，畫面會大字寫明 */await new Promise(r=>setTimeout(r,1500));res=U.batch.map(b=>b.i!=null?{i:b.i,ph:b.ph,sim:0}:{i:Math.floor(Math.random()*6),ph:b.ph,sim:1})}
busy=0;U.aiBusy=0;const nBad=U.batch.filter(b=>b.bad).length;U.batch=U.batch.filter(b=>!b.bad);
if(!res.length){unclear=nBad?1:0;render();
if(err&&srvOn()&&!ownAI())aiFallback();
else if(err){sheet(`<div class="center" style="font-size:3em;margin:8px 0">😵</div><h1 class="center">AI 暫時用唔到</h1><p class="lead center">${esc(err)}</p><button class="cta" onclick="closeOv();analyze()">再試一次</button><button class="cta blue" onclick="nameSheet()">⌨️ 手動輸入食物名稱</button><button class="link" onclick="closeOv()">返去</button>`);say("A I 暫時用唔到，可以再試，或者手動輸入食物名稱。")}
else say("有張相睇唔清楚係咩餸，可以再影，或者手動輸入食物名稱。");return}
if(nBad||err)toast(`有 ${U.batch.length+nBad-res.length} 張認唔到，已略過`);
U.res=res;U.aiSec=useAI?((Date.now()-t0)/1000).toFixed(1):0;
U.res.forEach(x=>{const f=FOODS[x.i],a=assess(f);S.dlog.push({d:dd(),t:nowHM(),n:f.n+(x.sim?"（示範，隨機）":""),w:a.w});if(a.w=="r"&&!x.sim)need(`${who()}想食「${f.n}」，app 判斷係紅燈`,"food")});
S.dlog=S.dlog.slice(-500);save();render();sayResult()}
/* 撳「搵」：資料庫內置食物 → 資料庫規則 → 相近食物 → AI（自動揀，唔使長者揀） */
function nameFind(q){const N=s=>String(s).replace(/鷄/g,"雞").replace(/\s/g,""),k=N(q||"");if(!k)return nameSheet("","請先打食物名稱");
const ex=FOODS.findIndex(f=>!f.ai&&N(f.n)==N(k));if(ex>=0)return addFood(ex,"name");
if(dbHas(q))return addDbFood(String(q).trim());
const near=FOODS.some(f=>!f.ai&&N(f.n).includes(k));if(near)return nameSheet(q);
if(aiOn())return aiNameAsk(String(q).trim());return nameSheet(q)}
function nameSheet(q,msg){const N=s=>String(s).replace(/鷄/g,"雞").replace(/\s/g,""),k=q?N(q):"",hits=k?FOODS.map((f,i)=>[f,i]).filter(([f])=>!f.ai&&N(f.n).includes(k)).slice(0,6):[],AI=aiOn(),qs=esc(String(q||"").replace(/['"\\<>&]/g,"")),aq=`aiNameAsk($('#fq').value||'${qs}')`;
sheet(`<h1>${U.fix!=null?"改做邊樣餸？":"輸入食物名稱"}</h1><p class="lead">打個名撳「搵」：資料庫有就即刻話你知${AI?"；冇就自動問 AI":""}</p><div class="field"><input id="fq" aria-label="食物名稱" maxlength="30" value="${esc(q||"")}" placeholder="例如：豬雜、白飯" onkeydown="if(event.key=='Enter')nameFind(this.value)"></div><button class="cta blue" onclick="nameFind($('#fq').value)">🔍 搵</button>
${msg?`<div class="alert err" role="alert">${esc(msg)}</div>`:""}
${k?(hits.length?`<p class="hint">撳一款加入：</p><div class="chips">${hits.map(([f,i])=>`<button class="nc sm" onclick="addFood(${i},'name')"><span class="e">${f.e}</span>${esc(f.n)}</button>`).join("")}</div>${AI?`<button class="link" onclick="${aq}">🤖 都唔係？問 AI 查「${esc(q)}」</button>`:""}`
:(AI?`<button class="cta blue" onclick="${aq}">🤖 問 AI 查「${esc(q)}」</button>`:`<div class="alert">資料庫未有「${esc(q)}」。試吓其他叫法，例如「豬雜」、「白飯」。<br><small>${srvOn()?"AI 暫時用唔到（冇網或者今日次數用晒），遲啲可以再試。":"屋企人喺設定連接 AI 帳戶之後，就可以查資料庫以外嘅食物。"}</small></div>`)+`<button class="link" onclick="addDbFood('${qs}')">照加「${esc(q)}」，睇下有咩要留意</button>`):""}
${k?"":`<p class="hint">或者直接撳一款常見食物：</p><div class="chips">${[0,1,2,3,4,5].map(i=>`<button class="nc sm" onclick="addFood(${i},'name')"><span class="e">${FOODS[i].e}</span>${esc(FOODS[i].n)}</button>`).join("")}</div>`}
<button class="link" onclick="U.fix=null;closeOv()">取消</button>`)}
function addDbFood(q){q=String(q||"").trim().slice(0,30);if(!q)return;const sf=SFRE.test(q);FOODS.push({n:q,e:"📚",lv:dbLv({n:q,sf}),sf,tg:[],ai:1,dbonly:1});addFood(FOODS.length-1,"name")}
async function aiNameAsk(q){q=String(q||"").trim().slice(0,30);if(!q)return nameSheet("","請先打食物名稱");
sheet(`<div class="center" style="margin:8px 0">${BOT}</div><h1 class="center">問緊 AI…</h1><p class="lead center">查緊「${esc(q)}」</p><div class="bar ai"><i id="pb2"></i></div>`,{lock:1});setTimeout(()=>{const b=$("#pb2");if(b){b.style.transition="width 12s cubic-bezier(.1,.6,.3,1)";b.style.width="92%"}},50);
try{const j=await aiJSON([{role:"user",content:foodPrompt(q)}]);if(isNo(j.food)||(!j.name&&!isYes(j.food)))return nameSheet(q,`AI 話「${q}」唔似食物，試吓其他叫法`);addFood(aiFood(await aiFill(j)),"name")}catch(e){nameSheet(q,"❌ "+e.message)}}

/* ---------- 結果頁：每碟都顯示指標等級＋具體影響 ---------- */
/* 幾碟餸一齊睇，以最危險嗰碟為準 */
const rank=a=>algRed(a)?0:a.w=="r"?1:algYel(a)?2:a.w=="y"?3:a.w=="u"?4:a.est?5:6;
function resultView(){const R=U.res.map((x,k)=>({...x,k,f:FOODS[x.i],a:assess(FOODS[x.i])})),W=R.map(x=>x.a).sort((a,b)=>rank(a)-rank(b))[0],w=W.w,um=[...new Set(R.flatMap(x=>x.a.um))];
return `${topBar(1,"sayResult()","foodHelp()")}${R.some(x=>x.sim)?`<div class="alert demo" role="alert">🎬 示範：結果係隨機，唔係你張相。唔好當真。</div>`:""}<div class="center"><div class="lamp ${w}" aria-hidden="true">${({r:"✕",y:"!",g:"✓",u:"?"})[w]}</div><h1 style="font-size:2.6em">${vtx(W)}</h1>${W.none?`<p class="sub">你未揀長期病或者過敏，app 淨係列出資料，冇判斷食唔食得</p>`:w=="u"?`<p class="sub">未有足夠資料，唔代表安全，請問醫生或者營養師</p>`:w=="g"&&W.est?`<p class="sub">數值係 AI 估算，未經核實</p>`:""}${R.length>1?`<p class="sub">${R.length} 碟餸，以風險最高嗰碟為準</p>`:""}</div>
${R.map(dishCard).join("")}${um.length?`<div class="tip">💊 app 未有 ${um.map(esc).join("、")} 嘅食物相沖資料，今次冇比對呢${um.length>1?"啲":"隻"}藥。想知有冇嘢唔食得，請問藥劑師。</div>`:""}
<button class="cta" style="min-height:80px;font-size:1.4em" onclick="U.batch=[];U.res=[];go('home');toast('✓ 已記低今次飲食')">知道喇</button>
<div class="sec2"><button onclick="detailSheet()"><b>📊</b>詳細指標</button><button onclick="shareCare()"><b>📲</b>話畀屋企人知</button><button onclick="U.batch=[];U.res=[];go('diet')"><b>📸</b>再影過</button></div>
${U.aiSec?`<p class="hint center">⏱ ${esc(aiName_())}${ownAI()?`（${esc(S.ai.model||(AIP[S.ai.p]||{}).m||"")}）`:""} 用咗 ${U.aiSec} 秒分析</p>`:""}${S.conds.some(c=>ALG[c])?`<div class="tip">⚠️ 有食物過敏或乳糜瀉：相片睇唔到醬汁入面嘅隱藏成分同交叉污染，冇顯示致敏原唔代表一定安全。食之前請睇包裝成分表，或者問餐廳。</div>`:""}<p class="hint">📚 標示嘅提示來自資料庫（${DB.f.length} 樣食物、${DB.d.length} 條藥物規則，來源見「詳細指標」）。⚠️ 指標分級參考文獻同食物安全中心數據，待藥劑師及營養師審核是否適合長者；灰燈「未有資料」唔代表安全。建議只供參考，唔可以代替醫生或藥劑師意見。</p>`}
function dishCard(x){const a=x.a,C={r:"var(--r)",y:"var(--w)",g:"var(--g)",u:"var(--m)","":"var(--m)"};
return `<div class="card" style="border-left:10px solid ${C[a.w]}"><div class="row" style="gap:12px">${x.ph?`<img src="${x.ph}" alt="" style="width:64px;height:64px;border-radius:16px;object-fit:cover">`:`<span style="font-size:2.4em">${x.f.e}</span>`}<div style="flex:1"><b style="font-size:1.25em">${esc(x.f.n)}</b>${x.sim?`<br><small>示範識別（隨機配對）</small>`:""}${x.f.dbonly?`<br><span class="aib db">📚 資料庫查詢</span>`:x.f.ai||x.ai?`<br><span class="aib">🤖 AI 識別</span> ${!x.f.ai?`<span class="aib db">📚 數據來自資料庫</span>`:Object.keys(x.f.lsrc||{}).length?`<span class="aib db">📚 部分數據來自資料庫</span> <span class="aib">其餘 AI 估算</span>`:`<span class="aib">數據由 AI 估算</span>`}`:""}${x.f.sf?`<br><span class="aib db">📝 包裝寫住：無糖</span>`:""}${x.f.txt?`<br><small>📝 讀到嘅字：${esc(x.f.txt.slice(0,80))}${x.f.txt.length>80?"…":""}</small>`:""}${x.f.nut&&x.f.nut.sugar!=null?`<br><small>營養標籤：糖 ${x.f.nut.sugar} 克／100${x.f.nut.kcal!=null?`，能量 ${x.f.nut.kcal} 千卡`:""}${x.f.nut.sodium!=null?`，鈉 ${x.f.nut.sodium} 毫克`:""}</small>`:""}${(x.f.ing||[]).length?`<br><small>AI 對應資料庫：${x.f.ing.map(esc).join("、")}</small>`:""}${x.ph||x.f.ai?`<br><button class="fixb" onclick="U.fix=${x.k};nameSheet()">✏️ 唔係呢樣？改</button>`:""}</div><span class="badge ${a.w=="g"?"":a.w=="u"?"m":a.w}" style="font-size:1em;padding:6px 12px">${vtx(a)}</span></div>
${a.rows.length||a.notes.length?`<div class="list" style="margin-top:8px">${a.rows.map(r=>`<div class="nr"><span class="ld ${r.c}"></span><span class="m">${r.n}<small>${esc(r.t)}</small></span><span class="badge ${r.c==""||r.c=="u"?"m":r.c=="g"?"":r.c}">${esc(r.lv)}</span></div>`).join("")}${a.notes.map(n=>`<div class="nr"><span class="ld ${n[0]}"></span><span class="m" style="font-weight:600;font-size:.9em">${esc(n[1])}</span></div>`).join("")}</div>`:""}</div>`}
function detailSheet(){sheet(`<h1>食物詳細指標</h1><p class="hint">分級參考：嘌呤 Pennington &amp; Spungen (2010)、GI Atkinson et al. (2008)、熱量 美國 FDA 營養標籤指引（只作參考，唔影響燈號）、膽固醇 食物安全中心營養資料（mg/100g）；<b>待藥劑師及營養師審核</b>是否適合長者。</p>
${U.res.some(x=>FOODS[x.i].ai&&!FOODS[x.i].dbonly)?`<div class="tip">🤖 有「AI 估算」嘅數值係 AI 估出嚟，分級再由 App 按下面標準計，準確度未經驗證。</div>`:""}
${U.res.map(x=>{const f=FOODS[x.i],L=f.lv||{};return `<div class="card"><b style="font-size:1.15em">${f.e} ${esc(f.n)}</b>${f.ai&&!f.dbonly?` <span class="aib">AI 估算</span>`:""}${["pu","gi","kc","ch"].map(k=>`<div class="row" style="margin:6px 0"><span>${GRADE[k].n}${f.v&&f.v[k]!=null?`<br><small>約 ${f.v[k]} ${GRADE[k].u}</small>`:""}</span><b>${L[k]||"未有資料"}</b></div>`).join("")}<div class="row" style="margin:6px 0"><span>致敏原</span><b>${(f.al||[]).join("、")||"冇列明"}</b></div></div>`}).join("")}
${(()=>{const ks=new Set();U.res.forEach(x=>{const f=FOODS[x.i];dbRows(f).forEach(r=>ks.add(r[6]));dbDrug(f).forEach(o=>ks.add(o.d[8]))});return ks.size?`<h2>📚 資料庫來源</h2><div class="list">${[...ks].map(k=>`<div class="nr"><a class="m srcl" href="${DB.s[k][1]}" target="_blank" rel="noopener">${esc(DB.s[k][0])} ↗</a></div>`).join("")}</div>`:""})()}
<h2>分級點樣分（草稿）</h2><div class="list">${Object.values(GRADE).map(g=>`<div class="nr"><span class="m">${g.n}${g.u?`<small>${g.u}</small>`:""}</span><small>${g.r}</small></div>`).join("")}</div>
<button class="cta blue" onclick="closeOv()">明白</button>`)}
function sayResult(){const R=U.res.map(x=>({f:FOODS[x.i],a:assess(FOODS[x.i])}));say(R.map(x=>`${x.f.n}，${LTX[x.a.w][1]}，${vtx(x.a)}。${x.a.rows.filter(r=>r.c&&r.c!="g").map(r=>r.n+r.lv+"，"+r.t).join("。")}`).join("。")+"。")}
function shareCare(){U.res.forEach(x=>S.share.push({d:dd(),t:nowHM(),n:FOODS[x.i].n,w:assess(FOODS[x.i]).w}));S.share=S.share.slice(-50);save();contactSheet(`${who()}想食：${U.res.map(x=>FOODS[x.i].n+"（app 話："+vtx(assess(FOODS[x.i]))+"）").join("、")}。你覺得得唔得？`)}
