/* ========== 長者畫面：主頁、夠鐘食藥、提醒 ========== */
const greet=()=>{const h=new Date().getHours();return h<12?["早晨呀","☀️"]:h<18?["午安呀","🌤️"]:["晚上好呀","🌙"]};
const progBar=()=>{const [n,tot]=prog();return tot?`<div class="gp"><div class="dots" aria-hidden="true">${Array.from({length:tot},(_,k)=>`<i class="${k<n?"on":""}">${k<n?"✓":""}</i>`).join("")}</div><b>今日食咗 ${n} / ${tot} 次${n>=tot?" 🎉":n?`，仲有 ${tot-n} 次`:""}</b></div>`:""};
/* 冇下一餐嗰陣，要講得出係「食晒」、「有啲未有記錄」定係「根本冇設定」 */
const noNext=()=>overdue().length?"今日冇其他藥要提":prog()[1]?"今日啲藥食晒喇 ✅":S.meds.length?"今日冇藥要食":"冇設定食藥提醒";
function home(){const nx=nextT(),d=new Date(),g=greet(),ov=overdue(),ow=owed();
return`<div class="hh"><span class="date">${d.getMonth()+1}月${d.getDate()}日 星期${WD[d.getDay()]}</span><span class="hb"><button class="spk" id="readb" aria-label="${spkL()}" onclick="if(voiceTog())readHome()">${spkI()}</button><button class="spk" id="helpb" aria-label="教我點用" onclick="tour(0)">💡</button></span></div>
<h1 class="hi">${g[0]}${S.nick?`，<br>${esc(S.nick)}`:""}！${g[1]}</h1><p class="sub" id="nextc" style="font-size:1.25em">${nx?`下餐食藥：${nx.l} ${hz(nx.t)}`:noNext()}</p>${progBar()}
${ov.map(x=>`<button class="overd" onclick="missed(${qi(tIdx(x))})"><span aria-hidden="true">⚠️</span><span><b>${x.l} ${hz(x.t)}</b><br>未有食藥記錄</span><span class="chev" aria-hidden="true">›</span></button>`).join("")}${ow.length?`<button class="overd" onclick="go('pill')"><span aria-hidden="true">⚠️</span><span><b>上次嘅藥未有記錄</b><br>${ow.map(m=>esc(nameOf(m))).join("、")}</span><span class="chev" aria-hidden="true">›</span></button>`:""}
<button class="big" id="bFood" onclick="U.batch=[];U.res=[];busy=0;unclear=0;go('diet')"><span aria-hidden="true">🍲</span>食得醒D</button>
<button class="big b" id="bMed" onclick="go('pill')"><span aria-hidden="true">💊</span>夠鐘食藥</button>
<button class="btn o s lp" id="bLock" onpointerdown="lpS(this)" onpointerup="lpE(this)" onpointerleave="lpE(this)" onpointercancel="lpE(this)" oncontextmenu="return false" onclick="if(event.detail===0)pinSheet();else if(!LPD)toast('要長按一下先入到屋企人專區㗎')">👨‍👩‍👧 屋企人專區 <small>（長按）</small></button>
<p class="hint center">${S.demo?"🎬 而家用緊示範資料。":""}示範版，內容未經藥劑師同營養師審核。唔可以代替醫生或者藥劑師意見。</p>`}
function readHome(){const nx=nextT(),ov=overdue();say((S.nick?S.nick+"，":"")+(ov.length?`${ov.map(x=>x.l).join("、")}嘅藥未有記錄。`:"")+(nx?`下一次食藥係${nx.l}，${hz(nx.t)}。`:noNext()+"。")+"想睇餸就撳食得醒D，想睇藥盒就撳夠鐘食藥。")}

/* 藥盒圖：固定 4 格，同實物一樣；今日冇藥嗰格變灰 */
function tray(big,hi,mode){const nx=hi!=null?S.times[hi]:nextBox();return `<div class="${big?"tbig":""}"><div class="tray" role="img" aria-label="藥盒：${S.times.map((t,i)=>tsh(t)+(S.meds.length&&!boxAt(i).length?"冇藥":boxDone(i)?"食咗":"未食")).join("，")}">${S.times.map((t,i)=>{const none=S.meds.length?!boxAt(i).length:!t.on,st=none?"off":boxDone(i)?"done":t==nx?(mode=="miss"?"miss":"now"):isOver(t)?"miss":"";return `<div class="slot ${st}">${({off:"－",done:"✓",now:"<i>👇</i>💊",miss:"<i>⚠️</i>💊"})[st]||"💊"}</div>`}).join("")}<div class="slot go">外出<br>小格</div></div><div class="tray-l" aria-hidden="true">${S.times.map(t=>`<span>${tsh(t)}</span>`).join("")}<span class="go"></span></div></div>`}

