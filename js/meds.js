/* ========== 加藥、改藥、刪藥 ========== */
function medEntry(from,msg){U.from=from;const ai=aiOn();sheet(`<h1>點樣加藥？</h1><p class="lead">揀一個方法</p>${msg?`<div class="alert err" role="alert">${esc(msg)}</div>`:""}<div class="pick">
<button onclick="medForm()"><span aria-hidden="true">✍️</span>手動錄入</button>
${ai||S.demo?`<label class="gy"><span aria-hidden="true">📷</span>影藥盒標籤<small>${ai?"🤖 "+esc(aiName_())+" 幫你讀":"示範：唔會真係讀"}</small><input type="file" accept="image/*" capture="environment" class="vh" onchange="ocrMed(this)"></label>`:""}</div>
${ai?`<div class="tip">💡 影標籤會自動填藥名同劑量，一定要同藥盒對一次</div>`:S.demo?"":`<p class="hint">想影標籤自動填？屋企人喺「設定 → AI 帳戶」連接之後就用得。</p>`}
<button class="link" onclick="${from=="ob"?"ob2()":"medsSheet()"}">‹ 返回</button>`,{lock:1})}
/* 示範模式先會用：唔會真係讀相 */
const OCRS=[{n:"Amlodipine",dn:5,du:"mg",fr:"d1",q:1,qu:"粒"},{n:"Metformin",dn:500,du:"mg",fr:"d2",q:1,qu:"粒"},{n:"Allopurinol",dn:100,du:"mg",fr:"d1",q:1,qu:"粒"}];let OCRi=0;
const MEDP=`呢張係藥盒或者藥袋標籤。只抄標籤上面寫明嘅資料，唔好估，睇唔清就填 null。只回覆一個 JSON object，格式同下面例子一樣（例子數值只係示範）：
{"n":"Metformin","dn":500,"du":"mg","q":1,"qu":"粒","fr":"d2","lk":"白色圓粒","u":"降糖藥"}
欄位意思：n＝藥名（照標籤寫，英文學名優先）；dn＝每粒或者每份嘅劑量數字；du＝mg、mcg、g、ml、IU 其中一個；q＝每次食幾多（數字），標籤冇寫就 null；qu＝粒、片、ml、滴、包、針、噴 其中一個；fr＝d1（每日1次）、d2（每日2次）、d3（每日3次）、d4（每日4次）、am（每朝1次）、pm（每晚1次）、bed（睡前1次）、qd（隔日1次）、w1（每星期1次）其中一個，標籤冇寫就 null；lk＝藥物外觀（標籤有寫先填，冇就 ""）；u＝用途類別，例如 降血壓藥、降糖藥、痛風藥、降膽固醇藥、控糖針，唔肯定就 ""。`;
async function ocrMed(inp){const f=inp.files&&inp.files[0];if(!f)return;const AI=aiOn();if(!AI&&!S.demo)return medEntry(U.from,"AI 暫時用唔到，請用手動錄入");
sheet(`<div class="center" style="margin-top:10px" aria-hidden="true">${BOT}</div><h1 class="center">${AI?"AI 讀緊藥盒標籤…":"示範讀標籤…"}</h1><p class="lead center">藥名、劑量、食幾多次</p>`,{lock:1});
if(!AI)return setTimeout(()=>medForm({...OCRS[OCRi++%OCRS.length],ocr:1}),1200);
try{const j=await aiJSON(imgMsg(MEDP,await fileData(f)));if(!j||!j.n)return medEntry(U.from,"AI 睇唔到藥名，請影清楚啲，或者用手動錄入");
const fr=FR.some(x=>x[0]==j.fr&&!["qh","dx"].includes(x[0]))?j.fr:null,dn=num(j.dn),q=num(j.q);
medForm({n:String(j.n).trim().slice(0,60),dn:dn>0?dn:"",du:UNITS.includes(j.du)?j.du:"mg",q:q>0&&q<=10?q:"",qu:QUNITS.includes(j.qu)?j.qu:"粒",fr:fr||"d1",sl:(FR.find(x=>x[0]==(fr||"d1")))[2],frn:!fr,lk:String(j.lk||"").trim().slice(0,40),u:String(j.u||"").trim().slice(0,10),ocr:2})}
catch(e){medEntry(U.from,"❌ "+e.message)}}

