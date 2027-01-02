# MYSTIC 交接說明（給接手的工作階段）

這份文件讓另一個工作階段（包含另一個帳號的 Claude）能從倉庫本身接手，不需要先前的對話紀錄。
最後更新：2026-12-31（UTC）。

## 1. 專案是什麼

原創的 3D 傳染病疫情**應變**模擬遊戲（玩家永遠是防守方）。純靜態網站、無建置步驟、原生 ES modules，
`vendor/three.bundle.js`；嚴格 CSP 與 Trusted Types；語系 zh-TW / en / ja；PWA。
六個入口：新任務（全球）、未明、幽靈疫情、台灣指揮中心、歷史重演、境外起源（日韓菲星美英 19 劇本 → 台灣）。

各層的契約文件在 `docs/`：`DESIGN.md`、`SIM_API.md`、`CAMPAIGN_API.md`、`CINE_API.md`、`META_API.md`、
`AUDIO_API.md`、`PACING.md`、`DEMO.md`、`ABROAD_INTEGRATION.md`、`TAIWAN_BIBLE.md`、`ABROAD_BIBLE_A/B.md`。

## 2. 使用者的常設指示

- 所有改動直接 push 並合併到 `main`，不必再問；查任何網站資料也已授權。
- 注意資安與 UI/UX；要有電影史詩等級的質感、電影配樂水準；多結局（不必都是好結局）。
- 每次連續玩 30 分鐘不無聊；每次任務結束能看到成績與八項能力積分。
- 多一點創意與幽默感；台灣在地的梗與彩蛋；細胞廣播（CBS）的梗。
- 回覆使用者一律用繁體中文（台灣）。
- 不要開 PR，除非使用者明說。提交訊息與任何進倉庫的內容不得出現模型識別字。
- 部署時的排除規則要以 / 開頭。少了它，`src/cine/scripts/` 曾被一起排除，公開網站因此好幾天沒有過場動畫；現在 `build-sw.mjs` 發現缺檔會讓部署失敗。
- `update/` 是給停在舊版的裝置用的更新頁，網址不可更動，也不可放進離線清單。

## 3. 內容守則（已告知使用者，請繼續遵守）

- 只做防守方視角：不寫攻擊、漏洞利用、假訊息操作或病原增強的做法。
- 任何「有過失」的角色與組織一律虛構；不出現真實人物、政治人物、政黨；真實機構保持中性。
- 不用真實品牌名（例如寫「綠色餅乾」）。旁白不念玩家輸入的文字。
- 幽默不針對病人、逝者、哀傷、社群、國籍、宗教或真人；大量死亡的時刻不開玩笑；梗事件需玩家選擇開啟。
- 鬧鬼的梗：鬼是日常的或溫暖而曖昧的，絕不是過世的病人，不用真實醫院或旅館，不做驚嚇。
- 細胞廣播提示音必須原創，不得使用任何國家真實的警報音。
- 慢性消耗病的「殭屍」只能加引號並予以更正，不寫跨物種機制。

## 4. 如何驗證與推送

- `npm test`（Node 26，與部署用的版本相同，`package.json` 的 `engines` 下限為 `>=26`；節奏測試的模擬結果會因 Node 版本略有不同，所以請一律用 Node 26 跑，v0.3.1 就是在舊版全過、部署時在 26 失敗）。機器負載高時可能超過 10 分鐘。
- **玩家看得到的改動要更新版號**：`package.json`、`package-lock.json` 與 `src/main.js` 的 `VERSION` 三處一致（測試會檢查）。小修加第三碼，新內容加第二碼。
- 舊版手機如何換到新版見 `docs/OFFLINE.md` 的 Updates；按「開始」前備妥就自動換，否則在標題提示。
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
| 原聲帶（兩張專輯 32 首、頁面、製作程式） | `src/audio/{records,soundtrack}.js`、`src/ui/soundtrack/**`、`assets/soundtrack/**`、`dev/soundtrack-build/**` |
| 預錄旁白（播放、清單、製作程式） | `src/audio/recorded*.js`、`assets/voice/**`、`scripts/{voice-lines,build-voice}.mjs` |
| 台灣資料與事件 | `src/data/taiwan/**`、`tests/taiwan/**` |
| 境外劇本 | `src/data/abroad/**`、`src/campaign/abroad/**`、`src/ui/national/**`、`tests/abroad/**`、`tests/campaign-abroad/**` |
| 疫調檔案 | `src/casefile/**` |
| 基因體分析台 | `src/sim/genomics.js`、`src/ui/hud/genomics.js`、`tests/sim/genomics.test.mjs` |
| AI 展示模式 | `src/demo/**`、`src/ui/demo/**`、`styles/demo.css`、`tests/demo/**` |
| 歷史、未明、幽靈疫情 | `src/campaign/{history,unknown,phantom}/**` |