const selfVerb=L=>L.every(isInj)?"💉 我打咗針":L.some(isInj)?"✓ 我用咗":"✓ 我食咗";
const simBtn=(i,txt)=>S.demo?`<button class="cta blue" onclick="boxOpen(${qi(i)})">${txt}</button>`:"";
function pill(){const nb=nextBox(),ov=overdue(),ow=owed(),sf=selfSlots().filter(t=>!selfDone(tIdx(t))&&!isOver(t)),all=!nb&&!sf.length&&!ov.length&&!ow.length,i=nb&&tIdx(nb);
return `${topBar(1,"readPill()","medHelp()")}<h1>夠鐘食藥</h1>${tray(1)}${progBar()}
${ov.map(x=>`<div class="card warn"><b>⚠️ ${x.l} · ${hz(x.t)} 未有記錄</b><div style="margin:8px 0">${medPills([...boxLeft(tIdx(x)),...selfLeft(tIdx(x))])}</div><button class="cta" onclick="missed(${qi(tIdx(x))})">睇下點做</button></div>`).join("")}
${ow.map(m=>`<div class="card warn"><b>⚠️ 上次 ${dayTxt(lastDue(m))} 未有記錄</b><div style="margin:8px 0">${medPills([m])}</div>${adviceOf([m])}<button class="cta" onclick="owedDone('${m.id}')">✓ 今日補返咗</button><button class="link" onclick="owedSkip('${m.id}')">醫生或者藥劑師叫今次跳過</button></div>`).join("")}
${nb?`<p class="lead" style="margin-top:18px">下次</p><div class="nextm">${nb.l} · ${hz(nb.t)}</div><div style="margin:10px 0">${medPills(boxLeft(i))}</div>
${S.demo?`<div class="alert calm">📦 示範：接咗智能藥盒之後，打開藥盒攞藥就會<b>自動記低</b>。</div>${simBtn(i,"📦（示範）模擬開蓋取藥")}<button class="link" onclick="confirmTake(${i})">外出用咗外出小格？撳呢度記低</button>`:`<button class="cta" onclick="confirmTake(${i})">✓ 我食咗</button>`}`:""}
${sf.map(t=>{const k=tIdx(t),L=selfLeft(k);return `<div class="card"><b style="font-size:1.15em">${L.every(isInj)?"💉 打針提醒":"⏰ 定時藥"} · ${t.vk?"":t.l+" "}${hz(t.t)}</b><div style="margin:8px 0">${medPills(L)}</div><small>唔放藥盒，用完自己撳一下</small><button class="cta" onclick="selfTake(${qi(k)})">${selfVerb(L)}</button></div>`}).join("")}
${all?`<div class="center">${prog()[1]?`<div class="okc">✓</div><h2 class="h1">今日啲藥<br>食晒喇 🎉</h2><p class="lead">記得飲多杯水呀</p>`:`<p class="lead" style="margin:24px 0">${noNext()}</p>`}</div>`:""}
<div class="grow"></div>${all?`<button class="cta blue" onclick="go('home')">返首頁</button>`:""}`}
function readPill(){const nb=nextBox(),sf=selfSlots().filter(t=>!selfDone(tIdx(t))),ov=overdue();say((ov.length?`${ov.map(x=>x.l).join("、")}嘅藥未有記錄。`:"")+(nb?`下次，${nb.l}，${hz(nb.t)}，食${boxLeft(tIdx(nb)).map(nameOf).join("同")||"藥"}。`:sf.length?`記得${sf[0].l}，${selfLeft(tIdx(sf[0])).map(nameOf).join("同")}。`:noNext()+"。"))}

/* ---------- 記低食咗 ----------
   離食藥時間仲有超過 1 個鐘，會先問清楚，防止撳錯或者早食 */
