/* ========== 共用：狀態、儲存、彈窗、讀出 ==========
   主版同 Gemini 版共用同一份程式，分別只係 <html data-variant="gemini"> */
const VAR=document.documentElement.dataset.variant||"main",KEY=VAR=="gemini"?"sdapp_gemini":"sdapp",DEFP=VAR=="gemini"?"gemini":"deepseek";
const DEF={conds:[],meds:[],times:[{l:"早餐後",t:"08:00",on:1},{l:"午餐後",t:"13:00",on:1},{l:"晚餐後",t:"19:00",on:1},{l:"睡前",t:"22:00",on:0}],taken:{},missed:{},snzAt:{},snzN:{},gone:{},log:[],dlog:[],share:[],ntf:[],
role:"elder",nick:"",voice:1,tapv:1,sz:1,done:0,demo:0,nomed:0,toured:0,nd:30,pre:15,pin:"",ec:{name:"",phone:"",ch:"wa"},meal:[{l:"早餐",t:"07:45",on:1},{l:"午餐",t:"12:45",on:1},{l:"晚餐",t:"18:45",on:1}],lang:"zh"};
const fresh=()=>JSON.parse(JSON.stringify(DEF));
let S=fresh(),tab="home",busy=0,resetScroll=1,unclear=0,saveBad=0;
const U={sel:[],draft:null,pin:"",batch:[],res:[],from:"set",act:Date.now(),pop:0};

/* ---------- 讀取同儲存（只喺呢部手機） ---------- */
function load(raw){const D=fresh();let o;try{o=JSON.parse(raw||"{}")}catch(e){try{localStorage.setItem(KEY+"_backup",raw)}catch(x){}U.bad=1;return D}
if(!o||typeof o!="object")return D;const N=Object.assign(D,o);
["conds","meds","log","dlog","share","ntf"].forEach(k=>{if(!Array.isArray(N[k]))N[k]=[]});["times","meal"].forEach(k=>{if(!Array.isArray(N[k])||N[k].length!=DEF[k].length)N[k]=fresh()[k]});
if(N.conds.includes("cv"))N.conds=[...new Set(N.conds.flatMap(c=>c=="cv"?["hbp","chol"]:[c]))];
if(!N.ec||typeof N.ec!="object")N.ec={name:"",phone:""};if(!N.ec.name&&N.contact)N.ec.name=N.contact;if(!["sms","wa"].includes(N.ec.ch))N.ec.ch="wa";
if(!N.ai||typeof N.ai!="object")N.ai={p:DEFP,key:"",model:"",url:"",ok:0};
/* 舊版冇分示範同真用：一睇就知係示範資料嘅，當返示範 */
if(!("demo" in o)&&o.nick=="陳婆婆"&&o.ec&&o.ec.phone=="9123 4567")N.demo=1;
if(N.pin=="0000"&&!N.demo)N.pin="";
N.nd=Math.max(5,+N.nd||30);return N}
try{S=load(localStorage.getItem(KEY))}catch(e){S=load("")}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S));saveBad=0}catch(e){if(!saveBad){saveBad=1;setTimeout(()=>banner("⚠️","記錄儲存唔到","手機空間不足，或者用緊無痕模式。閂咗 app，食藥記錄就會唔見。"),0)}}};
const sv=m=>{save();toast(m||"✓ 已儲存設定")};

/* ---------- 小工具 ---------- */
const $=s=>document.querySelector(s);
const esc=x=>String(x==null?"":x).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const who=()=>S.nick||"長者";
const hz=t=>{const h=+t.slice(0,2),n=+t.slice(3);return `${h<5?"半夜":h<12?"朝早":h==12?"中午":h<18?"下晝":"夜晚"}${h%12||12}點${n?(n==30?"半":n+"分"):""}`};
const tsh=t=>t.l.replace(/餐後$/,"");
const hap=p=>{try{navigator.vibrate&&navigator.vibrate(p||12)}catch(e){}};
const MU=[[/allopurinol|febuxostat|別嘌/i,"痛風藥"],[/metformin|二甲雙胍|格華止|glucophage|gliclazide/i,"降糖藥"],[/amlodipine|nifedipine|pril|sartan|atenolol|普利|沙坦|氨氯/i,"降血壓藥"],[/glp|semaglutide|ozempic|liraglutide|司美|利拉|諾和|wegovy|victoza/i,"控糖針"],[/statin|他汀/i,"降膽固醇藥"]];
const mu=m=>m.u||(MU.find(x=>x[0].test(m.n))||[0,"其他藥"])[1];
const COLV={r:"var(--r)",y:"var(--w)",g:"var(--g)",u:"var(--m)"};