/* ---------- 時間輪 ---------- */
function wheelColumn(values,selected,field,key){return `<div class="wheel-col" tabindex="0" role="listbox" aria-label="${field=="hour"?"時":"分"}" data-field="${field}" data-key="${key}" onscroll="wheelTime(this)" onkeydown="wheelKey(event,this)"><div class="wheel-pad"></div>${values.map(v=>`<div class="wheel-item ${String(v)==String(selected)?"selected":""}" role="option" aria-selected="${String(v)==String(selected)}" data-value="${v}">${String(v).padStart(2,"0")}</div>`).join("")}<div class="wheel-pad"></div></div>`}
const P2=n=>Array.from({length:n},(_,i)=>String(i).padStart(2,"0"));
function timeWheel(time,key){const [hh,mm]=String(time||"08:00").split(":");return `<div class="wheel-wrap">${wheelColumn(P2(24),hh,"hour",key)}<span class="wheel-unit">:</span>${wheelColumn(P2(60),mm,"minute",key)}</div><div class="wheel-caption">上下滑動設定時間</div>`}
function wheelKey(e,el){const d=e.key=="ArrowDown"?1:e.key=="ArrowUp"?-1:0;if(d){e.preventDefault();el.scrollTop+=d*30}}
function wheelTime(el){const items=[...el.querySelectorAll(".wheel-item")];if(!items.length)return;const idx=Math.max(0,Math.min(items.length-1,Math.round(el.scrollTop/30)));items.forEach((it,i)=>it.classList.toggle("selected",i===idx));const val=items[idx].dataset.value,key=el.dataset.key,field=el.dataset.field;
if(key.startsWith("slot:")||key.startsWith("meal:")){const t=(key[0]=="s"?S.times:S.meal)[+key.split(":")[1]];if(!t)return;const p=t.t.split(":");p[field==="hour"?0:1]=val;t.t=p.join(":");save();const label=el.closest(".field,.card")?.querySelector(".time-label");if(label)label.textContent=t.t}
else if(key==="pre"||key==="nd"){const cur=+S[key]||0,v=field==="hour"?+val*60+cur%60:Math.floor(cur/60)*60+ +val;S[key]=key=="nd"?Math.max(5,v):v;save();const lab=el.closest(".field")?.querySelector(".duration-label");if(lab)lab.textContent=trs(durTxt(S[key]))}}

