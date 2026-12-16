// 測試：食咗藥之後改食藥時間，app 唔可以叫人再食。行法：bash run-tests.sh
load("tests/fake-phone.js");

print("\n" + FILE + "｜改食藥時間");

test("食咗早餐藥，再將早餐 08:00 改做 08:30：下餐仍然係晚餐", () => {
  const a = openApp("08:05"); pillsOnly(a); a.takeBox(); a.setMeal(0, "08:30");
  const h = a.home(); has(h, "下餐食藥：晚餐後"); has(h, "今日食咗 1 / 2 次");
});
test("食咗再改時間：去到新時間唔會彈「夠鐘食藥」，亦唔會記漏服或者通知屋企人", () => {
  const a = openApp("08:05"); pillsOnly(a); a.takeBox(); a.setMeal(0, "08:30");
  a.at("08:30"); no(a.popup(), "夠鐘食藥"); a.at("09:00"); no(a.popup(), "未有食藥記錄");
  same(a.log(), ["08:00 按時"]); same(a.run("S.ntf.length"), 0);
});
test("打咗每星期針，再改時間：唔會叫人再打", () => {
  const a = openApp("08:05"); a.takeBox(); a.run("go('pill')"); a.press("#v", "我打咗針"); a.setMeal(0, "08:30");
  a.run("closeOv();go('pill')"); has(a.home(), "今日食咗 2 / 3 次"); a.at("08:30"); no(a.popup(), "夠鐘食藥");
});
test("早餐同晚餐設成同一時間：食咗一餐，另一餐唔會當食咗", () => {
  const a = openApp("08:05"); pillsOnly(a); a.setMeal(2, "08:00"); a.takeBox(); has(a.home(), "今日食咗 1 / 2 次");
});
test("撳咗「遲 10 分鐘」再改時間：10 分鐘後照樣提", () => {
  const a = openApp("07:59"); pillsOnly(a); a.at("08:00"); a.press("#ov", "遲 10 分鐘"); a.setMeal(0, "08:30"); a.at("08:09"); no(a.popup(), "夠鐘食藥"); a.at("08:10"); has(a.popup(), "夠鐘食藥");
});
test("撳咗「遲 10 分鐘」，之後自己食咗：唔會再彈出嚟叫人食", () => {
  const a = openApp("07:59"); pillsOnly(a); a.at("08:00"); a.press("#ov", "遲 10 分鐘"); a.takeBox(); a.at("08:10"); no(a.popup(), "夠鐘食藥");
});

print("  --- 原本啱嘅嘢唔可以整壞 ---");
test("未食就改時間：去到新時間照樣提，食完會記低", () => {
  const a = openApp("07:50"); pillsOnly(a); a.setMeal(0, "08:30"); a.at("08:30"); has(a.popup(), "夠鐘食藥");
  a.press("#ov", "模擬開蓋取藥"); has(a.home(), "今日食咗 1 / 2 次"); same(a.log(), ["08:30 按時"]);
});
test("過咗 30 分鐘未食：記漏服；之後補返，同一筆改做遲服，唔會有兩筆矛盾記錄", () => {
  const a = openApp("08:00"); pillsOnly(a); a.at("08:30"); has(a.popup(), "未有食藥記錄"); same(a.log(), ["08:00 漏服"]); same(a.run("S.ntf.length"), 1);
  a.press("#ov", "已經食咗"); same(a.log(), ["08:00 遲服"]); has(a.home(), "今日食咗 1 / 2 次");
});
test("外出小格：手動記低都算食咗", () => {
  const a = openApp("08:05"); pillsOnly(a); a.run("go('pill')"); a.press("#v", "外出用咗外出小格"); a.press("#ov", "確認食咗"); has(a.home(), "下餐食藥：晚餐後");
});
test("「搵屋企人」撳入去再返轉頭，仍然係同一餐", () => {
  const a = openApp("08:00"); pillsOnly(a); a.at("08:30"); a.press("#ov", "📞"); a.press("#ov", "返去"); has(a.popup(), "08:00 早餐後 未有食藥記錄");
});
test("示範工具每一粒提醒掣都開到", () => {
  ["提早提醒", "夠鐘食藥", "未有食藥記錄", "模擬藥盒開蓋取藥"].forEach(x => { const a = openApp("08:05"); pillsOnly(a); a.run("demoSheet()"); a.press("#ov", x); if (!a.popup()) throw new Error(x + " 冇反應"); });
  const a = openApp("08:05"); for (let i = 0; i < 3; i++) a.run("lvDemo()"); has(a.popup(), "未有食藥記錄"); a.run("lvDemo()"); has(a.popup(), "搵陳小明");
});
test("第二日會重新計過", () => {
  const a = openApp("08:05"); pillsOnly(a); a.takeBox(); a.at("07:00", 17); has(a.home(), "今日食咗 0 / 2 次");
});
test("更新 app 嗰日：舊版記低咗「08:00 食咗」，新版仍然當食咗", () => {
  const old = openApp("08:05"); pillsOnly(old); const s = JSON.parse(old.store.v); s.taken = { "08:00": "按時" }; s.missed = {};
  has(openApp("09:00", JSON.stringify(s)).home(), "今日食咗 1 / 2 次");
});

done();
