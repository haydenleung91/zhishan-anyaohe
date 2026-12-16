/* ========== 食藥邏輯：邊隻藥、幾點食、食咗未 ==========
   呢個檔案只計數，唔畫畫面。改呢度之後一定要行 tests/ */

/* ---------- 次數 ---------- */
const FR=[["d1","每日 1 次",[0]],["d2","每日 2 次",[0,2]],["d3","每日 3 次",[0,1,2]],["d4","每日 4 次",[0,1,2,3]],["am","每朝 1 次",[0]],["pm","每晚 1 次",[2]],
["bed","睡前 1 次",[3]],["qd","隔幾日 1 次",[0]],["w1","每星期 1 次",[0]],["qh","每隔幾個鐘",[]],["dx","每日 5–8 次",[]]];
const FR_MAIN=["d1","d2","d3","d4","am","pm"];/* 常用：直接擺出嚟；其餘喺「其他」入面揀 */
const UNITS=["mg","mcg","g","ml","IU"],QUNITS=["粒","片","ml","滴","包","針","噴"];
const WD="日一二三四五六";

/* ---------- 日期同時間 ---------- */
const dd=(d=new Date())=>`${d.getFullYear()}/${String(d.getMonth()+1).padStart(2,"0")}/${String(d.getDate()).padStart(2,"0")}`;
const dayN=d=>{d=new Date(d);return Math.round(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)};
const addDay=(d,n)=>{d=new Date(d);return new Date(d.getFullYear(),d.getMonth(),d.getDate()+n)};
const mins=t=>+t.slice(0,2)*60+ +t.slice(3),hhmm=m=>{m=((m%1440)+1440)%1440;return String(Math.floor(m/60)).padStart(2,"0")+":"+String(m%60).padStart(2,"0")};
const nowHM=()=>new Date().toTimeString().slice(0,5);
const lateMin=t=>mins(nowHM())-mins(t); // 過咗幾多分鐘；未到就係負數
const dayTxt=d=>{d=new Date(d);return `${d.getMonth()+1}月${d.getDate()}日（星期${WD[d.getDay()]}）`};
const durTxt=m=>m>=60?`${Math.floor(m/60)} 個鐘${m%60?` ${m%60} 分鐘`:""}`:`${m} 分鐘`;

/* ---------- 藥物種類 ---------- */
const isInj=m=>m.f=="針劑"||mu(m)=="控糖針";
const isFree=m=>(m.fr=="qh"||m.fr=="dx")&&Array.isArray(m.tm);   // 每隔幾個鐘／每日 5–8 次：有自己嘅時間，唔跟三餐
const isSelf=m=>isInj(m)||isFree(m);                             // 唔放藥盒，食完／打完自己撳
/* 每隔幾個鐘：由第一次開始計足鐘數；每日 5–8 次：朝早 8 點至夜晚 10 點平均分 */
const calcTm=(fr,n,t0="08:00")=>Array.from({length:fr=="qh"?Math.floor(24/n):n},(_,k)=>hhmm(mins(t0)+(fr=="qh"?k*n*60:Math.round(k*840/(n-1)/5)*5)));

/* ---------- 時段 ----------
   0–3＝早、午、晚、睡前；「藥 id:第幾次」＝自己有時間嘅藥 */
const mid=m=>m.id||(m.id=Date.now().toString(36)+Math.random().toString(36).slice(2,7));
const slotsOf=m=>isFree(m)?m.tm.map((_,k)=>mid(m)+":"+k):Array.isArray(m.sl)?m.sl:[0,1,2,3];
const slotOf=i=>{if(typeof i=="number")return S.times[i];const c=i.lastIndexOf(":"),m=S.meds.find(x=>x.id==i.slice(0,c)),t=m&&m.tm&&m.tm[+i.slice(c+1)];return t?{l:"定時藥",t,vk:i}:null};
const tIdx=x=>x.vk||S.times.indexOf(x);
const qi=i=>typeof i=="number"?i:`'${i}'`; // 放入 onclick 用
const byT=(a,b)=>slotOf(a).t<slotOf(b).t?-1:1;

