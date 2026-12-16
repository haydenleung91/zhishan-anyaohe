/* ---------- 🤖 AI 帳戶：用家自己嘅 API Key（OpenAI 相容 chat/completions），Key 只存本機 ---------- */
const AIP0={deepseek:{n:"DeepSeek",e:"🐋",tip:"推薦・平・識睇相",url:"https://api.deepseek.com/chat/completions",m:"deepseek-flash",k:"https://platform.deepseek.com/api_keys"},
qwen:{n:"通義千問",e:"☁️",tip:"阿里雲國際版",url:"https://dashscope-intl.aliyuncs.com/compatible-mode/v1/chat/completions",m:"qwen3-vl-plus",k:"https://www.alibabacloud.com/help/zh/model-studio/get-api-key"},
gemini:{n:"Gemini",e:"✨",tip:"香港暫時用唔到",url:"https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",m:"gemini-3.8-flash",k:"https://aistudio.google.com/apikey"},
openrouter:{n:"OpenRouter",e:"🔀",tip:"一個 Key 用多款 AI",url:"https://openrouter.ai/api/v1/chat/completions",m:"deepseek/deepseek-v4.1-flash",k:"https://openrouter.ai/keys"},
custom:{n:"自訂",e:"⚙️",tip:"OpenAI 相容服務",url:"",m:"",k:""}};
const AIP=VAR=="gemini"?{gemini:AIP0.gemini,...Object.fromEntries(Object.entries(AIP0).filter(e=>e[0]!="gemini"))}:AIP0;
/* Q 版機械人（AI 幫手） */
const BOT=`<svg class="bot" viewBox="0 0 120 120" width="104" height="104" aria-hidden="true"><line x1="60" y1="10" x2="60" y2="24" stroke="#1f2430" stroke-width="4" stroke-linecap="round"/><circle cx="60" cy="10" r="7" fill="#EF9A22" stroke="#1f2430" stroke-width="3"/><rect x="10" y="50" width="12" height="26" rx="6" fill="#7FB3E6" stroke="#1f2430" stroke-width="3"/><rect x="98" y="50" width="12" height="26" rx="6" fill="#7FB3E6" stroke="#1f2430" stroke-width="3"/><rect x="18" y="24" width="84" height="78" rx="30" fill="#FFF4E2" stroke="#1f2430" stroke-width="4"/><rect x="28" y="38" width="64" height="46" rx="20" fill="#2B3A55"/><ellipse class="eye" cx="46" cy="59" rx="8" ry="10" fill="#fff"/><ellipse class="eye" cx="74" cy="59" rx="8" ry="10" fill="#fff"/><circle cx="48.5" cy="55" r="3" fill="#2B3A55"/><circle cx="76.5" cy="55" r="3" fill="#2B3A55"/><path d="M52 73 Q60 80 68 73" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/><ellipse cx="30" cy="90" rx="7" ry="4.5" fill="#F7A6A0"/><ellipse cx="90" cy="90" rx="7" ry="4.5" fill="#F7A6A0"/></svg>`;
/* ---------- 🏫 團隊後端（IT 組負責）：AI Key 只放喺後端，長者唔使設定 ----------
   SRV.url 留空 = 用返上面嘅「自備 API Key」做法；填咗後端網址 = 長者打開就用得。
   後端要提供：POST /auth/device → {token,expires_in}；POST /ai/chat（Bearer token）→ OpenAI 相容回覆；額度用完回 429。詳見 BACKEND_API.md */
