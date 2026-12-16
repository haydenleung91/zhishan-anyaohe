// 測試：食咗藥之後改藥物安排（次數、時段、加藥、刪藥、改名），app 唔可以叫人食多咗，亦唔可以漏提。
// 行法：bash run-tests.sh
load("tests/fake-phone.js");
print("\n" + FILE + "｜改藥物安排");

// 淨係留低指定嘅藥。示範資料：0 Metformin 早＋晚、1 Allopurinol 每日 1 次（早）、2 Ozempic 每星期三
const only = (a, ...keep) => a.run("S.meds=S.meds.filter((m,i)=>" + JSON.stringify(keep) + ".includes(i));save()");
const openEdit = (a, name) => { a.run("closeOv();medsSheet()"); a.press("#ov", name); };
const edit = (a, name, ...btns) => { openEdit(a, name); btns.forEach(b => a.press("#ov", b)); a.press("#ov", "✓ 儲存"); };
const add = (a, name, btn, then) => { a.run("closeOv();U.from='set';medForm()"); a.run("U.draft.n=" + JSON.stringify(name)); a.press("#ov", btn); a.press("#ov", "✓ 儲存"); if (then) a.press("#ov", then); a.run("closeOv()"); };
const page = a => { a.run("closeOv();S.role='elder';go('pill')"); return a.view(); };
const WEEK = ["其他（隔日"];

test("食咗朝早 1 次，改做每晚 1 次：今晚唔會再叫，聽晚先開始", () => {
  const a = openApp("08:05"); only(a, 1); a.takeBox(); edit(a, "Allopurinol", "每晚 1 次");
  has(a.popup(), "今日唔會再提"); has(a.home(), "今日啲藥食晒喇"); a.at("19:00"); no(a.popup(), "夠鐘食藥");
  a.at("08:00", 17); no(a.popup(), "夠鐘食藥"); a.at("19:00", 17); has(a.popup(), "夠鐘食藥");
});
test("食咗早午 2 次，由每日 3 次改做每日 2 次：今晚唔會再叫", () => {
  const a = openApp("07:55"); only(a, 1); edit(a, "Allopurinol", "每日 3 次"); a.takeBox(); a.at("13:00"); a.press("#ov", "模擬開蓋取藥");
  edit(a, "Allopurinol", "每日 2 次"); has(a.home(), "今日啲藥食晒喇");
});
test("食咗 1 次，由每日 1 次改做每日 2 次：今晚仲會提多 1 次", () => {
  const a = openApp("08:05"); only(a, 1); a.takeBox(); edit(a, "Allopurinol", "每日 2 次");
  has(a.home(), "今日食咗 1 / 2 次"); a.at("19:00"); has(a.popup(), "夠鐘食藥");
});
test("未食就改做每晚：今晚照提", () => {
  const a = openApp("07:50"); only(a, 1); edit(a, "Allopurinol", "每晚 1 次"); a.at("19:00"); has(a.popup(), "夠鐘食藥");
});
test("兩隻藥一齊食咗，其中一隻改做每晚：晚餐只叫食另一隻", () => {
  const a = openApp("08:05"); only(a, 0, 1); a.takeBox(); edit(a, "Allopurinol", "每晚 1 次");
  a.run("closeOv()"); a.at("19:00"); has(a.popup(), "降糖藥"); no(a.popup(), "痛風藥");
});
test("食咗早餐藥之後加新藥：只叫食新藥，唔會叫人再食舊藥", () => {
  const a = openApp("08:05"); only(a, 0); a.takeBox(); add(a, "Amlodipine", "每日 1 次");
  const p = page(a); has(p, "早餐後"); has(p, "降血壓藥"); no(p, "降糖藥");
});
test("食咗之後刪除再加返同一隻藥（每晚）：今晚唔會再叫", () => {
  const a = openApp("08:05"); only(a, 1); a.takeBox(); a.run("medsSheet()"); a.press("#ov", "刪"); a.press("#ov", "刪除");
  add(a, "allopurinol", "每晚 1 次"); has(a.home(), "今日啲藥食晒喇"); a.at("19:00"); no(a.popup(), "夠鐘食藥");
});
test("食咗之後更正藥名或者劑量：唔會再叫", () => {
  const a = openApp("08:05"); only(a, 1); a.takeBox(); openEdit(a, "Allopurinol"); a.run("U.draft.n='Febuxostat';U.draft.dn='80'"); a.press("#ov", "✓ 儲存");
  has(a.home(), "今日啲藥食晒喇");
});
test("同一隻藥分開兩項（早一隻、晚一隻）：食咗早，晚上照提", () => {
  const a = openApp("07:50"); only(a, 1); add(a, "Allopurinol", "每晚 1 次", "照加"); a.at("08:00"); a.press("#ov", "模擬開蓋取藥"); has(a.home(), "今日食咗 1 / 2 次"); a.at("19:00"); has(a.popup(), "夠鐘食藥");
});
test("早少少食咗丸仔，未打針：8 點淨係提打針，唔會叫人再食丸仔", () => {
  const a = openApp("07:50"); a.takeBox(); a.at("08:00"); has(a.popup(), "控糖針"); no(a.popup(), "降糖藥"); no(a.popup(), "痛風藥");
});