/* ---------- 食咗未 ----------
   逐隻藥記錄：S.taken[藥 id]＝今日食咗邊幾個時段；一隻藥都冇加嗰陣用 "_"。
   唔用時間或者藥名做記認，所以改時間、改次數、改名都唔會認錯做未食 */
const tk=m=>S.taken[m?mid(m):"_"]||[];
const mark=(L,i)=>(S.meds.length?L:[0]).forEach(m=>{S.taken[m?mid(m):"_"]=[...new Set([...tk(m),i])];if(m)m.last=new Date().toDateString()});
const dueDay=(m,now=new Date())=>(!m.nb||dayN(now)>=dayN(m.nb))&&(m.fr!="w1"||+m.wd==now.getDay())&&(m.fr!="qd"||(((dayN(now)-dayN(m.st||now))%(+m.nd||2))+(+m.nd||2))%(+m.nd||2)==0);
/* 嗰日仲要食邊幾個時段。改過安排嘅話，喺舊時段食咗嘅次數會抵返新安排嘅次數（由最早嗰次開始抵），咁就唔會食多咗；
   m.sk＝加藥或者改安排嗰陣已經過咗時間嘅時段，當日唔追 */
const leftOf=(m,now=new Date())=>{if(!dueDay(m,now))return[];const T=tk(m),N=slotsOf(m),sk=m.sk&&m.sk.d==dd(now)?m.sk.s:[];
return N.filter(i=>!T.includes(i)).sort(byT).slice(T.filter(i=>!N.includes(i)).length).filter(i=>!sk.includes(i))};
const medsAt=i=>S.meds.filter(m=>tk(m).includes(i)||leftOf(m).includes(i));
const boxAt=i=>medsAt(i).filter(m=>!isSelf(m)),selfAt=i=>medsAt(i).filter(isSelf);
const boxLeft=i=>boxAt(i).filter(m=>!tk(m).includes(i)),selfLeft=i=>selfAt(i).filter(m=>!tk(m).includes(i));
const boxDone=i=>S.meds.length?boxAt(i).length>0&&!boxLeft(i).length:tk().includes(i),selfDone=i=>selfAt(i).length>0&&!selfLeft(i).length;
const slotDone=i=>S.meds.length?!boxLeft(i).length&&!selfLeft(i).length:boxDone(i);

/* ---------- 今日有邊幾次 ---------- */
const ons=()=>{if(!S.meds.length)return S.nomed?[]:S.times.filter(t=>t.on);
return[...S.times.filter((t,i)=>medsAt(i).length),...S.meds.filter(isFree).flatMap(m=>[...new Set([...tk(m),...leftOf(m)])].filter(i=>typeof i=="string").map(slotOf)).filter(Boolean)].sort((a,b)=>a.t<b.t?-1:a.t>b.t?1:0)};
const boxSlots=()=>ons().filter(t=>!S.meds.length||boxAt(tIdx(t)).length),selfSlots=()=>ons().filter(t=>selfAt(tIdx(t)).length);
const isOver=x=>lateMin(x.t)>=S.nd;                                        // 過咗「通知屋企人」嗰個時限
const overdue=()=>ons().filter(x=>!slotDone(tIdx(x))&&isOver(x));          // 過咗時限仲未有記錄
const nextT=()=>ons().find(x=>!slotDone(tIdx(x))&&!isOver(x));
const nextBox=()=>boxSlots().find(x=>!boxDone(tIdx(x))&&!isOver(x));
function prog(){const b=boxSlots(),j=selfSlots();return[b.filter(t=>boxDone(tIdx(t))).length+j.filter(t=>selfDone(tIdx(t))).length,b.length+j.length]}

