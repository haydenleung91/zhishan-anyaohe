/* ========== 開 app ========== */
if(S.done)S.role="elder"; // 每次開 app 都由長者畫面開始，唔會跳過密碼
migrate();rollDay();render();tick();
setInterval(tick,15000);
document.addEventListener("visibilitychange",()=>{if(!document.hidden)tick()});
["pointerdown","keydown"].forEach(e=>document.addEventListener(e,()=>{U.act=Date.now()},{passive:true}));
document.addEventListener("pointerdown",e=>{if(e.target.closest&&e.target.closest("button,label.big,label.cta,.chip,.nc,summary"))hap(8)},{passive:true});
document.addEventListener("keydown",e=>{if(e.key=="Escape"&&$("#ov").className&&!U.lock)closeOv()});
/* 長者畫面：撳掣會讀出個掣叫咩（可以喺設定關） */
document.addEventListener("click",e=>{if(S.role=="care"||!S.voice||!S.tapv)return;const el=e.target.closest("button,.btn,.big,.chip,summary,[data-say]");if(!el||el.closest(".sw,.pad"))return;const t=(el.dataset.say||el.innerText||"").trim();if(t)say(t.slice(0,30))},true);
/* 開咗兩個分頁：其中一個記低咗，另一個要跟住更新，唔可以互相蓋過 */
window.addEventListener("storage",e=>{if(e.key==KEY&&e.newValue){S=load(e.newValue);if(S.done)S.role=S.role=="care"?"care":"elder";if(!$("#ov").className)render()}});
if(U.bad)setTimeout(()=>banner("⚠️","舊資料讀唔到","已經另外備份。請屋企人重新設定藥物。"),0);
if("serviceWorker" in navigator&&location.protocol=="https:"||location.hostname=="127.0.0.1")navigator.serviceWorker.register(document.documentElement.dataset.variant=="gemini"?"../sw.js":"sw.js").catch(()=>{});