/* ---------- 藥物表格 ---------- */
function medForm(pre,idx){U.draft=Object.assign({n:"",dn:"",du:"mg",q:"",qu:"粒",fr:"d1",wd:new Date().getDay(),f:"",lk:"",ms:"",more:0,idx:idx==null?-1:idx},pre||{});drawForm()}
/* 揀次數：qh／dx 有自己嘅時間表，其他跟三餐 */
function setFr(fr,n){const D=U.draft;D.fr=fr;D.oth=FR_MAIN.includes(fr)?0:1;if(fr=="qh"||fr=="dx"){if(fr=="qh")D.nh=n||+D.nh||8;else D.nx=n||+D.nx||5;D.tm=calcTm(fr,fr=="qh"?D.nh:D.nx,fr=="qh"&&D.tm?D.tm[0]:"08:00")}else{D.tm=null;D.sl=FR.find(x=>x[0]==fr)[2]}drawForm()}
function setTm(k,v){const D=U.draft;if(!/^\d\d:\d\d$/.test(v))return;if(D.fr=="qh")D.tm=calcTm("qh",D.nh,v);else D.tm[k]=v;drawForm()}
function drawForm(err){const D=U.draft,auto=(MU.find(r=>r[0].test(D.n||""))||[])[1],fv=D.f||(auto=="控糖針"?"針劑":"藥丸"),E=err||{},
btn=x=>`<button class="${D.fr==x[0]?"on":""}" aria-pressed="${D.fr==x[0]}" onclick="setFr('${x[0]}')">${x[1]}</button>`,oth=D.oth||!FR_MAIN.includes(D.fr),num_=(L,cur,fn,lab)=>`<div class="seg g3">${L.map(n=>`<button class="${cur==n?"on":""}" aria-pressed="${cur==n}" onclick="${fn(n)}">${lab(n)}</button>`).join("")}</div>`;
sheet(`<h1>${D.idx>=0?"改藥物資料":"藥物資料"}</h1>${D.ocr==2?`<div class="alert">🤖 AI 讀到標籤：請逐項同藥盒對一對，有錯就改，啱先儲存${D.frn?"<br><b class='err'>標籤上搵唔到「食幾多次」，請跟醫生指示揀</b>":""}</div>`:D.ocr?`<div class="alert">📷 示範資料，唔係真係讀到你張相</div>`:""}
<div class="field"><label for="mn"><b>藥名 *</b></label><input id="mn" value="${esc(D.n)}" placeholder="例如：Metformin" oninput="U.draft.n=this.value" ${E.n?'class="bad" aria-invalid="true"':""}>${E.n?`<small class="err" role="alert">${E.n}</small>`:""}</div>
<div class="field"><label for="mq"><b>每次食幾多（照藥袋）</b></label><div class="two"><input id="mq" type="number" inputmode="decimal" min="0" step="any" value="${esc(D.q)}" placeholder="例如：1" oninput="U.draft.q=this.value" ${E.q?'class="bad" aria-invalid="true"':""}><select aria-label="每次份量單位" onchange="U.draft.qu=this.value">${QUNITS.map(u=>`<option ${D.qu==u?"selected":""}>${u}</option>`).join("")}</select></div>${E.q?`<small class="err" role="alert">${E.q}</small>`:""}</div>
<div class="field"><label for="dn"><b>每粒劑量（選填）</b></label><div class="two"><input id="dn" type="number" inputmode="decimal" min="0" step="any" value="${esc(D.dn)}" placeholder="例如：500" oninput="U.draft.dn=this.value" ${E.dn?'class="bad" aria-invalid="true"':""}><select aria-label="劑量單位" onchange="U.draft.du=this.value">${UNITS.map(u=>`<option ${D.du==u?"selected":""}>${u}</option>`).join("")}</select></div>${E.dn?`<small class="err" role="alert">${E.dn}</small>`:""}</div>
<div class="field"><b>食幾多次</b><div class="seg g3">${FR.filter(x=>FR_MAIN.includes(x[0])).map(btn).join("")}</div>
<button class="link l" aria-expanded="${oth?"true":"false"}" onclick="U.draft.oth=${oth?0:1};drawForm()">${oth?"▾":"▸"} 其他（隔日、每隔幾個鐘、睡前、每星期…）</button>${oth?`<div class="seg g3">${FR.filter(x=>!FR_MAIN.includes(x[0])).map(btn).join("")}</div>`:""}
${D.fr=="qd"?`<div class="field"><b>隔幾多日食一次</b>${num_([2,3,4,5,6,7],+D.nd||2,n=>`U.draft.nd=${n};drawForm()`,n=>n==2?"隔日":"每 "+n+" 日")}</div>`:""}
${D.fr=="qh"?`<div class="field"><b>每隔幾多個鐘</b>${num_([4,6,8,12],+D.nh,n=>`setFr('qh',${n})`,n=>`每 ${n} 個鐘`)}</div>`:""}${D.fr=="dx"?`<div class="field"><b>每日幾多次</b>${num_([5,6,7,8],+D.nx,n=>`setFr('dx',${n})`,n=>n+" 次")}</div>`:""}
${D.tm?`<div class="field"><b>${D.fr=="qh"?"第一次幾點食？其餘自動計":"每次幾點食"}</b><div class="tms">${D.tm.map((t,k)=>D.fr=="qh"&&k?`<span>${t}</span>`:`<input type="time" aria-label="第 ${k+1} 次" value="${t}" onchange="setTm(${k},this.value)">`).join("")}</div><small>有自己嘅時間，唔放藥盒；每次食完自己撳「我食咗」</small></div>`
:`<p class="hint">下面嘅時間係所有藥共用：改咗，同一餐嘅其他藥都會跟住改</p>${(Array.isArray(D.sl)?D.sl:FR.find(x=>x[0]==D.fr)[2]).map(k=>`<div class="field"><b>${S.times[k].l} <span class="time-label">${S.times[k].t}</span></b>${timeWheel(S.times[k].t,"slot:"+k)}</div>`).join("")}`}</div>
${D.fr=="w1"?`<div class="field"><b>星期幾</b><div class="seg wk">${[...WD].map((w,k)=>`<button class="${+D.wd==k?"on":""}" aria-pressed="${+D.wd==k}" aria-label="星期${w}" onclick="U.draft.wd=${k};drawForm()">${w}</button>`).join("")}</div></div>`:""}
<div class="field"><label for="ms"><b>漏咗點做（選填，照藥劑師講）</b></label><input id="ms" maxlength="80" value="${esc(D.ms)}" placeholder="例如：藥劑師叫點做就寫低" oninput="U.draft.ms=this.value"><small>漏咗食藥嗰陣，會顯示呢句畀長者睇</small></div>
<details class="field" ${D.more?"open":""} ontoggle="U.draft.more=this.open?1:0"><summary><b style="display:inline">更多（選填）：款式、藥物外觀</b></summary>
<div class="field"><b>款式</b><div class="seg">${["藥丸","膠囊","藥水","針劑"].map(f=>`<button class="${fv==f?"on":""}" aria-pressed="${fv==f}" onclick="U.draft.f='${f}';drawForm()">${f}</button>`).join("")}</div><small>針劑唔放藥盒，只做時間提醒</small></div>
<div class="field"><label for="lk"><b>藥物外觀</b></label><input id="lk" maxlength="40" value="${esc(D.lk)}" placeholder="例如：白色圓粒" oninput="U.draft.lk=this.value"></div></details>
<p class="hint">本 app 唔會建議劑量或者食幾多次，請跟醫生／藥劑師指示。</p>
<button class="cta" onclick="saveMed()">✓ 儲存</button><button class="link" onclick="${D.idx>=0?"medsSheet()":`medEntry('${U.from}')`}">取消</button>`,{lock:1,form:1});
if(err){const b=$("#ov").querySelector(".bad");if(b)b.focus()}}