function early(i,fn){const x=slotOf(i);sheet(`<h1>仲未到時間</h1><p class="lead">${x.l}嗰次係 ${hz(x.t)}，仲有 ${durTxt(-lateMin(x.t))}。</p><button class="cta blue" onclick="closeOv()">等到夠鐘先食</button><button class="link" onclick="${fn}(${qi(i)},1)">我真係已經食咗，記低（提早）</button>`);say(`仲未到時間。${x.l}嗰次係${hz(x.t)}。`);return true}
const tooEarly=i=>lateMin(slotOf(i).t)<-60;
function boxOpen(i,ok){if(!ok&&tooEarly(i))return early(i,"boxOpen");closeOv();record(i,boxLeft(i),"（藥盒自動記錄）");render();doneSheet("📦 藥盒偵測到已取藥","已經自動記低")}
function selfTake(i,ok){if(!ok&&tooEarly(i))return early(i,"selfTake");closeOv();const L=selfLeft(i);record(i,L,L.every(isInj)?"（打針）":"（手動記錄）");render();doneSheet(L.every(isInj)?"💉 已記低打咗針":"好叻！已經記低","")}
function confirmTake(i){const it=slotOf(i);sheet(`<h1>食咗${it.l}嘅藥？</h1><p class="lead">${hz(it.t)}。對一對藥丸個樣同粒數。</p><div style="margin:12px 0">${medPills(boxLeft(i))}</div><button class="cta" onclick="take(${i})">✓ 確認食咗</button><button class="link" onclick="closeOv()">未食，返去</button>`);say(`食咗${it.l}嘅藥？`)}
function take(i,ok){if(!ok&&tooEarly(i))return early(i,"take");closeOv();record(i,boxLeft(i),"（手動記錄）");render();doneSheet("好叻！已經記低","")}
function doneSheet(h,sub){const [n,tot]=prog(),all=tot&&n>=tot;sheet(all?`<div class="okc all" aria-hidden="true">🎉</div><h1 class="center">今日啲藥<br>食齊晒！</h1><p class="lead center">好叻呀，聽日繼續 💪</p><button class="cta" onclick="closeOv()">好</button>`:`<div class="okc" aria-hidden="true">✓</div><h1 class="center">${h}</h1><p class="lead center">${sub?sub+"。":""}今日完成 ${n} / ${tot} 次，仲有 ${tot-n} 次就完成今日</p><button class="cta" onclick="closeOv()">好</button>`);say(all?"好叻！今日啲藥食齊晒喇。":"好叻，已經記低。")}

