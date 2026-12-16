// 測試：由 2026-12-11 線上版升級，舊資料照用得。tests/old-state.json 係嗰個版本真正儲存嘅格式。
load("tests/fake-phone.js");
print("\n" + FILE + "｜由舊版升級");
const old = f => { const s = JSON.parse(readFile("tests/old-state.json")); s.day = new Date(2026, 11, 16).toDateString(); f && f(s); return JSON.stringify(s); };
test("真用戶：藥、食咗嘅記錄、聯絡人都仲喺度；舊密碼 0000 要重新設定", () => {
  const a = openApp("09:00", old(s => { s.nick = "媽媽"; s.ec.phone = "61234567"; })); same(a.run("S.meds.map(m=>m.n)"), ["Metformin", "Allopurinol", "Ozempic（GLP-1）"]); has(a.home(), "今日食咗 1 / 3 次"); same(a.run("[S.demo,S.pin,S.ec.phone,S.ec.ch]"), [0, "", "61234567", "wa"]); same(a.run("S.log[0].d"), "2026/12/16");
});
test("舊版嘅示範資料：認得係示範，唔會當真用戶", () => { const a = openApp("09:00", old()); same(a.run("[S.demo,S.pin]"), [1, "0000"]); });
test("舊版嘅 AI Key 唔會唔見", () => same(openApp("09:00", old(s => { s.ai.key = "k"; s.ai.ok = 1; })).run("ownAI()"), true));
test("每一頁都開到", () => { const a = openApp("09:00", old()); ["home", "pill", "diet"].forEach(t => a.run("closeOv();go('" + t + "')")); a.run("setRole('care')"); ["sum", "mrec", "drec", "set"].forEach(t => a.run("go('" + t + "')")); a.run("medsSheet();editMed(0)"); });
done();