/* ---------- 粵語讀出 ---------- */
let VC=null;
function cantoVoice(){const v=(window.speechSynthesis&&speechSynthesis.getVoices())||[];return v.find(x=>/yue|zh[-_]HK/i.test(x.lang))||v.find(x=>/Sinji|Sin-ji|Hiu|WanLung|Cantonese|粵|廣東/i.test(x.name))||null}
if(window.speechSynthesis)speechSynthesis.onvoiceschanged=()=>{VC=cantoVoice()};
function sp(t){return t.replace(/🔴|🟡|🟢/g,m=>({"🔴":"紅燈，","🟡":"黃燈，","🟢":"綠燈，"})[m]).replace(/GLP-1/gi,"G L P 1").replace(/\bGI\b/g,"G I").replace(/[()（）]/g,"，").replace(/[^一-龥A-Za-z0-9，。：、%.,:\s]/g,"").replace(/\s+/g," ")}
function say(t){if(!S.voice||!window.speechSynthesis)return;try{const en=S.lang=="en";if(en)t=trs(t);speechSynthesis.cancel();const v=en?null:(VC||cantoVoice());(sp(t).match(/[^。！？\n]+[。！？]?/g)||[]).filter(x=>x.trim()).forEach(x=>{const u=new SpeechSynthesisUtterance(x);u.lang=en?"en-US":"zh-HK";if(v)u.voice=v;u.rate=en?.95:.82;speechSynthesis.speak(u)})}catch(e){}}
const spkI=()=>S.voice?"🔊":"🔇",spkL=()=>S.voice?"有聲：撳一下靜音":"已靜音：撳一下開聲";
function voiceTog(){if(S.voice){try{speechSynthesis.cancel()}catch(e){}S.voice=0;save();render();toast("🔇 已靜音");return false}S.voice=1;save();render();toast("🔊 已開聲");return true}

/* ---------- 畫面 ---------- */
function go(t){tab=t;resetScroll=1;hap();render()}
function setRole(r){S.role=r;tab=r=="care"?"sum":"home";U.act=Date.now();save();render()}
function toElder(){closeOv();setRole("elder");toast("返咗長者畫面")}
function render(){const care=S.role=="care"&&S.done,ds=document.documentElement;
ds.style.setProperty("--fs",care?"17px":[18,21,25][S.sz]+"px");ds.lang=S.lang=="en"?"en":"zh-HK";
$("#v").className=!S.done||(!care&&tab=="pill")?"fx":"";$("#nav").style.display=care?"flex":"none";
$("#nav").innerHTML=care?TABS.map(a=>`<button class="${tab==a[0]?"on":""}" ${tab==a[0]?'aria-current="page"':""} onclick="go('${a[0]}')"><b aria-hidden="true">${a[1]}</b>${a[2]}</button>`).join(""):"";
const pg=care?(BAND[tab]?tab:"sum"):(["diet","pill"].includes(tab)?tab:"home");
$("#v").innerHTML=S.done?({home,diet,pill,sum:vSum,mrec:vMrec,drec:vDrec,set})[pg]():welcome();
if(resetScroll)$("#v").scrollTop=0;resetScroll=0;tr($("#app"))}
function banner(ic,t,s){const e=document.createElement("div");e.className="ban";e.setAttribute("role","status");e.innerHTML=`<i>${ic}</i><div><b>${esc(t)}</b>${esc(s)}</div>`;tr(e);$("#app").appendChild(e);hap([10,40,10]);setTimeout(()=>e.remove(),8000)}
function toast(m){const o=document.createElement("div");o.className="toast";o.setAttribute("role","status");o.textContent=S.lang=="en"?trs(m):m;document.body.appendChild(o);setTimeout(()=>o.remove(),2600)}
function topBar(back,read,help){return `<div class="top">${back?`<button class="nback" onclick="U.batch=[];U.res=[];unclear=0;go('home')" data-say="返首頁">‹ 返首頁</button>`:"<span></span>"}<span class="hb">${read?`<button class="spk" aria-label="${spkL()}" onclick="if(voiceTog()){${read}}">${spkI()}</button>`:""}${help?`<button class="spk" aria-label="呢頁點用" onclick="${help}">💡</button>`:""}</span></div>`}
function steps(n,of){return `<div class="steps" aria-hidden="true">${Array.from({length:of},(_,i)=>`<i class="${i<n?"on":""}"></i>`).join("")}</div><div class="stepn">第 ${n} 步，共 ${of} 步</div>`}

