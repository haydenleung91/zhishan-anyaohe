# 智膳 安藥盒：後端 AI 接駁說明（俾 IT 組）

App 前端已經準備好。後端整好之後，只需要改一行就會生效：喺 `js/ai.js` 搵（主版同 Gemini 版共用，改一次就得）：

```js
const SRV={url:"",name:"智膳 AI"};
```

將 `url` 填做後端網址（例如 `"https://api.example.com"`，尾部唔使加 `/`）。

- `url` 留空：App 照舊用「自備 API Key」（BYOK）。
- `url` 有填：長者打開就用得，首次設定唔會再問 API Key。自備 Key 變成「屋企人專區 → 設定 → AI 幫手」入面嘅進階選項；有填自備 Key 嘅話，會優先用自備 Key。

**API Key 只可以放喺後端環境變數，唔好寫入前端或者 GitHub。**

---

## 1. 攞 token：`POST /auth/device`

前端會自動生成一個裝置 ID（存喺手機 localStorage），第一次用 AI 時調用。

Request：
```json
{ "device": "8c1f…（裝置 ID）" }
```

Response 200：
```json
{ "token": "<JWT>", "expires_in": 3600 }
```

- `expires_in` 以秒計，可以唔俾，預設 3600。
- 前端會喺 token 到期前 1 分鐘自動重新攞。
- 如果之後想改做帳戶登入（例如由照顧者開帳戶），保持同一個 response 格式就得，前端唔使改。

## 2. AI 分析：`POST /ai/chat`

Header：`Authorization: Bearer <JWT>`

Request（OpenAI chat/completions 格式，`content` 可能包含相片）：
```json
{
  "messages": [
    { "role": "system", "content": "…" },
    { "role": "user", "content": [
        { "type": "text", "text": "…" },
        { "type": "image_url", "image_url": { "url": "data:image/jpeg;base64,…" } }
    ] }
  ],
  "max_tokens": 4000
}
```

後端負責揀模型（例如免費視覺模型），加上 API Key，再轉發去 AI 公司。

Response 200（照轉 OpenAI 相容格式就得）：
```json
{
  "choices": [ { "message": { "content": "{\"food\":true,\"name\":\"叉燒飯\", …}" } } ],
  "remaining": 7
}
```

`remaining`（今日仲有幾多次）可以唔俾。

### 錯誤碼（前端會按呢啲處理）

| 狀態碼 | 意思 | 前端會點做 |
|---|---|---|
| 401 | token 過期／無效 | 自動重新攞 token，再試一次 |
| 429 | 今日次數用晒（例如每部機每日 10 次） | 當日唔再叫 AI，自動轉「打字或者揀食物」嘅資料庫模式 |
| 其他（5xx 等） | AI 或後端出錯 | 顯示「AI 暫時用唔到」，俾長者再試或者轉資料庫模式 |

**注意：** 一次「影相分析」可能會叫 `/ai/chat` 多過一次（例如 AI 回覆格式唔啱會自動重試，或者要補估指標）。計每日 10 次限額時，建議以「每 1 分鐘內嘅請求當一次」或者直接放寬到每日 20–30 個請求。

## 3. CORS

App 喺 GitHub Pages（`https://haydenleung91.github.io`）運行，後端要容許：

```
Access-Control-Allow-Origin: https://haydenleung91.github.io
Access-Control-Allow-Headers: Content-Type, Authorization
Access-Control-Allow-Methods: POST, OPTIONS
```

## 4. 要留意

1. **地區**：Gemini API 未開放畀香港（Google 官方名單：https://ai.google.dev/gemini-api/docs/available-regions ）。Google 建議名單以外嘅地區用 Google Cloud 嘅 Gemini Enterprise Agent Platform。想快啲做到，可以先用 DeepSeek 或者通義千問。唔好用 VPN 繞過地區限制，可能違反條款，條 Key 亦隨時被停。
2. **免費額度係全部用家共用**：要計清楚試行人數 × 每日次數會唔會超出 AI 公司嘅免費上限。
3. **私隱**：相片（包括藥袋，可能有病人姓名）會經後端傳去 AI 公司。
   - 後端唔好儲存相片同 AI 內容（log 只記次數同時間）。
   - 要睇清楚 AI 公司免費方案會唔會用上傳內容訓練模型。
   - Proposal 入面「資料只存手機、不會上傳」嗰句要跟住改。
4. **防盜刷**：`/auth/device` 任何人都可以攞 token，所以每日次數要按裝置 ID 同 IP 一齊限，再加 WAF 規則。

## 5. 前端已經做好嘅部分

- **資料庫優先**：AI 認出餸名同材料之後，App 先查資料庫；資料庫有嘅指標直接用資料庫數據（唔再叫 AI 補估，慳次數），資料庫冇先用 AI 估算。
- 食得醒D 頁面會顯示「今日免費 AI 分析仲有 X 次」（用 `/ai/chat` 回覆入面嘅 `remaining`）。
- 冇網、後端連唔到、或者今日次數用晒：自動轉資料庫模式（打字或者揀常見食物），唔會再用隨機示範結果。
- 影藥盒標籤時 AI 用唔到：提示改用手動錄入。
- 設定頁顯示「智膳 AI · 已啟用，唔使設定」或者「今日次數用晒」。