print("  --- 每星期 1 次嘅藥（星期三 16 號已經打咗，改做星期四）---");
const weekly = () => { const a = openApp("08:05"); only(a, 2); a.run("go('pill')"); a.press("#v", "我打咗針"); edit(a, "Ozempic", "四"); return a; };
test("會問幾時開始，寫明隔幾多日，唔會靜靜雞聽日又叫人打", () => { const p = weekly().popup(); has(p, "12月17日"); has(p, "隔 1 日"); has(p, "12月24日"); has(p, "隔 8 日"); });
test("揀遲嗰個：17 號唔提，24 號提", () => {
  const a = weekly(); a.press("#ov", "12月24日"); has(a.popup(), "由 12月24日開始"); a.run("closeOv()"); a.at("08:00", 17); no(a.popup(), "夠鐘食藥"); a.at("08:00", 24); has(a.popup(), "夠鐘食藥");
});
test("揀早嗰個：17 號提", () => { const a = weekly(); a.press("#ov", "12月17日"); a.run("closeOv()"); a.at("08:00", 17); has(a.popup(), "夠鐘食藥"); });
test("未問清楚，保留原本：17 號唔提，23 號提", () => {
  const a = weekly(); a.press("#ov", "保留原本"); a.run("closeOv()"); a.at("08:00", 17); no(a.popup(), "夠鐘食藥"); a.at("08:00", 23); has(a.popup(), "夠鐘食藥");
});
test("冇改星期幾，只係改劑量：唔會問，下星期三照提", () => {
  const a = openApp("08:05"); only(a, 2); a.run("go('pill')"); a.press("#v", "我打咗針"); openEdit(a, "Ozempic"); a.run("U.draft.dn='0.5'"); a.press("#ov", "✓ 儲存");
  no(a.popup(), "隔"); a.run("closeOv()"); a.at("08:00", 17); no(a.popup(), "夠鐘食藥"); a.at("08:00", 23); has(a.popup(), "夠鐘食藥");
});

print("  --- 原本啱嘅嘢唔可以整壞 ---");
test("一隻藥都冇加：提醒同記錄照用到", () => {
  const a = openApp("07:50"); a.run("S.meds=[];save()"); a.at("08:00"); has(a.popup(), "夠鐘食藥"); a.press("#ov", "模擬開蓋取藥"); has(a.home(), "今日食咗 1 / 3 次"); a.at("08:30"); no(a.popup(), "未食藥");
});
test("更新 app 嗰日：線上舊版同上一個修改版嘅記錄都認得", () => {
  [{ "08:00": "按時", "08:00i": "按時" }, { "0": "按時", "0i": "按時" }].forEach(taken => {
    const o = openApp("08:05"), s = JSON.parse(o.store.v); s.meds.forEach(m => delete m.id); s.taken = taken; s.missed = {};
    const a = openApp("09:00", JSON.stringify(s)); has(a.home(), "今日食咗 2 / 3 次"); edit(a, "Allopurinol", "每晚 1 次"); a.run("closeOv()"); a.at("19:00"); has(a.popup(), "降糖藥"); no(a.popup(), "痛風藥");
  });
});
test("閂咗 app 再開：食咗嘅記錄仲喺度", () => {
  const a = openApp("08:05"); only(a, 0, 1); a.takeBox(); has(openApp("12:00", a.store.v).home(), "今日食咗 1 / 2 次");
});
done();
