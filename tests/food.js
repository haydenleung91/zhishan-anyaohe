// 測試：紅黃綠燈。原則：綠燈只代表「查過，冇問題」。行法：bash run-tests.sh
load("tests/fake-phone.js");
print("\n" + FILE + "｜食物判斷");
const A = openApp("12:00"); A.run("S.voice=0;S.demo=0;S.meds=[]");
const J = JSON.stringify;
// 打食物名稱（跟 app 真實流程：內置食物優先，否則用資料庫規則）
const typed = (q, conds, meds) => A.run(`(()=>{S.conds=${J(conds)};S.meds=${J((meds || []).map(n => ({ n, fr: "d1", sl: [0] })))};const k=FOODS.findIndex(f=>!f.ai&&f.n==${J(q)});if(k<0){U.batch=[];addDbFood(${J(q)})}return vtx(assess(FOODS[k<0?FOODS.length-1:k]))})()`);
const ai = (o, conds, meds) => A.run(`(()=>{S.conds=${J(conds)};S.meds=${J((meds || []).map(n => ({ n, fr: "d1", sl: [0] })))};return vtx(assess(FOODS[aiFood(${J(Object.assign({ food: true, emoji: "🍽️", txt: "", nut: {}, pu: 20, gi: 30, kc: 100, ch: 0, al: [], dr: [], ing: [] }, o))})]))})()`);
const table = (rows) => rows.forEach(([c, q, want, meds]) => test((meds ? meds.join("、") + "＋" : "") + c.join("、") + "｜" + q + " → " + want, () => same(typed(q, c, meds), want)));

print("  --- 過敏：未證實冇，就唔可以出綠燈 ---");
table([[["peanut"], "果仁", "問清楚先食"], [["egg"], "雲吞麵", "問清楚先食"], [["egg"], "糕點", "問清楚先食"], [["peanut"], "宮保雞丁", "問清楚先食"], [["gluten"], "油炸食品", "問清楚先食"],
[["egg"], "菠菜炒蛋", "唔好食"], [["egg"], "番茄炒蛋", "唔好食"], [["egg"], "蛋花湯", "唔好食"], [["egg"], "雞蛋", "唔好食"], [["peanut"], "花生醬多士", "唔好食"], [["peanut"], "沙嗲牛肉", "唔好食"],
[["peanut"], "菜心", "放心食"], [["peanut"], "雞蛋", "放心食"], [["gluten"], "白飯一碗", "放心食"], [["egg"], "香蕉", "放心食"]]);
test("60 款內置食物 × 3 種過敏：冇依據嘅綠燈係 0", () => { const n = A.run(`(()=>{let n=0;S.meds=[];["peanut","egg","gluten"].forEach(c=>{S.conds=[c];FOODS.filter(f=>!f.ai).forEach(f=>{const a=assess(f);if(a.w=="g"&&!a.rows.some(r=>r.c=="g"))n++})});return n})()`); same(n, 0); });

print("  --- 名入面有個字，唔代表係嗰樣嘢 ---");
table([[["dm"], "蘋果糖", "未有資料"], [["dm"], "蘋果批", "未有資料"], [["dm"], "蘋果", "放心食"], [["hbp"], "洋蔥圈", "未有資料"], [["hbp"], "蕃茄醬意粉", "未有資料"], [["hbp"], "洋蔥", "放心食"], [["gout"], "豬肝湯", "食少少"], [["gout"], "鯡魚", "未有資料"]]);
test("AI 估「蘋果批」GI 65：唔會俾「蘋果」嘅低 GI 蓋過", () => same(ai({ name: "蘋果批", gi: 65, ing: ["蘋果"] }, ["dm"]), "適量食"));

print("  --- 高血壓、糖尿病：包裝標籤 ---");
test("AI 讀到鈉 2500 毫克 → 唔會出綠燈", () => same(ai({ name: "湯包甲", nut: { sodium: 2500 } }, ["hbp"]), "適量食"));
test("鈉 600／601 毫克：分界啱", () => same([600, 601, 120, 121].map(v => A.run("LAB.sodium(" + v + ")[1]")), ["中等", "高鈉", "低鈉", "中等"]));
test("未知有幾鹹 → 灰燈", () => same(ai({ name: "小炒乙" }, ["hbp"]), "未有資料"));
test("糖 30 克 → 唔會出綠燈", () => same(ai({ name: "甜品丙", nut: { sugar: 30 } }, ["dm"]), "適量食"));

print("  --- 藥物 ---");
table([[["gout"], "西柚", "未有資料", ["Digoxin"]], [["dm"], "蘋果", "放心食", ["Digoxin"]], [[], "西柚", "唔好食", ["Simvastatin 20mg"]], [["dm"], "菠菜", "適量食", ["華法林"]]]);
test("有唔識嘅藥：結果頁會講明冇比對", () => { A.run(`S.conds=["dm"];S.meds=[{n:"Digoxin",fr:"d1",sl:[0]}];U.res=[{i:FOODS.findIndex(f=>f.n=="香蕉")}]`); has(A.run("resultView()"), "未有 Digoxin 嘅食物相沖資料"); });

print("  --- 其他 ---");
test("冇揀任何病 → 講明冇判斷，唔會話放心食", () => same(typed("白飯一碗", []), "冇判斷"));
test("淨係 AI 估算 → 寫「應該食得」同「未經核實」", () => { same(ai({ name: "清蒸丁魚" }, ["dm"]), "應該食得"); A.run(`U.res=[{i:FOODS.length-1}]`); has(A.run("resultView()"), "AI 估算，未經核實"); });
test("兩個病，一個查到一個未查到 → 唔會出綠燈", () => same(typed("蘋果", ["dm", "gout"]), "未有資料"));
test("AI 回覆夾帶程式碼：唔會執行", () => { A.run(`S.conds=["dm"];U.res=[{i:aiFood({name:"<img onerror=1>",emoji:"<b",txt:"<script>",dr:["<i>x"],ing:[],gi:30,pu:1,ch:0,kc:1,al:[]})}]`); const h = A.run("resultView()+detailSheet()+$('#ov').innerHTML+(U.res=[],diet())"); no(h, "<img o"); no(h, "<script>"); no(h, "<i>x"); });
test("真用戶冇接 AI：冇影相掣，唔會有隨機結果", () => { A.run("S.demo=0;U.batch=[];U.res=[];tab='diet';S.role='elder';render()"); no(A.view(), "影張餸相"); has(A.view(), "打食物名稱"); same(A.run("camOn()"), false); });
test("示範模式：隨機結果會大字寫明", () => { A.run("S.demo=1;S.conds=['dm'];U.res=[{i:1,sim:1}]"); has(A.run("resultView()"), "結果係隨機，唔係你張相"); });
done();