/* ---------- 三種提醒：就嚟到 → 夠鐘 → 過咗時限 ---------- */
function preDue(i,m){const it=slotOf(i),p=durTxt(m==null?S.pre:m);full(`<div class="grow"></div><div class="center" style="font-size:4em" aria-hidden="true">⏰</div><h1>${p}後要食藥</h1><p class="lead center" style="font-size:1.3em">${it.l} · ${hz(it.t)}</p><div class="grow"></div><button class="cta" onclick="closeOv()">知道喇</button>`);hap([10,40,10]);say(`提提你，${p}後要食藥，${it.l}。`)}
function due(i){const it=slotOf(i),b=boxLeft(i),j=selfLeft(i),box=b.length||!S.meds.length,names=[...b,...j].map(nameOf).join("同")||"藥",snz=(S.snzN[i]||0)<3;
full(`<div class="top"><b style="font-size:1.35em">${it.t} ${it.l}</b><button class="spk" aria-label="讀出嚟" onclick="say('夠鐘食藥喇，${it.l}。')">🔊</button></div>
<h1>夠鐘食藥</h1><div class="card">${box&&typeof i=="number"?tray(0,i):""}<div style="margin-top:14px" class="center">${medPills([...b,...j])}</div></div><div class="grow"></div>
${box?(S.demo?`<p class="lead center">📦 打開藥盒攞藥，會自動記低</p>${simBtn(i,"（示範）模擬開蓋取藥")}`:`<button class="cta xl" onclick="take(${i})">✓ 我食咗</button>`):""}
${j.length?`<button class="cta xl" onclick="selfTake(${qi(i)})">${selfVerb(j)}</button>`:""}
${snz?`<button class="link" onclick="snooze(${qi(i)})">遲 10 分鐘</button>`:`<p class="hint center">已經遲咗 3 次，食咗就撳一下記低</p><button class="link" onclick="closeOv()">閂咗佢先</button>`}`);U.popI=i;hap([30,80,30]);say(`夠鐘食藥喇！${it.l}，請食${names}。`)}
/* 記低幾點再提（唔係計時器），所以閂咗 app 再開都仲會提；最多遲 3 次 */
function snooze(i){closeOv();S.snzAt[i]=Date.now()+6e5;S.snzN[i]=(S.snzN[i]||0)+1;save();toast("10 分鐘後再提你")}
/* 漏咗點做每隻藥唔同：有藥劑師指示就顯示，冇就叫人問，app 唔會叫人補食 */
const adviceOf=L=>{const a=L.filter(m=>m.ms),b=L.filter(m=>!m.ms);return `<ul class="adv">${a.map(m=>`<li><b>${esc(nameOf(m))}</b>：${esc(m.ms)}</li>`).join("")}${b.length||!L.length?`<li>${a.length?`<b>${b.map(m=>esc(nameOf(m))).join("、")}</b>：`:""}跟藥袋指示；唔清楚就問藥劑師</li>`:""}</ul>`};
function missed(i){const it=slotOf(i),b=boxLeft(i),j=selfLeft(i),box=b.length||(!S.meds.length&&!boxDone(i)),_m=U.msg=`${who()}${it.l}（${it.t}）嘅藥，未有食藥記錄。`;
full(`<div class="band">⏰ ${it.t} ${it.l}</div><h1>未有食藥記錄</h1><div class="card"><div class="center">${medPills([...b,...j])}</div><p style="margin:14px 0 4px;font-weight:900">如果漏咗，點做每隻藥都唔同：</p>${adviceOf([...b,...j])}<div class="center"><span class="wnote">⚠️ 唔好食雙倍</span></div></div><div class="grow"></div>
${box?(S.demo?`<button class="cta xl" onclick="boxOpen(${qi(i)},1)">📦 已經食咗（模擬開蓋）</button>`:`<button class="cta xl" onclick="take(${qi(i)},1)">✓ 我已經食咗</button>`):""}
${j.length?`<button class="cta" onclick="selfTake(${qi(i)},1)">${selfVerb(j)}</button>`:""}
<button class="cta blue" onclick="contactSheet(U.msg,${esc(JSON.stringify(`missed(${qi(i)})`))})">📞 搵${esc(S.ec.name||"屋企人")}</button><button class="link" onclick="closeOv()">知道喇</button>`);hap([30,80,30]);say(`${it.l}嘅藥，未有食藥記錄。如果漏咗，唔好食雙倍。唔清楚就搵屋企人，或者問藥劑師。`)}
function mealDue(){sheet(`<div class="okc" style="background:var(--p)" aria-hidden="true">🍲</div><h1 class="center">食飯喇</h1><p class="lead center">食之前，先睇下啱唔啱食</p><button class="cta" onclick="closeOv();U.batch=[];U.res=[];unclear=0;setRole('elder');go('diet')">🍲 睇餸</button><button class="link" onclick="closeOv()">遲啲先</button>`,{lock:1});U.pop=1;U.popAt=Date.now();U.popI=null;say("食飯喇，食之前，先睇下啱唔啱食。");hap([30,80,30])}

/* ---------- 每 15 秒、開返 app 嗰陣都檢查一次 ----------
   用「而家應該係咩狀態」判斷，唔係等嗰一分鐘，所以遲咗開 app 都唔會漏 */
const shown={};
function tick(){if(rollDay()){if(U.pop)closeOv();if(S.done&&!$("#ov").className)render()}
if(!S.done)return;
const miss=catchMissed(),D=dd();
if(S.role=="care"){if(Date.now()-U.act>3e5)return toElder();
if(miss.length){banner("⚠️","未有食藥記錄",miss.map(i=>slotOf(i).l+" "+slotOf(i).t).join("、"));if(!$("#ov").className)render()}return}
if(miss.length)return missed(miss[miss.length-1]);
/* 上一個畫面冇人撳走，都唔可以擋住新提醒（隔 2 分鐘就蓋過）；夠鐘嗰個冇人理，每 5 分鐘再響一次 */
const age=U.pop?Date.now()-U.popAt:1/0;
for(const x of ons()){const i=tIdx(x),k=D+i+"@"+x.t,lm=lateMin(x.t);if(slotDone(i)||lm>=S.nd)continue;
if(S.snzAt[i]){if(Date.now()<S.snzAt[i]||age<12e4)continue;delete S.snzAt[i];save();shown[k]=1;return due(i)}
if(lm>=0&&(shown[k]?U.pop&&U.popI===i&&age>=3e5:age>=12e4)){shown[k]=1;return due(i)}
if(!U.pop&&lm<0&&-lm<=S.pre&&!shown[k+"p"]){shown[k+"p"]=1;return preDue(i,-lm)}}
if($("#ov").className||busy)return;
for(const x of S.meal){const k=D+"m"+x.t,lm=lateMin(x.t);if(x.on&&lm>=0&&lm<15&&!shown[k]){shown[k]=1;return mealDue()}}}
