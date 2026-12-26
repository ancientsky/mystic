# MYSTIC 交接說明（給接手的工作階段）

這份文件讓另一個工作階段（包含另一個帳號的 Claude）能從倉庫本身接手，不需要先前的對話紀錄。
最後更新：2026-12-26（UTC）。

## 1. 專案是什麼

原創的 3D 傳染病疫情**應變**模擬遊戲（玩家永遠是防守方）。純靜態網站、無建置步驟、原生 ES modules，
`vendor/three.bundle.js`；嚴格 CSP 與 Trusted Types；語系 zh-TW / en / ja；PWA。
六個入口：新任務（全球）、未明、幽靈疫情、台灣指揮中心、歷史重演、境外起源（日韓菲星美英 19 劇本 → 台灣）。

各層的契約文件在 `docs/`：`DESIGN.md`、`SIM_API.md`、`CAMPAIGN_API.md`、`CINE_API.md`、`META_API.md`、
`AUDIO_API.md`、`PACING.md`、`ABROAD_INTEGRATION.md`、`TAIWAN_BIBLE.md`、`ABROAD_BIBLE_A/B.md`。

## 2. 使用者的常設指示

- 所有改動直接 push 並合併到 `main`，不必再問；查任何網站資料也已授權。
- 注意資安與 UI/UX；要有電影史詩等級的質感、電影配樂水準；多結局（不必都是好結局）。
- 每次連續玩 30 分鐘不無聊；每次任務結束能看到成績與八項能力積分。
- 多一點創意與幽默感；台灣在地的梗與彩蛋；細胞廣播（CBS）的梗。
- 回覆使用者一律用繁體中文（台灣）。
- 不要開 PR，除非使用者明說。提交訊息與任何進倉庫的內容不得出現模型識別字。

## 3. 內容守則（已告知使用者，請繼續遵守）

- 只做防守方視角：不寫攻擊、漏洞利用、假訊息操作或病原增強的做法。
- 任何「有過失」的角色與組織一律虛構；不出現真實人物、政治人物、政黨；真實機構保持中性。
- 不用真實品牌名（例如寫「綠色餅乾」）。旁白不念玩家輸入的文字。
- 幽默不針對病人、逝者、哀傷、社群、國籍、宗教或真人；大量死亡的時刻不開玩笑；梗事件需玩家選擇開啟。
- 鬧鬼的梗：鬼是日常的或溫暖而曖昧的，絕不是過世的病人，不用真實醫院或旅館，不做驚嚇。
- 細胞廣播提示音必須原創，不得使用任何國家真實的警報音。
- 慢性消耗病的「殭屍」只能加引號並予以更正，不寫跨物種機制。

## 4. 如何驗證與推送

- `npm test`（Node 22）。機器負載高時可能超過 10 分鐘。
- 推送前應在**乾淨的暫存樹**上跑測試（`git checkout-index -a --prefix=<暫存目錄>/` 後在該目錄 `npm test`），
  因為工作區常同時有多人未完成的修改。
- 提交後推到 `main`。`.github/workflows/pages.yml` 會跑測試並部署到 GitHub Pages。
- **推送後務必確認 Actions 結果**：`gh api "repos/ancientsky/mystic/actions/runs?per_page=3"`。
  （教訓：先前 51 次部署全數失敗而無人檢查，見第 6 節。）

## 5. 檔案歸屬（多人並行時避免互踩）

| 範圍 | 路徑 |
|---|---|
| 模擬引擎 | `src/sim/**`、`tests/sim/**` |
| 控制器與 HUD、節奏導演 | `src/game/**`、`src/ui/hud/**`、`src/ui/campaign/**`、`tests/pacing/**` |
| 外殼、選單、存檔、設定 | `src/app/**`、`src/ui/screens/**`、`src/storage/**`、`sw.js` |
| 3D 地球與渲染 | `src/render/**` |
| 過場、成績、生涯、能力 | `src/cine/**`、`src/meta/**` |
| 音效與配樂 | `src/audio/**`、`dev/audio-*` |
| 台灣資料與事件 | `src/data/taiwan/**`、`tests/taiwan/**` |
| 境外劇本 | `src/data/abroad/**`、`src/campaign/abroad/**`、`src/ui/national/**`、`tests/abroad/**`、`tests/campaign-abroad/**` |
| 疫調檔案 | `src/casefile/**` |
| 歷史、未明、幽靈疫情 | `src/campaign/{history,unknown,phantom}/**` |

## 6. 目前狀態與已知問題

**部署**：截至 2026-12-26 02:30 UTC，GitHub Pages 從未成功部署。兩個原因：
1. `github-pages` 環境的保護規則不允許 `main` 分支部署（需由倉庫擁有者在
   Settings → Environments → github-pages → Deployment branches 加入 `main`）。
2. 一個以實際耗時為門檻的效能測試在 CI 機器上失敗（已於 `24802b2` 放寬）。

**進行中（若工作階段中斷，這些未提交的修改會遺失，需重派）**
- 模擬引擎第 6 輪：結局選擇與數字一致、`summary.endTrigger`、事件類別輪替、年代限制移入 `listActions`、
  未明與幽靈疫情的 S 級是否可達。
- 成績與過場第 5 輪：成就不得與結局矛盾、只顯示該模式考過的項目、境外戰役片頭與交接過場、
  過場中「人物剪影」的原型。
- 外殼第 4 輪：日文殘留字串、手機寬度溢出、設定鍵 `eggs` / `pacing` / `cineFrequency`、焦點框、台／臺統一。
- 各國體制查證：`src/data/abroad/factcheck-{a,b}.js` 共 62 條，報告寫入 `docs/FACTCHECK_ABROAD.md`。
- 台灣端的境外後續事件：`src/data/taiwan/events-abroad/`，讀取 `tw.f.ab_*` 旗標
  （清單在 `docs/ABROAD_INTEGRATION.md` §0）。

**尚未處理**
- 未明第 124–171、186–240 天沒有內容；幽靈疫情最長空檔 54 秒，超過 50 秒上限。
- 境外：成績頁只顯示台灣階段的標題與天數；新加坡不在地球儀上；各國區域未畫在地圖上。
- 渲染：台灣南方白天的淡色雲塊、1918 年低畫質仍有現代城市燈光、低畫質用 2K 貼圖。
- 音效：落單手機的間隔 1.2 秒，文字寫「四秒」；《少女的祈禱》尚未收錄。
- 疫調檔案「七樓的病房」文字是三月，戰役卻在一月。

**從未由人驗證的**：聲音（所有測試皆靜音）、真實顯示卡上的效能、英日文的母語審閱、
多數結局與片尾實際上螢幕的樣子、各國體制的事實、實務工作者審閱清單。

## 7. 接手時的第一步

1. `git log --oneline | head -20` 與本文件第 6 節對照。
2. 確認最新的 Actions 執行結果與線上網站。
3. 跑 `npm test`。
4. 依第 6 節「進行中」逐項確認是否已提交；沒有的就重做。
5. 每完成一項就提交並推送，不要把大量修改留在工作區。
