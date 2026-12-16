// 測試：每粒掣背後嘅函數都存在；首次設定由頭行到尾。行法：bash run-tests.sh
load("tests/fake-phone.js");
print("\n" + FILE + "｜掣同首次設定");
const a = openApp("09:00");
test("所有掣用到嘅函數都存在", () => {
  const names = new Set(), skip = /^(if|for|return|function|catch|typeof|else|encodeURIComponent|String|JSON|setTimeout|try|filter|includes|reload|remove|removeItem|trim|forEach|map|toggle)$/;
  for (const m of SRC.matchAll(/\bon[a-z]+=(["'])((?:\$\{[^}]*\}|(?!\1).)*)\1/g)) for (const f of m[2].replace(/\$\{[^}]*\}/g, "0").matchAll(/(^|[^.\w$])([A-Za-z_$][\w$]*)\(/g)) if (!skip.test(f[2])) names.add(f[2]);
  for (const m of SRC.matchAll(/"((?:closeOv|go|open|toElder|lvDemo|loadDemo|exitDemo|clearSheet|setRole|langSheet|drawPinNew|aiLogin|\w+Sheet)\([^"]*)"/g)) for (const f of m[1].matchAll(/(^|[^.\w$])([A-Za-z_$][\w$]*)\(/g)) if (!skip.test(f[2])) names.add(f[2]);
  if (names.size < 50) throw new Error("得 " + names.size + " 個，測試搵漏咗"); same([...names].filter(n => a.run("typeof " + n) !== "function"), []);
});
test("首次設定：揀病 → 冇食藥 → 完成", () => {
  const b = openApp("09:00"); b.run("S=Object.assign(fresh(),{ai:S.ai,day:S.day,voice:0});migrate();render()"); b.press("#v", "開始設定"); b.press("#ov", "暫時跳過"); b.press("#ov", "開始填寫"); b.press("#ov", "糖尿病"); b.press("#ov", "花生過敏"); b.press("#ov", "下一步"); b.press("#ov", "冇食藥"); b.press("#ov", "完成設定");
  same(b.run("[S.done,S.demo,S.nomed,S.conds]"), [1, 0, 1, ["dm", "peanut"]]);
});
test("首次設定：揀病 → 加藥 → 完成，聽日會提", () => {
  const b = openApp("09:00"); b.run("S=Object.assign(fresh(),{ai:S.ai,day:S.day,voice:0});migrate();render()"); b.press("#v", "開始設定"); b.press("#ov", "暫時跳過"); b.press("#ov", "開始填寫"); b.press("#ov", "下一步"); b.press("#ov", "有食藥"); b.press("#ov", "手動錄入"); b.run("U.draft.n='Metformin';U.draft.q='1'"); b.press("#ov", "✓ 儲存"); b.press("#ov", "完成"); b.press("#ov", "完成設定"); b.press("#ov", "遲啲先"); b.at("08:00", 17); has(b.popup(), "夠鐘食藥");
});
done();
