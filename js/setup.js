/* ========== 首次設定同 AI 帳戶 ========== */
function welcome(){return `<div class="grow" style="display:flex;flex-direction:column;justify-content:center">
<div style="font-size:4.2em;line-height:1">💊🥢</div><h1 style="font-size:2.6em;line-height:1.15">智膳 安藥盒</h1>
<p class="lead" style="font-size:1.3em">睇咗先食，記得食藥</p>
<div class="tip">⚠️ 示範版：內容未經藥劑師同營養師審核，唔好靠佢決定食藥或者食物。</div>
<div class="card" style="padding:4px 0;margin-top:18px">${[["🍲","#ffe2b8","食得醒D","影張餸相，話你知食得唔食得（紅／黃／綠燈）"],["💊","#d6e6f5","夠鐘食藥","開住 app 到時間就提你；亦可以加入手機日曆"],["📲","#f8d9d5","話畀屋企人知","漏咗食藥，一撳就打電話或者傳 WhatsApp"],["🔊","#d9efdf","大字＋粵語讀出","專為長者設計，每個掣都可以讀出嚟"],["🤖","#e3e2fb","AI 幫手",(srvOn()?"打開就用得，影相識認餸、讀藥盒標籤，唔使設定":"連接你自己嘅 AI 帳戶，就可以影相認餸、讀藥盒標籤；唔連接都可以打食物名稱")]].map(f=>`<div class="feat"><div class="ic" style="background:${f[1]}">${f[0]}</div><div><b>${f[2]}</b><span>${f[3]}</span></div></div>`).join("")}</div></div>
${VAR=="gemini"?`<p class="center"><span class="aib">✨ Gemini 版（比較用）</span></p>`:""}<button class="cta" onclick="startSetup('introData')" data-say="開始設定">開始設定</button>
<button class="link" onclick="startSetup('loadDemo')">用示範資料試吓</button>`}
function startSetup(n){if(n=="loadDemo")return loadDemo();if(!S.aiSeen&&!srvOn())aiLogin(n);else introData()}
function aiLogin(next){U.ain=next||"";U.aid={...S.ai};U.aitest=0;aiSheet()}
function aiSheet(msg,err){const A=U.aid,P=AIP[A.p]||AIP[DEFP],set=U.ain==="";
sheet(`<div class="center" style="margin:6px 0">${BOT}</div><h1>${set?(srvOn()?"自備 AI Key（進階）":"AI 帳戶"):"連接你嘅 AI 帳戶"}</h1>
${S.ai.ok?`<div class="tip" style="background:#e3f4e8;color:#1f6b3b">✅ 已連接 ${esc(aiName_())}${S.ai.model?"（"+esc(S.ai.model)+"）":""}</div>`:""}
${srvOn()?`<div class="tip" style="background:#e3f4e8;color:#1f6b3b">✅ 已經用緊${SRV.name}（每日有免費次數），長者唔使設定。</div>`:""}<p class="lead">${srvOn()?"填咗自己嘅 AI Key，就唔受每日免費次數限制；費用由你個 AI 帳戶扣。":"影相認餸、讀藥盒標籤、查資料庫冇嘅食物，都會用你自己嘅 AI 帳戶去做。"}</p>
<div class="field"><b>① 揀 AI</b><div class="chips">${Object.entries(AIP).map(([k,p])=>`<button class="nc sm ${A.p==k?"on":""}" aria-pressed="${A.p==k}" onclick="U.aid.p='${k}';U.aid.model='';aiSheet()"><span class="e">${p.e}</span>${p.n}<small>${p.tip}</small></button>`).join("")}</div></div>
${A.p=="gemini"?`<div class="alert" role="note">🌏 <b>Gemini 香港暫時用唔到。</b>Google 未開放 Gemini API 畀香港，申請到 Key 都會被拒。<button class="cta blue" onclick="U.aid.p='deepseek';U.aid.model='';U.aid.key='';aiSheet()">改用 DeepSeek</button></div><details class="field"><summary><b style="display:inline">我喺 Google 支援嘅地區，點攞 Key？</b></summary><ol class="howto"><li><span>🌐</span><p>撳下面連結，用 Google 帳戶登入 Google AI Studio</p></li><li><span>🔑</span><p>撳「Create API key」，複製成條 Key 貼喺下面</p></li></ol></details>`:""}${A.p=="deepseek"?`<details class="field"><summary><b style="display:inline">點樣攞 DeepSeek API Key？</b></summary><ol class="howto"><li><span>🌐</span><p>撳下面連結，用電話或電郵登入 DeepSeek 開放平台</p></li><li><span>💳</span><p>喺「充值」入少少錢（每次睇相大約幾仙）</p></li><li><span>🔑</span><p>去「API keys」→「創建 API key」，複製個 Key 貼喺下面</p></li></ol></details>`:""}
${P.k?`<a class="link" href="${P.k}" target="_blank" rel="noopener">未有 Key？去 ${P.n} 登入攞 API Key ↗</a>`:""}
<div class="field"><label for="aik"><b>② 貼上 API Key</b></label><input id="aik" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="貼喺呢度" value="${esc(A.key)}" oninput="U.aid.key=this.value.trim()">
<button class="link" style="text-align:left;padding:6px 2px" onclick="const k=$('#aik');k.type=k.type=='password'?'text':'password'">👁 顯示／隱藏</button></div>
${A.p=="custom"?`<div class="field"><input aria-label="網址" placeholder="網址，例如 https://…/v1/chat/completions" value="${esc(A.url)}" oninput="U.aid.url=this.value.trim()"><input aria-label="模型名稱" placeholder="模型名稱（要識睇相）" value="${esc(A.model)}" oninput="U.aid.model=this.value.trim()"></div>`
:`<details class="field"><summary><b style="display:inline">進階：改模型名稱（預設 ${P.m}）</b></summary><input aria-label="模型名稱" placeholder="${P.m}" value="${esc(A.model)}" oninput="U.aid.model=this.value.trim()"><p class="hint">要揀識睇相嘅模型，認餸同讀標籤先用得。</p></details>`}
${msg?`<div class="alert" style="${err?"color:var(--r)":""}">${esc(msg)}</div>`:""}
<button class="cta" onclick="aiTest()" ${U.aitest?"disabled":""}>${U.aitest?"⏳ 測試緊…":"③ 測試並登入"}</button>
${set&&S.ai.ok?`<button class="cta" style="background:var(--r);box-shadow:0 5px 0 #a8352b" onclick="aiOut()">登出 AI 帳戶</button>`:""}
<p class="hint">🔐 API Key 只會儲存喺呢部手機。相片同藥物名稱會傳去你揀嘅 AI 公司分析，費用由你個 AI 帳戶扣。AI 結果只供參考，唔可以代替醫生或藥劑師意見。</p>
<button class="link" onclick="aiSkip()">${set?"返去":"暫時跳過（打食物名稱一樣用得）"}</button>`,set?{}:{lock:1})}
async function aiTest(){const A=U.aid,P=AIP[A.p]||AIP[DEFP];if(!A.key)return aiSheet("請先貼上 API Key",1);if(A.p=="custom"&&(!A.url||!A.model))return aiSheet("自訂要填網址同模型名稱",1);
U.aitest=1;aiSheet();try{await aiCall([{role:"user",content:"Reply with OK"}],{cfg:A,max:20,to:30000});U.aitest=0;S.ai={p:A.p,key:A.key,model:A.model||"",url:A.url||"",ok:1};S.aiSeen=1;save();toast("✓ 已連接 "+P.n);say("已經連接好A I。");aiDone()}
catch(e){U.aitest=0;aiSheet("❌ "+e.message,1)}}
function aiDone(){const n=U.ain;U.aid=null;if(n)introData();else{closeOv();render()}}
function aiSkip(){if(U.ain){S.aiSeen=1;save()}aiDone()}
function aiOut(){S.ai={...S.ai,key:"",ok:0};save();U.aid=null;closeOv();render();toast("已登出 AI 帳戶")}
/* 由示範資料轉做真用：唔可以將示範嘅藥同病撈埋落真資料度 */
function leaveDemo(){if(!S.demo)return;S=Object.assign(fresh(),{ai:S.ai,aiSeen:S.aiSeen,voice:S.voice,tapv:S.tapv,sz:S.sz,lang:S.lang,day:S.day});save()}
function introData(){leaveDemo();sheet(`<div class="center" style="font-size:3em;margin:10px 0">🔐</div><h1>開始前，想了解你嘅健康資料</h1><p class="lead">為咗提供較合適嘅飲食提示同服藥提醒，我哋會請你填寫：</p><div class="card"><p>• 你有咩健康狀況／疾病</p><p>• 你而家食緊咩藥、藥物劑量同服用時間</p><p>• 照顧者姓名及電話（如有）</p></div><p class="hint">資料只用於本 App 嘅健康提示及服藥提醒。你可以自行選擇填寫，之後亦可以修改或清除。資料只儲存喺呢部手機，冇上傳。用 AI 影相嗰陣，相片同藥名先會傳去你揀嘅 AI 公司。</p><button class="cta" onclick="U.sel=[...S.conds];ob1()">明白，開始填寫</button><button class="link" onclick="loadDemo()">用示範資料試吓</button>`,{lock:1})}
function tgc(k){U.sel=U.sel.includes(k)?U.sel.filter(x=>x!=k):[...U.sel,k];ob1()}
function ob1(){sheet(`${steps(1,3)}<h1>你有邊啲病？</h1><p class="lead">可以揀多過一個；冇相關病症可以唔揀</p>
<div class="chips">${CONDS.map(c=>`<button class="nc ${U.sel.includes(c[0])?"on":""}" onclick="tgc('${c[0]}')"><span class="e">${c[1]}</span>${c[2]}</button>`).join("")}</div>
<button class="cta" onclick="S.conds=[...U.sel];save();ob2()">下一步</button>`,{lock:1})}
function ob2(){sheet(`${steps(2,3)}<h1>你有冇食緊藥？</h1><p class="lead">有食藥就加埋；冇就撳「冇食藥」</p><div class="tip">💡 點解要問：夠鐘提你食藥，同埋對返藥盒邊格有咩藥</div><div class="pick">
<button onclick="medEntry('ob')"><span>💊</span>有食藥</button>
<button class="gy" onclick="S.nomed=S.meds.length?0:1;save();caregiverSetup()"><span>🚫</span>冇食藥</button></div>
<button class="link" onclick="ob1()">‹ 上一步</button>`,{lock:1})}
function caregiverSetup(){sheet(`<div class="center" style="font-size:3em;margin:8px 0">👨‍👩‍👧</div>${steps(3,3)}<h1>照顧者資料</h1><p class="lead">如有照顧者，填寫姓名及電話，漏咗食藥嗰陣，長者一撳就搵到。呢一步可以跳過。</p><div class="field"><label for="c1"><b>照顧者姓名</b></label><input id="c1" maxlength="20" value="${esc(S.ec.name||"")}" placeholder="例如：陳小明" oninput="S.ec.name=this.value.trim();save()"></div><div class="field"><label for="c2"><b>電話</b></label><input id="c2" type="tel" inputmode="tel" value="${esc(S.ec.phone||"")}" placeholder="例如：9123 4567" oninput="S.ec.phone=this.value.trim();save()"></div><div class="field"><label for="c3"><b>你想點稱呼長者？</b></label><input id="c3" maxlength="20" value="${esc(S.nick||"")}" placeholder="例如：媽媽、陳婆婆" oninput="S.nick=this.value.trim();save()"></div><button class="cta blue" onclick="finishSetup()">完成設定</button><button class="link" onclick="finishSetup()">暫時跳過</button>`,{lock:1})}