## 6. 目前狀態與已知問題

（更新於 2026-12-26 05:40 UTC。）

**部署**：已正常。擁有者已允許 `main` 部署，`484372a` 起成功。每次推送都直接更新
https://ancientsky.github.io/mystic/ ，所以紅燈不可推。

**真實裝置回饋（Pixel 10 Pro XL，Android Chrome，橫向）**
- 空白卡片：廣告過濾規則 `##.adv-text` 藏掉文字；已改名並有測試（`tests/core/adfilter.test.mjs`）。
- 手機橫向版面已重做；聲音破碎已改用輕量音訊設定檔，**待使用者用耳朵確認**。

**時間控制與短暫卡住（已修）**
- 卡住的主因：自動存檔每 7 天擷取一次 3D 縮圖（重畫並從顯示卡讀回）。遊玩中改用上一張縮圖，不要再改回每次重拍。
- 按鈕狀態只有一個來源：`src/game/index.js` 的 `timeMode()`，說明在 `docs/PACING.md` 的 Time controls。
- **待使用者在真機確認**：實際順暢度。

**全螢幕**（`src/core/wide-view.js`）
- 按下「接掌指揮權」時自動進入；開場可關、設定可關。玩家中途離開後，該次造訪不再自動切回。瀏覽器拒絕時標題畫面會跳出按鈕。
- 桌機按 Esc 會先離開全螢幕（瀏覽器規定），再按一次才是暫停。不支援的 iPhone 瀏覽器改提示「加入主畫面」。
- **待真機確認**：Android 與 iPhone、iPad 的實際行為。

**原聲帶《夜班電台》**（2026-12-27）
- 16 首、約 43 分鐘，在遊戲中與現場管弦配樂輪流；標題選單「原聲帶」可聽、可下載。規則見 `docs/AUDIO_API.md` 的 The album。
- 鋼琴取樣是 CC BY 3.0，**對外發行必須保留 Alexander Holm 的標示**（見 `assets/soundtrack/LICENSES.txt`）。
- 只用量測與聲音分類程式檢查過，**待使用者用耳朵確認**好不好聽、音量是否與現場配樂相稱、手機上是否順暢。

**第二張專輯《外勤頻道》**（2026-12-29）
- 16 首、約 45 分鐘（檔案 17–32），依遊戲各戰役與場景寫成。原聲帶頁面可切換兩張專輯，各有封面與 ZIP；輪播規則不變。
- 同樣只用量測檢查過，**待使用者用耳朵確認**。

**預錄旁白**（2026-12-28）
- 主要過場的旁白已錄成語音檔（`assets/voice/<語言>/`），三語各一位女聲；沒有瀏覽器語音的環境（例如 Vivaldi）也聽得到。只下載使用中的語言，逐句串流。
- 含國名或數字的句子、顧問與電話等其他角色，仍用裝置本身的語音。
- **改了過場文字，該句就會退回瀏覽器語音**；補錄方式見 `docs/AUDIO_API.md` 的 Recorded narration。超過一成沒錄時測試會失敗。
- 發音只用語音辨識逐句核對過，**待使用者用耳朵確認**，日文讀音也待母語者確認。

**資安檢測與套件更新**（2026-12-29）
- three.js 0.188、Node 26、GitHub Actions 皆為當時最新版；做法與結果見 `docs/SECURITY.md` 的 Audit log。
- 新版 three.js 的光暈算法不同，已校正回原本的亮度；**待使用者在真機確認**畫面與順暢度。

**安地斯病毒郵輪疫情**（2026-12-29）
- 案件檔案新增兩份：「沒有港口的船」（世界）與「第四十二天」（台灣）。說明與界線見 `docs/HISTORY_BIBLE.md` 第 2 節。
- 案件場景可帶 `at`（座標與地名），鏡頭、圖釘與航跡會跟著移動；見 `docs/CASEFILE_SCHEMA.md`。
- 出處是透過摘要工具讀的，查核表都標為 `verified-extract` 或 `secondary`，引用數字前請開原文。
- 英日文未經母語者審閱；第一位病人的感染地點到 2026 年底仍無定論。

