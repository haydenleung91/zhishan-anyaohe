/* ========== 屋企人專區：總覽、服藥記錄、飲食記錄、設定 ========== */
const TABS=[["sum","🏠","總覽"],["mrec","💊","服藥記錄"],["drec","🍲","飲食記錄"],["set","⚙️","設定"]];
const BAND={sum:["🏠","總覽","一眼睇晒今日食藥同飲食"],mrec:["💊","服藥記錄","每次食藥同漏服"],drec:["🍲","飲食記錄","每碟餸嘅風險記錄"],set:["⚙️","設定","改資料、藥物、提醒同聯絡人"]};
const W3={r:"紅燈",y:"黃燈",g:"綠燈",u:"未有資料"},ST={按時:"",提早:"y",遲服:"y",漏服:"r",冇記錄:"m",跳過:"m"};
function ftop(k){const b=BAND[k];return `<div class="top"><button class="ghost" onclick="toElder()">👴 返長者畫面</button><span class="hb"><button class="spk" aria-label="${spkL()}" onclick="if(voiceTog())say('${b[1]}。${b[2]}')">${spkI()}</button><button class="spk" aria-label="呢頁點用" onclick="careHelp('${k}')">💡</button></span></div><p class="lead" style="margin-top:10px">👨‍👩‍👧 屋企人專區${S.nick?" · "+esc(S.nick):""}${S.demo?" · 🎬 示範資料":""}</p><h1 style="margin-top:0">${b[0]} ${b[1]}</h1><p class="sub">${b[2]}</p>`}
const medRow=l=>`<div class="nr"><span class="t">${l.t||"—"}</span><span class="m">${l.d}<small>${esc(l.n)}${l.at&&l.at!=l.t?` · ${l.at} 記低`:""}</small></span><span class="badge ${ST[l.s]||""}">${l.s}</span></div>`;
const dietRow=l=>`<div class="nr"><span class="t">${l.t}</span><span class="m">${esc(l.n)}<small>${l.d}</small></span><span class="badge ${l.w=="g"?"":l.w=="u"?"m":l.w}">${W3[l.w]}</span></div>`;
const listOr=(a,f,e)=>a.length?`<div class="list">${a.map(f).join("")}</div>`:`<p class="hint">${e}</p>`;
function todayStat(){const[n,tot]=prog(),T=dd();return{n,tot,miss:overdue().length,risk:S.dlog.filter(l=>l.d==T&&(l.w=="r"||l.w=="y")).length,meals:S.dlog.filter(l=>l.d==T).length}}
/* 要留意：直接睇而家個狀況，唔係靠有冇記錄，所以冇開 app 都唔會寫「冇嘢要留意」 */
function alerts(){const T=dd(),Y=dd(addDay(new Date(),-1)),row=(t,h,s,b,c)=>`<div class="nr na" ${c?`style="border-left-color:${c}"`:""}><span class="t">${t}</span><span class="m">${h}<small>${s}</small></span><span class="badge ${b[0]}">${b[1]}</span></div>`;
return[...(saveBad?[row("!","⚠️ 記錄儲存唔到","手機空間不足，或者用緊無痕模式",["r","要處理"])]:[]),
...overdue().map(x=>row(x.t,"💊 "+x.l+" 未有食藥記錄",[...boxLeft(tIdx(x)),...selfLeft(tIdx(x))].map(m=>esc(m.n)).join("、")||"藥物",["r","漏服"])),
...owed().map(m=>row("","💊 上次 "+dayTxt(lastDue(m))+" 未有記錄",esc(m.n),["r","未跟進"])),
...S.log.filter(l=>l.d==Y&&l.s=="冇記錄").map(l=>row(l.t||"—","💊 尋日冇記錄",esc(l.n),["m","冇記錄"],"var(--m)")),
...S.share.filter(l=>l.d==T&&l.w!="g").slice(-3).reverse().map(l=>row(l.t,"🍲 想食"+esc(l.n),"問你意見",[l.w=="u"?"m":l.w,W3[l.w]],COLV[l.w])),
...(S.calSig&&S.calSig!=calSig()?[row("📅","手機日曆未更新","藥物時間改咗，要重新加入日曆",["y","要處理"],"var(--w)")]:[])]}
function report(){const s=todayStat(),ov=overdue();return `${who()} ${dd()}：今日食藥 ${s.n}/${s.tot} 次。${ov.length?"未有記錄："+ov.map(x=>x.l+" "+x.t).join("、")+"。":"暫時冇漏服記錄。"}`}
function vSum(){const s=todayStat(),al=alerts(),R3=a=>a.slice(-3).reverse();
return `${ftop("sum")}<div class="sum"><div><b>${s.n}/${s.tot}</b><span>今日食咗藥</span></div><div class="${s.miss?"bad":""}"><b>${s.miss}</b><span>漏服</span></div><div class="${s.risk?"bad":""}"><b>${s.risk}</b><span>要小心嘅餸</span></div></div>
<h2>要留意</h2>${al.length?`<div class="list">${al.join("")}</div>`:`<p class="hint">暫時冇嘢要留意 👍</p>`}
${S.meds.some(m=>!m.q)?`<div class="alert">有 ${S.meds.filter(m=>!m.q).length} 隻藥未填「每次食幾多」，長者會唔知食幾粒。<button class="link l" onclick="medsSheet()">去補返 ›</button></div>`:""}
<div class="tip">📱 呢頁只喺呢部手機睇到。你想喺自己部手機知道，可以傳今日摘要；自動通知要等接咗後端先有。</div>${phoneOf(S.ec.phone)?msgBtn(report()):""}
<div class="gsec"><h2>💊 服藥摘要</h2><button class="ghost" onclick="go('mrec')">睇全部</button></div>${listOr(R3(S.log),medRow,"未有記錄")}
<div class="gsec"><h2>🍲 飲食摘要</h2><button class="ghost" onclick="go('drec')">睇全部</button></div>${listOr(R3(S.dlog),dietRow,"未有記錄")}`}
const ntfRow=x=>`<div class="nr"><span class="t">${x.t}</span><span class="m">${esc(x.msg)}<small>${x.d}</small></span></div>`;
function vMrec(){const s=todayStat(),N=S.ntf.filter(x=>x.k=="med");
return `${ftop("mrec")}<div class="sum two"><div><b>${s.n}/${s.tot}</b><span>今日食咗藥</span></div><div class="${s.miss?"bad":""}"><b>${s.miss}</b><span>今日漏服</span></div></div>
<button class="cta blue" onclick="medsSheet()">💊 改藥物／提醒</button>
<h2>食藥記錄</h2>${listOr(S.log.slice(-60).reverse(),medRow,"未有記錄")}<p class="hint">「冇記錄」＝嗰日冇撳「食咗」，唔代表一定冇食。</p>
<h2>需要通知屋企人嘅事</h2><p class="hint">app 未接後端，唔會自動傳送。</p>${listOr(N.slice(-8).reverse(),ntfRow,"未有")}`}
function vDrec(){const s=todayStat();
return `${ftop("drec")}<div class="sum two"><div><b>${s.meals}</b><span>今日睇咗幾碟</span></div><div class="${s.risk?"bad":""}"><b>${s.risk}</b><span>要小心嘅餸</span></div></div>
<p class="hint center" style="margin:10px 0"><span class="badge">綠燈</span> 放心食　<span class="badge y">黃燈</span> 適量食　<span class="badge r">紅燈</span> 食少少（過敏、藥物相沖：唔好食）　<span class="badge m">灰燈</span> 未有資料</p>
<h2>想食，問你意見</h2>${listOr(S.share.slice(-6).reverse(),dietRow,"未有")}
<h2>飲食記錄</h2>${listOr(S.dlog.slice(-60).reverse(),dietRow,"未有記錄")}`}
function set(){const cn=S.conds.map(CNM).join("、")||"未揀",
R=(ic,t,sub,fn)=>`<button class="nr" onclick="${fn}"><span style="font-size:1.4em" aria-hidden="true">${ic}</span><span class="m">${t}<small>${sub}</small></span><span class="chev" aria-hidden="true">›</span></button>`;
return `${ftop("set")}<h2>長者</h2><div class="list">${R("👵","長者資料",`${esc(S.nick||"未有稱呼")} · ${cn}`,"openProfile()")}${R("💊","藥物",`${S.meds.length} 隻 · 可以加、改、刪`,"medsSheet()")}</div>
<h2>💊 食藥提醒</h2><div class="list">${R("⏰","食藥時間",S.times.filter(t=>t.on).map(t=>`${tsh(t)} ${t.t}`).join("　")||"未設定","timesSheet()")}${R("🔔","提醒規則",`提早 ${durTxt(S.pre)} · ${durTxt(S.nd)}未有記錄就當漏服`,"rulesSheet()")}${R("📅","加入手機日曆",S.calSig?S.calSig==calSig()?"已加入":"⚠️ 藥物時間改咗，要重新加":"鎖咗機都會響","calSheet()")}</div>
<h2>🍲 飲食提醒</h2><div class="list">${R("🍚","食飯前提睇餸",S.meal.filter(t=>t.on).map(t=>`${t.l} ${t.t}`).join("　")||"已關","mealSheet()")}</div>
<h2>其他</h2><div class="list">${R("🆘","緊急聯絡人",`${esc(S.ec.name||"未設定")}${S.ec.phone?" · "+esc(S.ec.phone):""} · ${S.ec.ch=="sms"?"短訊":"WhatsApp"}`,"openEc()")}${R("🌐","語言 Language",S.lang=="en"?"English":"中文","langSheet()")}${R("🔤","字體同聲音",`${["標準字","大字","特大字"][S.sz]} · ${S.voice?S.tapv?"粵語讀出（連撳掣）":"只讀重要提示":"唔讀出"}`,"displaySheet()")}${R("🔑","改密碼","進入屋企人專區用","drawPinNew()")}${R("🤖",srvOn()?"AI 幫手":"AI 帳戶",ownAI()?`${esc(aiName_())} · 已連接${srvOn()?"（自備 Key）":""}`:srvOn()?(srvQuota()?`${SRV.name} · 今日次數用晒`:`${SRV.name} · 已啟用，唔使設定`):"未連接 · 打食物名稱一樣用得","aiLogin('')")}<div class="nr"><span style="font-size:1.4em" aria-hidden="true">📦</span><span class="m">智能藥盒<small>硬件未接，食完要自己撳「我食咗」</small></span><span class="badge m">未連接</span></div>${R("💡","重睇長者畫面教學","逐個掣講解","toElder();setTimeout(()=>tour(0),350)")}${R("🛠️","示範工具","簡報時用","demoSheet()")}${R("🗑️","清除所有資料","病、藥、記錄、密碼同 AI Key","clearSheet()")}</div>`}

