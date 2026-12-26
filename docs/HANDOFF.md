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

（更新於 2026-12-26 03:30 UTC，對照提交 `1423c8f`。）

**部署**：已正常。擁有者已允許 `main` 部署，`484372a` 起成功。每次推送都直接更新
https://ancientsky.github.io/mystic/ ，所以紅燈不可推。

**真實裝置回饋（Pixel 10 Pro XL，Android Chrome，橫向）**
- 常出現沒有文字的空白卡片；手機橫向（約 915×380）的 HUD 面板、工具列互相重疊。
- 聲音破碎、不順。

**進行中（未提交；若工作階段中斷會遺失，需重派）**
- 介面：手機橫向精簡版面（`styles/hud-compact.css`）、空白卡片、節奏閘門與多種子測試、
  「放鬆」節奏（設定已有，行為未實作）、焦點框統一。
- 音效：手機音訊設定檔（`src/audio/{profile,prerender,baked}.js`）、落單手機間隔改約四秒。
- 過場與成績：成就不得與結局矛盾、只顯示考過的項目（用 `summary.gradeParts`）、境外片頭與交接過場
  （`src/cine/{ways,people}.js`、`scripts/abroad.js`）、人物剪影原型。

**尚未處理**
- 未明第 124–171、186–240 天沒有內容。
- `config.recentEvents` 尚未由控制器傳入（跨場次減少重複決策）。
- 歷史重演應傳入 `historicalOutcome.band`，讓結算與成績頁的結局名稱一致（`docs/SIM_API.md` §18）。
- 台灣行動應自帶 `era` 欄位，目前靠引擎的 `ACTION_ERA` 對照。
- 幽靈疫情與未明的章節檔仍有「臺」（見 `tests/core/language.test.mjs` 的計數，只能減少）。

- 3D 畫面：手機實際幀率與發熱未量測（`dev/render-demo.html` 會顯示繪圖耗時，但資安測試規定開發頁不得公開，只能在本機開）。
- 疫調檔案「七樓的病房」文字是三月，戰役卻在一月。
- 中日文字型子集接近大小上限；大量新增文字後要跑 `npm run build:fonts`。
- 「評等與能力一致」測試在台灣戰役只有 0.53（門檻 0.5），改引擎時留意。

**從未由人驗證的**：聲音（所有測試皆靜音）、真實顯示卡上的效能、英日文的母語審閱、
多數結局與片尾實際上螢幕的樣子、菲律賓機構與法條、實務工作者審閱清單。

## 7. 接手時的第一步

1. `git log --oneline | head -20` 與本文件第 6 節對照。
2. 確認最新的 Actions 執行結果與線上網站。
3. 跑 `npm test`。
4. 依第 6 節「進行中」逐項確認是否已提交；沒有的就重做。
5. 每完成一項就提交並推送，不要把大量修改留在工作區。