/* ---------- 隔日／每星期嘅藥：上一次（今日之前）漏咗，要跟進 ---------- */
const lastDue=m=>{const n=m.fr=="w1"?6:m.fr=="qd"?(+m.nd||2)-1:0;for(let k=1;k<=n;k++){const D=addDay(new Date(),-k);if(dueDay(m,D))return D}return null};
const owed=()=>S.meds.filter(m=>{const D=lastDue(m),from=m.ad||m.last;return D&&from&&dayN(from)<=dayN(D)&&!(m.last&&dayN(m.last)>=dayN(D))&&m.skp!=dd(D)&&!(m.sk&&m.sk.d==dd(D))});
function owedDone(id){const m=S.meds.find(x=>x.id==id);m.last=new Date().toDateString();addLog({t:nowHM(),n:m.n+"（補返上次）",s:"遲服"});save();closeOv();render();toast("✓ 已記低")}
function owedSkip(id){const m=S.meds.find(x=>x.id==id);m.skp=dd(lastDue(m));addLog({t:nowHM(),n:m.n+"（按指示跳過）",s:"跳過"});save();closeOv();render();toast("✓ 已記低今次跳過")}

/* ---------- 記錄 ----------
   s：按時／提早／遲服／漏服／冇記錄／跳過。同一次藥只會有一筆：漏服之後補食，會將嗰筆改做遲服 */
const addLog=o=>{S.log.push(Object.assign({d:dd()},o));S.log=S.log.slice(-2000)};
const missLog=(i,k)=>[...S.log].reverse().find(l=>l.d==dd()&&l.i===i&&l.k==k&&l.s=="漏服");
function record(i,L,how){const t=slotOf(i).t,lm=lateMin(t),k=L.length&&isSelf(L[0])?"j":"b",old=missLog(i,k),
o={t,n:(L.map(m=>m.n).join("、")||"藥物")+how,s:old||lm>=S.nd?"遲服":lm<-60?"提早":"按時",at:nowHM(),i,k};
mark(L,i);delete S.snzAt[i];if(old){Object.assign(old,o);need(`${who()}${slotOf(i).l}（${t}）嘅藥，${nowHM()} 已經補返記錄`,"med")}else addLog(o);save()}
/* 搵出啱啱過咗時限嘅時段，記漏服。用「而家過咗未」嚟判斷，所以 app 中途閂咗，再開都會補記 */
function catchMissed(){const R=[];overdue().forEach(x=>{const i=tIdx(x),key=i+"@"+x.t;if(S.missed[key])return;S.missed[key]=1;delete S.snzAt[i];
[["b",S.meds.length?boxLeft(i):boxDone(i)?[]:[0]],["j",selfLeft(i)]].forEach(([k,L])=>{if(!L.length)return;const o={t:x.t,n:L.map(m=>m?m.n:"藥物").join("、"),s:"漏服",i,k},old=missLog(i,k);old?Object.assign(old,o):addLog(o)});
need(`${who()}${x.l}（${x.t}）嘅藥，過咗 ${durTxt(S.nd)} 仲未有記錄`,"med");R.push(i)});if(R.length)save();return R}
/* 過咗一日：尋日未有記錄嘅，寫明「冇記錄」，唔會靜靜雞消失 */
function rollDay(){const T=new Date().toDateString();if(S.day==T)return false;
if(S.day&&S.done&&dayN(T)>dayN(S.day)){const D=new Date(S.day),G={};S.meds.forEach(m=>leftOf(m,D).forEach(i=>{const x=slotOf(i);if(!S.missed[i+"@"+x.t])(G[i+(isSelf(m)?"j":"b")]||(G[i+(isSelf(m)?"j":"b")]={t:x.t,L:[]})).L.push(m.n)}));
Object.values(G).sort((a,b)=>a.t<b.t?-1:1).forEach(g=>addLog({d:dd(D),t:g.t,n:g.L.join("、"),s:"冇記錄"}));
const gap=dayN(T)-dayN(S.day)-1;if(gap>0&&S.meds.length)addLog({d:dd(addDay(D,1)),t:"",n:`之後 ${gap} 日冇開過 app`,s:"冇記錄"})}
S.taken={};S.missed={};S.snzAt={};S.snzN={};S.day=T;save();return true}

