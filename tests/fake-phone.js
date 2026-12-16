// 假手機：喺冇畫面嘅環境行成個 app，俾測試扮用戶撳掣、轆時間、等時間過。
const FILE = arguments[0];
const DIR = FILE.includes("/") ? FILE.slice(0, FILE.lastIndexOf("/") + 1) : "";
const PAGE = readFile(FILE), VARIANT = (PAGE.match(/data-variant="(\w+)"/) || [])[1];
const SRC = [...PAGE.matchAll(/<script src="([^"]+)"/g)].map(m => readFile(DIR + m[1])).join("\n");

// ---------- 假手機：假時鐘、假畫面、假儲存 ----------
function openApp(hhmm, saved) {
  const clock = { now: 0 };
  const setClock = (t, day = 16) => { clock.now = new Date(2026, 11, day, +t.slice(0, 2), +t.slice(3)).getTime(); };
  setClock(hhmm);
  class FakeDate extends Date {
    constructor(...a) { a.length ? super(...a) : super(clock.now); }
    static now() { return clock.now; }
  }
  const el = () => ({ innerHTML: "", className: "", textContent: "", scrollTop: 0, dataset: {}, style: { setProperty() {} },
    classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, appendChild(c) { this.kids = [...(this.kids || []), c]; }, remove() {}, setAttribute() {}, removeAttribute() {}, focus() {},
    addEventListener() {}, querySelectorAll: () => [], querySelector: () => null, closest: () => null });
  const els = {}, timers = [], ticks = [], store = { m: saved ? { sdapp: saved, sdapp_gemini: saved } : {}, get v() { return this.m[VARIANT === "gemini" ? "sdapp_gemini" : "sdapp"]; } };
  const doc = { querySelector: s => els[s] || (els[s] = el()), querySelectorAll: () => [], createElement: el, createTreeWalker: () => ({ nextNode: () => null }), body: el(), documentElement: Object.assign(el(), { dataset: { variant: VARIANT } }), addEventListener() {} };
  const ls = { getItem: k => k in store.m ? store.m[k] : null, setItem: (k, v) => { if (store.full) throw new Error("quota"); store.m[k] = v; }, removeItem: k => { delete store.m[k]; } };
  const run = new Function("Date", "document", "window", "navigator", "localStorage", "setTimeout", "clearTimeout", "setInterval", "Image", "URL", "location",
    SRC + "\n;return c=>eval(c);")(FakeDate, doc, { addEventListener() {} }, {}, ls, (f, ms) => { timers.push({ f, ms }); return timers.length; }, () => {}, f => { ticks.push(f); }, function () {}, {}, { protocol: "file:", hostname: "" });
  const strip = h => h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  const app = {
    run, store,
    popup: () => strip(els["#ov"] ? els["#ov"].innerHTML : ""),
    view: () => strip(els["#v"].innerHTML),
    home: () => { run("closeOv();S.role='elder';go('home')"); return strip(els["#v"].innerHTML); },
    // 撳畫面上面寫住某啲字嘅掣
    press(where, label) {
      const html = els[where].innerHTML, re = /<button[^>]*onclick="([^"]*)"[^>]*>([\s\S]*?)<\/button>/g; let m;
      while ((m = re.exec(html))) if (strip(m[2]).includes(label)) return run(m[1].replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&"));
      throw new Error("搵唔到掣：" + label);
    },
    // 屋企人轆時間輪改某一餐（0 早、1 午、2 晚、3 睡前）
    setMeal(slot, t) {
      [["hour", +t.slice(0, 2), 24], ["minute", +t.slice(3), 60]].forEach(([field, v, n]) => {
        const items = Array.from({ length: n }, (_, i) => ({ classList: { toggle() {} }, dataset: { value: String(i).padStart(2, "0") } }));
        app._w = { querySelectorAll: () => items, scrollTop: v * 30, dataset: { key: "slot:" + slot, field }, closest: () => null };
        run("wheelTime")(app._w);
      });
    },
    // 時間去到幾點（app 每 15 秒自己檢查一次）
    at(t, day) { setClock(t, day); ticks.forEach(f => f()); },
    takeBox() { run("closeOv();S.role='elder';go('pill')"); app.press("#v", "模擬開蓋取藥"); run("closeOv()"); },
    html: w => els[w] ? els[w].innerHTML : "",
    toasts: () => (doc.body.kids || []).map(x => x.textContent),
    banners: () => (els["#app"] && els["#app"].kids || []).map(x => strip(x.innerHTML)),
    log: () => run("S.log").map(l => l.t + " " + l.s)
  };
  if (!saved) run("loadDemo()");
  return app;
}
const pillsOnly = a => a.run("S.meds=S.meds.filter(m=>m.f!='針劑');save()");

// ---------- 測試工具 ----------
let fail = 0, pass = 0;
const test = (name, fn) => { try { fn(); pass++; print("  ✓ " + name); } catch (e) { fail++; print("  ✗ " + name + "\n      " + e.message); } };
const has = (s, x) => { if (!s.includes(x)) throw new Error("應該見到「" + x + "」，但係見到：" + s.slice(0, 90)); };
const no = (s, x) => { if (s.includes(x)) throw new Error("唔應該見到「" + x + "」，但係見到：" + s.slice(0, 90)); };
const same = (a, b) => { const A = JSON.stringify(a), B = JSON.stringify(b); if (A !== B) throw new Error("應該係 " + B + "，但係 " + A); };

const done = () => print("  結果：" + pass + " 個通過，" + fail + " 個失敗");
