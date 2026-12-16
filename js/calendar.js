/* ========== 加入手機日曆 ==========
   網頁閂咗就唔會響。將食藥時間匯出做 .ics 日曆檔，手機自己嘅日曆就會響鬧，鎖咗機都得。
   日曆可能會同步去其他裝置，所以只寫「夠鐘食藥」，唔寫藥名 */
function calEvents(){const E=[],used=new Set(),next=(m,t)=>{for(let k=0;k<15;k++){const D=addDay(new Date(),k);if(dueDay(m,D)&&!(k==0&&lateMin(t)>=0))return D}return null};
S.meds.forEach(m=>{const per=m.fr=="w1"?"FREQ=WEEKLY":m.fr=="qd"?`FREQ=DAILY;INTERVAL=${+m.nd||2}`:"FREQ=DAILY";
slotsOf(m).forEach(i=>{const x=slotOf(i),daily=per=="FREQ=DAILY",id=daily?(typeof i=="number"?"s"+i:i):mid(m)+"-"+i;if(used.has(id))return;const D=next(m,x.t);if(!D)return;used.add(id);E.push({id,D,t:x.t,per,s:(isInj(m)&&!daily?"夠鐘打針":"夠鐘食藥")+`（${x.l}）`})})});return E}
const calSig=()=>S.meds.map(m=>[m.fr,m.nd,m.wd,m.nb||"",slotsOf(m).map(i=>slotOf(i).t).join()].join("|")).sort().join(";");
function ics(){const z=n=>String(n).padStart(2,"0"),ymd=d=>d.getFullYear()+z(d.getMonth()+1)+z(d.getDate()),n=new Date(),st=n.toISOString().replace(/[-:]|\.\d+/g,""),
/* 標準規定每行最多 75 bytes，中文字一個佔 3 */
fold=l=>{let o="",w=0;for(const c of l){const b=c.codePointAt(0)>0xffff?4:c.codePointAt(0)>0x7ff?3:c.codePointAt(0)>0x7f?2:1;if(w+b>73){o+="\r\n ";w=1}o+=c;w+=b}return o};
return["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//zhishan-anyaohe//reminder//ZH","CALSCALE:GREGORIAN","METHOD:PUBLISH",...calEvents().flatMap(e=>["BEGIN:VEVENT",`UID:${e.id.replace(/:/g,"-")}-${VAR}@zhishan-anyaohe`,"DTSTAMP:"+st,`DTSTART:${ymd(e.D)}T${e.t.replace(":","")}00`,"DURATION:PT10M","RRULE:"+e.per,"SUMMARY:"+e.s,"DESCRIPTION:打開智膳安藥盒睇今次食咩藥，食完記低。","BEGIN:VALARM","ACTION:DISPLAY","DESCRIPTION:"+e.s,"TRIGGER:PT0M","END:VALARM","END:VEVENT"]),"END:VCALENDAR"].map(fold).join("\r\n")+"\r\n"}
function calSheet(){const E=calEvents(),old=S.calSig&&S.calSig!=calSig();sheet(`<h1>加入手機日曆</h1><p class="lead">app 閂咗或者鎖咗機，網頁唔會響。加入日曆之後，由手機自己響鬧。</p>${E.length?`<div class="list">${E.map(e=>`<div class="nr"><span class="t">${e.t}</span><span class="m">${e.s}<small>${e.per.includes("WEEKLY")?"每星期"+WD[e.D.getDay()]:e.per.includes("INTERVAL")?"每 "+e.per.match(/\d+/)[0]+" 日":"每日"}</small></span></div>`).join("")}</div>
${S.calSig?`<div class="alert">${old?"藥物時間已經改過。":""}之前加過嘅話，請先喺手機日曆刪除舊嘅「夠鐘食藥」，再加新嘅，否則會響兩次。</div>`:""}<button class="cta blue" onclick="calSave()">📅 下載日曆檔</button><p class="hint">下載後打開檔案，揀「加入全部」。為咗私隱，日曆入面唔會寫藥名。</p>`:`<p class="hint">未有藥物，加咗藥先用得。</p>`}<button class="link" onclick="closeOv()">返去</button>`)}
function calSave(){const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([ics()],{type:"text/calendar;charset=utf-8"}));a.download="anyaohe-reminders.ics";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);S.calSig=calSig();save();toast("✓ 已下載日曆檔")}
const calNote=()=>`<div class="tip">${S.calSig?"📅 改咗藥物安排，手機日曆要重新加一次。":"⏰ 要開住 app 先會響。想鎖咗機都響，去「設定 → 加入手機日曆」。"}</div>`;
