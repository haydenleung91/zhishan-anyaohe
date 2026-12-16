// 測試：提醒、漏服、記錄、密碼、示範同真用分開。行法：bash run-tests.sh
load("tests/fake-phone.js");
print("\n" + FILE + "｜提醒、漏服同記錄");

// 真用戶（唔係示範）：自己設定，一隻每日 2 次嘅藥
const real = (t, meds) => { const a = openApp(t); a.run("S=Object.assign(fresh(),{done:1,toured:1,voice:0,ai:S.ai,day:S.day,ad:1});S.meds=" + JSON.stringify(meds || [{ n: "Metformin", u: "降糖藥", f: "藥丸", fr: "d2", sl: [0, 2], q: 1, qu: "粒", ad: "2026/12/01" }]) + ";S.meal.forEach(x=>x.on=0);migrate();render()"); return a; };
const pill = a => { a.run("closeOv();S.role='elder';go('pill')"); return a.view(); };
const care = a => { a.run("closeOv();setRole('care')"); return a.view(); };
const form = (a, name) => { a.run("closeOv();U.from='set';medForm()"); a.run("U.draft.n=" + JSON.stringify(name)); };

test("真用戶：見唔到「模擬開蓋」，要自己撳「我食咗」先記低", () => {
  const a = real("08:00"); no(pill(a), "模擬"); no(a.view(), "自動記低"); a.press("#v", "我食咗"); a.press("#ov", "確認食咗"); same(a.log(), ["08:00 按時"]);
});
test("遲咗 20 分鐘先開 app：一樣會提", () => { const a = real("07:00"); a.at("08:20"); has(a.popup(), "夠鐘食藥"); });
test("成個朝早冇開 app，下晝先開：記漏服，屋企人版唔會寫冇嘢要留意", () => {
  const a = real("07:00"); a.at("14:41"); has(a.popup(), "未有食藥記錄"); same(a.log(), ["08:00 漏服"]);
  const v = care(a); no(v, "暫時冇嘢要留意"); has(v, "早餐後 未有食藥記錄"); has(v, "1 漏服");
});
test("漏服畫面唔會叫人補食，會顯示藥劑師嘅指示", () => {
  const a = real("08:00", [{ n: "Metformin", u: "降糖藥", fr: "d1", sl: [0], ms: "藥劑師講嘅指示 <b>" }, { n: "Digoxin", u: "其他藥", fr: "d1", sl: [0] }]); a.at("08:30");
  const p = a.popup(); no(p, "記得補食"); has(p, "藥劑師講嘅指示 &lt;b&gt;"); has(p, "Digoxin ：跟藥袋指示；唔清楚就問藥劑師"); has(p, "唔好食雙倍");
});
test("遲 45 分鐘先記：得一筆「遲服」", () => { const a = real("08:00"); a.at("08:45"); a.press("#ov", "已經食咗"); same(a.log(), ["08:00 遲服"]); });
test("尋日未有記錄：寫「冇記錄」，唔會靜靜雞消失", () => {
  const a = real("08:00"); a.at("08:01"); a.press("#ov", "我食咗"); a.at("09:00", 17); same(a.log()[1], "19:00 冇記錄"); has(care(a), "尋日冇記錄");
});
test("幾日冇開 app：寫明冇開過幾多日", () => { const a = real("08:00"); a.at("07:00", 20); has(JSON.stringify(a.run("S.log")), "之後 3 日冇開過 app"); });
test("過咗午夜，尋日嘅提醒畫面會閂，唔會記錯落今日", () => { const a = real("07:00"); a.run("take(0,1)"); a.at("19:00"); has(a.popup(), "夠鐘食藥"); a.at("00:10", 17); same(a.popup(), ""); });
test("朝早嘅漏服畫面冇人撳走：唔會擋住晚餐提醒；夠鐘冇人理，5 分鐘後再響", () => {
  const a = real("08:00"); a.at("08:30"); has(a.popup(), "未有食藥記錄"); a.at("19:00"); has(a.popup(), "19:00 晚餐後"); const t0 = a.run("U.popAt"); a.at("19:03"); same(a.run("U.popAt"), t0); a.at("19:05"); same(a.run("U.popAt") > t0, true);
});
test("離夠鐘仲有成日：撳「我食咗」會問清楚先", () => {
  const a = real("08:00"); a.run("take(0)"); a.run("closeOv();take(2)"); has(a.popup(), "仲未到時間"); same(a.log().length, 1); a.press("#ov", "真係已經食咗"); same(a.log()[1], "19:00 提早");
});
test("「遲 10 分鐘」最多 3 次；閂 app 再開仍然會提", () => {
  const a = real("08:00"); a.run("S.nd=60"); a.at("08:00"); a.press("#ov", "遲 10 分鐘"); const b = openApp("08:10", a.store.v); b.at("08:10"); has(b.popup(), "夠鐘食藥"); b.press("#ov", "遲 10 分鐘"); b.at("08:20"); b.press("#ov", "遲 10 分鐘"); b.at("08:30"); no(b.popup(), "遲 10 分鐘");
});
test("揀咗「冇食藥」：唔會有任何食藥提醒", () => {
  const a = real("07:50", []); a.run("S.nomed=1;save()"); a.at("08:00"); a.at("08:40"); same(a.popup(), ""); has(a.home(), "冇設定食藥提醒"); same(a.log(), []);
});

