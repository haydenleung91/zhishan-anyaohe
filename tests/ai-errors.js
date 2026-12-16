// 測試：AI 連唔到嗰陣，講得啱原因。行法：bash run-tests.sh
load("tests/fake-phone.js");
print("\n" + FILE + "｜AI 連線錯誤");
globalThis.AbortController = globalThis.AbortController || class { abort() {} };
const a = openApp("09:00");
// 扮 AI 公司回覆，再睇 app 話用戶知咩
const say = (p, status, body) => { let out = ""; globalThis.fetch = () => Promise.resolve({ ok: status < 300, status, json: () => Promise.resolve(body) }); a.run("aiCall")([], { cfg: { p, key: "k" } }).then(x => { out = "OK " + x; }, e => { out = e.message; }); drainMicrotasks(); return out; };
const G = (code, message, status) => [{ error: { code, message, status } }]; // Google 真正格式：外面有一層 [ ]
test("Gemini 地區唔支援：講明香港用唔到，叫人改用其他 AI，唔會叫人開 VPN", () => { const m = say("gemini", 400, G(400, "User location is not supported for the API use.", "FAILED_PRECONDITION")); has(m, "香港"); has(m, "DeepSeek"); no(m, "VPN"); no(m, "唔識睇相"); });
test("Gemini Key 唔啱（Google 用 400，唔係 401）：講明係 Key 唔啱", () => ["Please pass a valid API key", "API key not valid. Please pass a valid API key.", "Invalid Auth key"].forEach(t => has(say("gemini", 400, G(400, t, "INVALID_ARGUMENT")), "API Key 唔啱")));
test("Gemini 新款 Key 唔被接受：叫人開過條新 Key", () => has(say("gemini", 401, G(401, "Request had invalid authentication credentials. ACCESS_TOKEN_TYPE_UNSUPPORTED", "UNAUTHENTICATED")), "API Key 唔啱"));
test("其他 AI：Key 唔啱、冇錢、額度用晒", () => { has(say("deepseek", 401, { error: { message: "Authentication Fails" } }), "API Key 唔啱"); has(say("deepseek", 402, { error: { message: "Insufficient Balance" } }), "餘額唔夠"); has(say("qwen", 429, {}), "額度用晒"); });
test("正常回覆照收到", () => same(say("deepseek", 200, { choices: [{ message: { content: "OK" } }] }), "OK OK"));
test("揀 Gemini：一開始就講明香港用唔到，可以一撳轉 DeepSeek", () => { a.run("closeOv();aiLogin('');U.aid.p='gemini';aiSheet()"); has(a.popup(), "香港暫時用唔到"); no(a.popup(), "VPN"); no(a.html("#ov"), "AIza"); a.press("#ov", "改用 DeepSeek"); same(a.run("U.aid.p"), "deepseek"); });
done();