function saveMed(){const D=U.draft,E={};D.n=String(D.n||"").trim().slice(0,60);const has=v=>v!==""&&v!=null,q=has(D.q)?+D.q:"",dn=has(D.dn)?+D.dn:"";
if(!D.n)E.n="請填藥名";if(has(q)&&!(q>0&&q<=10))E.q="要係 0 至 10 之間；多過 10 請再對一對藥袋";if(has(dn)&&!(dn>0))E.dn="要係大過 0 嘅數字";if(Object.keys(E).length)return drawForm(E);
const auto=(MU.find(r=>r[0].test(D.n))||[0,String(D.u||"").trim()||"其他藥"])[1],f=D.f||(auto=="控糖針"?"針劑":"藥丸"),fr=FR.find(x=>x[0]==D.fr)||FR[0];
const m={n:D.n,u:auto,f,lk:String(D.lk||"").trim(),ms:String(D.ms||"").trim(),q,qu:D.qu||"粒",dn,du:D.du,d:dn===""?"":dn+D.du,fr:fr[0],sl:Array.isArray(D.sl)&&D.sl.length?D.sl:fr[2],wd:+D.wd};
if(fr[0]=="qd"){m.nd=+D.nd||2;m.st=D.st||new Date().toDateString()}if(fr[0]=="qh")m.nh=+D.nh||8;if(fr[0]=="dx")m.nx=+D.nx||5;if(D.tm&&(fr[0]=="qh"||fr[0]=="dx"))m.tm=[...D.tm];
/* 同名藥：可能係重複加咗，食雙份好危險，問清楚先 */
if(D.idx<0&&!D.dup){const k=S.meds.findIndex(x=>NZ(x.n)==NZ(D.n));if(k>=0)return sheet(`<h1>已經有 ${esc(S.meds[k].n)}</h1><p class="lead">而家嘅安排：${esc(frLabel(S.meds[k]))}${doseStr(S.meds[k])?" · "+esc(doseStr(S.meds[k])):""}。再加一次，app 會當係兩隻藥分開提。</p><button class="cta blue" onclick="editMed(${k})">改返原本嗰隻</button><button class="link" onclick="U.draft.dup=1;saveMed()">係另外一項，照加</button>`,{lock:1})}
/* 改緊舊藥，或者刪咗又加返同名嘅藥：承接返「今日食咗未」同「上次幾時用」 */
const old=D.idx>=0?S.meds[D.idx]:S.gone[NZ(D.n)];
if(old){m.id=mid(old);["last","ad","skp","sk"].forEach(k=>{if(old[k])m[k]=old[k]});const same=old.fr=="w1"&&+old.wd==m.wd;
if(m.fr=="w1"&&same&&old.nb)m.nb=old.nb;
if(m.fr=="w1"&&!same&&m.last){let A=addDay(new Date(),0);if(dayN(A)<=dayN(m.last))A=addDay(A,1);while(A.getDay()!=m.wd)A=addDay(A,1);
const B=addDay(A,7);if(dayN(A)-dayN(m.last)<7){if(D.nb==null)return askStart(m,old,A,B);if(D.nb)m.nb=B.toDateString()}}}
/* 今次先加嘅時段，如果今日已經過咗時間，今日唔追（唔知長者食咗未），由下一次開始 */
mid(m);m.ad=m.ad||dd();const was=old&&D.idx>=0&&dueDay(old)?slotsOf(old):[];
if(D.idx>=0)S.meds[D.idx]=m;else{S.meds.push(m);if(old)delete S.gone[NZ(D.n)]}
const late=dueDay(m)?slotsOf(m).filter(i=>!was.includes(i)&&!tk(m).includes(i)&&lateMin(slotOf(i).t)>=S.nd):[];
m.sk={d:dd(),s:[...new Set([...(m.sk&&m.sk.d==dd()?m.sk.s:[]),...late])]};
if(!isFree(m))m.sl.forEach(i=>S.times[i].on=1);S.nomed=0;save();
const T=tk(m).length,L=leftOf(m),cut=T&&dueDay(m)&&slotsOf(m).some(i=>!tk(m).includes(i)&&!L.includes(i)&&!late.includes(i)),vb=isInj(m)?"打咗":"食咗",
left=L.length?`今日仲會提 ${L.length} 次（${L.map(i=>slotOf(i).l+" "+slotOf(i).t).join("、")}）`:"",
note=cut?`<div class="alert">今日已經${vb} ${T} 次，${left||"夠數，今日唔會再提"}。之後跟新安排。<br>醫生或者藥劑師有另外指示，就跟佢哋講。</div>`:late.length?`<div class="alert">${late.map(i=>hz(slotOf(i).t)).join("、")}嗰次已經過咗時間，${left||"由下一次開始提"}。<br>今日嗰次仲未食？先問藥劑師點做。</div>`:"";
if(D.idx>=0){toast("✓ 已更新 "+m.n);render();return note?sheet(`<div class="okc" aria-hidden="true">✓</div><h1 class="center">已更新 ${esc(m.n)}</h1><p class="lead center">${esc(frLabel(m))}</p>${note}<button class="cta" onclick="medsSheet()">明白</button>`,{lock:1}):medsSheet()}
sheet(`<div class="okc" aria-hidden="true">✓</div><h1 class="center">已加入 ${esc(m.n)}</h1><p class="lead center">${esc(frLabel(m))}${isInj(m)?"（針劑：只做時間提醒）":""}</p>${note}${calNote()}<button class="cta" onclick="${U.from=="ob"?"caregiverSetup()":"closeOv();render();medsSheet()"}">完成</button><button class="link" onclick="medEntry('${U.from}')">＋ 再加一隻</button>`,{lock:1})}