print("  --- 特別時間嘅藥 ---");
test("每 8 個鐘：08:00、16:00、00:00，唔再係 13:00、19:00", () => {
  const a = real("07:00", []); form(a, "Amoxicillin"); a.run("setFr('qh')"); a.press("#ov", "每 8 個鐘"); a.press("#ov", "✓ 儲存"); a.run("closeOv()");
  same(a.run("S.meds[0].tm"), ["08:00", "16:00", "00:00"]); a.at("08:00"); has(a.popup(), "Amoxicillin"); a.press("#ov", "我食咗"); a.run("closeOv()"); a.at("13:00"); no(a.popup(), "夠鐘"); a.at("16:00"); has(a.popup(), "夠鐘食藥");
});
test("每日 6 次：食咗 4 次唔會話「食晒」", () => {
  const a = real("07:00", []); form(a, "Levodopa"); a.press("#ov", "其他（隔日"); a.press("#ov", "每日 5–8 次"); a.press("#ov", "6 次"); a.press("#ov", "✓ 儲存"); a.run("closeOv()");
  for (let k = 0; k < 4; k++) a.run("selfTake(S.meds[0].id+':" + k + "',1);closeOv()"); has(a.home(), "今日食咗 4 / 6 次"); no(a.home(), "食晒");
});
test("每星期針漏咗：第二日仍然會跟進，可以補記或者跳過", () => {
  const w = [{ n: "Ozempic", u: "控糖針", f: "針劑", fr: "w1", sl: [0], wd: 3, ad: "2026/12/01" }]; let a = real("08:00", w); a.at("09:00", 17); has(a.home(), "上次嘅藥未有記錄"); has(pill(a), "12月16日（星期三） 未有記錄");
  a.press("#v", "今日補返咗"); a.run("closeOv()"); no(a.home(), "上次嘅藥"); a = real("08:00", w); a.at("09:00", 17); pill(a); a.press("#v", "跳過"); no(a.home(), "上次嘅藥"); same(a.run("S.log.slice(-1)[0].s"), "跳過");
});
test("下晝先加一隻朝早藥：今日唔追，聽日先開始，並叫人問藥劑師", () => {
  const a = real("14:00", []); form(a, "Amlodipine"); a.press("#ov", "每日 1 次"); a.press("#ov", "✓ 儲存"); has(a.popup(), "先問藥劑師"); a.run("closeOv()"); a.at("14:01"); same(a.popup(), ""); has(a.home(), "今日冇藥要食"); a.at("08:00", 17); has(a.popup(), "夠鐘食藥");
});

print("  --- 加藥 ---");
test("重複加同一隻藥：會問清楚", () => { const a = real("07:00"); form(a, "metformin"); a.press("#ov", "✓ 儲存"); has(a.popup(), "已經有 Metformin"); same(a.run("S.meds.length"), 1); });
test("份量亂填（0、負數、50 粒）：唔畀儲存", () => { ["0", "-1", "50"].forEach(q => { const a = real("07:00", []); form(a, "X藥"); a.run("U.draft.q='" + q + "'"); a.press("#ov", "✓ 儲存"); has(a.popup(), "0 至 10 之間"); same(a.run("S.meds.length"), 0); }); });
test("app 唔識嘅藥：顯示藥名同粒數，唔會叫「其他藥」", () => { const a = real("07:50", [{ n: "Aspirin", u: "其他藥", fr: "d1", sl: [0], q: 2, qu: "粒" }]); const p = pill(a); has(p, "Aspirin"); has(p, "每次 2 粒"); no(p, "其他藥"); });
test("藥盒圖固定 4 格，冇藥嗰格寫明", () => { const a = real("07:50"); pill(a); has(a.html("#v"), "午冇藥"); has(a.html("#v"), "睡前冇藥"); });
test("有藥嘅時段唔可以關", () => { const a = real("07:50"); a.run("slotTog(0)"); same(a.run("S.times[0].on"), 1); has(a.toasts().join(), "有 1 隻藥"); });