**2015 韓國 MERS 戰役**（2026-12-31，v0.3.0）
- 「歷史重演」第七場可玩的戰役：19 章、83 天、8 種具名結局，在韓國六個地區的地圖上進行（沒有 3D 桌面，指揮桌用中性用語）。
- 院內群聚的大小由玩家的決定左右（脈衝的 `by` 欄位），史實的做法重播後約 154–175 例，紀錄是 186 例。說明見 `docs/HISTORY_BIBLE.md` 的 Korea 2015。
- 這場戰役一天是 5 秒。所有歷史戰役的章節決定都準時出現（`EventDef.onTime`，v0.3.1），不再因節奏緩衝而晚幾天。
- 部分出處透過摘要讀取，查核表標為 `secondary`；英日文未經母語者審閱；新文字沒有預錄旁白；**待使用者試玩**。

**基因體分析台**（2027-01-02，v0.6.0）
- 新的「基因體分析」面板（快捷鍵 N）：送驗定序、兩兩 SNP 距離表、分子時鐘（含區間）、公開資料庫的採樣偏差、最相似公開序列，以及玩家要簽下的判讀。
- 判讀有四種：單一本地傳播鏈／多次動物溢出／境外移入／來源尚未確認。判對 60 天內會改變應變效果；判錯或證據不足會賠公信力，指名國家還賠關係與團結。
- 模型、時鐘速率與出處全部寫在 `docs/GENOMICS.md`；靈感來自 Sergei Pond 對 WHO 12/31 烏魯木齊 MERS 報告中「99.87%」的公開技術分析。遊戲裡不出現真實群聚、國家或人物。
- 引擎自帶亂數流（`state.gen.rng`），不會動到其他模組的抽樣；動作從 1995 年起才開放，沒有定序的年代面板會整個隱藏。
- **待使用者試玩**；英日文未經母語者審閱；手機上只用 Playwright 量過版面，沒有真機。

**疫調檔案〈最相似的那一條〉**（2027-01-02，v0.6.2）
- `src/data/history/casefiles/tw-genome-reading-2026.js`，結構 `deduction`，18 個節點、7 份證物、5 種結局，約 16 分鐘。台灣書架，與〈Andes 旅客〉相鄰，所以結構不能再用 `threshold`。
- 題材是 WHO 2026-DON639（烏魯木齊三例 MERS）與該報告中「99.87%」的公開親緣分析，以及疾管署 12 月 22 日的通函。四個推理關卡：百分比換差異數、差異數換年、最相似公開序列能證明什麼、三例之間 0–1 個與 5 個以上的差別。
- 台灣這一側（玩家、記者、記者會、結局）全部是創作，已寫在 `debrief.dramatized`。烏魯木齊三位病人只引用世衛已公布的事實，不描寫其言行。查核表 11 筆（`mersDon639` 等新網址鍵）。
- `tests/history/record.test.mjs` 的「原文已開啟」主機清單加入 `spond.github.io`，因為那兩篇分析是直接讀原頁。
- **待使用者試玩**；英日文未經母語者審閱；新文字沒有預錄旁白；時鐘速率與共同祖先時間是估計值，引用前要開原文，也要確認三例序列是否已經公開。

**進行中**：無。所有工作皆已提交。