/* ---------- 顯示用 ---------- */
const doseStr=m=>m.dn!==undefined&&m.dn!==""?m.dn+(m.du||""):(m.d||""),qStr=m=>m.q?`每次 ${m.q} ${m.qu||"粒"}`:"";
const nameOf=m=>mu(m)=="其他藥"?m.n:mu(m); // app 唔識分類嘅藥，直接顯示藥名，唔會幾隻都叫「其他藥」
const frLabel=m=>!m.fr?"每個食藥時間":m.fr=="qh"?`每 ${m.nh||6} 個鐘 1 次`:m.fr=="dx"?`每日 ${m.nx||5} 次`:m.fr=="qd"?(+m.nd||2)==2?"隔日 1 次":`每 ${m.nd} 日 1 次`:(FR.find(x=>x[0]==m.fr)||[0,""])[1]+(m.fr=="w1"?"（星期"+WD[+m.wd||0]+(m.nb&&dayN(m.nb)>dayN(new Date())?"，由 "+(new Date(m.nb).getMonth()+1)+"月"+new Date(m.nb).getDate()+"日開始":"")+"）":"");
const medPills=L=>L.length?L.map(m=>`<span class="pill"><span class="dot"></span>${isInj(m)?"💉 ":""}${esc(nameOf(m))}${qStr(m)?` <b class="qty">${esc(qStr(m))}</b>`:""}${nameOf(m)!=m.n?` <em>${esc(m.n)}</em>`:""}${doseStr(m)?` <em>${esc(doseStr(m))}</em>`:""}${m.lk?` <em>${esc(m.lk)}</em>`:""}</span>`).join(""):`<p class="hint">未有藥物，請屋企人幫手加</p>`;

/* ---------- 開 app 嗰陣：舊資料轉新格式 ---------- */
function migrate(){
S.meds.forEach(m=>{mid(m);if(["粒","片"].includes(m.du)&&m.dn&&!m.q){m.q=+m.dn;m.qu=m.du;m.dn="";m.d="";m.du="mg"}if((m.fr=="qh"||m.fr=="dx")&&!Array.isArray(m.tm))m.tm=calcTm(m.fr,m.fr=="qh"?+m.nh||6:+m.nx||5,S.times[0].t)});
const o=S.taken||{},K=Object.keys(o).filter(k=>!Array.isArray(o[k]));
if(K.length){S.taken=Object.fromEntries(Object.entries(o).filter(e=>Array.isArray(e[1])));if(S.day==new Date().toDateString())K.forEach(k=>{const x=/^(\d\d:\d\d|\d)(i?)$/.exec(k);if(x)S.times.forEach((t,i)=>{if(x[1]==t.t||x[1]==i)mark(S.meds.filter(m=>dueDay(m)&&slotsOf(m).includes(i)&&isInj(m)==!!x[2]),i)})})}
const ms={};Object.keys(S.missed||{}).forEach(k=>{if(k.includes("@")){ms[k]=1;return}const i=S.times.findIndex((t,n)=>t.t==k||n==k);if(i>=0)ms[i+"@"+S.times[i].t]=1});S.missed=ms;
S.gone=Object.fromEntries(Object.entries(S.gone||{}).filter(([,m])=>dayN(new Date())-dayN(m.last)<=7));
S.snzAt=S.snzAt||{};S.snzN=S.snzN||{};
const y=new Date().getFullYear(),fix=l=>{const x=/^(\d{1,2})\/(\d{1,2})$/.exec(l.d||"");if(x){let d=new Date(y,x[1]-1,+x[2]);if(d>new Date())d=new Date(y-1,x[1]-1,+x[2]);l.d=dd(d)}};[S.log,S.dlog,S.share,S.ntf].forEach(a=>a.forEach(fix));
save()}