/* ---------- 設定彈窗 ---------- */
function openProfile(){U.pfd={nick:S.nick,conds:[...S.conds]};profileSheet()}
function profileSheet(){const P=U.pfd;sheet(`<h1>長者資料</h1><div class="field"><label for="pn"><b>稱呼</b></label><input id="pn" maxlength="20" value="${esc(P.nick)}" placeholder="例如：媽媽" oninput="U.pfd.nick=this.value"></div>
<b style="font-size:.9em">長期病同過敏</b><div class="chips">${CONDS.map(c=>`<button class="nc sm ${P.conds.includes(c[0])?"on":""}" aria-pressed="${P.conds.includes(c[0])}" onclick="U.pfd.conds=U.pfd.conds.includes('${c[0]}')?U.pfd.conds.filter(x=>x!='${c[0]}'):[...U.pfd.conds,'${c[0]}'];profileSheet()"><span class="e" aria-hidden="true">${c[1]}</span>${c[2]}</button>`).join("")}</div><p class="hint">冇列出嘅病（例如腎病），app 唔識判斷，請問醫生或者營養師。</p><button class="cta blue" onclick="S.nick=String(U.pfd.nick||'').trim();S.conds=[...U.pfd.conds];save();closeOv();render();toast('✓ 已儲存長者資料')">儲存</button><button class="link" onclick="closeOv()">取消</button>`)}
/* 有藥嘅時段唔可以關，否則會靜靜雞漏咗提 */
function slotTog(i){const n=S.meds.filter(m=>slotsOf(m).includes(i)).length;if(S.times[i].on&&n)return toast(`呢個時段有 ${n} 隻藥，要先改嗰隻藥嘅安排`);S.times[i].on=S.times[i].on?0:1;save();timesSheet()}
function timesSheet(){sheet(`<h1>食藥時間</h1><p class="lead">上下滑動調整每個時段嘅提醒時間</p>${S.times.map((t,i)=>`<div class="card" style="padding:12px"><div class="row"><b>${t.l}</b><span class="time-label">${t.t}</span><button class="nsw ${t.on?"on":""}" role="switch" aria-checked="${!!t.on}" aria-label="${t.l}提醒" onclick="slotTog(${i})"></button></div>${timeWheel(t.t,"slot:"+i)}</div>`).join("")}<button class="cta blue" onclick="timesDone()">完成</button>`)}
function timesDone(){const T=S.times.map(t=>t.t);if(new Set(T).size<4||T.some((t,i)=>i&&t<T[i-1]))return sheet(`<h1>時間次序好似唔啱</h1><p class="lead">${S.times.map(t=>`${tsh(t)} ${t.t}`).join("　")}</p><p class="lead">通常係早、午、晚、睡前順住落，而且唔會相同。係咪撳錯？</p><button class="cta blue" onclick="timesSheet()">返去改</button><button class="link" onclick="closeOv();render()">冇錯，照用</button>`,{lock:1});closeOv();render()}
function rulesSheet(){const w=(k,v)=>`<div class="wheel-wrap">${wheelColumn(Array.from({length:k=="pre"?4:13},(_,i)=>String(i).padStart(2,"0")),String(Math.floor(v/60)).padStart(2,"0"),"hour",k)}<span class="wheel-unit">小時</span>${wheelColumn(P2(60).filter(x=>x%5==0),String(Math.floor(v%60/5)*5).padStart(2,"0"),"minute",k)}<span class="wheel-unit">分鐘</span></div>`;
sheet(`<h1>提醒規則</h1><div class="field"><b>提早幾耐提醒</b><div class="duration-label">${durTxt(S.pre)}</div>${w("pre",S.pre)}</div>
<div class="field"><b>過咗幾耐未有記錄，就當漏服</b><div class="duration-label">${durTxt(S.nd)}</div>${w("nd",S.nd)}<small>最少 5 分鐘</small></div><button class="cta blue" onclick="closeOv();render()">完成</button>`)}
function mealSheet(){sheet(`<h1>飲食提醒</h1><p class="lead">食飯前提你睇餸，同食藥提醒分開</p>${S.meal.map((t,i)=>`<div class="card" style="padding:12px"><div class="row"><b>${t.l}</b><span class="time-label">${t.t}</span><button class="nsw ${t.on?"on":""}" role="switch" aria-checked="${!!t.on}" aria-label="${t.l}提醒" onclick="S.meal[${i}].on=${t.on?0:1};save();mealSheet()"></button></div>${t.on?timeWheel(t.t,"meal:"+i):""}</div>`).join("")}<button class="cta blue" onclick="closeOv();render()">完成</button>`)}
function displaySheet(){const sw=(k,t,s)=>`<div class="nr"><span class="m">${t}<small>${s}</small></span><button class="nsw ${S[k]?"on":""}" role="switch" aria-checked="${!!S[k]}" aria-label="${t}" onclick="S.${k}=S.${k}?0:1;save();displaySheet()"></button></div>`;
sheet(`<h1>字體同聲音</h1><div class="field"><b>長者畫面字體</b><div class="seg g3">${["標準","大","特大"].map((x,i)=>`<button class="${S.sz==i?"on":""}" aria-pressed="${S.sz==i}" onclick="S.sz=${i};save();displaySheet()">${x}</button>`).join("")}</div></div><div class="list">${sw("voice","讀出重要提示",cantoVoice()?"已搵到粵語語音":"請喺手機設定下載「粵語（香港）」語音")}${S.voice?sw("tapv","撳掣都讀出","覺得太嘈可以關"):""}</div>
<button class="link" onclick="say('你好，我係智膳安藥盒。')">🔊 試聽</button><button class="cta blue" onclick="closeOv();render()">完成</button>`)}
function langSheet(){sheet(`<h1>語言 Language</h1><div class="pick"><button onclick="setLang('zh')">中文</button><button onclick="setLang('en')">English</button></div><p class="hint">英文版方便外傭同照顧者用。翻譯未經專業審核；食物資料庫嘅詳細說明仍然係中文。</p>`)}
function setLang(l){S.lang=l;save();closeOv();render()}
function drawPinNew(){U.pin="";drawPin("new")}
function openEc(){U.ecd={...S.ec};ecSheet()}
function ecSheet(err){const E=U.ecd;sheet(`<h1>緊急聯絡人</h1><p class="lead">漏咗食藥嗰陣，長者一撳就搵到呢位</p>
<div class="field"><label for="en"><b>姓名</b></label><input id="en" maxlength="20" value="${esc(E.name)}" placeholder="例如：陳小明（仔）" oninput="U.ecd.name=this.value"></div>
<div class="field"><label for="ep"><b>電話</b></label><input id="ep" type="tel" inputmode="tel" value="${esc(E.phone)}" placeholder="例如：9123 4567" oninput="U.ecd.phone=this.value" ${err?'class="bad" aria-invalid="true"':""}>${err?`<small class="err" role="alert">電話唔啱：香港電話 8 個字，其他地區要加區號，例如 +86</small>`:""}</div>
<div class="field"><b>用咩傳訊息</b><div class="seg">${[["wa","💬 WhatsApp"],["sms","📱 短訊"]].map(x=>`<button class="${E.ch==x[0]?"on":""}" aria-pressed="${E.ch==x[0]}" onclick="U.ecd.ch='${x[0]}';ecSheet()">${x[1]}</button>`).join("")}</div></div>
<p class="hint">app 會開 WhatsApp 或者短訊，寫好內容，但要人手撳「發送」。自動通知要接後端先做到。</p><button class="cta blue" onclick="saveEc()">儲存</button><button class="link" onclick="closeOv()">取消</button>`)}
function saveEc(){const E=U.ecd,p=String(E.phone||"").trim();if(p&&!phoneOf(p))return ecSheet(1);S.ec={name:String(E.name||"").trim(),phone:p,ch:E.ch};save();closeOv();render();toast("✓ 已儲存緊急聯絡人")}