/* ---------- 彈窗：sheet＝一般；full＝全頁提醒 ---------- */
function open_(cls,html){const o=$("#ov");if(!U.back&&document.activeElement&&document.activeElement!=document.body)U.back=document.activeElement;o.className=cls;o.innerHTML=html;tr(o);
["#v","#nav"].forEach(s=>$(s).setAttribute("inert",""));const h=o.querySelector("h1");if(h){h.setAttribute("tabindex","-1");try{h.focus({preventScroll:true})}catch(e){}}}
function sheet(html,opt={}){U.pop=0;U.lock=opt.lock;open_("show",`<div class="scrim" ${opt.lock?"":`onclick="closeOv()"`}></div><div class="sheet${opt.form?" form":""}" role="dialog" aria-modal="true">${opt.lock?"":`<div class="x"><button class="spk" aria-label="關閉" onclick="closeOv()">✕</button></div>`}${html}</div>`);
setTimeout(()=>$("#ov").querySelectorAll(".wheel-col").forEach(el=>{const items=[...el.querySelectorAll(".wheel-item")],sel=items.findIndex(it=>it.classList.contains("selected"));if(sel>=0)el.scrollTop=sel*30}),0)}
function full(html){U.lock=1;U.pop=1;U.popAt=Date.now();U.popI=null;open_("show",`<div class="full" role="alertdialog" aria-modal="true">${html}</div>`)}
function closeOv(){const o=$("#ov");o.className="";o.innerHTML="";U.pop=0;U.lock=0;["#v","#nav"].forEach(s=>$(s).removeAttribute("inert"));const b=U.back;U.back=null;if(b&&b.isConnected)try{b.focus({preventScroll:true})}catch(e){}}

/* ---------- 長按入屋企人專區（鍵盤用戶撳 Enter 就得） ---------- */
let LT=0,LPD=0;
function lpS(el){LPD=0;el.classList.add("hold");clearTimeout(LT);LT=setTimeout(()=>{LPD=1;el.classList.remove("hold");pinSheet()},900)}
function lpE(el){clearTimeout(LT);el.classList.remove("hold");setTimeout(()=>LPD=0,50)}