/* 每星期 1 次嘅藥用過之後改日子：兩次會相隔得太近或者太遠，app 唔估，畀屋企人揀 */
function askStart(m,old,A,B){U.old=old;const g=d=>dayN(d)-dayN(m.last);
sheet(`<h1>下次幾時開始？</h1><p class="lead">${esc(m.n)} 上次係 ${dayTxt(m.last)}${isInj(m)?"打":"食"}。而家改做每星期${WD[m.wd]}，想由邊日開始？</p>
${[[A,0],[B,1]].map(([d,k])=>`<button class="cta blue" onclick="U.draft.nb=${k};saveMed()">${dayTxt(d)}<br>同上次隔 ${g(d)} 日</button>`).join("")}
<div class="alert">要隔幾多日先安全，每隻藥都唔同。唔肯定就先問醫生或者藥劑師，唔好估。</div><button class="link" onclick="keepOld()">未問清楚，保留原本安排</button>`,{lock:1})}
function keepOld(){const o=U.old;Object.assign(U.draft,{fr:o.fr||"d3",wd:o.wd,sl:o.sl,nd:o.nd,nh:o.nh,nx:o.nx,st:o.st,tm:o.tm});saveMed()}

/* ---------- 藥物清單 ---------- */
function medsSheet(){sheet(`<h1>藥物</h1><p class="lead">撳藥物可以改</p>${S.meds.length?`<div class="list">${S.meds.map((m,i)=>`<div class="nr"><button class="rowb" onclick="editMed(${i})"><span class="m">${isInj(m)?"💉 ":""}${esc(nameOf(m))}<small>${esc(m.n)}${doseStr(m)?" · "+esc(doseStr(m)):""}${qStr(m)?" · "+esc(qStr(m)):" · ⚠️ 未填每次幾多"} · ${esc(frLabel(m))}${m.lk?" · "+esc(m.lk):""}</small></span></button><button class="ghost err" aria-label="刪除 ${esc(m.n)}" onclick="delMed(${i})">刪</button></div>`).join("")}</div>`:`<p class="hint">未有藥物</p>`}
<button class="cta" onclick="medEntry('set')">＋ 加藥</button><button class="link" onclick="closeOv();render()">完成</button>`)}
function editMed(i){const m=S.meds[i];medForm({u:m.u||"",nd:m.nd,nh:m.nh,nx:m.nx,st:m.st,sl:m.sl,tm:m.tm?[...m.tm]:null,n:m.n,dn:m.dn===undefined?(parseFloat(m.d)||""):m.dn,du:m.du||"mg",q:m.q==null?"":m.q,qu:m.qu||"粒",ms:m.ms||"",fr:m.fr||"d3",wd:m.wd===undefined?new Date().getDay():m.wd,f:m.f,lk:m.lk||""},i)}
function delMed(i){sheet(`<h1>刪除 ${esc(S.meds[i].n)}？</h1><p class="lead">刪咗之後唔會再提呢隻藥。之前嘅食藥記錄會保留。</p><button class="cta red" onclick="dropMed(${i})">刪除</button><button class="link" onclick="medsSheet()">唔好</button>`)}
function dropMed(i){const m=S.meds.splice(i,1)[0];if(m.last)S.gone[NZ(m.n)]=m;if(!S.meds.length)S.nomed=1;save();toast("✓ 已刪除");render();medsSheet()}
