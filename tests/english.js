// 測試：英文版。關乎安全嘅字眼一定要譯啱，譯唔齊就保留原文。行法：bash run-tests.sh
load("tests/fake-phone.js");
print("\n" + FILE + "｜英文版");
const a = openApp("08:00"), T = s => a.run("S.lang='en';T(" + JSON.stringify(s) + ")");
const eq = (zh, en) => test(zh + " → " + en, () => same(T(zh), en));
eq("唔好食", "Do NOT eat"); eq("⚠️ 唔好食雙倍", "⚠️ Do NOT take a double dose"); eq("問清楚先食", "Ask before eating"); eq("放心食", "OK to eat"); eq("未有資料", "No information");
eq("下餐食藥：晚餐後 夜晚7點", "Next medicine: After dinner 7:00 pm"); eq("早餐後 朝早8點半", "After breakfast 8:30 am"); eq("每次 2 粒", "2 tablets each time"); eq("每次 1 粒", "1 tablet each time"); eq("每星期 1 次（星期三）", "Once a week (Wed)");
eq("今日食咗 1 / 2 次，仲有 1 次", "Taken today: 1 of 2, 1 left"); eq("12月24日（星期四）", "Thu 24 Dec"); eq("含花生", "Contains peanut"); eq("你對花生過敏，食咗可能有過敏反應，請唔好食", "You are allergic to peanut. Do not eat this");
eq("西柚、西柚汁：NHS：唔好食西柚或飲西柚汁，會增加副作用（NHS – Amlodipine）", "Grapefruit and its juice: NHS: do not eat grapefruit or drink its juice; side effects increase (NHS – Amlodipine)");
test("未有譯文嘅餸名：保留中文，唔會譯一半", () => same([T("菠菜炒蛋"), T("花生醬汁雞")], ["菠菜炒蛋", "花生醬汁雞"]));
test("25 條藥物規則全部有英文", () => same(a.run("DB.d.map(d=>T(d[3]+'：'+d[7])).filter(x=>/[\\u4e00-\\u9fff]/.test(x))"), []));
test("306 樣食物嘅說明全部有英文", () => same(a.run("[...new Set(DB.f.map(r=>r[5]))].filter(x=>/[\\u4e00-\\u9fff]/.test(T(x)))"), []));
test("每隻燈、每個狀態都有英文", () => same(a.run("[...Object.values(LTX).map(x=>x[2]),...Object.keys(ST),...FR.map(x=>x[1]),...CONDS.map(x=>x[2]),...new Set(DB.f.map(r=>r[4]))].filter(x=>/[\\u4e00-\\u9fff]/.test(T(x)))"), []));
done();