/* ---------- 密碼：防止長者誤入設定，唔係資料加密 ---------- */
const weakPin=p=>/^(\d)\1{3}$/.test(p)||["1234","4321","0123"].includes(p);
function pinSheet(){U.pin="";U.pinNew="";drawPin(S.pin?"in":"new")}
function drawPin(mode,msg){U.pm=mode;const left=Math.ceil(((S.pinLock||0)-Date.now())/1000);
if(mode=="in"&&left>0)return sheet(`<h1 class="center">等一等</h1><p class="lead center">密碼錯咗 5 次。請等 ${left} 秒再試。</p><button class="cta blue" onclick="pinSheet()">再試</button><button class="link" onclick="forgotPin()">唔記得密碼？</button>`);
sheet(`<h1 class="center">${({in:"屋企人專區",new:"設定你自己嘅密碼",again:"再入一次新密碼"})[mode]}</h1><p class="lead center" role="status">${msg?`<span class="err">${msg}</span>`:({in:"輸入 4 位密碼",new:"揀 4 個數字，防止長者誤入設定",again:"確認冇入錯"})[mode]}</p><div class="pin" aria-label="已輸入 ${U.pin.length} 個數字">${[0,1,2,3].map(i=>`<i class="${i<U.pin.length?"on":""}"></i>`).join("")}</div>
<div class="pad">${[1,2,3,4,5,6,7,8,9,"",0,"⌫"].map(k=>k===""?"<span></span>":`<button ${k=="⌫"?'aria-label="刪除"':""} onclick="pk('${k}')">${k}</button>`).join("")}</div>${mode=="in"?(S.demo?`<p class="hint center" style="margin-top:12px">示範密碼：0000</p>`:`<button class="link" onclick="forgotPin()">唔記得密碼？</button>`):""}`)}
function pk(k){if(k=="⌫")U.pin=U.pin.slice(0,-1);else if(U.pin.length<4)U.pin+=k;if(U.pin.length<4)return drawPin(U.pm);const p=U.pin;U.pin="";
if(U.pm=="new"){if(weakPin(p))return drawPin("new","太易估，請揀第二個");U.pinNew=p;return drawPin("again")}
if(U.pm=="again"){if(p!=U.pinNew)return drawPin("new","兩次唔同，請再設定");S.pin=p;save();closeOv();toast("✓ 已設定密碼");return S.role=="care"?render():setRole("care")}
if(p==S.pin){S.pinBad=0;closeOv();return setRole("care")}
S.pinBad=(S.pinBad||0)+1;if(S.pinBad>=5){S.pinBad=0;S.pinLock=Date.now()+60000}save();drawPin("in","密碼唔啱，再試一次")}
function forgotPin(){sheet(`<h1>唔記得密碼</h1><p class="lead">資料只存喺呢部手機，冇帳戶可以幫你核實身份，所以唯一方法係清除所有資料，再重新設定。</p><button class="cta red" onclick="clearSheet()">清除資料，重新設定</button><button class="link" onclick="closeOv()">返去再試</button>`)}
function clearSheet(){sheet(`<h1>清除所有資料？</h1><p class="lead">病、藥、記錄、密碼同 AI Key 全部會刪除，冇得返轉頭。</p><button class="cta red" onclick="try{localStorage.removeItem(KEY);localStorage.removeItem(KEY+'_backup')}catch(e){};location.reload()">清除</button><button class="link" onclick="closeOv()">唔好</button>`)}

/* ---------- 搵屋企人：真係開電話、WhatsApp、短訊；要用戶自己撳發送 ---------- */
const phoneOf=p=>{let d=String(p||"").replace(/[^\d+]/g,"").replace(/^00/,"+");if(d[0]!="+"&&d.length==8)d="+852"+d;d=d.replace(/\D/g,"");return d.length>=10&&d.length<=15?d:""};
const telHref=()=>"tel:+"+phoneOf(S.ec.phone),waHref=t=>`https://wa.me/${phoneOf(S.ec.phone)}?text=${encodeURIComponent(t)}`,smsHref=t=>`sms:+${phoneOf(S.ec.phone)}?&body=${encodeURIComponent(t)}`;
const msgBtn=(t,ch)=>(ch||S.ec.ch)=="sms"?`<a class="cta blue" href="${esc(smsHref(t))}">📱 用短訊話畀${esc(S.ec.name||"屋企人")}知</a>`:`<a class="cta blue" href="${esc(waHref(t))}" target="_blank" rel="noopener noreferrer">💬 用 WhatsApp 話畀${esc(S.ec.name||"屋企人")}知</a>`;
function contactSheet(msg,back){const ok=phoneOf(S.ec.phone);sheet(`<h1>搵${esc(S.ec.name||"屋企人")}</h1>${ok?`<a class="cta" href="${telHref()}">📞 打電話</a>${msgBtn(msg,S.ec.ch)}<div class="tip">訊息內容：「${esc(msg)}」<br>開咗之後，要自己撳「發送」先會傳到。</div>`:`<p class="lead">未設定緊急聯絡人電話。請屋企人喺「屋企人專區 → 設定」加。</p>`}<button class="link" onclick="${back||"closeOv()"}">‹ 返去</button>`,{lock:1})}
/* 需要通知屋企人嘅事：未有後端，app 唔會自動傳送，只係列出嚟畀人撳 */
function need(msg,k){S.ntf.push({d:dd(),t:nowHM(),msg,k});S.ntf=S.ntf.slice(-50);save()}