print("  --- 密碼、示範、儲存 ---");
test("第一次入屋企人專區要自己設密碼；太易估唔收；畫面唔再寫 0000", () => {
  const a = real("09:00"); a.at("09:00"); a.run("closeOv();pinSheet()"); has(a.popup(), "設定你自己嘅密碼"); no(a.popup(), "0000"); "1111".split("").forEach(k => a.run("pk('" + k + "')")); has(a.popup(), "太易估");
  "2580".split("").forEach(k => a.run("pk('" + k + "')")); "2580".split("").forEach(k => a.run("pk('" + k + "')")); same(a.run("S.role"), "care"); same(a.run("S.pin"), "2580");
});
test("密碼錯 5 次要等；閂 app 再開要重新入密碼", () => {
  const a = real("07:00"); a.run("S.pin='2580';save();pinSheet()"); for (let i = 0; i < 5; i++) "9999".split("").forEach(k => a.run("pk('" + k + "')")); has(a.popup(), "等一等");
  a.run("S.role='care';save()"); same(openApp("07:05", a.store.v).run("S.role"), "elder");
});
test("屋企人專區 5 分鐘冇人掂，自動返長者畫面，提醒唔會被擋住", () => { const a = real("07:00"); a.run("U.act=Date.now();setRole('care')"); a.at("07:30"); same(a.run("S.role"), "elder"); a.at("08:00"); has(a.popup(), "夠鐘食藥"); });
test("入示範模式唔會蓋走真資料，離開就攞返", () => { const a = real("07:00"); a.run("S.nick='媽媽';save();loadDemo()"); same(a.run("S.nick"), "陳婆婆"); a.run("exitDemo()"); same(a.run("S.nick"), "媽媽"); same(a.run("S.meds.map(m=>m.n)"), ["Metformin"]); });
test("由示範轉真用：示範嘅藥唔會留低", () => { const a = openApp("07:00"); a.run("introData()"); same(a.run("S.meds.length"), 0); same(a.run("S.conds.length"), 0); });
test("儲存唔到（空間滿）：會出警告，唔會扮已經記低", () => { const a = real("08:00"); a.store.full = true; a.run("save()"); a.run("render()"); has(care(a), "記錄儲存唔到"); });
test("舊資料壞咗：另外備份，唔會靜靜雞蓋走", () => { const a = openApp("08:00", "{壞咗"); same(a.store.m[a.run("KEY") + "_backup"], "{壞咗"); same(a.run("S.done"), 0); });
test("稱呼寫程式碼：唔會執行", () => { const a = real("08:00"); a.run("S.nick=\"<img id=x>');alert(1)//\";render()"); no(a.html("#v"), "<img"); a.at("08:30"); no(a.html("#ov"), "<img"); no(a.html("#ov"), "alert(1)"); a.press("#ov", "📞"); no(a.html("#ov"), "<img"); });

print("  --- 搵屋企人同日曆 ---");
test("香港電話自動加 852；打電話、WhatsApp 連結正確", () => {
  const a = real("08:00"); a.run("S.ec={name:'仔',phone:'9123 4567',ch:'wa'}"); a.at("08:30"); a.press("#ov", "📞"); has(a.html("#ov"), 'href="tel:+85291234567"'); has(a.html("#ov"), "https://wa.me/85291234567?text="); same([a.run("phoneOf('+86 138 0013 8000')"), a.run("phoneOf('123')")], ["8613800138000", ""]);
});
test("唔會再扮「已經通知屋企人」", () => { const a = real("08:00"); a.at("08:30"); no(a.toasts().join() + a.popup(), "已通知"); no(care(a), "已通知"); });
test("日曆檔：時間、重複、響鬧啱；冇寫藥名；改時間之後會提醒更新", () => {
  const a = real("07:00", [{ n: "Metformin", u: "降糖藥", fr: "d2", sl: [0, 2] }, { n: "Ozempic", u: "控糖針", f: "針劑", fr: "w1", sl: [0], wd: 4 }]); const c = a.run("ics()");
  has(c, "DTSTART:20261216T080000\r\n"); has(c, "DTSTART:20261216T190000\r\n"); has(c, "DTSTART:20261217T080000\r\nDURATION:PT10M\r\nRRULE:FREQ=WEEKLY"); has(c, "BEGIN:VALARM"); no(c, "Metformin"); no(c, "Ozempic");
  c.split("\r\n").forEach(l => { const b = unescape(encodeURIComponent(l)).length; if (b > 75) throw new Error("有一行太長：" + b); }); a.run("S.calSig=calSig()"); no(care(a), "手機日曆未更新"); a.setMeal(0, "08:30"); has(care(a), "手機日曆未更新");
});
done();