const SRV={url:"",name:"智膳 AI"};
const srvOn=()=>!!SRV.url,ownAI=()=>!!(S.ai&&S.ai.ok&&S.ai.key),srvQuota=()=>S.srvq===dd();
const aiOn=()=>ownAI()||(srvOn()&&navigator.onLine!==false&&!srvQuota()),aiName_=()=>ownAI()?(AIP[S.ai.p]||AIP[DEFP]).n:SRV.name;
const aiText=j=>{const c=j.choices&&j.choices[0]&&j.choices[0].message||{},t=c.content,txt=Array.isArray(t)?t.map(x=>x.text||"").join(""):String(t||"");return txt.trim()?txt:String(c.reasoning_content||c.reasoning||"")};
async function srvTok(force){if(!force&&S.srvt&&S.srvt.exp>Date.now()+60000)return S.srvt.tok;
if(!S.devid)S.devid=crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2);
let r,j={};try{r=await fetch(SRV.url+"/auth/device",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({device:S.devid})});j=await r.json()}catch(e){}
if(!r||!r.ok||!j.token)throw new Error("連唔到"+SRV.name+"，請檢查網絡或者遲啲再試");
S.srvt={tok:j.token,exp:Date.now()+(+j.expires_in||3600)*1000};save();return j.token}
async function srvCall(msgs,o,again){const ac=new AbortController(),tm=setTimeout(()=>ac.abort(),o.to||60000);let r;
try{const tok=await srvTok(again);r=await fetch(SRV.url+"/ai/chat",{method:"POST",signal:ac.signal,headers:{"Content-Type":"application/json","Authorization":"Bearer "+tok},body:JSON.stringify({messages:msgs,max_tokens:o.max||900})})}
catch(e){clearTimeout(tm);throw new Error(e.name=="AbortError"?"AI 回覆太慢，請再試":/^連唔到/.test(e.message)?e.message:"連唔到"+SRV.name+"，請檢查網絡")}
clearTimeout(tm);let j={};try{j=await r.json()}catch(e){}
if(r.status==401&&!again)return srvCall(msgs,o,1);
if(r.status==429){S.srvq=dd();save();const e=new Error("今日 AI 次數已經用晒，聽日再用得返");e.quota=1;throw e}
if(!r.ok)throw new Error("AI 暫時用唔到（"+r.status+"），請遲啲再試");
if(typeof j.remaining=="number"){S.srvleft=j.remaining;S.srvld=dd();save()}return aiText(j)}
function aiFallback(){const q=srvQuota(),off=navigator.onLine===false;
sheet(`<div class="center" style="font-size:3em;margin:8px 0">${q?"⏳":"📶"}</div><h1 class="center">${q?"今日 AI 次數用晒":off?"而家冇網絡":"AI 暫時用唔到"}</h1><p class="lead center">唔緊要！打食物名稱，或者揀常見食物，一樣可以睇下啱唔啱食。</p><button class="cta blue" onclick="U.batch=U.batch.filter(b=>b.i!=null);nameSheet()">⌨️ 打字或者揀食物</button>${q?"":`<button class="cta" onclick="closeOv();analyze()">再試一次</button>`}${q?`<p class="hint center">想唔限次數？屋企人可以喺「設定 → AI 幫手」加自己嘅 AI Key。</p>`:""}<button class="link" onclick="closeOv()">返去</button>`);
say(q?"今日 A I 次數用晒，可以打食物名稱，或者揀常見食物。":"A I 暫時用唔到，可以打食物名稱，或者揀常見食物。")}
async function aiCall(msgs,o){o=o||{};if(!o.cfg&&!ownAI()&&srvOn())return srvCall(msgs,o);const A=o.cfg||S.ai,P=AIP[A.p]||AIP[DEFP],url=A.p=="custom"?A.url:P.url,model=A.model||P.m,ac=new AbortController(),tm=setTimeout(()=>ac.abort(),o.to||60000);let r;
try{r=await fetch(url,{method:"POST",signal:ac.signal,headers:{"Content-Type":"application/json","Authorization":"Bearer "+A.key},body:JSON.stringify(Object.assign({model,messages:msgs,temperature:.2,max_tokens:o.max||900},/^gemini/i.test(model)?{reasoning_effort:"low"}:{}))})}
catch(e){clearTimeout(tm);throw new Error(e.name=="AbortError"?"AI 回覆太慢，請再試":"連唔到 AI，請檢查網絡（或者呢個服務唔畀網頁直接連）")}
clearTimeout(tm);let j={};try{j=await r.json()}catch(e){}
if(!r.ok){/* Google 嘅錯誤外面多一層 [ ]；Key 唔啱佢用 400，唔係 401 */if(Array.isArray(j))j=j[0]||{};const m=String(j.error&&(j.error.message||j.error)||"");
if(/location is not supported|not available in your (country|region)/i.test(m))throw new Error(P.n+" 未開放畀香港用，唔係你個 Key 有問題。請改用 DeepSeek 或者通義千問");if(/api key|auth key|ACCESS_TOKEN_TYPE/i.test(m))throw new Error("API Key 唔啱，請檢查有冇貼漏字，或者開過條新 Key");throw new Error(({400:"AI 唔接受呢個請求（模型可能唔識睇相）",401:"API Key 唔啱，請檢查",402:"AI 帳戶餘額唔夠，請先增值",403:"呢個 Key 冇權限用呢個模型",404:"網址或者模型名稱唔啱",429:"用得太密或者額度用晒，遲啲再試"})[r.status]||("AI 出錯（"+r.status+"）"+String(m).slice(0,60)))}
return aiText(j)}
function pickJSON(t){t=String(t||"").replace(/<think>[\s\S]*?<\/think>/g,"").replace(/```(?:json)?/gi,"").replace(/[“”]/g,'"').replace(/[‘’]/g,"'");
const C=[];for(let i=0;i<t.length;i++){if(t[i]!="{")continue;let d=0,q=0;for(let k=i;k<t.length;k++){const ch=t[k];if(q){if(ch=="\\")k++;else if(ch=='"')q=0;continue}if(ch=='"')q=1;else if(ch=="{")d++;else if(ch=="}"&&--d==0){C.push(t.slice(i,k+1));break}}}
C.sort((a,b)=>b.length-a.length);for(const c of C){for(const v of [c,c.replace(/\/\/[^\n"]*$/gm,"").replace(/,\s*([}\]])/g,"$1").replace(/：/g,":").replace(/，(?=\s*")/g,",").replace(/\bTrue\b/g,"true").replace(/\bFalse\b/g,"false").replace(/\bNone\b/g,"null")]){try{const o=JSON.parse(v);if(o&&typeof o=="object")return o}catch(e){}}}return null}
async function aiJSON(msgs,o){o=o||{};const sys={role:"system",content:"你只可以回覆一個有效嘅 JSON object，唔好加解釋、唔好用 Markdown。"},M=[sys,...msgs],t=await aiCall(M,{max:4000,to:90000,...o});let j=pickJSON(t);if(j)return j;
const t2=await aiCall([...M,{role:"assistant",content:t.slice(0,1500)||"（空）"},{role:"user",content:"請將上面嘅答案改寫成一個有效 JSON object，淨係輸出 JSON。"}],{max:2000,to:90000,...o});j=pickJSON(t2);if(j)return j;
throw new Error("AI 回覆格式唔啱，請再試（AI 回覆："+(String(t2||t).replace(/\s+/g," ").trim().slice(0,60)||"空白")+"）")}
function shrink(im,max){max=max||1024;const w=im.naturalWidth||im.width,h=im.naturalHeight||im.height,s=Math.min(1,max/Math.max(w,h)),c=document.createElement("canvas");c.width=Math.round(w*s);c.height=Math.round(h*s);c.getContext("2d").drawImage(im,0,0,c.width,c.height);return c.toDataURL("image/jpeg",.82)}
const fileData=f=>new Promise((ok,no)=>{const u=URL.createObjectURL(f),im=new Image();im.onload=()=>{try{ok(shrink(im,1400))}catch(e){no(new Error("讀唔到張相"))}};im.onerror=()=>no(new Error("讀唔到張相"));im.src=u});
const imgMsg=(txt,d)=>[{role:"user",content:[{type:"text",text:txt},{type:"image_url",image_url:{url:d}}]}];
const num=v=>{if(v==null||v==="")return null;if(typeof v=="number")return isFinite(v)?v:null;const m=String(v).replace(/,/g,"").match(/-?\d+(\.\d+)?/);return m?+m[0]:null};
const isNo=v=>v===false||/^(false|no|否|唔係|不是)$/i.test(String(v).trim()),isYes=v=>v===true||/^(true|yes|是|係)$/i.test(String(v).trim());
function foodPrompt(q){return `你係香港長者飲食助手。${q?`食物名稱：「${q}」。`:"請睇呢張相入面嘅餸菜（只認最主要嗰碟）。"}
${q?"":`第一步：逐字讀晒相入面所有字，包括包裝、標籤、餐牌上面嘅細字、角落嘅小標誌（例如「無糖」「低糖」「少甜」「低鈉」「低脂」「走甜」）同營養標籤數字，全部寫入 txt。
第二步：拆開每一個組成部分（例如外層朱古力、內餡、脆絲／酥皮、醬汁），諗清楚每部分係咩做（例如 Kunafa 脆絲＝小麥麵粉；威化＝小麥），連隱藏材料都要放入 ing。
第三步：根據呢啲字判斷。包裝寫明嘅資料（例如「無糖」、營養標籤每100毫升／克嘅糖、熱量、鈉）一定要跟，唔好用一般同類產品嘅印象去估。name 要包埋呢啲字，例如「無糖烏龍茶」。
`}只回覆一個 JSON object，格式同下面例子一樣（例子數值只係示範，要換做你嘅答案）：
{"food":true,"name":"白灼菜心","emoji":"🥬","txt":"","nut":{"sugar":null,"kcal":null,"sodium":null},"pu":30,"gi":15,"kc":60,"ch":0,"al":[],"fat":false,"dr":[],"ing":["深綠色蔬菜"]}
gi 要估成件產品，唔係淨估其中一部分；如果入面有精製麵粉、糖漿等高 GI 部分，要向高嗰邊估（保守啲，對糖尿病長者安全啲）。
欄位意思：txt＝相入面讀到嘅所有字（冇就 ""）；nut＝營養標籤每100毫升或100克嘅 sugar（糖，克）、kcal（能量，千卡）、sodium（鈉，毫克），睇唔到就 null；food＝${q?"係唔係食物":"相入面有冇睇得清楚嘅食物"}（true 或 false）；name＝繁體中文、香港叫法；emoji＝一個 emoji；pu＝每100克嘌呤（毫克）；gi＝升糖指數；kc＝一份大約幾多千卡；ch＝每100克膽固醇（毫克）；al＝可能含有嘅致敏原，只可以用 "peanut"、"egg"、"gluten"；fat＝係咪好油膩（true 或 false）；dr＝同以下藥物有冇已知嘅食物相互作用，有就每項寫一句簡單廣東話提示，冇就 []；ing＝呢碟嘢入面有齊嘅食物或材料，只可以由下面「資料庫清單」揀，照清單原字寫，冇就 []。
資料庫清單：${[...new Set(DB.f.filter(r=>!S.conds.length||S.conds.includes(r[2])).map(r=>r[0]))].join("、")}
長者食緊嘅藥：${S.meds.map(m=>m.n).join("、")||"冇"}
pu、gi、kc、ch 一定要按常見食譜同一般份量畀一個合理嘅估算數字（例如牛奶類嘌呤好低、汽水 GI 高），唔好留空；只有唔係食物先填 null。只填數字，唔好寫單位。`}
const ALN={peanut:"花生",egg:"雞蛋",gluten:"麩質"};
/* AI 第一次冇畀數值 → 再問一次淨係補估；仲係冇就由資料庫對應材料推算 */
async function aiFill(j){const dl=dbLv({n:String(j.name||""),ing:Array.isArray(j.ing)?j.ing.map(String):[]}),miss=["pu","gi","kc","ch"].filter(k=>num(j[k])==null&&!dl[k]);if(!miss.length||!j.name)return j;
try{const k=await aiJSON([{role:"user",content:`食物：「${j.name}」${(j.ing||[]).length?`（材料：${j.ing.join("、")}）`:""}。請按常見食譜同一般份量，估算以下數值，一定要畀數字，唔好留空：${miss.map(m=>({pu:"pu＝每100克嘌呤（毫克）",gi:"gi＝升糖指數",kc:"kc＝一份大約幾多千卡",ch:"ch＝每100克膽固醇（毫克）"})[m]).join("；")}。只回覆 JSON，例如 {"${miss[0]}":10}`}],{max:1500});miss.forEach(m=>{if(num(k[m])!=null)j[m]=k[m]})}catch(e){}return j}
