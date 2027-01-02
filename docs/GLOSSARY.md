# 公衛名詞三語對照

改寫或新增文字時照這張表用字，特別是分母不同的指標。日文尚未請母語人士審過。

| 概念 | 分子／分母或定義 | 繁中 | English | 日本語 |
|---|---|---|---|---|
| CFR | 死亡數／確診數 | 病例致死率（CFR） | case fatality ratio (CFR) | 症例致命割合（CFR） |
| IFR | 死亡數／所有感染者（含未診斷） | 感染致死率（IFR） | infection fatality ratio (IFR) | 感染致命割合（IFR） |
| 通報死亡 | 已通報的死亡，不是全部死亡 | 累計通報死亡 | deaths recorded / reported deaths | 報告された死者 |
| 本土病例 | 在國內感染；不含境外移入 | 本土病例 | local case | 国内感染による症例 |
| 7-1-7 | 7 天內偵測、1 天內通報、7 天內**完成**初期應變 | 初期應變 | early response | 初動対応 |
| 孳生源 | 病媒蚊孳生的積水容器或環境 | 孳生源 | breeding site | 蚊の発生源 |
| 孑孓 | 蚊的幼蟲 | 孑孓 | larvae | ボウフラ |
| 區管中心 | 疾管署分區管制中心，全名如北區管制中心 | 區管中心 | Regional Center（泛稱 regional center） | 区管制センター |
| 指揮中心 | 中央流行疫情指揮中心（CECC） | 指揮中心 | Central Epidemic Command Center（泛稱 command center） | 中央流行疫情指揮センター |
| 罰鍰 | 行政罰，不是刑事罰金 | 罰鍰 | administrative fine | 過料 |

- 遊戲的 7-1-7 是簡化版：只看調查隊、實驗室確認、對外說明、協調四項，完成三項就算，並從偵測日起算。國際指引列七項行動，排除不適用者後要全部完成
  （[7-1-7 Alliance milestone guide](https://717alliance.org/wp-content/uploads/2024/05/717-milestones-reference-guide.pdf)）。評分模型在 `src/sim/endings.js`。
- 英文採英式拼法：centre、colour、organisation。機關或文獻的正式名稱照原文（如 Centers for Disease Control and Prevention）。
- **疾管署機構的英文以疾管署官方為準，用 Center**：Central Epidemic Command Center
  （[2009 年公告](https://www.cdc.gov.tw/En/Bulletin/Detail/1_TsntdhvqqdiEGv6qNjqQ?typeid=158)）、Kaohsiung-Pingtung／Central Regional Center
  （[疾管署英文簡介](https://www.cdc.gov.tw/En/Category/MPage/BImRdhwVTXGxnmKbziHCew)）。為免同一個地方兩種拼法，泛稱的 command center、regional center 也用 Center。
  其他一般用語（health centre、treatment centre）、虛構的 Global Biothreat Assessment Centre 與新加坡的 National Centre for Infectious Diseases 維持 centre。
- 「本土」是 local，不是 domestic；「境內首例」才用 domestic 或 first case in the country。區管中心不寫 regional control centre，日文不寫 地域センター、区管理センター、地域管制センター、地方センター、地方防疫センター。
  `tests/spelling.test.mjs` 會檢查這幾條。
- 說「可能終結疫情」就三語都保留「可能」，不要翻成保證。
- 英文的單複數寫成 `{n} {n|day|days}`、`{n|is|are}`（`src/core/plural.js`）；中文與日文不需要。