**GitHub issue #2–#26（v0.3.2 至 v0.5.2 分批處理）**
- 沒有 WebGL 時改用 `src/ui/screens/map2d.js` 的平面地圖，介面與 3D 地球相同（`docs/RENDER_API.md` 的 Flat map）。
- 新手演練在 `src/ui/drill/`；決策回顧在 `src/campaign/recap.js`，只列紀錄，不宣稱單一決定造成多少病例。
- 三個場景的材質在 `styles/matter.css`（在 shell-compact 之前載入）：指揮用深色霧面、外勤用暖燈與紙、結局只留一個重點色。青色留給地圖與主動作，橘紅留給警報與後果。
- v0.5.0：幕間回顧與同事的話是 `recap.js` 的 `interlude()`，只看認定與證據，不看真相；沒拿到的線索由 `missWhy()` 說明原因。重要決定前顯示目標、資源、取捨（`src/ui/hud/decision.js`），檢討用 `src/meta/outlook.js` 對照當時走勢與實際通報；目標改成結果守住才給獎勵。
- v0.5.1：存檔寫入成功才算存過（`session.saved()`）；3D 中途失效時由 `src/ui/screens/stage-memory.js` 把最後狀態重放給平面地圖；認定時記下當時的證據數 `had`，回顧據此分出決定前後；手機開場提示放在標題選單下方（`app.bootNotes`），不再用 toast。
- v0.5.2：手機文字放大到 200% 時，選單各頁與「新任務」三步的按鈕不再超出畫面（#23）。`styles/matter.css` 末段用 `@container (max-width: 17rem)` 判斷「一行放得下幾個字」，不是看像素寬度；直向手機頂列高度改由 `--bar-h` 決定（`--bar` 是過場黑邊，勿混用）。遊戲進行中的指揮列、底部功能列在 200% 下仍擁擠，需左右滑動。
- v0.5.3（#28–#32）：前台彩蛋卡片只在標題畫面出現，離開標題就收起；手機上排在選單下方，不浮在內容上（`src/ui/campaign/eggs.js` 的 `onTitle`、`inPage`）。手機直向的分頁列換行，其他情形放不下時在邊緣淡出（`Tabs` 的 `more-before`／`more-after`）。日文統一用「万華」「劇場」，不用「招集力」。
- v0.5.4（#33）：「未明」與「幻影」的劇情決策加上 `onTime: true`，不再被喘息時間（`director` 的 `defer` → `sim.pace.hold`）壓在佇列裡；太密時由 `slot()` 在門口停住時鐘。舊存檔裡壓了超過一天的決策讀檔時移出佇列，仍在日期區間內的由 `runner.withdraw` 重新安排。由 `tests/pacing/on-time.test.mjs` 把關。新寫的、有日期的劇情事件都要標 `onTime`。
- v0.5.5：載入卡在開機圖示時會自動修復，修不好就列出載不到的檔案（`src/boot-guard.js`，見 `docs/OFFLINE.md` 的 When the game does not start）。
- v0.5.6：上述卡住的原因是檔名。uBlock Origin 的 badware 清單有 `||github.io/*/fullscreen.js`，開著它的瀏覽器抓不到 `src/core/fullscreen.js`，整個遊戲就不啟動；已改名 `wide-view.js`。新檔案取名請避開廣告、追蹤與詐騙頁常見的名字，由 `tests/core/adfilter.test.mjs` 把關。
- v0.5.7（#18、#34–#36）：歷史重演兩章之間若要等超過 75 秒（×1），日子會自動過得快一些，戰況卡也多了「直接到下一章」（docs/PACING.md）；32 首錄音播放時逐首補償音量（檔案不變）；英文統一拼法、日文統一「区管制センター」（docs/GLOSSARY.md）。音量只有量測，沒有人試聽。
- v0.6.1（#34、#35）：疾管署機構的英文照官方用 Center（command center、regional center 全改），其餘一般用語仍是英式 centre；日文「區管中心」只用「区管制センター」。規則在 docs/GLOSSARY.md，`tests/spelling.test.mjs` 會檢查。
- v0.6.3（#34、#37）：「直接到下一章」遇到過場動畫會先播完再自動接續，只有要玩家決定時才停；補改一處 Taipei Regional Center，拼字測試加查地名接 centre 的簡稱。
- 配樂仍需真人實聽；英日文新字串未經母語審閱；沒有在真機試過。

**尚未處理**
- 台灣行動應自帶 `era` 欄位，目前靠引擎的 `ACTION_ERA` 對照。
- 3D 畫面：手機實際幀率與發熱未量測（`dev/render-demo.html` 會顯示繪圖耗時，但資安測試規定開發頁不得公開，只能在本機開）。
- 疫調檔案「七樓的病房」文字是三月，戰役卻在一月。
- 中日文字型子集上限 1.4 MB；大量新增文字後要跑 `npm run build:fonts`。
- 「評等與能力一致」測試在台灣戰役只有 0.53（門檻 0.5），改引擎時留意。

**從未由人驗證的**：聲音（所有測試皆靜音）、真實顯示卡上的效能、英日文的母語審閱、
多數結局與片尾實際上螢幕的樣子、菲律賓機構與法條、實務工作者審閱清單。

## 7. 接手時的第一步

1. `git log --oneline | head -20` 與本文件第 6 節對照。
2. 確認最新的 Actions 執行結果與線上網站。
3. 跑 `npm test`。
4. 依第 6 節「進行中」逐項確認是否已提交；沒有的就重做。
5. 每完成一項就提交並推送，不要把大量修改留在工作區。
